// What every part of the app needs: the data, the address, what is visible, small helpers.
import { createStore, empty, isOpen, blockers, STATES, PRIOS } from './store.js';
import { sample } from './sample.js';
import { useFiles } from './files.js';
import { matches, daysTo, esc } from './text.js';
import { icon, stateIcon, prioIcon, face, nameOf, stateName } from './parts.js';
import { arrive, leave } from './motion.js';

export const $ = (id) => document.getElementById(id);
const search = new URLSearchParams(location.search);
export const demo = search.has('demo');
export const framed = search.has('frame'); // inside the window on the landing page: takes no focus by itself
const disk = (name) => { try { const s = window[name]; s.getItem('x'); return s; } catch { return null; } };
export const local = disk('localStorage');
useFiles(demo ? 'snag-demo' : 'snag');
export const KEY = demo ? 'snag-demo' : 'snag';
export const store = createStore({ storage: demo ? disk('sessionStorage') : local, key: KEY, seed: demo ? sample : empty });

// how this person likes to look at it. Not part of the data, not in the export
const uiDisk = demo ? disk('sessionStorage') : local;
export const ui = { folded: { done: true, canceled: true }, display: {}, keys: true, last: {}, draft: null, comments: {}, more: false };
try { const u = JSON.parse(uiDisk?.getItem(`${KEY}-ui`)); if (u && typeof u === 'object') Object.assign(ui, u); } catch { /* the defaults are fine */ }
export const saveUi = () => { try { uiDisk?.setItem(`${KEY}-ui`, JSON.stringify(ui)); } catch { /* only comfort is lost */ } };

export const S = () => store.state;
export const me = () => S().meta.team.me;
export const issue = (id) => S().issues[id];
export const numOf = (id) => `${S().meta.team.key}-${id}`;
export const all = () => Object.values(S().issues);
export const people = () => Object.entries(S().people).filter(([, p]) => !p.gone);
export const notesOf = (id) => Object.entries(S().notes).filter(([, n]) => n.issue === id).sort((a, b) => a[1].t - b[1].t);
export const kidsOf = (id) => all().filter((i) => i.parent === id).sort((a, b) => a.order - b.order);
export const isLate = (i) => !!i.due && isOpen(i) && daysTo(i.due) < 0;
export const isBlocked = (i) => isOpen(i) && blockers(S(), i).length > 0;

// ---- the address: #/active?who=mira&due=late&issue=118 ----
const MULTI = ['state', 'prio', 'who', 'label', 'project'];
export const BASES = { active: 'Active', mine: 'My issues', backlog: 'Backlog', all: 'All issues', archive: 'Archive' };
export function parse(hash = location.hash) {
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?');
  const p = new URLSearchParams(query);
  let [kind, id] = path.split('/');
  if (kind === 'view' && S().views[id]) { if (!query) for (const [k, v] of new URLSearchParams(S().views[id].query)) p.set(k, v); }
  else if (kind === 'project' && S().projects[id]) { /* fine */ }
  else if (!BASES[kind] && kind !== 'settings') kind = 'active';
  const base = kind === 'view' ? S().views[id].base : kind === 'project' ? `project/${id}` : kind;
  const r = { path: kind === 'view' || kind === 'project' ? `${kind}/${id}` : kind, kind, id, base, f: {}, q: p.get('q') || '', issue: +p.get('issue') || null };
  for (const k of MULTI) { const v = (p.get(k) || '').split(',').filter(Boolean); if (v.length) r.f[k] = v; }
  if (['late', 'week', 'none', 'set'].includes(p.get('due'))) r.f.due = p.get('due');
  if (p.get('blocked') === '1') r.f.blocked = '1';
  const like = ui.display[r.path] || {};
  const one = (k, list) => [p.get(k), like[k]].find((v) => list.includes(v)) || list[0];
  r.layout = one('layout', ['list', 'board']);
  r.group = one('group', ['state', 'who', 'prio', 'project', 'none']);
  r.sort = one('sort', ['manual', 'prio', 'due', 'updated', 'created']);
  r.given = Object.fromEntries(['layout', 'group', 'sort'].filter((k) => p.has(k)).map((k) => [k, r[k]]));
  return r;
}
export function query(r, withIssue = true) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(r.f)) p.set(k, [].concat(v).join(','));
  if (r.q) p.set('q', r.q);
  for (const [k, v] of Object.entries(r.given || {})) p.set(k, v);
  if (withIssue && r.issue) p.set('issue', r.issue);
  return p.toString().replaceAll('%2C', ',');
}
export const href = (r) => { const q = query(r); return `#/${r.path}${q ? `?${q}` : ''}`; };
export let route = parse();
export const reroute = () => (route = parse());
let render = () => {};
export const onRender = (f) => { render = f; };
export const draw = (why) => render(why);
const depth = () => history.state?.n || 0;
/** change: fields of the route. why: what the eye should see, see app.js. */
export function go(change, { replace = false, why = 'filter' } = {}) {
  const next = typeof change === 'string' ? change : href({ ...route, ...change });
  if (next === location.hash) return;
  history[replace ? 'replaceState' : 'pushState']({ n: depth() + (replace ? 0 : 1), prev: replace ? history.state?.prev : location.hash }, '', next);
  render(why);
}
export const openIssue = (id, opts) => go(route.kind === 'settings' ? `#/all?issue=${id}` : { issue: id }, { why: 'open', ...opts });
export function closeIssue() {
  if (!route.issue) return;
  const list = href({ ...route, issue: null });
  if (depth() && history.state.prev === list) history.back(); else go({ issue: null }, { replace: true, why: 'open' });
}

