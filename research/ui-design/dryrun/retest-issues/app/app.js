// The list, the views around it, keys, dragging. Every change is done at once; motion is played on top (motion.js).
import { $, S, all, ui, saveUi, store, demo, framed, KEY, issue, numOf, me, route, reroute, go, href, parse, query, openIssue, closeIssue, onRender, visible, groups, defaults, BASES, inBase, isLate, isBlocked, toast, undo, copy, show, shut, say, people, passes as passesRoute } from './core.js';
import { STATES, PRIOS, isOpen, uid } from './store.js';
import { icon, stateIcon, prioIcon, face, set, makeRow, drawRow, nameOf, stateName } from './parts.js';
import { esc, matches, branch } from './text.js';
import { menu, listbox, field, FIELDS, menuOpen, menuHas, close } from './menu.js';
import { compose } from './compose.js';
import { drawPanel, toggleFilter, step, flush } from './panel.js';
import { drawSettings, setTheme, theme, markTheme, exportAll, exportCsv, importAll } from './settings.js';
import { arrive, leave, move } from './motion.js';
import { tidy } from './files.js';

const list = $('list'), scroll = $('scroll');
const rows = new Map(); // one element for each issue, for as long as it is seen
const picked = new Set();
let cur = null, writing = null, selecting = false, last = null, inside = false, late = 0;
const phone = matchMedia('(max-width: 760px)'), narrow = matchMedia('(max-width: 1099px)'), touch = matchMedia('(hover: none)');

// ---- drawing ----
const keepFocus = (fn) => { // an element that is moved in the document loses the focus
  const a = document.activeElement, y = scroll.scrollTop;
  fn();
  if (a !== document.activeElement && a?.isConnected && a !== document.body) a.focus({ preventScroll: true });
  if (scroll.scrollTop !== y) scroll.scrollTop = y;
};
function keyed(parent, items, make, update) {
  const have = new Map([...parent.children].map((el) => [el.dataset.k, el]));
  let at = parent.firstElementChild;
  for (const x of items) {
    let el = have.get(String(x.id));
    if (el) have.delete(String(x.id)); else { el = make(x); el.dataset.k = x.id; }
    update(el, x);
    if (el === at) at = at.nextElementSibling; else parent.insertBefore(el, at);
  }
  for (const el of have.values()) if (el.parentNode === parent) el.remove();
}
function newRow(i) {
  let r = rows.get(i.id);
  if (!r) { r = makeRow(); r.className = 'row'; r.querySelectorAll('button').forEach((b) => b.setAttribute('aria-haspopup', 'listbox')); r.querySelectorAll('a, button, input').forEach((x) => { x.tabIndex = -1; }); r.link.draggable = false; rows.set(i.id, r); }
  return r;
}
function newGroup() {
  const g = document.createElement('section');
  g.className = 'group';
  g.innerHTML = `<header><button class="fold"></button><button class="b icon plus" data-do="write">${icon('plus')}</button></header><div class="write" hidden></div><ul></ul>`;
  return g;
}
function drawList() {
  const s = S(), shown = visible(), gs = groups(route, shown);
  const kids = new Map();
  for (const i of all()) if (i.parent) { const k = kids.get(i.parent) || [0, 0]; k[1]++; if (!isOpen(i)) k[0]++; kids.set(i.parent, k); }
  if (!list.querySelector(':scope > .groups')) { list.innerHTML = '<div class="groups"></div><div class="void" hidden></div>'; list.shown = null; }
  const [box, none] = list.children;
  list.className = `${route.layout} by-${route.group}`;
  scroll.classList.toggle('sideways', route.layout === 'board');
  keyed(box, gs, newGroup, (el, g) => {
    const shut = route.layout === 'list' && route.group !== 'none' && ui.folded[g.id] && !route.q;
    el.data = g;
    el.classList.toggle('shut', !!shut);
    el.firstElementChild.dataset.move = `g${g.id}`;
    const [f, p] = el.firstElementChild.children;
    set(f, `${icon('down')}${g.mark}<span class="gn">${esc(g.name)}</span><span class="gc">${g.issues.length}</span>`);
    f.setAttribute('aria-expanded', !shut); f.setAttribute('aria-label', `${g.name}, ${g.issues.length} ${g.issues.length === 1 ? 'issue' : 'issues'}`);
    const can = route.base !== 'archive' && !['done', 'canceled'].includes(g.id);
    p.hidden = !can; p.setAttribute('aria-label', `New issue in ${g.name}`); p.title = `New issue in ${g.name}`;
    drawWrite(el.children[1], writing === g.id && !shut ? g : null);
    keyed(el.lastElementChild, shut ? [] : g.issues, newRow, (r, i) => {
      drawRow(r, s, i, { href: href({ ...route, issue: i.id }), kids: kids.get(i.id), project: route.group !== 'project' && !route.base.startsWith('project/') });
      r.classList.toggle('open', i.id === route.issue);
      r.classList.toggle('picked', picked.has(i.id));
      r.pick.checked = picked.has(i.id);
    });
  });
  box.hidden = !gs.length;
  for (const [id, r] of rows) if (!r.isConnected) rows.delete(id);
  for (const id of picked) if (!rows.has(id)) picked.delete(id);
  list.style.setProperty('--num', `${Math.max(5, `${s.meta.team.key}-${s.meta.team.next}`.length) * 7.1 + 10}px`);
  drawNone(none, gs.length || shown.length);
  if (!rows.has(cur)) cur = [...rows.keys()][0] ?? null;
  setCur(cur);
}
function drawWrite(el, g) {
  if (!g) { if (!el.hidden) { el.hidden = true; el.replaceChildren(); } return; }
  if (!el.hidden) return;
  el.hidden = false;
  el.innerHTML = `${stateIcon(g.patch.state || defaults().state || 'todo')}<input aria-label="Title of the new issue in ${esc(g.name)}" placeholder="What needs doing?" maxlength="300" autocomplete="off" enterkeyhint="done"><span class="tip"><kbd>Enter</kbd> creates, <kbd>Esc</kbd> closes</span>`;
}
function drawNone(el, some) {
  el.hidden = !!some;
  if (some) { el.shown = null; el.replaceChildren(); return; }
  const filtered = route.q || Object.keys(route.f).length;
  const words = {
    active: ['Nothing is in the works', 'Pick something from the backlog, or write down what comes next.'],
    mine: ['Nothing is waiting for you', 'Issues that are given to you stand here until they are done.'],
    backlog: ['The backlog is empty', 'What is not for now goes here: write it down and forget it until you plan.'],
    archive: ['Nothing in the archive', 'Done and out of the way, but still found by the search.'],
    all: ['No issues yet', ''],
  }[route.base] || ['Nothing in this project yet', 'Write the first issue, it goes into this project by itself.'];
  if (store.locked) set(el, '<h2>Your issues are still here</h2><p>They cannot be shown. The line above says what can be done.</p>');
  else if (!all().length) set(el, `<form class="first" data-first><h2>What needs doing?</h2><p>One line is enough. It gets a number, and the rest can wait.</p><div class="line"><input aria-label="Title of the first issue" placeholder="Export fails when the title has a comma" maxlength="300" autocomplete="off" enterkeyhint="done"><button class="b main">Create issue <kbd>Enter</kbd></button></div><p class="alt">Issues stay in this browser. To look around first, <a href="?demo">open a sample</a>.</p></form>`);
  else if (filtered) set(el, `<h2>${route.q ? `Nothing matches "${esc(route.q)}"` : 'Nothing matches these filters'}</h2><p>${Object.keys(route.f).length ? `${route.q ? 'Filters are on as well. ' : ''}` : ''}In ${esc(viewName(route))}.</p><div><button class="b line" data-do="clear">Clear ${route.q ? 'the search' : 'the filters'}</button>${route.base !== 'all' && route.q ? '<button class="b line" data-do="everywhere">Search all issues</button>' : ''}${route.q ? `<button class="b line" data-do="createq">Create "${esc(route.q.slice(0, 40))}"</button>` : ''}</div>`);
  else set(el, `<h2>${words[0]}</h2><p>${words[1]}</p>${route.base !== 'archive' ? '<div><button class="b line" data-do="new">New issue <kbd>C</kbd></button></div>' : ''}`);
}
const viewName = (r) => (r.kind === 'view' ? S().views[r.id].name : r.kind === 'project' ? S().projects[r.id].name : r.kind === 'settings' ? 'Settings' : BASES[r.kind]);

