import * as store from '../store.js';
import { isShort, prepare, drawBill, forget } from '../bill.js';
import { mountEditor, h, tray, cameBack } from '../editor.js';
import { examples } from './examples.js';

const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 760px)');
const wall = $('#wall'), sheet = $('#sheet'), openBox = $('#open'), pop = $('#pop'), snack = $('#snack'), search = $('#q');
const when = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }), hour: '2-digit', minute: '2-digit' });
const names = { pink: 'Pink', plain: 'Plain', canary: 'Canary', green: 'Green', sky: 'Sky', lilac: 'Lilac', orange: 'Orange', grey: 'Grey' };
const setting = (k, v) => { try { if (v === undefined) return localStorage.getItem('stoppress:' + k); v === null ? localStorage.removeItem('stoppress:' + k) : localStorage.setItem('stoppress:' + k, v); } catch { return null; } };

let view = 'wall', filter = { q: '', colour: '', list: false, open: false };
let byKeys = false;           // the last input was a key: then nothing slides
addEventListener('keydown', () => byKeys = true, true);
addEventListener('pointerdown', () => byKeys = false, true);

/* ---------- actions: the bar, the menus, the keys and the help all read this table ---------- */

const undos = [];
function act(text, ids, fn) {
  const before = store.snapshot(ids);
  fn();
  undos.push({ before, text });
  say(text, true);
}
function undo() {
  const last = undos.pop();
  if (!last) return say('Nothing to undo.');
  store.restore(last.before);
  say('Undone.');
  queueMicrotask(() => setActive(last.before[0][0]));     // after the wall has been drawn again
}
let snackTimer;
function say(text, canUndo) {
  snack.replaceChildren(h('span', {}, text), ...(canUndo ? [h('button', { className: 'word', type: 'button', onclick: undo }, 'Undo')] : []));
  snack.classList.add('up');
  // A modal dialog makes the rest of the page inert, so the message moves into it.
  (document.querySelector('dialog[open]') ?? document.body).append(snack);
  clearTimeout(snackTimer);
  const wait = () => { snackTimer = setTimeout(() => snack.matches(':hover, :focus-within') ? wait() : (snack.classList.remove('up'), snack.replaceChildren()), canUndo ? 8000 : 4000); };
  wait();
}

const move = (n, state, text) => act(text, [n.id], () => { stepPast(n); if (n.id === openId) close(); n.state = state; if (state !== 'wall') n.pinned = false; store.put(n); });
function step(n, by) {
  const line = store.find({ state: n.state }).filter(o => o.pinned === n.pinned && o.id !== composing()), i = line.findIndex(o => o.id === n.id), other = line[i + by];
  if (!other) return say(by < 0 ? 'Already first.' : 'Already last.');
  act(by < 0 ? 'Moved earlier.' : 'Moved later.', [n.id, other.id], () => {
    // Two notes can share a place after an import; then the swap needs a hair of difference.
    const [a, b] = [n.pos, other.pos]; n.pos = a === b ? b - by * .001 : b; other.pos = a; store.put(other); store.put(n);
  });
}
const front = () => Math.max(Date.now(), ...store.all().map(o => o.pos + 1));
const onWall = n => n.state === 'wall', kept = n => n.state !== 'trash';
const ACTIONS = [
  { id: 'open', key: 'Enter', label: () => 'Open', if: kept, run: n => location.hash = '#/n/' + n.id, menu: true },
  { id: 'pin', key: 'f', label: n => n?.pinned ? 'Unpin' : 'Pin', if: onWall, bar: true, run: n => act(n.pinned ? 'Unpinned.' : 'Pinned.', [n.id], () => { n.pinned = !n.pinned; store.put(n); }) },
  { id: 'colour', label: () => 'Colour', if: kept, bar: true, opens: true, run: (n, from) => colourMenu(n, from) },
  { id: 'archive', key: 'e', label: () => 'Archive', if: onWall, bar: true, run: n => move(n, 'archive', 'Archived.') },
  { id: 'back', key: 'e', label: () => 'Put back', if: n => !onWall(n), bar: true, run: n => move(n, 'wall', 'Back on the wall.') },
  { id: 'copy', label: () => 'Copy text', if: kept, menu: true, run: n => navigator.clipboard.writeText(store.toText(n)).then(() => say('Copied.'), () => say('The browser did not allow copying.')) },
  { id: 'top', label: () => 'Move to the top', if: onWall, menu: true, run: n => act('Moved to the top.', [n.id], () => { n.pos = front(); store.put(n); }) },
  { id: 'earlier', key: 'K', label: () => 'Move earlier', if: onWall, menu: true, run: n => step(n, -1) },
  { id: 'later', key: 'J', label: () => 'Move later', if: onWall, menu: true, run: n => step(n, 1) },
  { id: 'trash', key: '#', label: () => 'Delete', if: kept, menu: true, last: true, run: n => move(n, 'trash', 'Moved to Trash.') },
  { id: 'gone', key: '#', label: () => 'Delete for good', if: n => !kept(n), bar: true, last: true, run: n => ask('Delete this note for good?', 'It cannot be brought back.', 'Delete for good', () => { stepPast(n); store.remove(n.id); }) },
];
const can = (n, where = () => true) => ACTIONS.filter(a => a.if(n) && where(a));

/* ---------- menus ---------- */