// ---- what is visible ----
const RECENT = 7 * 864e5;
export function inBase(i, base, board = false) {
  const open = isOpen(i) || (board && i.state === 'done' && Date.now() - i.closed < RECENT);
  if (base === 'archive') return i.archived;
  if (i.archived) return false;
  if (base === 'active') return open && i.state !== 'backlog';
  if (base === 'mine') return open && i.who === me();
  if (base === 'backlog') return i.state === 'backlog';
  return base.startsWith('project/') ? i.project === base.slice(8) : true;
}
export function passes(i, r, skip) {
  const f = r.f, has = (k, v) => k === skip || !f[k] || f[k].includes(v ?? 'none');
  if (!has('state', i.state) || !has('prio', String(i.prio)) || !has('who', i.who) || !has('project', i.project)) return false;
  if (skip !== 'label' && f.label && !f.label.some((l) => (l === 'none' ? !i.labels.length : i.labels.includes(l)))) return false;
  if (f.due === 'late' && !isLate(i)) return false;
  if (f.due === 'week' && !(i.due && isOpen(i) && daysTo(i.due) <= 7)) return false;
  if (f.due === 'none' && i.due) return false;
  if (f.due === 'set' && !i.due) return false;
  if (f.blocked && !isBlocked(i)) return false;
  if (!r.q) return true;
  const s = S();
  return matches(r.q.replace(new RegExp(`\\b${s.meta.team.key}-(\\d+)`, 'gi'), '$1'), i, [i.who && nameOf(s, i.who), i.project && s.projects[i.project].name, ...i.labels.map((l) => s.labels[l].name), ...notesOf(i.id).map(([, n]) => n.text)].filter(Boolean).join(' '));
}
const order = STATES.map(([k]) => k);
const SORT = {
  manual: (a, b) => a.order - b.order,
  prio: (a, b) => (a.prio || 9) - (b.prio || 9) || a.order - b.order,
  due: (a, b) => (a.due || '9').localeCompare(b.due || '9') || a.order - b.order,
  updated: (a, b) => b.updated - a.updated,
  created: (a, b) => b.created - a.created || b.id - a.id,
};
export const visible = (r = route) => all().filter((i) => inBase(i, r.base, r.layout === 'board' && r.group === 'state') && passes(i, r)).sort(SORT[r.sort]);
/** Groups with what an issue gets when it is dropped or written there. Work in progress first; on the board in the order of the work. */
export function groups(r, list) {
  const s = S(), board = r.layout === 'board';
  const make = (id, name, mark, patch, test) => ({ id, name, mark, patch, issues: list.filter(test) });
  if (r.group === 'none') return [make('all', 'All', '', {}, () => true)];
  if (r.group === 'state') {
    const inView = { active: ['todo', 'doing', 'review'], mine: order.slice(0, 4), backlog: ['backlog'] }[r.base] || order;
    const shown = board ? [...inView, ...(['active', 'mine'].includes(r.base) ? ['done'] : [])] : ['doing', 'review', 'todo', 'backlog', 'done', 'canceled'];
    return shown.map((k) => make(k, board && k === 'done' && r.base !== 'all' && !r.base.startsWith('project') && r.base !== 'archive' ? 'Done, last 7 days' : stateName(k), stateIcon(k), { state: k }, (i) => i.state === k))
      .map((g) => (['done', 'canceled'].includes(g.id) && r.sort === 'manual' ? { ...g, issues: [...g.issues].sort((a, b) => b.closed - a.closed) } : g))
      .filter((g) => board ? g.id !== 'canceled' || g.issues.length : g.issues.length);
  }
  const lists = {
    who: () => [...people().sort(([a]) => (a === me() ? -1 : 0)).map(([id, p]) => make(id, p.name, face(s, id), { who: id }, (i) => i.who === id)), make('none', 'Unassigned', face(s, null), { who: null }, (i) => !i.who)],
    prio: () => [1, 2, 3, 4, 0].map((p) => make(String(p), PRIOS[p], prioIcon(p), { prio: p }, (i) => i.prio === p)),
    project: () => [...Object.entries(s.projects).map(([id, p]) => make(id, p.name, icon('box'), { project: id }, (i) => i.project === id)), make('none', 'No project', icon('box'), { project: null }, (i) => !i.project)],
  };
  return lists[r.group]().filter((g) => g.issues.length || (board && r.group !== 'project'));
}
/** A new issue written here should be visible here. */
export function defaults(r = route) {
  const p = {}, f = r.f, one = (k) => f[k]?.length === 1 && f[k][0];
  if (r.base.startsWith('project/')) p.project = r.base.slice(8); else if (one('project') && S().projects[one('project')]) p.project = one('project');
  if (r.base === 'mine') p.who = me(); else if (one('who') && S().people[one('who')]) p.who = one('who');
  if (r.base === 'backlog') p.state = 'backlog'; else if (one('state') && isOpen({ state: one('state') })) p.state = one('state');
  if (one('prio')) p.prio = +one('prio');
  if (one('label') && S().labels[one('label')]) p.labels = [one('label')];
  return p;
}

