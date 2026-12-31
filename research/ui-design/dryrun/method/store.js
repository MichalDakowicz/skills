// Notes live in localStorage, one record per note: a write is synchronous (a killed tab loses nothing)
// and touches only the note being written, so two open tabs do not overwrite each other's notes.
// shortcut: browsers cap this at about 5 million characters, move to IndexedDB when notes hold images.
const KEY = 'stoppress:note:';
export const COLOURS = ['pink', 'plain', 'canary', 'green', 'sky', 'lilac', 'orange', 'grey'];
const STATES = ['wall', 'archive', 'trash'];

export const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
const str = v => typeof v === 'string' ? v : '';
const time = (v, or) => Number.isFinite(v) && v > 0 ? v : or;

/** Everything read from storage or a file passes here. Returns null if it is not a note. */
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.lines)) return null;
  const created = time(raw.created, Date.now());
  const lines = raw.lines.filter(l => l && typeof l.t === 'string')
    .map(l => l.box ? { id: str(l.id) || uid(), t: l.t.replace(/\s*\n\s*/g, ' '), box: true, done: !!l.done } : { id: str(l.id) || uid(), t: l.t });
  return {
    v: 1, id: str(raw.id) || uid(), lines,
    colour: COLOURS.includes(raw.colour) ? raw.colour : 'pink',
    pinned: !!raw.pinned, state: STATES.includes(raw.state) ? raw.state : 'wall',
    created, edited: time(raw.edited, created), pos: time(raw.pos, created),
    ...(raw.sample ? { sample: true } : {}),
  };
}

export const newNote = (lines = [{ id: uid(), t: '' }], more = {}) => clean({ lines, created: Date.now(), ...more });
export const isEmpty = n => n.lines.every(l => !l.t.trim());

// One text from the outside (paste, import, landing page) becomes lines: "- milk", "[x] milk" and Keep's own marks are tick boxes.
const BOX = /^\s*(?:[-*•]\s+)?(?:\[( |x|X)?\]|([☐☑✓✔]))\s*(.*)$/, DASH = /^\s*[-*•]\s+(.*)$/;
export function fromText(text) {
  const lines = [];
  for (const row of text.replace(/\r\n?/g, '\n').split('\n')) {
    const box = row.match(BOX), dash = !box && row.match(DASH), last = lines.at(-1);
    if (box) lines.push({ id: uid(), t: box[3], box: true, done: /[xX☑✓✔]/.test(box[1] || box[2] || '') });
    else if (dash) lines.push({ id: uid(), t: dash[1], box: true, done: false });
    else if (last && !last.box) last.t += '\n' + row;
    else lines.push({ id: uid(), t: row });
  }
  return lines.map(l => l.box ? l : { ...l, t: l.t.replace(/^\n+|\s+$/g, '') }).filter(l => l.box || l.t);
}
export const toText = n => n.lines.map(l => l.box ? `- [${l.done ? 'x' : ' '}] ${l.t}` : l.t).join('\n');

const notes = new Map();
export const broken = [];        // raw records that could not be read: kept in place, listed in the backup
export let failing = false;      // true while the last write did not reach the disk
const listeners = new Set();
export const onChange = f => listeners.add(f);
const tell = (id, from) => listeners.forEach(f => f(id, from));

function read(key) {
  const raw = localStorage.getItem(key);
  if (raw === null) return null;
  try { const n = clean(JSON.parse(raw)); if (n) return n; } catch {}
  if (!broken.some(b => b.key === key)) broken.push({ key, raw });
  return null;
}
export function load() {
  notes.clear(); broken.length = 0;
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(KEY)) { const n = read(key); if (n) notes.set(n.id, n); }
  } catch { failing = true; }
}
export const all = () => [...notes.values()];
export const get = id => notes.get(id);

export function put(note, { edited = false } = {}) {
  if (edited) note.edited = Date.now();
  notes.set(note.id, note);
  const was = failing;
  try {
    localStorage.setItem(KEY + note.id, JSON.stringify(note));
    // Room again: write what only lived in memory while the disk was full.
    if (failing) for (const n of notes.values()) localStorage.setItem(KEY + n.id, JSON.stringify(n));
    failing = false;
  } catch { failing = true; }
  tell(note.id, was === failing ? 'here' : 'disk');
  return !failing;
}
export function remove(id) {
  notes.delete(id);
  try { localStorage.removeItem(KEY + id); } catch {}
  tell(id, 'here');
}