let popFrom, popBack;
function menu(from, items, label) {
  if (pop.matches(':popover-open') && popFrom === from) return shut();
  shut(false); popFrom = from; popBack = from;
  pop.replaceChildren(h('div', { role: 'menu', 'aria-label': label }, items.map(i => h('button', {
    type: 'button', role: i.checked === undefined ? 'menuitem' : 'menuitemradio', 'aria-checked': i.checked === undefined ? null : String(i.checked), tabIndex: -1,
    className: 'mi' + (i.last ? ' last' : ''), 'data-colour': i.colour,
    onclick: () => { shut(); i.run(from); } }, i.label, i.key && h('kbd', {}, i.key)))));
  (from.closest('dialog') ?? document.body).append(pop);
  pop.showPopover(); from.setAttribute('aria-expanded', 'true');
  const f = from.getBoundingClientRect(), p = pop.getBoundingClientRect(), vh = visualViewport?.height ?? innerHeight, below = f.bottom + 6 + p.height < vh;
  pop.style.left = Math.max(8, Math.min(f.left, innerWidth - p.width - 8)) + 'px';
  pop.style.top = Math.max(8, below ? f.bottom + 6 : f.top - p.height - 6) + 'px';
  if (!byKeys && !calm.matches) pop.animate([{ opacity: 0, translate: `0 ${below ? -6 : 6}px` }, { opacity: 1, translate: '0 0' }], { duration: 160, easing: 'cubic-bezier(.23,1,.32,1)' });
  (pop.querySelector('[aria-checked=true]') ?? pop.querySelector('button')).focus();
}
function shut(focus = true) {
  if (!pop.matches(':popover-open')) return;
  pop.hidePopover(); popFrom?.removeAttribute('aria-expanded');
  if (focus && popBack?.isConnected) popBack.focus();
  popFrom = null;
}
pop.addEventListener('keydown', e => {
  const all = [...pop.querySelectorAll('button')], i = all.indexOf(document.activeElement);
  const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
  e.stopPropagation();
  if (to !== undefined) { e.preventDefault(); all[(to + all.length) % all.length].focus(); }
  else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); shut(); }
  else if (/^[a-z]$/i.test(e.key)) [...all.slice(i + 1), ...all].find(b => b.textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
});
document.addEventListener('pointerdown', e => { if (!pop.contains(e.target) && !popFrom?.contains(e.target)) shut(false); });

const colourMenu = (n, from) => menu(from, store.COLOURS.map(c => ({ label: names[c], colour: c, checked: n.colour === c, run: () => {
  if (n.id === draft?.id || n.id === openId) { n.colour = c; store.isEmpty(n) || store.put(n); paint(n); } else act(`${names[c]}.`, [n.id], () => { n.colour = c; store.put(n); });
} })), 'Colour');
const noteMenu = (n, from) => menu(from, can(n, a => a.menu || (coarse.matches && a.bar && !from.closest('dialog'))).filter(a => a.id !== 'open' || !from.closest('dialog'))
  .map(a => ({ label: a.label(n), key: keysOn() && !coarse.matches && a.key, last: a.last, run: () => a.run(n, from) })), 'Note');
const coarse = matchMedia('(hover: none)');

function ask(title, text, yes, run) {
  const box = $('#ask');
  box.replaceChildren(h('div', { className: 'fit' }, h('h2', { id: 'ask-t' })), h('p', {}, text),
    h('div', { className: 'end' }, h('button', { className: 'word', type: 'button', autofocus: true, onclick: () => box.close() }, 'Keep'), h('button', { className: 'do', type: 'button', onclick: () => { box.close(); run(); } }, yes)));
  box.showModal();
  drawBill($('#ask-t'), title, .5, .2);
}

/* ---------- the wall ---------- */

const cards = new Map();      // note id -> li
const lifted = new Map();     // note id -> { ids, timer }: rows just ticked, still in place
const PAGE = 60;
let shown = PAGE, active = null, found = [];
const cardOf = id => cards.get(id);

const LINK = /\bhttps?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]}']/g;
/** Text to nodes: search matches are marked, web addresses become links. */
function nodes(text) {
  const out = [], plain = t => {
    const hits = filter.q ? store.matches(t, filter.q) : [];
    let at = 0;
    for (const [a, b] of hits) if (a >= at) { out.push(t.slice(at, a), h('mark', {}, t.slice(a, b))); at = b; }
    out.push(t.slice(at));
  };
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    plain(text.slice(at, m.index));
    out.push(h('a', { href: m[0], target: '_blank', rel: 'noopener noreferrer', 'data-k': 'link' + m.index }, m[0].replace(/^https?:\/\/(www\.)?/, '')));
    at = m.index + m[0].length;
  }
  plain(text.slice(at));
  return out.filter(Boolean);
}

function headline(n) {
  const first = n.lines[0];
  if (!first || first.box) return null;
  const top = first.t.split('\n')[0].trim(), alone = n.lines.length === 1 && first.t.trim() === top;
  return top && isShort(top) && (alone || top.length <= 44) ? { text: top, rest: first.t.slice(first.t.indexOf(top) + top.length).replace(/^\s*\n/, ''), alone } : null;
}
const summary = n => { const t = n.lines.map(l => l.t.trim()).filter(Boolean).join(', '), left = n.lines.filter(l => l.box && !l.done).length; return (t.length > 80 ? t.slice(0, 80) + '…' : t) + (n.lines.some(l => l.box) ? ` (${left} left to tick)` : ''); };