function drawSide() {
  const s = S(), nav = $('nav');
  const count = (base) => all().filter((i) => inBase(i, base) && isOpen(i)).length;
  const parts = [
    ['', [['active', 'Active', 'zap', count('active')], ['mine', 'My issues', 'user', count('mine')], ['backlog', 'Backlog', 'inbox', count('backlog')], ['all', 'All issues', 'stack', ''], ['archive', 'Archive', 'archive', '']]],
    ['Projects', Object.entries(s.projects).map(([id, p]) => [`project/${id}`, p.name, 'box', count(`project/${id}`)])],
    ['Views', Object.entries(s.views).map(([id, v]) => [`view/${id}`, v.name, 'save', all().filter((i) => inBase(i, v.base) && isOpen(i) && passesSaved(i, id)).length])],
  ];
  if (nav.childElementCount !== 3) nav.innerHTML = parts.map(([n]) => `<div class="part">${n ? `<h2>${n}</h2>` : ''}<ul></ul></div>`).join('');
  parts.forEach(([, items], k) => {
    const box = nav.children[k];
    box.hidden = !items.length;
    keyed(box.lastElementChild, items.map(([id, name, ic, n]) => ({ id, name, ic, n })), () => { const li = document.createElement('li'); li.innerHTML = '<a></a>'; return li; }, (li, x) => {
      const a = li.firstElementChild, on = route.path === x.id;
      if (a.firstChild?.dataset?.move) a.mark = a.firstChild;
      const html = `${icon(x.ic)}<span class="t">${esc(x.name)}</span><span class="c">${x.n || ''}</span>`;
      if (a.shown !== html) { a.innerHTML = html; a.shown = html; a.mark = null; }
      a.href = `#/${x.id}`;
      if (on) { a.setAttribute('aria-current', 'page'); if (!a.querySelector('i')) a.insertAdjacentHTML('afterbegin', '<i data-move="nav"></i>'); } else { a.removeAttribute('aria-current'); a.querySelector('i')?.remove(); }
      if (k === 2 && !li.children[1]) li.insertAdjacentHTML('beforeend', `<button class="ib" data-view="${x.id.slice(5)}" aria-label="Rename or delete ${esc(x.name)}" aria-haspopup="listbox">${icon('dots')}</button>`);
    });
  });
  set($('sidefoot'), `<a class="b" href="#/settings"${route.kind === 'settings' ? ' aria-current="page"' : ''}>${icon('gear')}Settings</a><button class="b icon" data-do="help" aria-label="Keys" title="Keys (?)">${icon('keys')}</button>`);
}
const saved = new Map();
function passesSaved(i, id) { const v = S().views[id], k = `${v.base}?${v.query}`; if (!saved.has(k)) saved.set(k, parse(`#/${v.base}?${v.query}`)); return passesRoute(i, saved.get(k)); }