// Another tab wrote. A tab that was asleep may have missed that, so it also reads everything again when shown.
export function follow() {
  addEventListener('storage', e => {
    if (e.key === null) { load(); return tell(null, 'away'); }
    if (!e.key.startsWith(KEY)) return;
    const n = read(e.key), id = e.key.slice(KEY.length);
    if (n) notes.set(id, n); else if (e.newValue === null) notes.delete(id);
    tell(id, 'away');
  });
  addEventListener('pageshow', e => { if (e.persisted) { load(); tell(null, 'away'); } });
}

/** Undo support: a copy of the notes as they are now, and a way to put that copy back. */
export const snapshot = ids => ids.map(id => [id, notes.has(id) ? JSON.stringify(notes.get(id)) : null]);
export const restore = snap => snap.forEach(([id, json]) => json ? put(JSON.parse(json)) : remove(id));

const fold = s => s.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '');
/** Where a query word sits in `text`, for marking matches. Folding keeps length for composed letters. */
export function matches(text, q) {
  const flat = [...text].map(c => fold(c).padEnd(c.length).slice(0, c.length)).join(''), out = [];
  for (const w of fold(q).split(/\s+/).filter(Boolean))
    for (let i = flat.indexOf(w); i >= 0; i = flat.indexOf(w, i + w.length)) out.push([i, i + w.length]);
  return out.sort((a, b) => a[0] - b[0]);
}
export function find({ state = 'wall', q = '', colour = '', list = false, open = false } = {}) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return all().filter(n => n.state === state && !isEmpty(n)
    && (!colour || n.colour === colour)
    && (!list || n.lines.some(l => l.box))
    && (!open || n.lines.some(l => l.box && !l.done))
    && (!words.length || (t => words.every(w => t.includes(w)))(fold(n.lines.map(l => l.t).join('\n')))))
    .sort((a, b) => (state === 'wall' ? b.pinned - a.pinned : 0) || b.pos - a.pos || (a.id < b.id ? 1 : -1));
}

export const backup = () => JSON.stringify({ app: 'stop-press', v: 1, saved: new Date().toISOString(), notes: all().filter(n => !isEmpty(n)), ...(broken.length ? { unreadable: broken } : {}) }, null, 1);
export const readable = () => find().concat(find({ state: 'archive' })).map(n =>
  `${toText(n)}\n\n(${n.state === 'archive' ? 'archived, ' : ''}written ${new Date(n.created).toLocaleDateString()})`).join('\n\n----------\n\n');

const KEEP = { DEFAULT: 'plain', RED: 'pink', PINK: 'pink', ORANGE: 'orange', YELLOW: 'canary', GREEN: 'green', TEAL: 'green', BLUE: 'sky', CERULEAN: 'sky', PURPLE: 'lilac', BROWN: 'grey', GRAY: 'grey' };
function fromKeep(k) {
  const at = time(k.userEditedTimestampUsec / 1000, Date.now()), made = time(k.createdTimestampUsec / 1000, at);
  const lines = [str(k.title), str(k.textContent)].filter(Boolean).map(t => ({ t }));
  for (const i of Array.isArray(k.listContent) ? k.listContent : []) lines.push({ t: str(i?.text), box: true, done: !!i?.isChecked });
  if (!lines.length) return null;
  // The same Keep file always gets the same id, so importing twice does not double the wall.
  return clean({ id: `keep-${made}-${lines[0].t.length}-${lines.length}`, lines, colour: KEEP[k.color], pinned: k.isPinned, state: k.isTrashed ? 'trash' : k.isArchived ? 'archive' : 'wall', created: made, edited: at });
}
/** Our own backup, or note files from a Keep export. An older copy never replaces a newer note. */
export function importText(text) {
  let data; try { data = JSON.parse(text); } catch { return null; }
  if (!data || typeof data !== 'object') return null;
  const found = Array.isArray(data.notes) ? data.notes.map(clean) : 'textContent' in data || 'listContent' in data ? [fromKeep(data)] : null;
  if (!found) return null;
  const sum = { added: 0, kept: 0, bad: 0, unsaved: 0 };
  for (const n of found) {
    if (!n) sum.bad++;
    else if (notes.has(n.id) && notes.get(n.id).edited >= n.edited) sum.kept++;
    else if (put(n)) sum.added++; else sum.unsaved++;
  }
  return sum;
}
