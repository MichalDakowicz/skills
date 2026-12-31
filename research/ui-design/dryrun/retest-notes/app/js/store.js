// Notes live in IndexedDB on this device. Each note is saved on its own, so two tabs do not overwrite each other's notes.
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo');
export const COLOURS = ['', 'clay', 'sand', 'amber', 'lime', 'mint', 'sky', 'violet', 'grey'];
const DRAFT = 'oh-and.draft', BIN_DAYS = 30;

/** Fills in what an older or foreign note does not have. Unknown fields stay. */
export const clean = n => ({
  kind: 'text', ...n,
  id: String(n.id || uid()), title: n.title || '', text: n.text || '', items: Array.isArray(n.items) ? n.items : [],
  color: COLOURS.includes(n.color) ? n.color : '', labels: Array.isArray(n.labels) ? n.labels : [], pics: Array.isArray(n.pics) ? n.pics : [],
  pinned: !!n.pinned, archived: !!n.archived, trashed: n.trashed || 0, remind: n.remind?.at ? n.remind : null,
  created: n.created || Date.now(), edited: n.edited || n.created || Date.now(),
});
export const blobOf = p => new Blob(p.buf ? [p.buf] : [], { type: p.type });
export const blank = () => clean({ id: uid() });
export const isEmpty = n => !n.title.trim() && !n.pics.length && !(n.kind === 'list' ? n.items.some(i => i.text.trim()) : n.text.trim());

export const store = { notes: new Map(), names: new Map(), labels: new Map(), ready: false, failed: null, saving: 0 };
const listeners = new Set();
export const onChange = f => { listeners.add(f); return () => listeners.delete(f); };
const tell = why => listeners.forEach(f => f(why));

let db = null;
const channel = !DEMO && typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('oh-and') : null;
const done = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });

function open() {
  return new Promise((ok, no) => {
    const r = indexedDB.open('oh-and', 1);
    r.onupgradeneeded = () => { for (const s of ['notes', 'names', 'labels']) r.result.createObjectStore(s, { keyPath: 'id' }); };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error('blocked'));
  });
}

export async function start(samples) {
  if (DEMO) { samples(); store.ready = true; return tell('start'); }
  try {
    db = await open();
    for (const s of ['notes', 'names', 'labels']) for (const r of await done(db.transaction(s).objectStore(s).getAll())) store[s].set(r.id, s === 'notes' ? clean(r) : r);
    const draft = JSON.parse(localStorage.getItem(DRAFT) || 'null');
    if (draft) {
      const old = store.notes.get(draft.id);
      if (!old || old.edited < draft.edited) await put('notes', clean({ ...draft, pics: old?.pics || [] }));
      localStorage.removeItem(DRAFT);
    }
    const old = [...store.notes.values()].filter(n => n.trashed && n.trashed < Date.now() - BIN_DAYS * 864e5);
    if (old.length) await remove('notes', old.map(n => n.id));
  } catch (e) { store.failed = { when: 'open', error: e }; }
  store.ready = true;
  tell('start');
}

/** Written at every key, before the slower store gets it. Survives a crash. */
export function draft(note) {
  if (DEMO) return;
  try { const { pics, ...rest } = note; localStorage.setItem(DRAFT, JSON.stringify(rest)); } catch { /* the store itself reports a full disk */ }
}