function drawHead() {
  const n = route.kind === 'settings' ? '' : visible().length;
  document.title = `${route.issue && issue(route.issue) ? `${numOf(route.issue)} ${issue(route.issue).title}` : viewName(route)} · ${S().meta.team.name}`;
  set($('title'), `${esc(viewName(route))}${n ? ` <span>${n}</span>` : ''}`);
  $('tools').hidden = route.kind === 'settings' || !all().length;
  const f = Object.keys(route.f).length;
  set($('filter'), `${icon('filter')}<span>Filter</span>${f ? `<b>${f}</b>` : ''}`);
  const changed = route.group !== 'state' || route.sort !== 'manual';
  set($('display'), `${icon('sliders')}<span>${changed ? [route.group !== 'state' && { who: 'By person', prio: 'By priority', project: 'By project', none: 'No groups' }[route.group], route.sort !== 'manual' && SORTS[route.sort].toLowerCase()].filter(Boolean).join(', ') : 'Display'}</span>`);
  const seg = $('layout');
  if (!seg.childElementCount) seg.innerHTML = `<button data-layout="list" aria-label="List" title="List (B)">${icon('list')}</button><button data-layout="board" aria-label="Board" title="Board (B)">${icon('board')}</button>`;
  for (const b of seg.children) { const on = b.dataset.layout === route.layout; b.setAttribute('aria-pressed', on); if (on) b.append(seg.querySelector('[data-move]') || Object.assign(document.createElement('i'), { })); }
  seg.querySelector('i').dataset.move = 'layout';
  if ($('q').value !== route.q && document.activeElement !== $('q')) $('q').value = route.q;
  document.querySelector('.find').classList.toggle('has', !!route.q);
}
const NAMES = { state: (v) => stateName(v), prio: (v) => PRIOS[v], who: (v) => (v === 'none' ? 'Unassigned' : nameOf(S(), v)), project: (v) => (v === 'none' ? 'No project' : S().projects[v]?.name || 'gone'), label: (v) => (v === 'none' ? 'No labels' : S().labels[v]?.name || 'gone'), due: (v) => ({ late: 'Late', week: 'Due within a week', none: 'No date', set: 'With a date' })[v], blocked: () => 'Blocked' };
const SORTS = { manual: 'Own order', prio: 'Priority first', due: 'Due first', updated: 'Changed last', created: 'Newest first' };
function drawChips() {
  const list = Object.entries(route.f).flatMap(([k, v]) => [].concat(v).map((x) => [k, x]));
  const v = route.kind === 'view' && S().views[route.id], now = query({ f: route.f, q: route.q }, false), was = v && query(parse(`#/${v.base}?${v.query}`), false);
  $('chips').hidden = route.kind === 'settings' || (!list.length && !route.q && !(v && now !== was));
  set($('chips'), list.map(([k, x]) => `<button class="chip" data-move="c${k}${esc(x)}" data-k="${k}" data-v="${esc(x)}" aria-label="Remove filter ${esc(NAMES[k](x))}"><span>${esc(NAMES[k](x))}</span>${icon('x')}</button>`).join('')
    + `<span class="sp"></span>${list.length || route.q ? '<button class="b" data-do="clear">Clear</button>' : ''}${v ? (now !== was ? '<button class="b line" data-do="updateview">Update view</button>' : '') : list.length || route.q ? '<button class="b line" data-do="saveview">Save as view</button>' : ''}`);
}
function drawBulk() {
  const n = picked.size, bar = $('bulk'), on = n > 0 || selecting;
  list.classList.toggle('picking', on);
  if (on) set(bar, `<b>${n} selected</b>${n ? `<button class="b" data-b="state" title="State (S)">State</button><button class="b" data-b="prio" title="Priority (P)">Priority</button><button class="b" data-b="who" title="Person (A)">Person</button><button class="b" data-b="labels" title="Labels (L)">Labels</button><button class="b" data-b="more" aria-haspopup="listbox">More</button>` : '<span>Tap the issues</span>'}<button class="b icon" data-b="none" aria-label="Clear the selection" title="Clear (Esc)">${icon('x')}</button>`);
  if (on && bar.hidden) { bar.hidden = false; arrive(bar, 0, 1); }
  if (!on && !bar.hidden) leave(bar, () => { bar.hidden = true; });
}
function drawStatus() {
  const open = all().filter((i) => isOpen(i) && !i.archived), n = (f) => open.filter(f).length;
  const l = n(isLate), b = n(isBlocked);
  const line = (k, v, t, c) => `<button data-stat="${k}" data-v="${v}" class="${c ? 'sig' : ''}" ${c ? '' : 'aria-disabled="true"'}>${t}</button>`;
  const where = { full: ['Not saved: the storage of this browser is full', 1], blocked: ['Not saved: this browser blocks storage', 1], broken: ['Not saved', 1], newer: ['Not saved', 1] }[store.problem] || [demo ? 'Sample, gone when you close the tab' : 'Saved in this browser'];
  set($('status'), `<span>${n(() => true)} open</span><span>${n((i) => i.state === 'doing')} in progress</span>${line('due', 'late', l ? `${l} late` : 'nothing late', l)}${line('blocked', '1', b ? `${b} blocked` : 'nothing blocked', b)}<span class="sp"></span><span class="${where[1] ? 'sig' : ''}">${where[0]}</span><span class="hint"><kbd>Ctrl K</kbd> go anywhere</span><span class="hint"><kbd>?</kbd> keys</span>`);
  const text = { full: 'The storage of this browser is full. What you change now is lost when the page closes. Export a file, then remove pictures or old issues.', blocked: 'This browser does not let Snag save anything, for example in a private window. Everything is gone when the page closes. Export a file before that.', broken: 'The issues in this browser cannot be read. They are not deleted: download what is there, or start with nothing.', newer: 'These issues were written by a newer version of Snag. Load this page again to get it. Nothing is changed until then.' }[store.problem];
  $('notice').hidden = !text;
  set($('notice'), text ? `<p>${text}</p>${{ full: '<button class="b line" data-do="export">Export file</button>', blocked: '<button class="b line" data-do="export">Export file</button>', broken: '<button class="b line" data-do="raw">Download what is there</button><button class="b line danger" data-do="restart">Start with nothing</button>', newer: '' }[store.problem]}` : '');
}
function drawTheme() { const t = theme(); set($('theme'), icon({ system: 'half', light: 'sun', dark: 'moon' }[t])); $('theme').setAttribute('aria-label', `Colours: ${t}`); $('theme').title = `Colours: ${t}`; }

const places = {}, viewOrder = () => [...$('nav').querySelectorAll('a')].map((a) => a.getAttribute('href').slice(2)).concat('settings');
let shown = null;
/** why: data (something changed: it travels), view, filter, open (an issue), keys and type (nothing moves). */
function render(why = 'data') {
  clearTimeout(late);
  const old = shown;
  reroute();
  shown = route;
  saved.clear();
  const newView = !old || old.path !== route.path, settings = route.kind === 'settings';
  if (newView) { if (old) places[old.path] = scroll.scrollTop; writing = null; picked.clear(); selecting = false; }
  document.body.classList.toggle('set', settings);
  document.body.classList.toggle('has-issue', !!route.issue);
  if (newView) { move($('side'), drawSide); drawHead(); } else { move($('side'), drawSide); move($('head'), drawHead); }
  if (why === 'filter' || why === 'data') move($('chips'), drawChips); else drawChips();
  if (settings) { if (newView) rows.clear(); drawSettings(newView); } else {
    if (newView && list.querySelector('.settings')) { list.innerHTML = ''; }
    if (why === 'data' && !newView) move(scroll, () => keepFocus(drawList)); else keepFocus(drawList);
  }
  if (newView) {
    const o = viewOrder(), side = old ? Math.sign(o.indexOf(route.path) - o.indexOf(old.path)) : 0;
    scroll.scrollTop = why === 'back' ? places[route.path] || 0 : 0;
    if (old) { arrive(list, 0, side); arrive($('title').firstChild.parentNode, 0, side / 2); $('title').focus({ preventScroll: true }); }
    shutSide();
  } else if (why === 'filter' || why === 'layout') arrive(list);
  drawBulk(); drawStatus(); drawTheme();
  panel(old, why);
}
function panel(old, why) {
  const p = $('panel'), was = !!old?.issue, is = !!route.issue;
  const over = !matchMedia('(min-width: 1280px)').matches; // it lies on the list, on the phone it is the page
  if (was && !is) {
    const id = old.issue, focus = p.contains(document.activeElement) || document.activeElement === document.body || phone.matches;
    if (over) leave(p, () => { document.body.classList.remove('has-issue'); drawPanel(why); }, 'right'); else drawPanel(why);
    if (focus) (rows.get(id)?.link || $('title')).focus({ preventScroll: true });
    if (rows.has(id)) setCur(id);
  } else {
    drawPanel(why);
    if (is && !was && over && old) arrive(p, 'right');
    if (is && !was && phone.matches) p.querySelector('.in')?.focus({ preventScroll: true });
    if (is && rows.has(route.issue)) { setCur(route.issue); if (why === 'keys') rows.get(route.issue).scrollIntoView({ block: 'nearest' }); }
  }
  $('main').inert = is && phone.matches;
}
onRender(render);
addEventListener('popstate', () => { closeAll(); render('back'); });
store.listen((why) => {
  if (why === 'other tab') { render('data'); return; }
  if (quiet) { render('keys'); return; }
  const vanish = [...rows].filter(([id, r]) => r.isConnected && issue(id) && !isOpen(issue(id)) && !r.classList.contains('done') && !visible().some((i) => i.id === id));
  if (!vanish.length) { render('data'); after(); return; }
  for (const [id, r] of vanish) drawRow(r, S(), issue(id), { href: r.link.getAttribute('href') }); // the tick is seen first, then the row goes
  late = setTimeout(() => { render('data'); after(); }, 150);
});
let quiet = false;
/** A row that had the focus and is gone hands it to the next one. */
let focusRow = -1;
document.addEventListener('focusin', (e) => { const r = e.target.closest?.('#list .row'); focusRow = r ? [...rows.values()].indexOf(r) : -1; if (r) order().forEach((x, k) => { if (x === r) focusRow = k; }); });
function after() { if (document.activeElement === document.body && focusRow >= 0) { const o = order(); o[Math.min(focusRow, o.length - 1)]?.link.focus({ preventScroll: true }); } }
addEventListener('storage', (e) => { if (e.key === KEY) store.reload(); if (e.key === 'snag-theme') { setTheme(e.newValue || 'system'); drawTheme(); } });