function drawCard(n, li = h('li', { className: 'card' })) {
  const had = li.contains(document.activeElement) && document.activeElement.dataset.k, typed = li.querySelector('.add')?.value ?? '', opened = li.classList.contains('all');
  const up = lifted.get(n.id)?.ids, boxes = n.lines.filter(l => l.box), done = boxes.filter(l => l.done && !up?.has(l.id)), head = headline(n), live = n.state === 'wall';
  li.dataset.id = n.id; li.dataset.colour = n.colour; li.classList.toggle('pinned', n.pinned && live);
  const body = h('div', { className: 'body fit' }), parts = [h('a', { className: 'go', href: kept(n) ? '#/n/' + n.id : '#/trash', 'data-k': 'go', 'aria-label': summary(n) + (n.pinned ? ', pinned' : ''), onclick: e => kept(n) || e.preventDefault() }), body];
  if (head) {
    const b = h('p', {});
    const wide = n.pinned && live;
    drawBill(b, head.text, head.alone ? (wide ? .5 : .95) : wide ? .24 : .42, head.alone ? .5 : .3);
    if (filter.q) b.querySelectorAll('.ln').forEach(s => s.replaceChildren(...nodes(s.textContent)));
    body.append(b);
    // A short line under a headline (a code, a number, an address) is what the note is for: it is set too.
    if (!boxes.length && n.lines.length === 1 && head.rest.length <= 32 && isShort(head.rest.trim()) && head.rest.trim()) {
      const c = h('p', { className: 'second' }); drawBill(c, head.rest.trim(), .4, .3); body.append(c); head.rest = '';
      if (filter.q) c.querySelectorAll('.ln').forEach(s => s.replaceChildren(...nodes(s.textContent)));
    }
  }
  // The rule of the wall holds inside a list too: the fewer items are left, the bigger they are set.
  const left = boxes.filter(l => !done.includes(l)), long = Math.max(0, ...left.map(l => l.t.length));
  body.dataset.left = long > 26 || left.length > 6 ? 'many' : left.length > 3 ? 'some' : left.length > 1 ? 'few' : 'one';
  let room = 8, more = 0;
  n.lines.forEach((l, i) => {
    const text = i === 0 && head ? head.rest : l.t;
    if (!l.box) { if (text.trim()) body.append(h('p', { className: 'text' + (text.length > 120 || boxes.length || head ? '' : ' mid'), dir: 'auto' }, nodes(text.trim()))); return; }
    if (done.includes(l) && !(filter.q && store.matches(l.t, filter.q).length)) return;
    if (room-- <= 0) return void more++;
    const box = h('input', { type: 'checkbox', checked: l.done, disabled: !kept(n), 'data-k': 'tick:' + l.id, onchange: e => tick(n, l, e.target.checked) });
    body.append(h('label', { className: 'item' + (l.done ? ' done' : '') }, box, h('span', { dir: 'auto' }, h('span', { className: 'struck' }, nodes(l.t || 'Empty')))));
  });
  if (more) body.append(h('p', { className: 'more' }, `${more} more`));
  if (boxes.length && live) {
    const finished = boxes.every(l => l.done && !up?.has(l.id));
    if (finished) {
      const b = h('p', { className: 'finished' }); drawBill(b, boxes.length === 1 ? 'Done' : `All ${boxes.length} done`, .3, .26);
      body.append(b, h('div', { className: 'words' }, h('button', { className: 'word', type: 'button', 'data-k': 'again', onclick: () => act('The list is fresh again.', [n.id], () => { boxes.forEach(l => l.done = false); store.put(n, { edited: true }); }) }, 'Use again'),
        h('button', { className: 'word', type: 'button', 'data-k': 'away', onclick: () => ACTIONS.find(a => a.id === 'archive').run(n) }, 'Archive')));
    } else {
      const add = h('input', { className: 'add', placeholder: 'Add', 'aria-label': 'Add to this list', enterKeyHint: 'done', autocomplete: 'off', 'data-k': 'add', value: typed });
      add.addEventListener('input', () => { fill(); place(); });
      add.addEventListener('keydown', e => {
        if (e.isComposing) return;
        if (e.key === 'Enter' && add.value.trim()) { e.preventDefault(); const t = add.value.trim(), twin = cameBack(n.lines, t); add.value = ''; act(twin ? `${twin.t} is back.` : `Added ${t}.`, [n.id], () => { twin ? twin.done = false : n.lines.push({ id: store.uid(), t, box: true, done: false }); store.put(n, { edited: true }); }); }
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); add.value = ''; fill(); place(); li.querySelector('.go').focus(); }
      });
      body.append(add);
    }
    const spot = h('div', { className: 'tray' });
    const fill = () => { const t = li.querySelector('.add')?.value ?? ''; spot.replaceChildren(...(t.trim() || li.classList.contains('all') ? tray(done, t, l => act(`${l.t} is back.`, [n.id], () => { const a = li.querySelector('.add'); if (a) a.value = ''; l.done = false; store.put(n, { edited: true }); })) : [])); };
    if (done.length && !finished) body.append(h('button', { className: 'word count', type: 'button', 'data-k': 'count', 'aria-expanded': String(opened), onclick: () => { const on = li.classList.toggle('all'); li.querySelector('.count').ariaExpanded = on; fill(); slide(); place(); } }, `${done.length} ticked`));
    body.append(spot);
    li.classList.toggle('all', opened && !finished);
    li.replaceChildren(...parts); fill();
  } else li.replaceChildren(...parts);
  li.append(h('div', { className: 'bar' }, [...can(n, a => a.bar), { id: 'more', label: () => 'More', opens: true, run: noteMenu, if: () => kept(n) }].filter(a => a.if(n)).map(a =>
    h('button', { type: 'button', className: 'word b-' + a.id, 'data-k': 'do:' + a.id, 'aria-haspopup': a.opens && 'menu', title: a.key && keysOn() ? `${a.label(n)} (${a.key})` : '', onclick: e => a.run(n, e.currentTarget) }, a.label(n)))));
  reach(li);
  if (had) (li.querySelector(`[data-k="${CSS.escape(had)}"]`) ?? li.querySelector('input:not(:disabled)') ?? li.querySelector('.go')).focus({ preventScroll: true });
  return li;
}

