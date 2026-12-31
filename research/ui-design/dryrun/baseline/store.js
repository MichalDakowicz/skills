/* Notes live in IndexedDB on this device. Used by the app and by the landing page's live note. */
(() => {
  const COLORS = ['plain', 'butter', 'peach', 'pink', 'lilac', 'sky', 'mint', 'stone'];
  const CONTENT = ['title', 'text', 'items'];
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);

  const str = (v, max = 200000) => typeof v === 'string' ? v.slice(0, max) : '';
  const num = (v, or) => Number.isFinite(v) ? v : or;

  /* Every note that comes in (old record, import, backup) passes through here, so the rest can trust its shape. */
  function normalize(n = {}) {
    if (!n || typeof n !== 'object') n = {};
    const now = Date.now(), created = num(n.created, now);
    return {
      id: str(n.id, 200) || uid(),
      title: str(n.title, 2000),
      text: str(n.text),
      items: (Array.isArray(n.items) ? n.items : []).filter(i => i && typeof i === 'object')
        .map(i => ({ id: str(i.id, 100) || uid(), text: str(i.text, 5000), done: i.done === true })),
      labels: [...new Set((Array.isArray(n.labels) ? n.labels : []).map(l => str(l, 60).trim()).filter(Boolean))],
      color: COLORS.includes(n.color) ? n.color : 'plain',
      folded: n.folded === true,
      status: ['live', 'archived', 'binned'].includes(n.status) ? n.status : 'live',
      binnedAt: num(n.binnedAt, null),
      due: num(n.due, null),
      images: (Array.isArray(n.images) ? n.images : []).filter(i => i && typeof i.id === 'string')
        .map(i => ({ id: i.id, w: num(i.w, 4), h: num(i.h, 3) })),
      sample: n.sample === true,
      created, edited: num(n.edited, created), pos: num(n.pos, created),
      rev: num(n.rev, 1), crev: num(n.crev, 1),
    };
  }
  const isBlank = n => !n.title.trim() && !n.text.trim() && !n.images.length && !n.items.some(i => i.text.trim());

  /* One quick line becomes a note: "- " lines turn into tick boxes, #words at the very end into labels. */
  function parseQuick(raw) {
    let s = raw.trim();
    const labels = [];
    for (let m; (m = s.match(/(?:^|\s)#(\p{L}[\p{L}\p{N}_-]*)$/u));) {
      labels.unshift(m[1].replace(/_/g, ' '));
      s = s.slice(0, m.index).trimEnd();
    }
    const items = [], rest = [];
    for (const line of s.split('\n')) {
      const m = line.match(/^\s*(?:[-*•]\s+(?:\[( |x|X)?\]\s*)?|\[( |x|X)?\]\s*)(.+)$/);
      if (m) items.push({ id: uid(), text: m[3].trim(), done: /x/i.test(m[1] || m[2] || '') });
      else rest.push(line);
    }
    let title = '', text = rest.join('\n').trim();
    if (items.length && text && !text.includes('\n')) [title, text] = [text, ''];
    return { title, text, items, labels };
  }

  const toText = n => [n.title, n.text, n.items.map(i => `- [${i.done ? 'x' : ' '}] ${i.text}`).join('\n')].filter(s => s.trim()).join('\n\n');

  /* ---- database ---- */
  let db = null, mem = null, channel = null;
  const listeners = new Set();
  const tell = ids => { channel?.postMessage(ids); };

  function open() {
    try { channel = new BroadcastChannel('dogear'); channel.onmessage = e => listeners.forEach(f => f(e.data)); } catch { /* single tab then */ }
    return new Promise(resolve => {
      const fallback = why => { mem = { notes: new Map(), files: new Map(), meta: new Map() }; resolve({ ok: false, why }); };
      let req;
      try { req = indexedDB.open('dogear', 1); } catch (e) { return fallback(e.name); }
      req.onupgradeneeded = () => {
        req.result.createObjectStore('notes', { keyPath: 'id' });
        req.result.createObjectStore('files');
        req.result.createObjectStore('meta');
      };
      req.onerror = () => fallback(req.error?.name);
      req.onsuccess = () => {
        db = req.result;
        db.onversionchange = () => db.close();
        resolve({ ok: true });
      };
    });
  }

  /* Runs fn inside one transaction. It resolves only once the browser has really written the data. */
  function run(mode, fn) {
    return new Promise((resolve, reject) => {
      let tx, out;
      try { tx = db.transaction(['notes', 'files', 'meta'], mode); } catch (e) { return reject(e); }
      tx.oncomplete = () => resolve(out);
      tx.onabort = () => reject(tx.error || new Error('The change was cancelled'));
      try { fn(tx, v => { out = v; }); } catch (e) { try { tx.abort(); } catch { } reject(e); }
    });
  }

  async function all() {
    if (mem) return [...mem.notes.values()];
    const rows = await run('readonly', (tx, done) => { tx.objectStore('notes').getAll().onsuccess = e => done(e.target.result); });
    return rows.map(normalize);
  }
  async function get(ids) {
    if (mem) return ids.map(i => mem.notes.get(i)).filter(Boolean);
    const found = [];
    await run('readonly', tx => ids.forEach(id => { tx.objectStore('notes').get(id).onsuccess = e => e.target.result && found.push(normalize(e.target.result)); }));
    return found;
  }

  const merged = (cur, change) => ({
    ...cur, ...change, id: cur.id, rev: cur.rev + 1,
    crev: cur.crev + (CONTENT.some(k => k in change) ? 1 : 0),
  });

  /* Read, change and write in one step, so two tabs cannot overwrite each other's fields.
     fn(note) returns only what changes, or null to leave the note alone. files: Map of id to Blob. */
  async function update(ids, fn, files) {
    const out = [];
    if (mem) {
      files?.forEach((b, k) => mem.files.set(k, b));
      for (const id of ids) { const cur = mem.notes.get(id), c = cur && fn(cur); if (c) { const n = merged(cur, c); mem.notes.set(id, n); out.push(n); } }
      return out;
    }
    await run('readwrite', tx => {
      const s = tx.objectStore('notes');
      files?.forEach((b, k) => tx.objectStore('files').put(b, k));
      for (const id of ids) s.get(id).onsuccess = e => {
        if (!e.target.result) return;
        const cur = normalize(e.target.result), c = fn(cur);
        if (c) { const n = merged(cur, c); s.put(n); out.push(n); }
      };
    });
    tell(ids);
    return out;
  }

  /* All or nothing: a failed import leaves the notes as they were. */
  async function insert(notes, files) {
    notes = notes.map(normalize);
    if (mem) { notes.forEach(n => mem.notes.set(n.id, n)); files?.forEach((b, k) => mem.files.set(k, b)); return notes; }
    await run('readwrite', tx => {
      notes.forEach(n => tx.objectStore('notes').put(n));
      files?.forEach((b, k) => tx.objectStore('files').put(b, k));
    });
    tell(notes.map(n => n.id));
    return notes;
  }
  async function erase(ids) {
    if (mem) return ids.forEach(i => mem.notes.delete(i));
    await run('readwrite', tx => ids.forEach(i => tx.objectStore('notes').delete(i)));
    tell(ids);
  }
  async function file(id) {
    if (mem) return mem.files.get(id);
    return run('readonly', (tx, done) => { tx.objectStore('files').get(id).onsuccess = e => done(e.target.result); });
  }
  async function meta(key, value) {
    if (mem) { if (value !== undefined) mem.meta.set(key, value); return mem.meta.get(key); }
    if (value !== undefined) return run('readwrite', tx => { tx.objectStore('meta').put(value, key); });
    return run('readonly', (tx, done) => { tx.objectStore('meta').get(key).onsuccess = e => done(e.target.result); });
  }

  /* On start: empty the bin of notes older than 30 days, drop blank notes, and drop pictures no note uses.
     One transaction, so a picture being added in another tab is never seen without its note. */
  async function tidy(days = 30) {
    if (mem) return;
    const limit = Date.now() - days * 864e5;
    await run('readwrite', tx => {
      const s = tx.objectStore('notes'), f = tx.objectStore('files');
      s.getAll().onsuccess = e => {
        const used = new Set();
        for (const raw of e.target.result) {
          const n = normalize(raw);
          const old = n.status === 'binned' && n.binnedAt && n.binnedAt < limit;
          const left = isBlank(n) && Date.now() - n.edited > 36e5;
          if (old || left) s.delete(n.id); else n.images.forEach(i => used.add(i.id));
        }
        f.getAllKeys().onsuccess = k => k.target.result.forEach(id => used.has(id) || f.delete(id));
      };
    });
  }

  window.Dogear = { COLORS, uid, normalize, isBlank, parseQuick, toText, open, all, get, update, insert, erase, file, meta, tidy, onChange: f => listeners.add(f) };
})();