// ---- the current row: one mark for mouse and keys ----
const order = () => [...list.querySelectorAll('.row:not([inert] *)')];
function setCur(id, focus) {
  const old = rows.get(cur), r = rows.get(id);
  if (old && old !== r) { old.classList.remove('cur'); old.querySelectorAll('a, button, input').forEach((x) => { x.tabIndex = -1; }); }
  cur = id;
  if (!r) return;
  if (r.link.tabIndex) r.querySelectorAll('a, button, input').forEach((x) => { x.tabIndex = 0; });
  r.classList.toggle('cur', inside || r.contains(document.activeElement) || !!focus);
  if (focus) { r.link.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
list.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; inside = true; const r = e.target.closest('.row'); if (r && (+r.dataset.id !== cur || !r.classList.contains('cur')) && !menuOpen()) setCur(+r.dataset.id); });
list.addEventListener('pointerleave', () => { inside = false; const r = rows.get(cur); if (r && !r.contains(document.activeElement) && !menuOpen()) r.classList.remove('cur'); });
list.addEventListener('focusin', (e) => { const r = e.target.closest('.row'); if (r) setCur(+r.dataset.id); });
list.addEventListener('focusout', (e) => { const r = e.target.closest('.row'); if (r && !inside && !r.contains(e.relatedTarget) && !menuHas(e.relatedTarget)) r.classList.remove('cur'); });
function moveCur(n) {
  const o = order(); if (!o.length) return;
  const at = o.indexOf(rows.get(cur)), start = list.contains(document.activeElement) || inside || route.issue;
  const to = o[start ? Math.max(0, Math.min(o.length - 1, at + n)) : Math.max(0, at)];
  setCur(+to.dataset.id, true);
  if (route.issue && !phone.matches) openIssue(+to.dataset.id, { replace: true, why: 'keys' });
}
function sideCur(n) { // on the board: the same height in the next column
  const r = rows.get(cur); if (!r) return;
  const cols = [...list.querySelectorAll('.group')].filter((g) => g.querySelector('.row')), k = cols.indexOf(r.closest('.group')) + n;
  if (cols[k]) { const l = [...cols[k].querySelectorAll('.row')]; setCur(+l[Math.min([...r.parentNode.children].indexOf(r), l.length - 1)].dataset.id, true); }
}