function tick(n, l, on) {
  if (on) { const up = lifted.get(n.id) ?? { ids: new Set() }; up.ids.add(l.id); lifted.set(n.id, up); }
  const before = store.snapshot([n.id]);
  l.done = on; store.put(n, { edited: true });
  undos.push({ before });      // no message: the tick is its own answer, and Z or a second tap takes it back
  sink(n.id);
}
// Ticked rows sink only once the hand has stopped: 1.6 s after the last tick, and never under a resting pointer.
function sink(id) {
  const up = lifted.get(id);
  if (!up) return;
  clearTimeout(up.timer);
  up.timer = setTimeout(() => {
    if (cardOf(id)?.matches(':hover') && !coarse.matches) return sink(id);
    lifted.delete(id);
    const n = store.get(id);
    if (n && cards.has(id)) { byKeys = false; slide(); drawCard(n, cards.get(id)); place(); }
  }, 1600);
}

/* Cards are placed by script so the order in the document, on the screen and for Tab is one order: newest first, next card into the shortest column. */
function place(fresh) {
  const ul = wall.querySelector('ul');
  if (!ul) return;
  const gap = phone.matches ? 8 : 12, wide = ul.clientWidth, min = phone.matches ? 150 : 216;
  const cols = Math.max(1, Math.floor((wide + gap) / (min + gap))), w = (wide - gap * (cols - 1)) / cols;
  if (ul.dataset.cols !== String(cols)) { fresh = true; ul.dataset.cols = cols; }
  ul.style.setProperty('--w', w + 'px'); ul.style.setProperty('--w2', (cols > 1 ? 2 * w + gap : w) + 'px');
  const kids = [...ul.children], tall = kids.map(k => k.offsetHeight), ends = Array(cols).fill(0);
  kids.forEach((k, i) => {
    const span = k.classList.contains('pinned') && cols > 1 ? 2 : 1, top = c => Math.max(...ends.slice(c, c + span));
    let c = k.col;
    // Between user moves a card keeps its column, whatever grows above it.
    if (fresh || !(c + span <= cols)) { c = 0; for (let x = 1; x + span <= cols; x++) if (top(x) < top(c) - 4) c = x; }
    const y = top(c);
    k.col = c; k.style.translate = `${c * (w + gap)}px ${y}px`;
    ends.fill(y + tall[i] + gap, c, c + span);
  });
  ul.style.height = Math.max(0, ...ends) + 'px';
}
function slide() {
  wall.classList.toggle('slide', !byKeys && !calm.matches);
  clearTimeout(slide.t); slide.t = setTimeout(() => wall.classList.remove('slide'), 320);
}

function render({ fresh = true, lock } = {}) {
  const skip = composing();
  found = store.find({ state: view, ...filter }).filter(n => n.id !== skip);
  const filtering = filter.q || filter.colour || filter.list || filter.open, total = store.find({ state: view }).filter(n => n.id !== skip).length;
  const page = found.slice(0, shown);
  prepare(page.map(headline).filter(Boolean).flatMap(x => x.rest.length <= 32 ? [x.text, x.rest] : [x.text]).concat('All 0 1 2 3 4 5 6 7 8 9 done Done'));
  const live = new Set(page.map(n => n.id));
  for (const [id, li] of cards) if (!live.has(id)) { li.remove(); cards.delete(id); }
  if (page.length) {
    let ul = wall.querySelector('ul');
    if (!ul) wall.replaceChildren(ul = h('ul', { role: 'list' }));
    page.forEach((n, at) => {
      let li = cards.get(n.id);
      const stamp = JSON.stringify(n) + filter.q;
      if (!li) { li = drawCard(n); cards.set(n.id, li); li.stamp = stamp; } else if (li.stamp !== stamp) { drawCard(n, li); li.stamp = stamp; }
      if (ul.children[at] !== li) { const focus = li.contains(document.activeElement) && document.activeElement; ul.insertBefore(li, ul.children[at] ?? null); focus && focus.focus({ preventScroll: true }); }
    });
    if (!live.has(active)) setActive(page[0].id, false); else setActive(active, false);
    place(fresh);
    if (lock && cardOf(lock)) { const li = cardOf(lock); li.classList.add('lock'); setTimeout(() => li.classList.remove('lock'), 600); }
  } else empty(filtering, total);
  const extra = wall.querySelector('.also'); extra?.remove();
  if (filter.q && view === 'wall') { const more = store.find({ ...filter, state: 'archive' }).length; if (more && page.length) wall.append(h('p', { className: 'also' }, alsoLink(more))); }
  if (view === 'trash' && page.length) wall.append(h('p', { className: 'also' }, h('button', { className: 'word', type: 'button', onclick: () => ask(`Empty the trash?`, `${total === 1 ? 'One note is' : `All ${total} notes are`} deleted for good.`, 'Empty the trash', () => store.find({ state: 'trash' }).forEach(n => store.remove(n.id))) }, 'Empty the trash')));
  const noun = { wall: 'notes', archive: 'the archive', trash: 'the trash' }[view];
  search.placeholder = view === 'wall' ? (total > 1 ? `Search ${total.toLocaleString('en-GB')} notes` : 'Search notes') : `Search ${noun}`;
  $('#title').textContent = filtering ? `${found.length} of ${total} ${noun}` : { wall: 'Notes', archive: 'Archive', trash: 'Trash' }[view];
  drawFilters();
}
const alsoLink = n => h('button', { className: 'word', type: 'button', onclick: () => location.hash = '#/archive' + (location.hash.match(/\?.*/)?.[0] ?? '') }, `${n} more in the archive`);

