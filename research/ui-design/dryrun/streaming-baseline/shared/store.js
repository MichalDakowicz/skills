import { TITLES, PARTS, byId, nextPart } from './catalogue.js';
// Everything the viewer owns lives in this browser under one key.
const KEY = 'dogwatch.v1';
const PREFS = { cc: 'sounds', ccSize: 'm', auto: true, vol: .8, muted: false, rate: 1 };
const blank = () => ({ v: 1, parts: {}, list: {}, prefs: { ...PREFS }, queue: null });
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);

function clean(raw) { // a half-written, old or hand-edited save must never stop the app
  const s = blank(); if (!raw || typeof raw !== 'object') return s;
  for (const [id, p] of Object.entries(raw.parts || {})) if (p && typeof p === 'object') s.parts[id] = { t: Math.max(0, num(p.t)), done: !!p.done, at: num(p.at), ...(p.quiet && { quiet: true }) };
  for (const [id, at] of Object.entries(raw.list || {})) if (num(at)) s.list[id] = at;
  const p = raw.prefs || {}; if (['off', 'words', 'sounds'].includes(p.cc)) s.prefs.cc = p.cc; if (['s', 'm', 'l'].includes(p.ccSize)) s.prefs.ccSize = p.ccSize;
  if (typeof p.auto === 'boolean') s.prefs.auto = p.auto; if (typeof p.muted === 'boolean') s.prefs.muted = p.muted; s.prefs.vol = Math.min(1, Math.max(0, num(p.vol, .8))); if ([.5, .75, 1, 1.25, 1.5, 2].includes(p.rate)) s.prefs.rate = p.rate;
  const q = raw.queue; if (q && Array.isArray(q.ids)) { const ids = q.ids.filter((i) => PARTS[i]); if (ids.length) s.queue = { ids }; }
  return s;
}
let mem = blank(); export let volatile = false; const subs = new Set();
function read() { if (volatile) return mem; try { const t = localStorage.getItem(KEY); mem = clean(t ? JSON.parse(t) : null); } catch (e) { if (!(e instanceof SyntaxError)) volatile = true; else mem = blank(); } return mem; }
export const get = () => mem;
// Read again before each write, so two open tabs do not wipe each other's progress.
export function change(fn, quiet) { read(); fn(mem); try { if (!volatile) localStorage.setItem(KEY, JSON.stringify(mem)); } catch { volatile = true; } if (!quiet) subs.forEach((f) => f()); }
export const onChange = (f) => subs.add(f);
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { read(); subs.forEach((f) => f()); } });
read();

export const prog = (id) => mem.parts[id] || { t: 0, done: false, at: 0 };
export const isDone = (id) => prog(id).done;
export const seen = (t) => t.parts.every((p) => isDone(p.id));
export const inList = (id) => !!mem.list[id];
export const started = (p) => { const s = prog(p.id); return s.t > 3 && s.t < p.credits; };
export function savePos(p, t) { change((s) => { const o = s.parts[p.id]; s.parts[p.id] = t >= p.credits ? { t: 0, done: true, at: Date.now() } : { t: Math.round(t * 10) / 10, done: !!o?.done, at: Date.now() }; }, true); }

// What to offer for a title: a part in progress, else the first one not seen, else from the top.
export const resumeOf = (t) => [...t.parts].filter(started).sort((a, b) => prog(b.id).at - prog(a.id).at)[0] || t.parts.find((p) => !isDone(p.id)) || t.parts[0];
export function carryOn() {
  const out = [];
  for (const t of TITLES) {
    const going = t.parts.filter(started).sort((a, b) => prog(b.id).at - prog(a.id).at)[0]; if (going) { out.push({ part: going, t: prog(going.id).t, at: prog(going.id).at }); continue; }
    const last = t.parts.filter((p) => isDone(p.id)).sort((a, b) => prog(b.id).at - prog(a.id).at)[0], nx = last && nextPart(last);
    if (nx && !isDone(nx.id) && !prog(last.id).quiet) out.push({ part: nx, t: 0, at: prog(last.id).at, after: last });
  }
  return out.sort((a, b) => b.at - a.at);
}
export function dismiss(id) { const it = carryOn().find((x) => x.part.id === id); if (it) change((s) => { if (it.after) s.parts[it.after.id].quiet = true; else if (s.parts[id].done) s.parts[id].t = 0; else delete s.parts[id]; }); }
export const listed = () => Object.entries(mem.list).filter(([id]) => byId[id]).sort((a, b) => b[1] - a[1]).map(([id]) => byId[id]);
export const snapshot = () => JSON.stringify(mem);
export const restore = (j) => change((s) => Object.assign(s, clean(JSON.parse(j))));