// ---- actions: one table for keys, menus, palette and help ----
const target = () => (picked.size ? [...picked] : route.issue && !list.contains(document.activeElement) ? [route.issue] : cur && (inside || list.contains(document.activeElement) || menuOpen()) ? [cur] : route.issue ? [route.issue] : []);
const many = (ids) => (ids.length === 1 ? numOf(ids[0]) : `${ids.length} issues`);
function shared(ids) { // what all of them have in common, for the tick in a menu
  const l = ids.map(issue).filter(Boolean), r = { labels: [], blocked: [] };
  for (const k of ['state', 'prio', 'who', 'project', 'due', 'parent']) r[k] = l.every((i) => i[k] === l[0]?.[k]) ? l[0]?.[k] : undefined;
  r.labels = (l[0]?.labels || []).filter((x) => l.every((i) => i.labels.includes(x)));
  r.blocked = (l[0]?.blocked || []).filter((x) => l.every((i) => i.blocked.includes(x)));
  return r;
}
function change(ids, name, anchor) {
  if (!ids.length) return;
  const a = anchor || (ids.length === 1 && !picked.size ? (route.issue === ids[0] && !list.contains(document.activeElement) && !inside ? $('detail').querySelector(`[data-f=${name}]`) : rows.get(ids[0])?.querySelector(`[data-act=${name}]`) || rows.get(ids[0])?.link) : $('bulk').querySelector(`[data-b=${name}]`) || $('bulk'));
  field(a || $('title'), name, () => shared(ids), (p) => {
    const was = shared(ids);
    store.update(ids, Array.isArray(p[name]) ? (i) => ({ [name]: [...new Set([...i[name].filter((x) => p[name].includes(x) || !was[name].includes(x)), ...p[name].filter((x) => !was[name].includes(x))])] }) : p, `${FIELDS[name]} of ${many(ids)} changed`);
    if (ids.length > 1 && !Array.isArray(p[name])) toast(`${FIELDS[name]} of ${many(ids)} changed`, { act: 'Take back', run: () => undo() });
  }, { ids, back: rows.get(ids[0])?.contains(document.activeElement) ? document.activeElement : undefined });
}
function neighbour(ids) { const o = order().map((r) => +r.dataset.id), k = Math.max(...ids.map((i) => o.indexOf(i))); return o[k + 1] ?? o.slice(0, k).reverse().find((x) => !ids.includes(x)); }
function away(ids, run, text) {
  const next = neighbour(ids), focus = list.contains(document.activeElement) || route.issue;
  if (ids.includes(route.issue)) closeIssue();
  run(); picked.clear(); selecting = false; drawBulk();
  if (focus && next) setTimeout(() => rows.get(next)?.isConnected && setCur(next, true));
  toast(text, { act: 'Take back', run: () => { undo(); if (rows.has(ids[0])) setCur(ids[0], true); } });
}
const archived = (ids) => ids.every((i) => issue(i)?.archived);
function shift(ids, n) {
  const g = rows.get(ids[0])?.closest('.group')?.data; if (!g) return;
  const l = g.issues.map((i) => i.id), at = l.indexOf(ids[0]), to = at + n;
  if (to < 0 || to >= l.length) { say('Already at the end'); return; }
  if (route.sort !== 'manual') { toast('The list is sorted. Choose "Own order" to move things by hand.', { act: 'Own order', run: () => setDisplay({ sort: 'manual' }) }); return; }
  store.place([ids[0]], n > 0 ? l[to] : l[to - 1], n > 0 ? l[to + 1] : l[to]);
  setCur(ids[0], true);
}
const ACT = [
  { id: 'new', name: 'New issue', key: 'C', mark: 'plus', run: () => compose() },
  { id: 'open', name: 'Open', key: 'Enter', on: 1, mark: 'right', run: (ids) => openIssue(ids[0]) },
  ...[['state', 'S', 'half'], ['prio', 'P', 'up'], ['who', 'A', 'user'], ['labels', 'L', 'tag'], ['due', 'D', 'calendar'], ['project', 'Shift P', 'box']].map(([f, key, mark]) => ({ id: f, name: `${FIELDS[f]}…`, key, mark, on: 2, field: 1, run: (ids, a) => change(ids, f, a) })),
  { id: 'mine', name: 'Give it to me', key: 'I', mark: 'user', on: 2, run: (ids) => store.update(ids, { who: me() }, `${many(ids)} given to you`) },
  { id: 'pick', name: 'Select', key: 'X', mark: 'check', on: 2, run: (ids) => pick(cur ?? ids[0]) },
  { id: 'kid', name: 'Add a sub-issue', mark: 'tree', on: 1, run: (ids) => compose({ parent: ids[0], project: issue(ids[0]).project }) },
  { id: 'num', name: 'Copy number', mark: 'hash', on: 1, run: (ids) => copy(numOf(ids[0]), 'Number') },
  { id: 'link', name: 'Copy link', mark: 'link', on: 1, run: (ids) => copy(`${location.href.split('#')[0]}#/all?issue=${ids[0]}`, 'Link') },
  { id: 'branch', name: 'Copy branch name', key: 'Ctrl Shift .', mark: 'branch', on: 1, run: (ids) => copy(branch(S().meta.team.key, issue(ids[0])), 'Branch name') },
  { id: 'dup', name: 'Duplicate', mark: 'copy', on: 1, run: (ids) => { const i = issue(ids[0]); const id = store.add({ ...i, title: i.title, state: isOpen(i) ? i.state : 'todo', files: [...i.files] }); toast(`${numOf(id)} is a copy of ${numOf(i.id)}`, { act: 'Open', run: () => openIssue(id) }); } },
  { id: 'up', name: 'Move up', key: 'Alt ↑', mark: 'up', on: 1, run: (ids) => shift(ids, -1) },
  { id: 'down', name: 'Move down', key: 'Alt ↓', mark: 'down', on: 1, run: (ids) => shift(ids, 1) },
  { id: 'archive', name: 'Archive', key: 'E', mark: 'archive', on: 2, label: (ids) => (archived(ids) ? 'Take out of the archive' : 'Archive'), run: (ids) => { const back = archived(ids); away(ids, () => store.update(ids, { archived: !back }, `${many(ids)} ${back ? 'taken out of the archive' : 'archived'}`), `${many(ids)} ${back ? 'taken out of the archive' : 'archived'}`); } },
  { id: 'delete', name: 'Delete', key: 'Del', mark: 'trash', on: 2, danger: true, run: (ids) => away(ids, () => store.remove(ids), `${many(ids)} deleted`) },
  { id: 'find', name: 'Search this list', key: '/', mark: 'search', run: () => { if (route.kind === 'settings') go('#/all', { why: 'view' }); $('q').focus(); $('q').select(); } },
  { id: 'filter', name: 'Filter', key: 'F', mark: 'filter', run: (_, a) => filterMenu(a || $('filter')) },
  { id: 'layout', name: 'List or board', key: 'B', mark: 'board', run: () => setDisplay({ layout: route.layout === 'list' ? 'board' : 'list' }) },
  { id: 'palette', name: 'Go anywhere', key: 'Ctrl K', mark: 'search', run: palette },
  { id: 'undo', name: 'Take back', key: 'Ctrl Z', mark: 'undo', run: () => undo() },
  { id: 'redo', name: 'Do it again', key: 'Ctrl Shift Z', mark: 'undo', run: () => undo(true) },
  { id: 'help', name: 'All keys', key: '?', mark: 'keys', run: help },
];
const act = (id) => ACT.find((a) => a.id === id);
function issueMenu(ids, anchor, back) {
  const on = ACT.filter((a) => a.on && (ids.length === 1 || a.on === 2) && !(['up', 'down'].includes(a.id) && !rows.has(ids[0])));
  const part = (a) => (a.danger ? ' ' : a.field || a.id === 'mine' ? 'Change' : 'Issue');
  // the fields open from the same place, so the menu does not have to be found again
  menu(anchor, { label: many(ids), back, items: () => [...on.filter((a) => a.field || a.id === 'mine'), ...on.filter((a) => !a.field && a.id !== 'mine')].map((a) => ({ label: a.label?.(ids) || a.name, mark: icon(a.mark), hint: a.key, danger: a.danger, group: ids.length > 1 && !a.danger ? undefined : part(a), run: () => a.run(ids, a.field ? anchorFor(anchor, back) : undefined) })) });
}
const anchorFor = (anchor, back) => (anchor instanceof Element ? anchor : back);
document.addEventListener('issue-menu', (e) => issueMenu(e.detail.ids, e.detail.anchor));
document.addEventListener('themed', drawTheme);