export async function put(kind, ...records) {
  for (const r of records) store[kind].set(r.id, r);
  tell('put');
  if (DEMO) return true;
  return write(kind, s => records.forEach(r => s.put(r)), records.map(r => r.id));
}
export async function remove(kind, ids) {
  ids.forEach(id => store[kind].delete(id));
  tell('remove');
  if (DEMO) return true;
  return write(kind, s => ids.forEach(id => s.delete(id)), ids);
}
async function write(kind, work, ids) {
  if (!db) { store.failed ||= { when: 'open' }; tell('failed'); return false; }
  store.saving++;
  try {
    await new Promise((ok, no) => {
      const t = db.transaction(kind, 'readwrite');
      work(t.objectStore(kind));
      t.oncomplete = ok; t.onabort = () => no(t.error); t.onerror = () => no(t.error);
    });
    if (store.failed) store.failed = null;
    if (kind === 'notes') {
      const d = JSON.parse(localStorage.getItem(DRAFT) || 'null');
      if (d && ids.includes(d.id) && (store.notes.get(d.id)?.edited ?? 0) >= d.edited) localStorage.removeItem(DRAFT);
    }
    channel?.postMessage({ kind, ids });
    return true;
  } catch (e) { store.failed = { when: 'write', error: e, full: e?.name === 'QuotaExceededError' }; return false; }
  finally { store.saving--; tell('saved'); }
}
/** After a failure: write everything that is on the screen once more. */
export async function retry() {
  try { db ||= await open(); } catch (e) { return false; }
  let ok = true;
  for (const k of ['names', 'labels', 'notes']) ok = await put(k, ...store[k].values()) && ok;
  return ok;
}

channel?.unref?.();   // only exists in Node: lets check.mjs end
if (channel) channel.onmessage = async ({ data: { kind, ids } }) => {
  if (!db) return;
  for (const id of ids) {
    const r = await done(db.transaction(kind).objectStore(kind).get(id));
    r ? store[kind].set(id, kind === 'notes' ? clean(r) : r) : store[kind].delete(id);
  }
  tell('other tab');
};

// ---- backup ----
const toUrl = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
export async function backup() {
  const notes = [];
  for (const n of store.notes.values()) notes.push({ ...n, pics: await Promise.all(n.pics.map(async p => ({ id: p.id, w: p.w, h: p.h, type: p.type, data: await toUrl(blobOf(p)) }))) });
  return new Blob([JSON.stringify({ app: 'oh-and', version: 1, saved: new Date().toISOString(), names: [...store.names.values()], labels: [...store.labels.values()], notes })], { type: 'application/json' });
}
export async function readBackup(json) {
  if (json?.app !== 'oh-and' || !Array.isArray(json.notes)) return null;
  const notes = [];
  for (const n of json.notes) {
    const pics = [];
    for (const p of n.pics || []) if (/^data:image\//.test(p.data)) pics.push({ id: p.id || uid(), w: p.w, h: p.h, type: p.type || 'image/jpeg', buf: await (await fetch(p.data)).arrayBuffer() });
    notes.push(clean({ ...n, pics }));
  }
  return { notes, names: json.names || [], labels: json.labels || [] };
}

/** Adds what is new, takes the later version of what exists. Returns what undo needs. */
export async function merge({ notes, names = [], labels = [] }) {
  const byName = (kind, name) => [...store[kind].values()].find(x => x.name.toLowerCase() === name.toLowerCase());
  const before = [], added = [], newLabels = [], newNames = [], map = new Map();
  for (const l of labels) if (l?.name) { const have = byName('labels', l.name); map.set(l.id, have?.id || l.id); if (!have) newLabels.push({ id: l.id, name: l.name }); }
  for (const n of names) if (n?.name && !byName('names', n.name)) newNames.push(n);
  const write = [];
  for (const raw of notes) {
    const { labelNames, ...n } = raw;
    const ids = (n.labels || []).map(id => map.get(id) || id);
    for (const name of labelNames || []) {
      let l = byName('labels', name) || newLabels.find(x => x.name.toLowerCase() === name.toLowerCase());
      if (!l) newLabels.push(l = { id: uid(), name });
      ids.push(l.id);
    }
    const old = store.notes.get(n.id);
    if (old && old.edited >= n.edited) continue;
    old ? before.push(old) : added.push(n.id);
    write.push(clean({ ...n, labels: [...new Set(ids)] }));
  }
  if (newLabels.length) await put('labels', ...newLabels);
  if (newNames.length) await put('names', ...newNames);
  const ok = write.length ? await put('notes', ...write) : true;
  return { ok, added: added.length, updated: before.length, same: notes.length - write.length, async undo() {
    if (added.length) await remove('notes', added);
    if (before.length) await put('notes', ...before);
    if (newLabels.length) await remove('labels', newLabels.map(l => l.id));
    if (newNames.length) await remove('names', newNames.map(l => l.id));
  } };
}