function empty(filtering, total) {
  const box = h('div', { className: 'empty fit' }), b = h('p', {}), rest = [];
  let line;
  if (filtering && total) {
    line = filter.q ? 'Not on this page' : 'Nothing like that'; const more = filter.q && view === 'wall' ? store.find({ ...filter, state: 'archive' }).length : 0;
    rest.push(h('p', {}, filter.q ? `No note has “${filter.q}”${filter.colour || filter.list || filter.open ? ' with these filters' : ''}.` : 'No note fits these filters.'),
      h('div', { className: 'words' }, h('button', { className: 'do', type: 'button', onclick: () => { clearFilter(); search.focus(); } }, 'Clear search'), more ? alsoLink(more) : null));
  } else if (view === 'wall') {
    line = store.all().some(n => n.state === 'archive') ? 'All clear' : 'No news yet';
    rest.push(h('p', {}, line === 'All clear' ? 'Everything is put away.' : 'Write a few words and they go up here, as big as they fit.'),
      line === 'All clear' ? null : h('button', { className: 'do', type: 'button', onclick: putExamples }, 'Put up some examples'));
  } else { line = view === 'archive' ? 'Nothing put away' : 'Empty'; rest.push(h('p', {}, view === 'archive' ? 'Archive a note and it waits here. Search still finds it.' : 'Deleted notes stay here until you empty the trash.')); }
  box.append(b, ...rest.filter(Boolean));
  wall.replaceChildren(box); drawBill(b, line, .6, .4);
}

function drawFilters() {
  const here = store.find({ state: view }), used = store.COLOURS.filter(c => here.some(n => n.colour === c) || filter.colour === c), box = $('#filters');
  const had = box.contains(document.activeElement) && document.activeElement.dataset.f;
  const chip = (f, label, on, set, colour) => h('button', { type: 'button', className: 'chip', 'data-f': f, 'data-colour': colour, 'aria-pressed': String(on), onclick: () => { set(); refilter(); } }, label);
  const lists = here.some(n => n.lines.some(l => l.box));
  box.replaceChildren(...(used.length > 1 ? used.map(c => chip(c, names[c], filter.colour === c, () => filter.colour = filter.colour === c ? '' : c, c)) : []),
    ...(lists || filter.list ? [chip('list', 'Lists', filter.list, () => filter.list = !filter.list), chip('open', 'Unfinished', filter.open, () => filter.open = !filter.open)] : []));
  box.classList.toggle('on', !!(filter.colour || filter.list || filter.open || filter.q));
  if (had) box.querySelector(`[data-f="${had}"]`)?.focus();
}
function refilter() {
  shown = PAGE;
  const p = new URLSearchParams(); if (filter.q) p.set('q', filter.q); if (filter.colour) p.set('c', filter.colour); if (filter.list) p.set('list', 1); if (filter.open) p.set('open', 1);
  history.replaceState(null, '', `#/${view === 'wall' ? '' : view}${[...p].length ? '?' + p : ''}`);
  wall.classList.remove('slide'); render();
}
function clearFilter() { filter = { q: '', colour: '', list: false, open: false }; search.value = ''; refilter(); }

/* One Tab stop for the wall; inside the current card Tab goes on through its boxes and buttons. */
function reach(li) { const on = li.dataset.id === active; li.querySelectorAll('a,button,input').forEach(e => e.tabIndex = on ? 0 : -1); }
function setActive(id, focus = true) {
  const old = cardOf(active); active = id; old && reach(old);
  const li = cardOf(id); if (!li) return;
  reach(li);
  if (focus) { li.querySelector('.go').focus({ preventScroll: true }); li.scrollIntoView({ block: 'nearest' }); }
}
wall.addEventListener('focusin', e => { const li = e.target.closest('.card'); if (li && li.dataset.id !== active) setActive(li.dataset.id, false); });
// Before a card leaves, focus moves to the one after it.
function stepPast(n) {
  const li = cardOf(n.id);
  if (!li) return;
  const i = found.findIndex(x => x.id === n.id), next = found[i + 1] ?? found[i - 1];
  if (openId === n.id) { afterClose = next?.id; if (next) active = next.id; return; }
  if (!li.contains(document.activeElement) && popBack?.closest?.('.card') !== li) return;
  if (next && cardOf(next.id)) setActive(next.id); else search.focus();
}
function go(by) {
  let i = found.findIndex(n => n.id === active) + (wall.contains(document.activeElement) ? by : 0);
  i = Math.max(0, Math.min(found.length - 1, i));
  if (i >= shown) { shown += PAGE; render({ fresh: false }); }
  if (found[i]) setActive(found[i].id);
}
function goSide(key) {
  const from = cardOf(active)?.getBoundingClientRect(); if (!from) return;
  const cx = from.left + from.width / 2, x = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0, y = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
  let best;
  for (const li of cards.values()) {
    if (li.dataset.id === active) continue;
    const r = li.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top - from.top;
    const along = x ? dx * x : y > 0 ? r.top - from.bottom + 1 : from.top - r.bottom + 1, across = x ? Math.abs(dy) : Math.abs(dx);
    if (along <= (x ? 20 : -20)) continue;
    const d = along + across * 2; if (!best || d < best.d) best = { d, id: li.dataset.id };
  }
  if (best) setActive(best.id); else if (y < 0) search.focus();
}
new IntersectionObserver(([e]) => { if (e.isIntersecting && found.length > shown) { shown += PAGE; render({ fresh: false }); } }, { rootMargin: '1200px' }).observe(wall.parentElement.appendChild(h('div', { className: 'tail' })));

/* ---------- writing ---------- */