// ---- telling people ----
export const say = (t) => { $('live').textContent = ''; setTimeout(() => { $('live').textContent = t; }, 30); };
let timer;
export function toast(text, { act, run, loud } = {}) {
  $('toasts').querySelectorAll('.toast').forEach((t) => { leave(t); t.remove(); });
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(text)}</span>${act ? `<button class="b">${esc(act)}</button>` : ''}<button class="b icon" aria-label="Close">${icon('x')}</button>`;
  const shut = () => { if (t.isConnected) { leave(t); t.remove(); } };
  const wait = () => { clearTimeout(timer); if (!loud) timer = setTimeout(shut, 7000); };
  if (act) t.children[1].onclick = () => { shut(); run(); };
  t.lastElementChild.onclick = shut;
  t.onpointerenter = t.onfocusin = () => clearTimeout(timer);
  t.onpointerleave = t.onfocusout = wait;
  $('toasts').append(t);
  arrive(t, 0, 1);
  wait();
  say(text);
}
export function undo(redo) {
  const step = redo ? store.redo() : store.undo();
  toast(step ? `${redo ? 'Done again' : 'Taken back'}: ${step.label.charAt(0).toLowerCase()}${step.label.slice(1)}` : redo ? 'Nothing to do again' : 'Nothing to take back');
}
export async function copy(text, what) {
  try { await navigator.clipboard.writeText(text); toast(`${what} copied`); } catch { toast(`Could not copy. ${what}: ${text}`, { loud: true }); }
}

// ---- dialogs: in by CSS, out by a copy, focus back to where it was ----
let shutAt = 0;
export function show(dialog) {
  if (dialog.open) return;
  dialog.back = document.activeElement;
  dialog.showModal();
}
export function shut(dialog, to) {
  if (!dialog.open) return;
  leave(dialog, () => dialog.close(), to);
  shutAt = performance.now();
  if (dialog.back?.isConnected && dialog.back !== document.body) dialog.back.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => { if (e.detail > 1 && performance.now() - shutAt < 300) { e.preventDefault(); e.stopPropagation(); } }, true); // the second half of a double click
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('cancel', (e) => { if (e.target !== d) return; e.preventDefault(); (d.quit || shut)(d); }));
/** Only for what cannot be taken back. */
export function confirmed(title, text, yes, no) {
  const d = $('ask');
  d.innerHTML = `<h2 id="asktitle">${esc(title)}</h2><p>${esc(text)}</p><div class="acts"><button class="b line" autofocus>${esc(no)}</button><button class="b line danger">${esc(yes)}</button></div>`;
  show(d);
  return new Promise((done) => {
    const end = (v) => { d.quit = null; shut(d); done(v); };
    d.quit = () => end(false);
    const [keep, act] = d.querySelectorAll('button');
    keep.onclick = () => end(false); act.onclick = () => end(true);
  });
}
