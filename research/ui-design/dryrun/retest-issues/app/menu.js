// One list to choose from, used by every field, filter, menu and the command palette: type to narrow, arrows, Enter.
import { $, S, all, me, people, numOf, store } from './core.js';
import { STATES, PRIOS, COLORS, isOpen, isDay, family, uid } from './store.js';
import { icon, stateIcon, prioIcon, face, set } from './parts.js';
import { esc, fold, near, matches, day, addDays, dayText } from './text.js';
import { leave } from './motion.js';

const pop = $('menu');
let now = null, pressed = null;
// the press that closes a menu lands on its own button as well: that click must not open it again
document.addEventListener('pointerdown', (e) => { pressed = now?.anchor?.contains?.(e.target) && now.isButton ? now.anchor : null; }, true);

/** items: () => [{ label, mark, hint, on, run, danger, group, note }]. keep: stays open after a choice. */
export function listbox(box, { items, keep, create, placeholder, search, onpick, empty = 'Nothing found', label }) {
  box.innerHTML = `${search ? `<div class="ask"><input type="text" role="combobox" aria-expanded="true" aria-controls="${box.id}list" aria-autocomplete="list" aria-label="${esc(label || placeholder)}" placeholder="${esc(placeholder || 'Search')}" autocomplete="off" spellcheck="false"></div>` : ''}<div class="opts" id="${box.id}list" role="listbox" tabindex="-1" aria-label="${esc(label || '')}"></div>`;
  const input = box.querySelector('input'), list = box.querySelector('.opts'), focus = input || list;
  let shown = [], at = -1;
  const mark = (n, scroll) => {
    at = n;
    [...list.querySelectorAll('.opt')].forEach((o, k) => o.classList.toggle('at', k === n));
    const o = list.querySelectorAll('.opt')[n];
    if (o) { focus.setAttribute('aria-activedescendant', o.id); if (scroll) o.scrollIntoView({ block: 'nearest' }); } else focus.removeAttribute('aria-activedescendant');
  };
  const drawIt = (first) => {
    const q = fold(input?.value.trim() || ''), src = items(input?.value.trim() || '');
    shown = q ? src.filter((x) => x.any || q.split(/\s+/).every((w) => fold(`${x.label} ${x.words || ''}`).split(/[\s/]+/).some((y) => near(w, y)))) : src;
    if (q && !src.some((x) => x.any)) shown.sort((a, b) => fold(b.label).startsWith(q) - fold(a.label).startsWith(q));
    if (create && q && !src.some((x) => fold(x.label) === q)) shown.push({ label: `Create "${input.value.trim()}"`, mark: icon('plus'), run: () => create(input.value.trim()) });
    let group;
    set(list, shown.map((x, k) => {
      const head = !q && x.group !== group ? `<div class="grp${x.group ? '' : ' bare'}" role="presentation">${esc(x.group || '')}</div>` : '';
      group = x.group;
      return `${k || x.group ? head : ''}<div class="opt${x.danger ? ' danger' : ''}" role="option" id="${box.id}o${k}" data-n="${k}" aria-selected="${!!x.on}">${x.mark ? `<span class="mk">${x.mark}</span>` : ''}<span class="lb">${esc(x.label)}</span>${x.note ? `<span class="nt">${esc(x.note)}</span>` : ''}${x.on ? icon('check') : x.hint ? `<kbd>${esc(x.hint)}</kbd>` : ''}</div>`;
    }).join('') || `<p class="none">${empty}</p>`);
    const chosen = shown.findIndex((x) => x.on);
    mark(first && !q ? Math.max(0, chosen) : Math.min(Math.max(at, 0), shown.length - 1), first);
  };
  const choose = (n) => { const x = shown[n]; if (!x) return; if (keep && !x.last) { x.run(); if (create && input) input.value = ''; drawIt(); } else { onpick(); x.run(); } };
  box.onkeydown = (e) => {
    if (e.isComposing || e.target.matches('[type=date]')) return;
    const n = shown.length, to = { ArrowDown: (at + 1) % n, ArrowUp: (at - 1 + n) % n, Home: input ? undefined : 0, End: input ? undefined : n - 1 }[e.key];
    if (to !== undefined && n) { e.preventDefault(); mark(to, true); return; }
    if (e.key === 'Enter' || (e.key === ' ' && !input)) { e.preventDefault(); choose(at); return; }
    if (e.key === 'Tab') { if (box === pop) { e.preventDefault(); onpick(); } return; }
    if (!input && /^\S$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { const k = shown.findIndex((x, j) => j > at && fold(x.label).startsWith(fold(e.key))); mark(k < 0 ? Math.max(0, shown.findIndex((x) => fold(x.label).startsWith(fold(e.key)))) : k, true); }
  };
  if (input) input.oninput = () => { at = 0; drawIt(); };
  list.onpointermove = (e) => { const o = e.target.closest('.opt'); if (o && +o.dataset.n !== at) mark(+o.dataset.n); };
  list.onclick = (e) => { const o = e.target.closest('.opt'); if (o) choose(+o.dataset.n); };
  drawIt(true);
  focus.focus({ preventScroll: true });
  return drawIt;
}

/** anchor: the button, or a point { x, y } for the right mouse button. */
export function menu(anchor, opts) {
  if (anchor === pressed) { pressed = null; return; }
  if (pop.matches(':popover-open')) pop.hidePopover();
  const point = 'x' in anchor && !(anchor instanceof Element);
  now = { isButton: !point, anchor: point ? opts.back : anchor, back: point ? opts.back : opts.back || anchor };
  if (!point) anchor.setAttribute('aria-expanded', 'true');
  const n = opts.items('').length;
  pop.classList.toggle('wide', !!opts.wide);
  pop.style.cssText = '';
  const home = document.querySelector('dialog[open]') || document.body; // outside an open dialog everything is inert, menus too
  if (pop.parentNode !== home) home.append(pop);
  pop.showPopover();
  listbox(pop, { search: opts.create || n > 8 || opts.search, onpick: () => close(), ...opts });
  if (opts.foot) { const f = document.createElement('div'); f.className = 'foot'; f.innerHTML = opts.foot; pop.append(f); opts.wire?.(f, close); }
  if (matchMedia('(max-width: 760px)').matches) return; // a sheet at the bottom, by CSS
  const a = point ? { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y } : anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, gap = point ? 2 : 6;
  const under = innerHeight - a.bottom - gap - 8, over = a.top - gap - 8, down = h <= under || under >= over;
  pop.style.maxHeight = `${Math.min(460, down ? under : over)}px`;
  pop.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, a.right > innerWidth - w ? a.right - w : a.left))}px`;
  pop.style.top = down ? `${a.bottom + gap}px` : `${a.top - gap - Math.min(h, over, 460)}px`;
}
export const menuOpen = () => pop.matches(':popover-open');
export const menuHas = (el) => pop.contains(el);
pop.addEventListener('toggle', (e) => { if (e.newState === 'closed' && !menuOpen()) document.body.append(pop); }); // a dialog that is filled anew would throw it away
export function close() { if (pop.matches(':popover-open')) pop.hidePopover(); }
pop.addEventListener('beforetoggle', (e) => {
  if (e.newState !== 'closed') return;
  leave(pop, null, matchMedia('(max-width: 760px)').matches ? 'bottom' : undefined);
  now?.anchor?.setAttribute?.('aria-expanded', 'false');
  const back = now?.back, inside = pop.contains(document.activeElement);
  now = null;
  if (inside && back?.isConnected) back.focus({ preventScroll: true });
});

// ---- the fields of an issue ----
export const FIELDS = { state: 'State', prio: 'Priority', who: 'Person', labels: 'Labels', project: 'Project', due: 'Due', parent: 'Parent', blocked: 'Blocked by' };
/** get: () => something shaped like an issue. apply: takes a patch. ids: the issues in question, so that nothing blocks itself. */
export function field(anchor, name, get, apply, { ids = [], back } = {}) {
  const s = S(), one = (k, v) => ({ on: get()[k] === v, run: () => apply({ [k]: v }) });
  const other = (test) => (q) => all().filter((i) => !ids.includes(i.id) && !i.archived && test(i) && (!q || matches(q, i))).sort((a, b) => isOpen(b) - isOpen(a) || b.updated - a.updated).slice(0, 40);
  const line = (i, extra) => ({ any: true, label: i.title, note: numOf(i.id), mark: stateIcon(i.state), ...extra });
  const opts = {
    state: { items: () => STATES.map(([k, n]) => ({ label: n, mark: stateIcon(k), ...one('state', k) })) },
    prio: { items: () => [0, 1, 2, 3, 4].map((p) => ({ label: PRIOS[p], mark: prioIcon(p), ...one('prio', p) })) },
    who: { search: people().length > 6, items: () => [{ label: 'Nobody', mark: face(s, null), ...one('who', null) }, ...people().sort(([a]) => (a === me() ? -1 : 0)).map(([id, p]) => ({ label: p.name, note: id === me() ? 'you' : '', mark: face(s, id), ...one('who', id) }))] },
    project: {
      placeholder: 'Find or create a project',
      create: (n) => { const id = uid(); store.change('Project created', ({ put }) => put('projects', id, { name: n.slice(0, 60) })); apply({ project: id }); },
      items: () => [{ label: 'No project', mark: icon('box'), ...one('project', null) }, ...Object.entries(S().projects).map(([id, p]) => ({ label: p.name, mark: icon('box'), ...one('project', id) }))],
    },
    labels: {
      keep: true, placeholder: 'Find or create a label',
      create: (n) => { const id = uid(); store.change('Label created', ({ put }) => put('labels', id, { name: n.slice(0, 40), color: COLORS[Object.keys(S().labels).length % COLORS.length] })); apply({ labels: [...get().labels, id] }); },
      items: () => Object.entries(S().labels).map(([id, l]) => ({ label: l.name, mark: `<span class="dot ${l.color}"></span>`, on: get().labels.includes(id), run: () => apply({ labels: get().labels.includes(id) ? get().labels.filter((x) => x !== id) : [...get().labels, id] }) })),
    },
    due: {
      items: () => {
        const t = day(), dow = new Date(`${t}T12:00`).getDay();
        return [['Today', 0], ['Tomorrow', 1], ['Next Monday', (8 - dow) % 7 || 7], ['In a week', 7], ['In two weeks', 14]].map(([n, k]) => ({ label: n, note: k > 1 ? dayText(addDays(t, k)) : '', ...one('due', addDays(t, k)) })).concat(get().due ? [{ label: 'No date', group: '', ...one('due', null), on: false }] : []);
      },
      foot: `<label>Date <input type="date" value="${get().due || ''}"></label>`,
      wire: (f, done) => { const i = f.querySelector('input'); const take = () => { if (i.value && isDay(i.value)) { done(); apply({ due: i.value }); } }; i.onkeydown = (e) => { if (e.key === 'Enter') { e.stopPropagation(); take(); } if (e.key === 'Escape') i.value = get().due || ''; }; i.onblur = () => { if (i.value !== (get().due || '')) take(); }; },
    },
    parent: { search: true, wide: true, placeholder: 'Find an issue', items: (q) => [...(q ? [] : [{ any: true, label: 'No parent', mark: icon('x'), ...one('parent', null) }]), ...other((i) => !ids.some((x) => family(S(), x).has(i.id)))(q).map((i) => line(i, one('parent', i.id)))] },
    blocked: { search: true, wide: true, keep: true, placeholder: 'Find an issue', items: (q) => other((i) => isOpen(i) || get().blocked.includes(i.id))(q).map((i) => line(i, { on: get().blocked.includes(i.id), run: () => apply({ blocked: get().blocked.includes(i.id) ? get().blocked.filter((x) => x !== i.id) : [...get().blocked, i.id] }) })) },
  }[name];
  menu(anchor, { label: FIELDS[name], back, ...opts });
}