let draft = null;
const composing = () => draft && store.get(draft.id) ? draft.id : null;
const keepDraft = id => { try { id ? sessionStorage.setItem('stoppress:draft', id) : sessionStorage.removeItem('stoppress:draft'); } catch {} };
const kepts = $('#kept');
const composer = mountEditor($('#write'), {
  placeholder: 'Write a note', label: 'New note',
  onInput(n) {
    if (store.isEmpty(n)) { if (store.get(n.id)) store.remove(n.id); keepDraft(null); kepts.textContent = ''; return; }
    if (!store.get(n.id)) { n.created = Date.now(); n.pos = front(); keepDraft(n.id); }
    kepts.textContent = store.put(n, { edited: true }) ? 'Saved' : 'Not saved';
  },
  onDone: how => file(how),
});
function blank() { draft = store.newNote(undefined, { colour: 'pink' }); composer.show(draft); paint(draft); kepts.textContent = ''; keepDraft(null); }
function paint(n) { if (n.id === draft?.id) sheet.dataset.colour = n.colour; if (n.id === openId) openBox.dataset.colour = n.colour; }
/** Put the written note on the wall. */
function file(how) {
  const id = composing();
  if (!id) { if (draft && draft.colour !== 'pink') blank(); }
  else {
    // Trailing empty tick boxes are a leftover of pressing Enter.
    while (draft.lines.length > 1 && !draft.lines.at(-1).t.trim()) draft.lines.pop();
    store.put(draft); blank();
    if (view !== 'wall') say('It is on the wall.');
    if (view === 'wall' && (filter.q || filter.colour || filter.list || filter.open)) say('It is on the wall, outside this search.');
    active = id; const k = byKeys; byKeys = false; slide(); byKeys = k; render({ lock: id }); persist();
  }
  if (how === 'next') composer.focus();
  if (how === 'leave') { document.activeElement?.blur(); cardOf(active) ? setActive(active) : search.focus(); }
  if (how !== 'next') sheet.classList.remove('up');
}
sheet.addEventListener('focusin', e => { if (e.target.closest('#write')) sheet.classList.add('up'); });
sheet.addEventListener('focusout', e => { if (byKeys && e.relatedTarget && !sheet.contains(e.relatedTarget) && !pop.contains(e.relatedTarget)) file(); });
// Filed on click, after the thing under the pointer has had its click: the wall must not move while someone aims at it.
document.addEventListener('click', e => { if (e.target.isConnected && !sheet.contains(e.target) && !pop.contains(e.target) && !e.target.closest('dialog, #snack') && (composing() || sheet.classList.contains('up'))) file(); });
sheet.addEventListener('click', e => { if (!e.target.closest('a,button,textarea,input')) composer.focus(); });
$('#w-box').addEventListener('click', () => composer.toggleBox());
$('#w-colour').addEventListener('click', e => colourMenu(draft, e.currentTarget));
$('#w-done').addEventListener('click', () => file(coarse.matches ? '' : 'next'));
$('#w-box').addEventListener('pointerdown', e => e.preventDefault());   // keep the caret, and the phone keyboard
visualViewport?.addEventListener('resize', () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'));

// Ask for storage the browser will not clear by itself, but only where that shows no prompt.
async function persist() { try { if ((await navigator.permissions.query({ name: 'persistent-storage' })).state !== 'prompt') await navigator.storage.persist(); } catch {} }

/* ---------- one note, open ---------- */

let openId = null, openEditor, before, afterClose, pushed = false;
function open(id) {
  const n = store.get(id);
  if (!n || !kept(n)) { history.replaceState(null, '', '#/'); route(); return say('That note is not here any more.'); }
  if (openBox.open) { if (openId === id) return; shutNote(); }
  if (composing() === id) return history.back();
  openId = id; afterClose = id; before = store.snapshot([id]); if (cards.has(id)) active = id;
  const from = cardOf(id)?.getBoundingClientRect(), host = h('div', { className: 'write' }), dates = h('p', { className: 'dates' });
  const foot = () => { const m = store.get(id); return h('div', { className: 'tools' }, h('button', { className: 'word', type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => openEditor.toggleBox() }, 'Tick box'),
    can(m, a => a.bar).map(a => h('button', { className: 'word', type: 'button', 'aria-haspopup': a.opens && 'menu', onclick: e => { a.run(store.get(id), e.currentTarget); if (a.id === 'pin') { const f = foot(); openBox.querySelector('.tools').replaceWith(f); f.children[1].focus(); } } }, a.label(m))),
    h('button', { className: 'word', type: 'button', 'aria-haspopup': 'menu', onclick: e => noteMenu(store.get(id), e.currentTarget) }, 'More'), h('button', { className: 'do', type: 'button', onclick: close }, 'Close')); };
  openBox.replaceChildren(host, dates, foot());
  openBox.dataset.colour = n.colour;
  const stamp = m => dates.textContent = m.edited - m.created > 60000 ? `Written ${when(m.created)}. Changed ${when(m.edited)}.` : `Written ${when(m.created)}.`;
  openEditor = mountEditor(host, { onInput(m) { store.put(m, { edited: true }); stamp(m); }, onDone: close });
  stamp(n); openBox.showModal(); openEditor.show(n); openEditor.refit();
  if (coarse.matches) openBox.focus(); else openEditor.focus();
  if (from && !byKeys && !calm.matches) {
    const to = openBox.getBoundingClientRect(), x = (from.left + from.width / 2 - to.left - to.width / 2) * .25, y = (from.top + from.height / 2 - to.top - to.height / 2) * .25;
    openBox.animate([{ translate: `${x}px ${y}px`, scale: .9, opacity: .3 }, { translate: '0 0', scale: 1, opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
}
const close = () => { if (pushed) history.back(); else { location.hash = wallHash; } };
function shutNote() {
  const id = openId, n = store.get(id); openId = null; shut(false);
  document.body.append(snack);
  if (openBox.open) openBox.close();
  if (n && store.isEmpty(n)) { const snap = before; store.remove(id); undos.push({ before: snap }); say('The note was empty, so it is gone.', true); }
  render({ fresh: false });
  if (cardOf(afterClose)) setActive(afterClose); else search.focus();
}
openBox.addEventListener('cancel', e => { e.preventDefault(); close(); });
openBox.addEventListener('mousedown', e => { if (e.target === openBox) { const r = openBox.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); } });

/* ---------- settings, backup, examples ---------- */

const keysOn = () => setting('keys') !== 'off';
const KEYS = [['c', 'Write a note'], ['l', 'Write a list'], ['/', 'Search'], ['j  k', 'Next, previous note'], ['Arrows', 'The note on that side'], ['n  p', 'Next, previous item in a list'], ['z', 'Undo'], ['?', 'These keys']];
const WRITING = [['Ctrl Enter', 'Put it up, start the next'], ['Esc', 'Put it up, go to the wall'], ['- and a space', 'Start a tick box'], ['Ctrl Shift 8', 'Text to tick box and back'], ['Alt ↑ ↓', 'Move an item']];
function save(name, text, type) { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
const today = () => new Date().toISOString().slice(0, 10);
const saveBackup = () => { save(`stop-press-${today()}.json`, store.backup(), 'application/json'); };
function putExamples() { const list = examples(); act('Examples are up. Take them down in Settings.', list.map(n => n.id), () => list.forEach(n => store.put(n))); }

function settings(part) {
  const box = $('#settings'), look = setting('look') || 'system', count = store.all().filter(n => !store.isEmpty(n)).length, samples = store.all().filter(n => n.sample);
  const table = rows => h('dl', {}, rows.map(([k, v]) => h('div', {}, h('dt', {}, k.split('  ').map(x => h('kbd', {}, x))), h('dd', {}, v))));
  const file = h('input', { type: 'file', multiple: true, accept: '.json,application/json', className: 'off', id: 'bring', tabIndex: -1, 'aria-hidden': true, onchange: () => bring([...file.files]) });
  box.replaceChildren(
    h('div', { className: 'top' }, h('div', { className: 'fit' }, h('h2', { id: 's-title' })), h('button', { className: 'do', type: 'button', onclick: close }, 'Close')),
    h('section', {}, h('h3', {}, 'Look'), h('div', { className: 'pick', role: 'radiogroup', 'aria-label': 'Look' }, ['system', 'light', 'dark'].map(l => h('label', {}, h('input', { type: 'radio', name: 'look', checked: look === l, onchange: () => { setting('look', l === 'system' ? null : l); l === 'system' ? delete document.documentElement.dataset.look : document.documentElement.dataset.look = l; } }), { system: 'Same as the device', light: 'Light', dark: 'Dark' }[l])))),
    h('section', {}, h('h3', {}, 'Your notes'),
      h('p', {}, `${count === 1 ? 'One note lives' : `${count.toLocaleString('en-GB')} notes live`} in this browser and nowhere else. Clearing the browser's site data deletes them, and Safari may do that by itself after a week without a visit. Keep a backup.`),
      h('div', { className: 'words' }, h('button', { className: 'do', type: 'button', onclick: saveBackup }, 'Save a backup'), h('button', { className: 'word', type: 'button', onclick: () => save(`stop-press-${today()}.txt`, store.readable(), 'text/plain') }, 'Save as text')),
      h('p', {}, 'Bring in a backup, or the .json files from a Google Takeout of Keep. Pictures, drawings, labels and reminders stay behind.'),
      h('div', { className: 'words' }, h('button', { className: 'word', type: 'button', onclick: () => file.click() }, 'Bring notes in'), file,
        samples.length ? h('button', { className: 'word', type: 'button', onclick: () => { act('Examples taken down.', samples.map(n => n.id), () => samples.forEach(n => store.remove(n.id))); settings(); } }, 'Take the examples down') : h('button', { className: 'word', type: 'button', onclick: () => { putExamples(); settings(); } }, 'Put up some examples'))),
    h('section', { id: 'keys' }, h('h3', {}, 'Keys'), h('label', { className: 'pick1' }, h('input', { type: 'checkbox', checked: keysOn(), onchange: e => { setting('keys', e.target.checked ? null : 'off'); render(); } }), 'Single letters work on the wall'),
      h('div', { className: 'two' }, table([...KEYS, ...ACTIONS.filter(a => a.key && a.id !== 'back' && a.id !== 'gone').map(a => [a.key.length === 1 && a.key !== a.key.toLowerCase() ? 'Shift ' + a.key.toLowerCase() : a.key, a.label()])]), table(WRITING))));
  if (!box.open) box.showModal();
  drawBill($('#s-title'), 'Settings', .3, .3);
  if (part === 'keys') $('#keys').scrollIntoView();
}
async function bring(files) {
  const sum = { added: 0, kept: 0, bad: 0, unsaved: 0 };
  for (const f of files) { const r = await f.text().then(store.importText, () => null); if (r) for (const k in sum) sum[k] += r[k]; else sum.bad++; }
  settings(); render();
  say([`${sum.added} brought in.`, sum.kept && `${sum.kept} already here.`, sum.bad && `${sum.bad} could not be read.`, sum.unsaved && `${sum.unsaved} did not fit in the browser's storage.`].filter(Boolean).join(' '));
}
for (const id of ['#settings', '#ask']) $(id).addEventListener('mousedown', e => { if (e.target === $(id)) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) id === '#ask' ? $(id).close() : close(); } });
$('#settings').addEventListener('cancel', e => { e.preventDefault(); close(); });

/* ---------- where we are ---------- */

let wallHash = '#/';
function route(e) {
  const [path, query] = location.hash.slice(2).split('?'), [a, b] = path.split('/'), over = a === 'n' || a === 'settings';
  pushed = !!e && over;
  if (!over && openId) shutNote();
  if (a !== 'settings' && $('#settings').open) { document.body.append(snack); $('#settings').close(); }
  if (over) { if (!wall.childElementCount) render(); a === 'n' ? open(decodeURIComponent(b ?? '')) : settings(b); }
  else {
    const p = new URLSearchParams(query), next = a === 'archive' || a === 'trash' ? a : 'wall';
    filter = { q: p.get('q') ?? '', colour: store.COLOURS.includes(p.get('c')) ? p.get('c') : '', list: p.has('list'), open: p.has('open') };
    const changed = next !== view || !wall.childElementCount;
    view = next; wallHash = location.hash || '#/'; if (search.value !== filter.q) search.value = filter.q;
    if (changed) { shown = PAGE; wall.classList.remove('slide'); render(); if (e) scrollTo(0, 0); } else render({ fresh: false });
  }
  document.title = { wall: 'Stop Press', archive: 'Archive, Stop Press', trash: 'Trash, Stop Press' }[view];
  for (const l of document.querySelectorAll('nav a')) l.getAttribute('href') === (view === 'wall' ? '#/' : '#/' + view) ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
}
addEventListener('hashchange', route);
search.addEventListener('input', () => { filter.q = search.value; refilter(); });
search.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); if (search.value) clearFilter(); else if (found[0]) setActive(found[0].id); } if ((e.key === 'ArrowDown' || e.key === 'Enter') && found[0]) { e.preventDefault(); setActive(found[0].id); } });
$('#menu').addEventListener('click', e => menu(e.currentTarget, [['Notes', '#/'], ['Archive', '#/archive'], ['Trash', '#/trash'], ['Settings', '#/settings']].map(([label, to]) => ({ label, run: () => location.hash = to })), 'Menu'));

