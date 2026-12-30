// Everything stays in this browser. Each step's code has its own key, so two open tabs do not overwrite each other.
import { LESSONS } from './course.js';
const KEY = 'mothlight:v1', CODE = 'mothlight:code:', BAD = 'mothlight:unreadable';
const IDS = new Set([...LESSONS.flatMap(l => l.steps.map(s => s.id)), 'sheet']);
const MAX = 20000;
const fresh = () => ({ v: 1, done: {}, last: null, moths: {}, light: 'lamp', tab: false });
let failed = false, onFail = () => {};
export const whenItCannotSave = f => { onFail = f; if (failed) f(); };
const put = (k, v) => { try { localStorage.setItem(k, v); failed = false; } catch { failed = true; onFail(); } };

const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
function clean(d) { // storage and copies can be damaged or edited by hand: keep only what makes sense
  const s = fresh();
  if (!isObj(d)) return s;
  if (isObj(d.done)) for (const k of Object.keys(d.done)) if (IDS.has(k)) s.done[k] = 1;
  if (typeof d.last === 'string' && IDS.has(d.last)) s.last = d.last;
  if (isObj(d.moths)) for (const [k, m] of Object.entries(d.moths)) if (/^[a-z]{1,12}$/.test(k) && isObj(m)) s.moths[k] = { line: String(m.line || '').slice(0, 200), step: IDS.has(m.step) ? m.step : null };
  if (['lamp', 'dark', 'day'].includes(d.light)) s.light = d.light;
  s.tab = d.tab === true;
  return s;
}
export function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { failed = true; onFail(); }
  if (!raw) return fresh();
  try { return clean(JSON.parse(raw)); } catch { put(BAD, raw); return fresh(); }
}
/** Reads the newest copy first, so another tab's progress is kept. */
export function save(change) { const s = load(); change(s); put(KEY, JSON.stringify(s)); return s; }
export const getCode = id => { try { return localStorage.getItem(CODE + id); } catch { return null; } };
export const putCode = (id, code) => put(CODE + id, code.slice(0, MAX));
export const dropCode = id => { try { localStorage.removeItem(CODE + id); } catch {} };
export const codeKey = id => CODE + id;

export function pack() {
  const code = {};
  for (const id of IDS) { const c = getCode(id); if (c !== null) code[id] = c; }
  return JSON.stringify({ app: 'mothlight', v: 1, progress: load(), code }, null, 1);
}
/** Adds a saved copy to what is here. Code already written here always wins. */
export function unpack(text) {
  let d; try { d = JSON.parse(text); } catch { throw new Error('This file is not a Mothlight copy.'); }
  if (!isObj(d) || d.app !== 'mothlight') throw new Error('This file is not a Mothlight copy.');
  if (d.v !== 1) throw new Error('This copy comes from a newer version. Nothing was changed.');
  const p = clean(d.progress); let added = 0, kept = 0;
  for (const [id, c] of Object.entries(isObj(d.code) ? d.code : {})) {
    if (!IDS.has(id) || typeof c !== 'string') continue;
    const here = getCode(id);
    if (here === null) { putCode(id, c); added++; } else if (here !== c) kept++;
  }
  save(s => { Object.assign(s.done, p.done); s.moths = { ...p.moths, ...s.moths }; s.last ??= p.last; });
  if (failed) throw new Error('This browser is not letting me save. Nothing is certain to be kept.');
  return { added, kept };
}
export function erase() { try { for (const k of Object.keys(localStorage)) if (k.startsWith('mothlight:')) localStorage.removeItem(k); } catch {} }