// ---- filter, display, saved views ----
function filterMenu(anchor) {
  const s = S(), on = (k, v) => ({ on: route.f[k] === v || route.f[k]?.includes?.(v) || false, run: () => toggleFilter(k, v) });
  menu(anchor, { label: 'Filter', placeholder: 'Person, label, project …', search: true, keep: true, items: () => [
    ...people().map(([id, p]) => ({ group: 'Person', label: p.name, note: id === me() ? 'you' : '', mark: face(s, id), ...on('who', id) })), { group: 'Person', label: 'Unassigned', mark: face(s, null), ...on('who', 'none') },
    { group: 'Needs someone', label: 'Late', mark: icon('calendar'), ...on('due', 'late') }, { group: 'Needs someone', label: 'Due within a week', mark: icon('calendar'), ...on('due', 'week') }, { group: 'Needs someone', label: 'Blocked', mark: icon('stop'), ...on('blocked', '1') }, { group: 'Needs someone', label: 'No date', mark: icon('calendar'), ...on('due', 'none') },
    ...[1, 2, 3, 4, 0].map((p) => ({ group: 'Priority', label: PRIOS[p], mark: prioIcon(p), ...on('prio', String(p)) })),
    ...Object.entries(s.labels).map(([id, l]) => ({ group: 'Label', label: l.name, mark: `<span class="dot ${l.color}"></span>`, ...on('label', id) })),
    ...Object.entries(s.projects).map(([id, p]) => ({ group: 'Project', label: p.name, mark: icon('box'), ...on('project', id) })), { group: 'Project', label: 'No project', mark: icon('box'), ...on('project', 'none') },
    ...STATES.map(([k, n]) => ({ group: 'State', label: n, mark: stateIcon(k), ...on('state', k) })),
  ] });
}
function setDisplay(p) {
  ui.display[route.path] = { layout: route.layout, group: route.group, sort: route.sort, ...p }; saveUi();
  go({ given: { ...route.given, ...p } }, { why: 'layout' });
}
function displayMenu(anchor) {
  menu(anchor, { label: 'Display', keep: true, search: false, items: () => [
    ...Object.entries({ state: 'State', who: 'Person', prio: 'Priority', project: 'Project', none: 'No groups' }).map(([k, n]) => ({ group: 'Group by', label: n, on: route.group === k, run: () => setDisplay({ group: k }) })),
    ...Object.entries(SORTS).map(([k, n]) => ({ group: 'Sort', label: n, on: route.sort === k, run: () => setDisplay({ sort: k }) })),
    { group: 'Several at once', label: 'Select issues', last: true, run: () => { selecting = true; drawBulk(); } },
  ] });
}
function nameBox(title, value, done) {
  const d = $('ask');
  d.innerHTML = `<form method="dialog"><h2 id="asktitle">${esc(title)}</h2><label class="sr" for="askname">Name</label><input id="askname" class="field" maxlength="60" autocomplete="off" value="${esc(value)}"><div class="acts"><button type="button" class="b line">Cancel</button><button class="b main">Save view</button></div></form>`;
  d.quit = null; show(d);
  const i = $('askname'); i.focus(); i.select();
  d.querySelector('button').onclick = () => shut(d);
  d.firstElementChild.onsubmit = (e) => { e.preventDefault(); if (!i.value.trim()) { i.focus(); return; } shut(d); done(i.value.trim()); };
}
const DO = {
  new: () => compose(), filter: filterMenu, display: displayMenu, help, side: openSide,
  write: (b) => { const g = b.closest('.group').data.id; if (ui.folded[g]) delete ui.folded[g]; writing = writing === g ? null : g; render('data'); list.querySelector('.write:not([hidden]) input')?.focus(); },
  clear: () => { $('q').value = ''; go({ f: {}, q: '' }); },
  everywhere: () => go(`#/all?q=${encodeURIComponent(route.q)}`, { why: 'view' }),
  createq: () => { const t = route.q; $('q').value = ''; go({ q: '' }, { replace: true }); compose({ title: t }); },
  saveview: () => nameBox('Name of this view', '', (name) => { const id = uid(); store.change('View saved', ({ put }) => put('views', id, { name, base: route.base, query: query(route, false) })); go(`#/view/${id}`, { why: 'view' }); }),
  updateview: () => { store.change('View changed', ({ put }) => put('views', route.id, { query: query(route, false) })); go(`#/view/${route.id}`, { replace: true, why: 'keys' }); toast('View updated'); },
  export: exportAll,
  raw: () => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([store.raw || ''])), download: 'snag-unreadable.txt' }); a.click(); },
  restart: async () => { const { fresh } = await import('./settings.js'); await fresh(); render('view'); },
};

// ---- palette and help ----
function palette() {
  const d = $('palette'), ids = target();
  if (d.open) return;
  d.innerHTML = '<div class="box" id="pal"></div>';
  show(d);
  listbox($('pal'), {
    search: true, label: 'Search and commands', placeholder: 'Find an issue, a view or a command', onpick: () => shut(d),
    items: (q) => {
      const s = S();
      const hits = all().filter((i) => (q ? matches(q.replace(new RegExp(`^${s.meta.team.key}-`, 'i'), ''), i) : isOpen(i))).sort((a, b) => (String(b.id) === q) - (String(a.id) === q) || isOpen(b) - isOpen(a) || b.updated - a.updated).slice(0, q ? 12 : 5).map((i) => ({ any: true, group: q ? 'Issues' : 'Changed last', label: i.title, note: numOf(i.id), mark: stateIcon(i.state), run: () => openIssue(i.id) }));
      const word = q.toLowerCase(), has = (n) => !q || n.toLowerCase().includes(word);
      const views = [...$('nav').querySelectorAll('a')].map((a) => ({ any: true, group: 'Go to', label: a.querySelector('.t').textContent, mark: icon('right'), run: () => go(a.getAttribute('href'), { why: 'view' }) })).concat({ any: true, group: 'Go to', label: 'Settings', mark: icon('gear'), run: () => go('#/settings', { why: 'view' }) });
      const acts = ACT.filter((a) => a.id !== 'palette' && a.id !== 'open' && (!a.on || (ids.length && (ids.length === 1 || a.on === 2)))).map((a) => ({ any: true, group: ids.length ? `Commands, ${many(ids)}` : 'Commands', label: a.name, hint: a.key, mark: icon(a.mark), run: () => a.run(ids) }))
        .concat([['Colours: light', 'sun', () => to('light')], ['Colours: dark', 'moon', () => to('dark')], ['Colours: as the system', 'half', () => to('system')], ['Export everything as a file', 'archive', exportAll], ['Export a CSV table', 'archive', exportCsv], ['Import a file', 'archive', importAll]].map(([label, m, run]) => ({ any: true, group: 'Commands', label, mark: icon(m), run })));
      const cmd = [...acts, ...views].filter((x) => has(x.label));
      return q && cmd.some((x) => x.label.toLowerCase().startsWith(word)) ? [...cmd, ...hits] : [...hits, ...cmd];
    },
  });
}
$('palette').addEventListener('click', (e) => { if (e.target === $('palette')) shut($('palette')); });
function help() {
  const d = $('help'); if (d.open) return;
  const k = (key) => key.split(' ').map((x) => `<kbd>${x}</kbd>`).join(' ');
  const row = (a) => `<div><dt>${esc(a.name.replace('…', ''))}</dt><dd>${k(a.key)}</dd></div>`;
  const keys = ACT.filter((a) => a.key);
  d.innerHTML = `<header><h2 id="helptitle">Keys</h2><button class="b icon" aria-label="Close" autofocus>${icon('x')}</button></header><div class="cols"><section><h3>Anywhere</h3><dl>${keys.filter((a) => !a.on).map(row).join('')}</dl></section><section><h3>On an issue, or on several</h3><dl>${keys.filter((a) => a.on).map(row).join('')}<div><dt>Up and down</dt><dd>${k('↑ ↓')} or ${k('K J')}</dd></div><div><dt>Next column of the board</dt><dd>${k('← →')}</dd></div><div><dt>Close, clear</dt><dd>${k('Esc')}</dd></div></dl></section></div><p>Single letters can be switched off in the settings.</p>`;
  d.querySelector('button').onclick = () => shut(d);
  show(d);
}
$('help').addEventListener('click', (e) => { if (e.target === $('help')) shut($('help')); });

// ---- the side area as a drawer ----
const side = $('side');
function openSide() { if (!narrow.matches) return; side.popover = 'auto'; side.showPopover(); arrive(side, 'left'); $('burger').setAttribute('aria-expanded', 'true'); }
function shutSide() { if (side.popover && side.matches(':popover-open')) side.hidePopover(); }
side.addEventListener('beforetoggle', (e) => { if (e.newState === 'closed') { leave(side, null, 'left'); $('burger').setAttribute('aria-expanded', 'false'); } });
narrow.addEventListener('change', () => { if (!narrow.matches) { shutSide(); side.removeAttribute('popover'); } });
if (narrow.matches) side.popover = 'auto';
matchMedia('(max-width: 1599px)').addEventListener('change', () => render('keys'));
phone.addEventListener('change', () => render('keys'));
function closeAll() { document.querySelectorAll('dialog[open]').forEach((d) => (d.quit || shut)(d)); close(); }