document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || document.querySelector('dialog[open]')) return;
  const inField = e.target.matches('input:not([type=checkbox]),textarea');
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !inField) { e.preventDefault(); return undo(); }
  if (inField || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = wall.contains(document.activeElement) && store.get(active), hit = k => { e.preventDefault(); return k; };
  if (e.key.startsWith('Arrow') && n) { hit(); return goSide(e.key); }
  if (!keysOn()) return;
  const key = e.key;
  if (key === 'c') { hit(); composer.focus(); }
  else if (key === 'l') { hit(); composer.focus(); if (!draft.lines.at(-1).box) composer.toggleBox(); }
  else if (key === '/') { hit(); search.focus(); search.select(); }
  else if (key === 'j') { hit(); go(1); } else if (key === 'k') { hit(); go(-1); }
  else if (key === 'z') { hit(); undo(); }
  else if (key === '?') { hit(); location.hash = '#/settings/keys'; }
  else if ((key === 'n' || key === 'p') && n) { hit(); const rows = [...cardOf(n.id).querySelectorAll('input:not(:disabled)')], i = rows.indexOf(document.activeElement); rows[i < 0 ? (key === 'n' ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + (key === 'n' ? 1 : -1)))]?.focus(); }
  else if (n && key !== 'Enter') { const a = can(n).find(a => a.key === key); if (a) { hit(); a.run(n, cardOf(n.id).querySelector('.go')); } }
});

