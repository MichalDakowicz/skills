// Everything the app remembers, in this browser only.
const KEY = 'bobine.v1';
const EMPTY = {
  pos: {},       // clip id -> { t, at }
  seen: {},      // clip id -> time it was finished
  list: [],      // title ids, newest first
  prefs: { theme: 'system', previews: true, next: true, caps: true, capSize: 'm', volume: 1, muted: false, rate: 1 },
};
const object = v => v && typeof v === 'object' && !Array.isArray(v);
let blocked = false;

function read() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable or blocked: start empty */ }
  if (!object(raw)) raw = {};
  return {
    pos: object(raw.pos) ? raw.pos : {},
    seen: object(raw.seen) ? raw.seen : {},
    list: Array.isArray(raw.list) ? raw.list : [],
    prefs: { ...EMPTY.prefs, ...(object(raw.prefs) ? raw.prefs : {}) },
  };
}
let mem = read();
try { localStorage.setItem(KEY + '.test', '1'); localStorage.removeItem(KEY + '.test'); } catch { blocked = true; }

export const store = {
  get: () => mem,
  /** Reads first, so that a second tab is not overwritten. */
  change(fn) {
    if (!blocked) mem = read();
    fn(mem);
    try { localStorage.setItem(KEY, JSON.stringify(mem)); }
    catch { if (!blocked) { blocked = true; dispatchEvent(new Event('storage-blocked')); } }
    return mem;
  },
  get blocked() { return blocked; },
};
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { mem = read(); dispatchEvent(new Event('other-tab')); } });

export function applyTheme(root = document.documentElement) {
  const t = mem.prefs.theme;
  if (t === 'system') delete root.dataset.theme; else root.dataset.theme = t;
}
export const isDark = () => mem.prefs.theme === 'dark' || (mem.prefs.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