// ---- pointer ----
function pick(id, range) {
  const o = order().map((r) => +r.dataset.id);
  if (range && last && o.includes(last)) { const [a, b] = [o.indexOf(last), o.indexOf(id)].sort((x, y) => x - y); o.slice(a, b + 1).forEach((x) => picked.add(x)); } else if (picked.has(id)) picked.delete(id); else picked.add(id);
  last = id;
  if (!picked.size) selecting = false;
  for (const [k, r] of rows) { r.classList.toggle('picked', picked.has(k)); r.pick.checked = picked.has(k); }
  drawBulk();
}
let dragged = false;
document.addEventListener('click', (e) => {
  if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation(); return; }
  const nav = e.target.closest('a[href^="#/"]');
  const plain = !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0;
  const row = e.target.closest('#list .row');
  if (row) {
    const id = +row.dataset.id, b = e.target.closest('[data-act]');
    if (b?.dataset.act === 'pick' || selecting || (e.shiftKey && !b)) { if (!b || b.dataset.act !== 'pick') e.preventDefault(); pick(id, e.shiftKey); return; }
    if (b) { setCur(id); change([id], b.dataset.act, b); return; }
    if (nav && plain) { e.preventDefault(); if (route.issue === id) closeIssue(); else openIssue(id); }
    return;
  }
  if (nav && plain) { e.preventDefault(); if (nav.getAttribute('href') === `#/${route.path}` && !nav.closest('.panel')) { scroll.scrollTo({ top: 0, behavior: 'smooth' }); if (location.hash !== nav.getAttribute('href')) go(nav.getAttribute('href')); shutSide(); } else go(nav.getAttribute('href'), { why: 'view' }); return; }
  const x = e.target.closest('button');
  if (!x) return;
  if (x.dataset.do) { const from = x.closest('#side'); if (from && x.dataset.do !== 'side') shutSide(); DO[x.dataset.do]?.(x); return; }
  if (x.dataset.layout) { if (x.dataset.layout !== route.layout) setDisplay({ layout: x.dataset.layout }); return; }
  if (x.classList.contains('chip')) { toggleFilter(x.dataset.k, x.dataset.v); $('filter').focus(); return; }
  if (x.classList.contains('fold')) { if (route.layout === 'board' || route.group === 'none') return; const g = x.closest('.group').data.id; if (ui.folded[g]) delete ui.folded[g]; else ui.folded[g] = true; saveUi(); render('data'); return; }
  if (x.dataset.stat) { if (x.ariaDisabled !== 'true') go(`#/all?${x.dataset.stat}=${x.dataset.v}`, { why: 'view' }); return; }
  if (x.dataset.view && x.closest('#nav')) {
    const id = x.dataset.view, v = S().views[id];
    menu(x, { label: v.name, items: () => [{ label: 'Rename', mark: icon('edit'), run: () => nameBox('Name of this view', v.name, (name) => store.change('View renamed', ({ put }) => put('views', id, { name }))) }, { label: 'Delete view', mark: icon('trash'), danger: true, group: '', run: () => { if (route.path === `view/${id}`) go(`#/${v.base}?${v.query}`, { replace: true, why: 'keys' }); store.change('View deleted', ({ drop }) => drop('views', id)); toast(`${v.name} deleted, its issues stay`, { act: 'Take back', run: () => undo() }); } }] });
    return;
  }
  if (x.id === 'theme') { const t = ['system', 'light', 'dark'], n = t[(t.indexOf(theme()) + 1) % 3]; to(n); say(`Colours: ${n}`); return; }
  if (x.id === 'burger') { openSide(); return; }
  if (x.dataset.b) {
    const ids = [...picked];
    if (x.dataset.b === 'none') clearPicked();
    else if (x.dataset.b === 'more') issueMenu(ids, x);
    else change(ids, x.dataset.b, x);
  }
});
const to = (t) => { setTheme(t); markTheme(); move(side, drawTheme); arrive($('theme').firstChild, 0, 0.5, '--short'); };
const clearPicked = () => { picked.clear(); selecting = false; for (const r of rows.values()) { r.classList.remove('picked'); r.pick.checked = false; } drawBulk(); };
list.addEventListener('contextmenu', (e) => {
  const r = e.target.closest('.row'); if (!r || e.shiftKey) return;
  e.preventDefault();
  const id = +r.dataset.id; setCur(id);
  const now = () => issueMenu(picked.has(id) ? [...picked] : [id], { x: e.clientX, y: e.clientY }, r.link);
  if (e.buttons) addEventListener('pointerup', () => setTimeout(now), { once: true }); else now(); // some systems ask on the press, and the release would close it
});
list.addEventListener('keydown', (e) => {
  const w = e.target.closest('.write'); if (!w || e.isComposing) return;
  const g = w.closest('.group').data, i = e.target;
  if (e.key === 'Escape') { e.stopPropagation(); writing = null; render('data'); (rows.get(cur)?.link || $('title')).focus({ preventScroll: true }); }
  if (e.key === 'Enter' && i.value.trim()) { e.preventDefault(); const title = i.value; i.value = ''; const id = store.add({ ...defaults(), ...g.patch, title }); if (id) { say(`${numOf(id)} created`); if (!rows.has(id)) toast(`${numOf(id)} created`, { act: 'Open', run: () => openIssue(id) }); } }
});
list.addEventListener('focusout', (e) => { const w = e.target.closest('.write'); if (w && !e.target.value.trim() && document.hasFocus()) setTimeout(() => { if (writing && !w.contains(document.activeElement)) { writing = null; render('data'); } }, 150); });
list.addEventListener('submit', (e) => { if (e.target.dataset.first === undefined) return; e.preventDefault(); const i = e.target.querySelector('input'); if (!i.value.trim()) { i.focus(); return; } const id = store.add({ title: i.value }); if (!rows.has(id)) go('#/active', { why: 'view' }); rows.get(id)?.link.focus(); });
$('q').addEventListener('input', () => go({ q: $('q').value }, { replace: true, why: 'type' }));
$('q').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); if ($('q').value) { $('q').value = ''; go({ q: '' }, { replace: true, why: 'type' }); } else setCur(cur, true); } if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); setCur(+order()[0]?.dataset.id || cur, true); } });