/* ---------- storage news ---------- */

function alarm() {
  const box = $('#alarm'), lines = [];
  if (store.failing) lines.push([h('p', {}, h('b', {}, 'Your notes are not being saved.'), ' This browser has no room left, or it blocks storage. What you see is still here until you close the tab.'), h('button', { className: 'do', type: 'button', onclick: saveBackup }, 'Save a backup now')]);
  if (store.broken.length) lines.push([h('p', {}, h('b', {}, store.broken.length === 1 ? 'One note could not be read.' : `${store.broken.length} notes could not be read.`), ' Nothing was deleted. A backup includes them as they are.'), h('button', { className: 'word', type: 'button', onclick: saveBackup }, 'Save a backup')]);
  const text = lines.map(l => l[0].textContent).join();
  if (box.dataset.t !== text) { box.dataset.t = text; box.replaceChildren(...lines.map(l => h('div', {}, l))); }
}
let queued;
store.onChange((id, from) => {
  if (from !== 'here') alarm();
  if (from === 'away') {
    if (id === null || id === draft?.id) { const n = draft && store.get(draft.id); if (n) { draft = n; composer.sync(n); paint(n); } }
    if (openId && (id === null || id === openId)) { const n = store.get(openId); if (n) { openEditor.sync(n); paint(n); } }
  }
  // While a note is written or open the wall waits: it is drawn when the user comes back to it.
  if (id && (id === composing() || id === openId)) return;
  if (queued) return; queued = true;
  queueMicrotask(() => { queued = false; if (openId) return; if (from === 'here') slide(); render({ fresh: from === 'here' && !lifted.size && !document.activeElement?.matches('.add') }); });
});

let wide = 0, composerWide = 0;
new ResizeObserver(() => { if (wall.clientWidth !== wide) { wide = wall.clientWidth; wall.classList.remove('slide'); place(true); if (Math.abs(composerWide - $('#write').clientWidth) > 1) { composerWide = $('#write').clientWidth; composer.refit(); } } }).observe(wall);

store.load(); store.follow();
drawBill($('#wordmark'), 'Stop Press', 1.1, 1);
const left = (() => { try { return store.get(sessionStorage.getItem('stoppress:draft')); } catch {} })();
if (left && left.state === 'wall') { draft = left; composer.show(draft); paint(draft); kepts.textContent = 'Saved'; } else blank();
route(); alarm();
if (!phone.matches && !location.hash.startsWith('#/n/') && !location.hash.startsWith('#/settings')) composer.focus();
// Widths measured before the typeface arrived are wrong: set everything once more.
document.fonts.load('800 100px Archivo').then(() => { forget(); drawBill($('#wordmark'), 'Stop Press', 1.1, 1); cards.forEach(li => li.stamp = ''); wall.classList.remove('slide'); if (wall.querySelector('.empty')) wall.replaceChildren(); render(); composer.refit(); document.documentElement.dataset.set = ''; });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
