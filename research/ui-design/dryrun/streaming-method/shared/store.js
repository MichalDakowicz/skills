// What the house remembers. One key in localStorage; two open tabs are merged per episode, newest wins.
import { TITLES } from './catalog.js';
const KEY = 'lamp-street.v1';
const PREFS = { volume: .8, muted: false, captions: true, playNext: false, keys: true, light: 'auto' };
const EPS = new Map(TITLES.flatMap(t => t.eps.map(e => [e.key, { t, e }])));
const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

export let remembers = true; // false when the browser refuses storage
let memory = null;

// keep only what is known and in range: stored data can be old, edited or half written
function clean(raw) {
  const s = { progress: {}, list: {}, prefs: { ...PREFS } };
  for (const [k, p] of Object.entries(obj(raw.progress))) { const x = EPS.get(k); if (x && p && num(p.t, 0, 1e5) && num(p.at, 0, 1e15)) s.progress[k] = { t: Math.min(p.t, x.e.dur), done: p.done === true, off: p.off === true, at: p.at }; }
  for (const [k, p] of Object.entries(obj(raw.list))) if (TITLES.some(t => t.id === k) && p && num(p.at, 0, 1e15)) s.list[k] = { on: p.on === true, at: p.at };
  for (const k of Object.keys(PREFS)) { const v = obj(raw.prefs)[k]; if (typeof v === typeof PREFS[k] && (k !== 'volume' || num(v, 0, 1)) && (k !== 'light' || ['auto', 'day', 'night'].includes(v))) s.prefs[k] = v; }
  return s;
}
function read() {
  let text; try { text = localStorage.getItem(KEY); } catch { remembers = false; }
  if (!text) return clean({});
  try { return clean(obj(JSON.parse(text))); } catch { try { localStorage.setItem(KEY + '.broken', text); } catch { /* full: the broken copy stays where it is until the next write */ } return clean({}); }
}
export let state = read();
const heard = new Set();
export const onChange = f => { heard.add(f); };
const tell = why => heard.forEach(f => f(why));

function write(change) {
  const s = memory ?? read(); change(s); state = s;
  try { localStorage.setItem(KEY, JSON.stringify(s)); memory = null; if (!remembers) { remembers = true; tell('storage'); } } catch { memory = s; if (remembers) { remembers = false; tell('storage'); } }
}
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { state = read(); tell('other-tab'); } });

export const setPref = (k, v) => write(s => { s.prefs[k] = v; });
export const inList = id => !!state.list[id]?.on;
export const setList = (id, on, at = Date.now()) => write(s => { s.list[id] = { on, at }; });
export const listed = () => TITLES.filter(t => inList(t.id)).sort((a, b) => state.list[b.id].at - state.list[a.id].at);

/** Where an episode stands. Under 3 seconds does not count as started; the credits count as finished. */
export const saveAt = (key, t) => { const { e } = EPS.get(key); if (t < 3 && !state.progress[key]) return; write(s => { s.progress[key] = { t, done: t >= e.dur - 9, off: false, at: Date.now() }; }); };
export const progress = key => state.progress[key];

/** The one question a title has to answer: what happens when I press Play? */
export function next(title) {
  const seen = title.eps.map(e => ({ e, p: state.progress[e.key] })).filter(x => x.p).sort((a, b) => b.p.at - a.p.at)[0];
  if (!seen) return { ep: title.eps[0], t: 0, state: 'new' };
  const after = title.eps[seen.e.n];
  if (seen.p.done) return after && !state.progress[after.key]?.done ? { ep: after, t: state.progress[after.key]?.t ?? 0, state: 'lit', at: seen.p.at, off: seen.p.off } : { ep: title.eps[0], t: 0, state: 'done', at: seen.p.at };
  return { ep: seen.e, t: seen.p.t, state: 'lit', at: seen.p.at, off: seen.p.off };
}
export const lit = () => TITLES.map(title => ({ title, ...next(title) })).filter(x => x.state === 'lit' && !x.off).sort((a, b) => b.at - a.at).map(x => x.title);
/** Turn a light off: the second is kept, only the window goes dark. */
export const setOff = (title, off) => write(s => { for (const e of title.eps) if (s.progress[e.key]) s.progress[e.key].off = off; });
export const forget = () => write(s => { s.progress = {}; s.list = {}; });
export const restore = old => write(s => { s.progress = old.progress; s.list = old.list; });