// ---- dragging: the mouse only. Without it: S, Alt+arrows, and the menu ----
const lineEl = Object.assign(document.createElement('div'), { className: 'drop' });
list.addEventListener('pointerdown', (e) => {
  const r = e.target.closest('.row');
  if (!r || e.button || e.pointerType !== 'mouse' || e.target.closest('button, input') || selecting) return;
  const x0 = e.clientX, y0 = e.clientY, id = +r.dataset.id;
  let g = null, spot = null, frame = 0, at = e;
  const begin = () => {
    const b = r.getBoundingClientRect();
    g = r.cloneNode(true); g.classList.add('ghost'); g.classList.remove('cur'); g.removeAttribute('data-move');
    g.inert = true;
    Object.assign(g.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    g.dx = 0; list.append(g); r.classList.add('dragging'); document.body.classList.add('grabbing');
    turn();
  };
  const place = () => {
    const y = at.clientY, x = at.clientX;
    const gs = [...list.querySelectorAll('.group')], box = gs.find((q) => { const b = q.getBoundingClientRect(); return route.layout === 'board' ? x >= b.left && x < b.right : y >= b.top && y < b.bottom; }) || (route.layout === 'list' ? (y < gs[0].getBoundingClientRect().top ? gs[0] : gs.at(-1)) : null);
    lineEl.remove(); gs.forEach((q) => q.classList.toggle('into', q === box)); spot = null;
    if (!box) return;
    const l = [...box.querySelectorAll('.row')].filter((q) => q !== r && !q.classList.contains('ghost')), by = route.sort === 'manual' && !['done', 'canceled'].includes(box.data.id);
    const k = by ? l.findIndex((q) => { const b = q.getBoundingClientRect(); return y < b.top + b.height / 2; }) : 0, n = k < 0 ? l.length : k;
    spot = { box, by, above: +l[n - 1]?.dataset.id || null, below: +l[n]?.dataset.id || null };
    if (!by) return;
    const ul = box.lastElementChild, ub = ul.getBoundingClientRect(), edge = l[n]?.getBoundingClientRect().top ?? l[n - 1]?.getBoundingClientRect().bottom ?? ub.top;
    lineEl.style.top = `${edge - ub.top - 1}px`; ul.append(lineEl);
  };
  const turn = () => { // near the edge the list goes on
    const b = scroll.getBoundingClientRect(), v = at.clientY < b.top + 40 ? -10 : at.clientY > b.bottom - 40 ? 10 : 0, h = at.clientX < b.left + 40 ? -10 : at.clientX > b.right - 40 ? 10 : 0;
    if (v || (h && route.layout === 'board')) { scroll.scrollBy(h, v); place(); }
    frame = requestAnimationFrame(turn);
  };
  const onmove = (m) => { at = m; if (!g) { if (Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return; begin(); } g.style.translate = `${m.clientX - x0}px ${m.clientY - y0}px`; place(); };
  const end = (drop) => {
    removeEventListener('pointermove', onmove); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('keydown', esckey, true);
    if (!g) return;
    cancelAnimationFrame(frame); lineEl.remove(); document.body.classList.remove('grabbing');
    list.querySelectorAll('.into').forEach((q) => q.classList.remove('into'));
    dragged = true; setTimeout(() => { dragged = false; });
    quiet = true;
    delete r.dataset.move; g.dataset.move = `i${id}`; // it travels from where it was let go
    move(scroll, () => {
      g.remove(); r.classList.remove('dragging'); r.dataset.move = `i${id}`;
      if (!drop || !spot) return;
      const patch = spot.box.data.patch;
      if (spot.by) store.place([id], spot.above, spot.below, patch); else store.update(id, patch);
    });
    quiet = false;
    say(drop && spot ? `Moved to ${spot.box.data.name}` : 'Not moved');
  };
  const up = () => end(true), cancel = () => end(false), esckey = (k) => { if (k.key === 'Escape' && g) { k.stopPropagation(); k.preventDefault(); end(false); } };
  addEventListener('pointermove', onmove); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('keydown', esckey, true);
});

// ---- keys ----
addEventListener('keydown', (e) => {
  if (e.isComposing || e.defaultPrevented) return;
  const mod = e.ctrlKey || e.metaKey, typing = e.target.closest?.('input:not([type=checkbox]), textarea, select, [contenteditable]'), open = document.querySelector('dialog[open]') || menuOpen();
  if (mod && e.key.toLowerCase() === 'k' && !(open && !$('palette').open)) { e.preventDefault(); if ($('palette').open) shut($('palette')); else palette(); return; }
  if (open) return;
  if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); undo(e.shiftKey); return; }
  if (mod && e.shiftKey && e.code === 'Period') { e.preventDefault(); const t = target(); if (t.length === 1) act('branch').run(t); return; }
  if (e.key === 'Escape') {
    if (typing) { e.target.blur(); if (e.target.closest('.panel')) $('detail').querySelector('.in')?.focus(); return; }
    if (side.matches(':popover-open')) return;
    if (picked.size || selecting) clearPicked(); else if (route.issue) closeIssue();
    return;
  }
  if (typing || mod || route.kind === 'settings') { if (!typing && !mod && ui.keys && e.key === 'c') { e.preventDefault(); compose(); } else if (!typing && e.key === '?') help(); return; }
  if (e.altKey) { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const t = target(); if (t.length === 1 && rows.has(t[0])) { e.preventDefault(); shift(t, e.key === 'ArrowUp' ? -1 : 1); } } return; }
  const inPanel = e.target.closest?.('.panel .in');
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !inPanel && !e.target.closest?.('#side')) { e.preventDefault(); moveCur(e.key === 'ArrowDown' ? 1 : -1); return; }
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && route.layout === 'board' && list.contains(e.target)) { e.preventDefault(); sideCur(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (e.key === 'Enter' && e.target === document.body && cur && inside) { openIssue(cur); return; }
  if (e.key === '/' || e.key === '?') { e.preventDefault(); act(e.key === '/' ? 'find' : 'help').run(); return; }
  if (e.key === 'Delete') { const t = target(); if (t.length) act('delete').run(t); return; }
  if (!ui.keys) return;
  const k = e.key.toLowerCase();
  if (k === 'j' || k === 'k') { e.preventDefault(); if (route.issue && phone.matches) step(k === 'j' ? 1 : -1); else moveCur(k === 'j' ? 1 : -1); return; }
  const a = ACT.find((x) => x.key?.toLowerCase() === (e.shiftKey ? `shift ${k}` : k));
  if (!a || a.key.length > 7 || a.key === 'Enter') return;
  if (a.on) { const t = target(); if (!t.length || (a.on === 1 && t.length > 1)) return; e.preventDefault(); a.run(t); return; }
  e.preventDefault(); a.run([], undefined);
});

// ---- start ----
if (framed) { $('home').target = '_top'; document.body.classList.add('framed'); }
$('findicon').outerHTML = icon('search');
$('burger').innerHTML = icon('menu');
document.querySelector('#bottom [data-do=side]').innerHTML = icon('menu');
if (!location.hash) history.replaceState({ n: 0 }, '', '#/active');
render('view');
if (!all().length && !framed && !touch.matches) list.querySelector('.first input')?.focus();
document.documentElement.classList.add('ready');
tidy(new Set([...all().flatMap((i) => i.files.map((f) => f.id)), ...(ui.draft?.files || []).map((f) => f.id)]));
addEventListener('beforeunload', (e) => { flush(); if (store.problem === 'full') e.preventDefault(); });
