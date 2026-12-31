import { h, icon, iconButton, menu, pop, toast, undoLast, rescueToast, say, plural, save, logo } from './dom.js';
import { store, start, put, remove, onChange, retry, clean, blank, uid, isEmpty, merge, backup, readBackup, DEMO, COLOURS, blobOf } from './store.js';
import { createEditor, toPicture } from './editor.js';
import { card, nameList, linesFor, waitingNames } from './card.js';
import { colourPanel, labelPanel, remindPanel, addNamed, byName, nextTime, when, calendarFile, COLOUR_NAMES } from './panels.js';
import { waitingLines, setSaid, renameLead, plain, firstWords, match, norm } from './lines.js';
import { readKeep } from './keep.js';
import { samples } from './samples.js';

const $ = s => document.querySelector(s);
const main = $('main'), side = $('#side'), dialog = $('#note'), search = $('#q');
const prefs = JSON.parse(localStorage.getItem('oh-and.prefs') || '{}');
const setPref = (k, v) => { prefs[k] = v; localStorage.setItem('oh-and.prefs', JSON.stringify(prefs)); };
const notes = () => [...store.notes.values()].filter(n => n.id !== composer?.note.id || !composing());
const live = () => notes().filter(n => !n.trashed), shown = () => live().filter(n => !n.archived);
const fine = matchMedia('(hover: hover) and (pointer: fine)'), phone = matchMedia('(max-width: 599px)');

// ---------------------------------------------------------------- routes
let base = '/', editor = null, composer = null, visit = null, ours = 0;
const path = () => decodeURI(location.hash.slice(1)) || '/';
const parse = p => { const [a, q = ''] = p.split('?'), [, view = '', id = ''] = a.split('/'); return { view, id: decodeURIComponent(id), q: new URLSearchParams(q) }; };
function go(to, { replace = false } = {}) {
  if (!replace) { history.replaceState({ ...history.state, y: scrollY, limit }, ''); ours++; }
  history[replace ? 'replaceState' : 'pushState']({ n: ours }, '', '#' + to);
  route(replace ? undefined : 0);
}
addEventListener('popstate', () => { ours = history.state?.n || 0; route(history.state?.y ?? 0); });
history.scrollRestoration = 'manual';
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#/"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
  e.preventDefault();
  const to = a.getAttribute('href').slice(1);
  $('#side:popover-open')?.hidePopover();
  if (to === path()) return scrollTo({ top: 0 });
  go(to);
});

function route(y) {
  const r = parse(path()), over = r.view === 'note' || r.view === 'new';
  if (r.view === 'search' && document.activeElement !== search) search.value = r.q.get('q') || '';
  if (!over) {
    const changed = base !== path(); base = path();
    if (dialog.open) closeDialog();
    if (changed) { selected.clear(); visit = null; limit = y ? history.state?.limit || 60 : 60; if (parse(base).view !== 'search') search.value = ''; }
    draw();
    if (changed || y !== undefined) {
      if (y !== undefined) scrollTo(0, y);
      if (changed && !r.view) { if (fine.matches && document.activeElement !== search) composer.el.querySelector('[data-part="text"]')?.focus({ preventScroll: true }); }
      else if (changed && r.view !== 'search') main.querySelector('h1')?.focus({ preventScroll: true });
    }
  } else { if (!main.firstChild) draw(); openNote(r); }
  title();
}
function title() {
  const r = parse(path()), due = shown().filter(isDue).length;
  const t = { '': 'Notes', note: firstWords(store.notes.get(r.id) || blank()), new: 'New note', with: store.names.get(r.id)?.name, label: store.labels.get(r.id)?.name, reminders: 'Reminders', archive: 'Archive', bin: 'Bin', settings: 'Settings', search: 'Search' }[r.view];
  document.title = `${due ? `(${due}) ` : ''}${t || 'Notes'} · Oh, and`;
}

// ---------------------------------------------------------------- the open note
function openNote(r) {
  const n = r.view === 'new' ? null : store.notes.get(r.id);
  if (r.view === 'note' && !n) { toast('This note is not on this device any more.'); return go('/', { replace: true }); }
  if (dialog.open && editor && (n ? editor.note.id === n.id : editor.isNew)) return;
  const label = parse(base).view === 'label' ? [parse(base).id] : [];
  editor = createEditor(n || clean({ ...blank(), labels: label }), { fresh: !n, close: closeNote, more: ed => noteMenu([ed.note], ed) });
  dialog.replaceChildren(h('div.dialog-top', null, iconButton('arrow-left', 'Back to the list', () => closeNote())), editor.el);
  dialog.dataset.color = editor.note.color;
  if (!dialog.open) dialog.showModal();
  if (!n || (fine.matches && !n.trashed)) editor.focus(); else dialog.querySelector('.dialog-top button').focus();
  if (n?.trashed) editor.el.inert = true, dialog.querySelector('.dialog-top').append(h('p', null, 'In the bin.'), h('button.btn', { type: 'button', onclick: () => { act.restore([n]); editor.el.inert = false; dialog.querySelector('.dialog-top p')?.remove(); dialog.querySelector('.dialog-top .btn')?.remove(); } }, 'Restore'));
}
/** Leaves the note: back in history if we came from the list, else to the list. */
function closeNote(again) {
  if (again === true) { const e = editor; e.flush(); editor = null; dialog.replaceChildren(); return go('/new', { replace: true }); }
  if (ours > 0) history.back(); else go(base, { replace: true });
}
function closeDialog() {
  const id = editor?.note.id, empty = editor && !editor.isNew && isEmpty(editor.note);
  editor?.flush(); editor = null;
  rescueToast(dialog); dialog.close(); dialog.replaceChildren();
  if (empty) remove('notes', [id]);
  draw(); focusCard(id);
}
dialog.addEventListener('cancel', e => { e.preventDefault(); if (e.target === dialog) closeNote(); });
let downOn = null;
dialog.addEventListener('pointerdown', e => { downOn = e.target; });
dialog.addEventListener('click', e => { if (e.target === dialog && downOn === dialog) closeNote(); });
function focusCard(id) { const a = main.querySelector(`.card[data-id="${CSS.escape(id || '')}"] .open`); if (a && !phone.matches) a.focus({ preventScroll: true }); }

// ---------------------------------------------------------------- the field on top
const composing = () => composer && !composer.isNew;
function newComposer(text) {
  const r = parse(base), labels = r.view === 'label' ? [r.id] : [];
  composer = createEditor(clean({ ...blank(), labels, text: text || '' }), { inline: true, fresh: true, close: again => endComposer(true, again), more: ed => noteMenu([ed.note], ed) });
  composer.el.classList.add('composer'); if (labels.length) composer.el.classList.add('empty');
  composer.el.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented && !composer.el.querySelector(':popover-open')) { e.preventDefault(); endComposer(true); }
  });
  composer.el.addEventListener('focusin', () => composer.el.classList.add('open'));
  return composer.el;
}
async function endComposer(refocus) {
  const old = composer, id = old.note.id, keep = !isEmpty(old.note);
  const had = keep || old.el.contains(document.activeElement);
  const saved = old.flush();
  composer = null;
  const host = $('.composer-host'); host?.replaceChildren(newComposer());
  if (!keep && !old.isNew) remove('notes', [id]);
  draw(); await saved;
  if (keep) { say('Saved'); const c = main.querySelector(`.card[data-id="${CSS.escape(id)}"]`); c?.classList.add('fresh'); }
  if (refocus && had && fine.matches) composer.focus();
}
addEventListener('pointerdown', e => {
  if (!composer || e.target.closest('.composer, .pop, .toast') || !document.contains(e.target)) return;
  if (!composer.isNew || !isEmpty(composer.note)) endComposer(false); else composer.el.classList.remove('open');
}, true);

// ---------------------------------------------------------------- what can be done to notes
async function edit(list, change, text) {
  const old = list.map(n => store.notes.get(n.id)).filter(Boolean);
  await put('notes', ...old.map(n => ({ ...n, ...change(n) })));
  if (text) toast(text, () => put('notes', ...old));
}
const count = (list, one, many) => list.length === 1 ? one : `${list.length} notes ${many}`;
const act = {
  pin: l => { const on = !l.every(n => n.pinned); return edit(l, () => ({ pinned: on, archived: on ? false : undefined }), l.length > 1 && `${l.length} notes ${on ? 'pinned' : 'unpinned'}.`); },
  colour: (l, color) => edit(l, () => ({ color })),
  archive: l => edit(l, () => ({ archived: true, pinned: false }), count(l, 'Moved to the archive.', 'moved to the archive.')),
  unarchive: l => edit(l, () => ({ archived: false }), count(l, 'Back with your notes.', 'back with your notes.')),
  bin: l => edit(l, () => ({ trashed: Date.now(), pinned: false }), count(l, 'Moved to the bin.', 'moved to the bin.')),
  restore: l => edit(l, () => ({ trashed: 0 }), count(l, 'Restored.', 'restored.')),
  remind: (l, remind) => edit(l, n => ({ remind, archived: remind ? false : n.archived })),
  label: (l, id, on) => edit(l, n => ({ labels: on ? [...new Set([...n.labels, id])] : n.labels.filter(x => x !== id) })),
  tick(noteId, itemId) {
    const n = store.notes.get(noteId), it = n.items.find(i => i.id === itemId);
    edit([n], () => ({ edited: Date.now(), items: n.items.map(i => i.id === itemId ? { ...i, done: !i.done } : i) }), `Ticked “${it.text.slice(0, 40)}”.`);
  },
  async copy(l) { try { await navigator.clipboard.writeText(l.map(plain).join('\n\n---\n\n')); toast('Copied as text.'); } catch { toast('The browser did not allow copying. Open the note and copy it there.'); } },
  async twin(n) { const c = clean({ ...n, id: uid(), created: Date.now(), edited: Date.now(), pinned: false, items: n.items.map(i => ({ ...i, id: uid() })) }); await put('notes', c); toast('Copy made.', () => remove('notes', [c.id])); },
  async share(n) { try { await navigator.share({ title: n.title || undefined, text: plain(n) }); } catch (e) { if (e.name !== 'AbortError') toast('Sharing did not work here. You can copy the text instead.'); } },
  print(n) { const p = h('div.print', null, card(n)); document.body.append(p); print(); p.remove(); },
  async done(n) { const next = nextTime(n.remind); await edit([n], () => ({ remind: next ? { ...n.remind, at: next, told: undefined } : null }), next ? `Done. Next: ${when(next)}.` : 'Done.'); },
  later: n => { const d = new Date(Date.now() + 864e5); d.setHours(9, 0, 0, 0); return edit([n], () => ({ remind: { ...n.remind, at: +d, told: undefined } }), `Back ${when(+d)}.`); },
  tools(n, el) {
    if (n.trashed) return [h('div.card-bar', null, iconButton('archive-restore', 'Restore', () => step(el, () => act.restore([n]))), iconButton('trash-2', 'Delete for good', () => step(el, () => forever([n]))))];
    const now = () => store.notes.get(n.id) || n, one = f => e => f(e.currentTarget);
    const dots = iconButton('ellipsis-vertical', 'More', () => menu(dots, noteMenu([now()], null, el), 'More'));
    el.addEventListener('contextmenu', e => { if (e.target.closest('a[target]') || !fine.matches) return; e.preventDefault(); dots.click(); });
    return [
      h('button.pick', { type: 'button', 'aria-label': 'Select', 'aria-pressed': String(selected.has(n.id)), onclick: e => pick(n.id, e.shiftKey) }, icon('check')),
      iconButton('pin', n.pinned ? 'Unpin' : 'Pin', () => step(el, () => act.pin([now()]), true), { className: 'ib pin' + (n.pinned ? ' on' : ''), 'aria-pressed': String(n.pinned) }),
      h('div.card-bar', null,
        ...(n.remind ? [] : [iconButton('bell', 'Reminder', one(b => remindPanel(b, now().remind, r => act.remind([now()], r))), { className: 'ib wide' })]),
        iconButton('palette', 'Colour', one(b => colourPanel(b, now().color, c => act.colour([now()], c))), { className: 'ib wide' }),
        iconButton('tag', 'Labels', one(b => labelPanel(b, id => now().labels.includes(id), (id, on) => act.label([now()], id, on))), { className: 'ib wide' }),
        n.archived ? iconButton('archive-restore', 'Take out of the archive', () => step(el, () => act.unarchive([now()])), { className: 'ib wide' }) : iconButton('archive', 'Archive', () => step(el, () => act.archive([now()])), { className: 'ib wide' }),
        dots)];
  },
};
/** After an action the focus goes on to the next note. */
async function step(el, f, stay) {
  const all = [...main.querySelectorAll('.card')], i = all.indexOf(el), next = stay ? el : all[i + 1] || all[i - 1];
  await f(); focusCard(next?.dataset.id);
}
function noteMenu(l, ed, el) {
  const n = l[0], run = f => () => ed ? leaveThen(f) : el ? step(el, f) : f(), same = f => async () => { await ed?.flush(); return f(store.notes.get(n.id) || n); };
  const a = () => el?.querySelector('.card-bar .ib:last-of-type') || $('.dialog-top button');
  return [
    ...(ed ? [] : [
      { icon: 'pin', name: n.pinned ? 'Unpin' : 'Pin', run: () => act.pin([n]) },
      { icon: 'bell', name: 'Reminder', run: b => remindPanel(b, n.remind, r => act.remind([n], r)) },
      { icon: 'tag', name: 'Labels', run: b => labelPanel(b, id => store.notes.get(n.id).labels.includes(id), (id, on) => act.label([n], id, on)) },
      { icon: 'palette', name: 'Colour', run: b => colourPanel(b, n.color, c => act.colour([n], c)) },
      { icon: 'circle-check', name: 'Select', run: () => pick(n.id) }, '-']),
    { icon: 'copy', name: 'Copy as text', run: same(x => act.copy([x])) },
    { icon: 'copy-plus', name: 'Duplicate', run: same(x => act.twin(x)) },
    navigator.share && { icon: 'share', name: 'Share', run: same(x => act.share(x)) },
    { icon: 'printer', name: 'Print', run: same(x => act.print(x)) },
    (ed?.note || n).remind && { icon: 'calendar-plus', name: 'Add to calendar', run: same(x => save(calendarFile(x, firstWords(x), plain(x)), 'reminder.ics')) },
    '-',
    n.archived ? { icon: 'archive-restore', name: 'Take out of the archive', run: run(() => act.unarchive(l)) } : { icon: 'archive', name: 'Archive', run: run(() => act.archive(l)) },
    { icon: 'trash-2', name: 'Delete', danger: true, key: ed ? '' : 'Del', run: run(() => act.bin(l)) },
  ].filter(Boolean);
}
async function leaveThen(f) {
  if (composer && !dialog.open) { await composer.flush(); endComposer(false); return f(); }
  await editor.flush();
  addEventListener('popstate', () => setTimeout(f), { once: true });
  if (ours > 0) history.back(); else { go(base, { replace: true }); f(); }
}
function forever(l) {
  return new Promise(ok => {
    const d = h('dialog.ask', { onclose: () => { d.remove(); ok(); } },
      h('h2', null, l.length === 1 ? 'Delete this note for good?' : `Delete ${l.length} notes for good?`), h('p', null, 'They cannot be brought back.'.replace('They', l.length === 1 ? 'It' : 'They')),
      h('div.row', null, h('button.btn.main', { type: 'button', autofocus: true, onclick: () => d.close() }, l.length === 1 ? 'Keep it' : 'Keep them'), h('button.btn.danger', { type: 'button', onclick: async () => { await remove('notes', l.map(n => n.id)); d.close(); } }, 'Delete for good')));
    document.body.append(d); d.showModal();
  });
}

// ---------------------------------------------------------------- several notes
const selected = new Set(); let lastPick = null;
function pick(id, range) {
  const all = [...main.querySelectorAll('.card')].map(c => c.dataset.id);
  if (range && lastPick) { const [a, b] = [all.indexOf(lastPick), all.indexOf(id)].sort((x, y) => x - y); all.slice(a, b + 1).forEach(x => selected.add(x)); }
  else selected.has(id) ? selected.delete(id) : selected.add(id);
  lastPick = id; drawSelection();
}
function drawSelection() {
  for (const id of [...selected]) if (!store.notes.has(id) || !main.querySelector(`.card[data-id="${CSS.escape(id)}"]`)) selected.delete(id);
  main.classList.toggle('choosing', selected.size > 0);
  main.querySelectorAll('.card').forEach(c => { const on = selected.has(c.dataset.id); c.classList.toggle('chosen', on); c.querySelector('.pick')?.setAttribute('aria-pressed', String(on)); });
  const bar = $('#chosen'), l = () => [...selected].map(id => store.notes.get(id));
  bar.hidden = !selected.size;
  if (!selected.size) return bar.replaceChildren();
  const all = f => async () => { const list = l(); selected.clear(); await f(list); drawSelection(); };
  const inBin = l().every(n => n.trashed);
  bar.replaceChildren(iconButton('x', 'Clear selection', clear, { key: 'Esc' }), h('strong', null, String(selected.size), h('span', null, ' selected')), h('span.gap'),
    ...(inBin ? [iconButton('archive-restore', 'Restore', all(act.restore)), iconButton('trash-2', 'Delete for good', all(forever))] : [
      iconButton('pin', 'Pin', all(act.pin)), iconButton('palette', 'Colour', e => colourPanel(e.currentTarget, null, c => all(x => act.colour(x, c))())),
      iconButton('tag', 'Labels', e => labelPanel(e.currentTarget, id => { const k = l().filter(n => n.labels.includes(id)).length; return k === 0 ? false : k === selected.size ? true : null; }, (id, on) => act.label(l(), id, on))),
      iconButton('copy', 'Copy as text', all(act.copy)), iconButton('archive', 'Archive', all(act.archive)), iconButton('trash-2', 'Delete', all(act.bin), { key: 'Del' })]));
}
const clear = () => { selected.clear(); drawSelection(); };

// ---------------------------------------------------------------- the wall
const cache = new Map(); let limit = 60;
function wall(list, opt = {}) {
  const w = h('div.wall', { role: 'list' });
  w.append(...list.map(n => {
    const sig = JSON.stringify([n, n.pics.map(p => p.id), opt.inList?.(n), isDue(n), n.remind && when(n.remind.at), store.names.size, nameSig, labelSig]);
    const old = cache.get(n.id);
    const el = old?.sig === sig ? old.el : card(n, { act, inList: opt.inList?.(n) });
    el.setAttribute('role', 'listitem');
    cache.set(n.id, { sig, el });
    return el;
  }));
  return w;
}
let nameSig = '', labelSig = '';
/** Equal columns, each note goes where there is room first. The order of Tab stays the order of the list. */
function layout() {
  for (const w of main.querySelectorAll('.wall')) {
    const wide = w.clientWidth; if (!wide) continue;
    const gap = phone.matches ? 8 : 14, cols = prefs.list ? 1 : Math.max(phone.matches && wide > 300 ? 2 : 1, Math.floor((wide + gap) / (236 + gap)));
    const cw = prefs.list ? Math.min(wide, 720) : Math.floor((wide - gap * (cols - 1)) / cols), y = Array(cols).fill(0), kids = [...w.children];
    kids.forEach(c => { if (c.style.width !== cw + 'px') c.style.width = cw + 'px'; });
    const tall = kids.map(c => c.offsetHeight);
    kids.forEach((c, i) => { let k = 0; for (let j = 1; j < cols; j++) if (y[j] < y[k] - 4) k = j; c.style.left = k * (cw + gap) + 'px'; c.style.top = y[k] + 'px'; y[k] += tall[i] + gap; });
    w.style.height = Math.max(0, ...y) - gap + 'px';
  }
}
let framed = 0; const relay = () => { cancelAnimationFrame(framed); framed = requestAnimationFrame(layout); };
new ResizeObserver(relay).observe(main);
main.addEventListener('load', e => { if (e.target.tagName === 'IMG') relay(); }, true);
document.fonts?.addEventListener?.('loadingdone', relay);

/** One Tab stop for all cards, arrows move where the eye expects. */
function rove() {
  const all = [...main.querySelectorAll('.card')], on = document.activeElement?.closest?.('.card');
  const set = el => all.forEach(c => c.querySelectorAll('a, button, input').forEach(x => { x.tabIndex = c === el ? 0 : -1; }));
  set(all.includes(on) ? on : all[0]);
  main.onfocusin = null;
  main.rove = set;
}
main.addEventListener('focusin', e => { const c = e.target.closest('.card'); if (c) main.rove?.(c); });
main.addEventListener('keydown', e => {
  if (!e.target.matches('.card .open')) return;
  const el = e.target.closest('.card'), all = [...main.querySelectorAll('.card')], i = all.indexOf(el), id = el.dataset.id, n = store.notes.get(id);
  let to = { ArrowRight: all[i + 1], ArrowLeft: all[i - 1], Home: all[0], End: all.at(-1) }[e.key];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const a = el.getBoundingClientRect(), down = e.key === 'ArrowDown', x = a.left + a.width / 2;
    to = all.map(c => [c, c.getBoundingClientRect()]).filter(([, b]) => b.left < x && b.right > x && (down ? b.top >= a.bottom - 2 : b.bottom <= a.top + 2)).sort((p, q) => down ? p[1].top - q[1].top : q[1].top - p[1].top)[0]?.[0];
    e.preventDefault();
    if (!to && !down) return composer?.focus();
  }
  if (to) { e.preventDefault(); to.querySelector('.open').focus(); to.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === ' ') { e.preventDefault(); pick(id, e.shiftKey); }
  else if (e.key === 'Delete') { e.preventDefault(); selected.size ? $('#chosen [aria-label^="Delete"]')?.click() : step(el, () => n.trashed ? forever([n]) : act.bin([n])); }
});

// ---------------------------------------------------------------- views
const isDue = n => !!n.remind && n.remind.at <= Date.now() && !n.trashed;
const SORTS = { created: 'Newest first', edited: 'Last changed', title: 'A to Z' };
const sorted = l => l.sort(prefs.sort === 'title' ? (a, b) => firstWords(a).localeCompare(firstWords(b)) : prefs.sort === 'edited' ? (a, b) => b.edited - a.edited : (a, b) => b.created - a.created);
const head = (text, ...kids) => h('div.head', null, h('h1', { tabindex: -1 }, text), h('span.gap'), kids);
const sub = (text, ...kids) => h('div.sub', null, h('h2', null, text), kids);
const tools = () => {
  const s = h('button.quiet', { type: 'button', onclick: () => menu(s, Object.entries(SORTS).map(([k, name]) => ({ icon: 'arrow-down', name, on: (prefs.sort || 'created') === k, run: () => { setPref('sort', k); draw(); } })), 'Order') }, SORTS[prefs.sort || 'created'], icon('chevron-down'));
  const v = iconButton(prefs.list ? 'layout-grid' : 'rows-3', prefs.list ? 'Show as cards' : 'Show as one column', () => { setPref('list', !prefs.list); draw(); main.querySelector('.view')?.focus(); }, { className: 'ib view' });
  return [h('span.gap'), s, v];
};
function cut(list) { return list.slice(0, limit); }
function endOf(list) {
  if (list.length <= limit) return null;
  const more = h('button.btn.more', { type: 'button', onclick: () => { limit += 120; draw(); } }, `Show more, ${list.length - limit} left`);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); limit += 120; draw(); } }, { rootMargin: '800px' }).observe(more);
  return more;
}
const empty = (text, ...kids) => h('div.empty-view', null, h('p', null, text), kids);

const views = {
  ''() {
    const all = sorted(shown()), due = all.filter(isDue), rest = all.filter(n => !isDue(n)), pinned = rest.filter(n => n.pinned), other = rest.filter(n => !n.pinned);
    if (!all.length) return [h('h1.sr', { tabindex: -1 }, 'Notes'), ...(live().length ? [empty('Nothing on the wall. Your notes are in the archive.')] : [welcome()])];
    return [h('h1.sr', { tabindex: -1 }, 'Notes'),
      due.length ? h('section.due', null, sub(due.length === 1 ? 'You wanted this back' : 'You wanted these back'), wall(due), ) : null,
      band(),
      pinned.length ? h('section', null, sub('Pinned'), wall(pinned)) : null,
      h('section', null, sub(pinned.length || due.length ? 'Others' : 'Notes', ...tools()), wall(cut(other)), endOf(other)),
    ];
  },
  label(r) {
    const l = store.labels.get(r.id); if (!l) return [head('Label not found'), empty('This label was deleted.', h('a.btn', { href: '#/' }, 'All notes'))];
    const list = sorted(shown().filter(n => n.labels.includes(l.id)));
    return [head(l.name, more('labels', l)), h('section', null, list.length ? sub(plural(list.length, 'note'), ...tools()) : null, wall(cut(list)), endOf(list)), list.length ? null : empty(`No notes with “${l.name}” yet. What you write above gets this label.`)];
  },
  with(r) {
    const n = store.names.get(r.id); if (!n) return [head('Name not found'), empty('This name was removed. The lines are still in your notes.', h('a.btn', { href: '#/' }, 'All notes'))];
    const lines = linesFor(n.id, live()), key = l => l.key;
    visit ||= new Set(lines.filter(l => !l.said).map(key));
    const open = lines.filter(l => !l.said || visit.has(key(l))), said = lines.filter(l => l.said && !visit.has(key(l)));
    open.forEach(l => visit.add(key(l)));
    const tick = async (l, on) => {
      const note = store.notes.get(l.note), alone = l.alone;
      await put('notes', { ...setSaid(note, l.row, on), edited: Date.now(), archived: alone ? on : note.archived, pinned: alone && on ? false : note.pinned });
      if (alone && on) toast('Said. That note is in the archive now.', () => put('notes', note));
      main.querySelector(`[data-key="${CSS.escape(l.key)}"] input`)?.focus({ preventScroll: true });
    };
    const add = async text => {
      const own = shown().find(x => x.kind === 'list' && norm(x.title.replace(/:$/, '')) === norm(n.name)), it = { id: uid(), text, done: false };
      await put('notes', own ? { ...own, edited: Date.now(), items: [...own.items, it] } : clean({ id: uid(), title: n.name, kind: 'list', items: [it] }));
      main.querySelector('.add input')?.focus();
    };
    const page = nameList(n, open, { tick, add });
    const left = open.filter(l => !l.said).length;
    if (open.length && !left) page.classList.add('all', ...(visit.left ? ['now'] : []));     // the finished moment, moves once
    visit.left = left;
    page.append(h('div.name-more', null, more('names', n)));
    if (!lines.length) page.querySelector('.say').after(h('p.hint', null, 'Start any line, in any note, with ', h('mark', null, n.name + ':'), ' and it turns up here.'));
    if (said.length) page.append(h('details.said-before', null, h('summary', null, `Said before (${said.length})`), nameList(n, said, { tick }).querySelector('.say')));
    return [page];
  },
  reminders() {
    const list = shown().filter(n => n.remind).sort((a, b) => a.remind.at - b.remind.at), due = list.filter(isDue), next = list.filter(n => !isDue(n));
    return [head('Reminders'), due.length ? h('section.due', null, sub('Now'), wall(due)) : null, next.length ? h('section', null, sub('Coming up'), wall(next)) : null, list.length ? null : empty('No reminders. Press the bell on a note and pick a time.')];
  },
  archive() {
    const list = sorted(live().filter(n => n.archived));
    return [head('Archive'), wall(cut(list)), endOf(list), list.length ? null : empty('Nothing here. Notes you are done with can rest here. Search still finds them.')];
  },
  bin() {
    const list = notes().filter(n => n.trashed).sort((a, b) => b.trashed - a.trashed);
    return [head('Bin', list.length ? h('button.btn', { type: 'button', onclick: () => forever(list) }, 'Empty the bin') : null), h('p.hint', null, 'Notes stay here for 30 days, then they are deleted.'), wall(cut(list)), endOf(list), list.length ? null : empty('The bin is empty.')];
  },
  search(r) {
    const q = (r.q.get('q') || '').trim(), kind = r.q.get('kind'), color = r.q.get('color'), label = r.q.get('label');
    const names = byName('names');
    const hay = n => [n.title, n.text, ...n.items.map(i => i.text), ...n.labels.map(id => store.labels.get(id)?.name), n.color && COLOUR_NAMES[n.color]].filter(Boolean).join('\n');
    const fits = n => (!kind || { list: n.kind === 'list', picture: n.pics.length > 0, reminder: !!n.remind, waiting: waitingLines(n, names).some(l => !l.said) }[kind]) && (!color || n.color === color) && (!label || n.labels.includes(label));
    const list = live().filter(fits).map(n => [n, q ? match(q, hay(n)) + (q && match(q, n.title) === 0 ? -.5 : 0) : 0]).filter(([n, s]) => s > -1).sort((a, b) => a[1] - b[1] || b[0].created - a[0].created).map(x => x[0]);
    const to = (k, v) => { const p = new URLSearchParams(r.q); p.get(k) === v || !v ? p.delete(k) : p.set(k, v); return '/search?' + p; };
    const f = (k, v, text, ic) => h('a.filter', { href: '#' + to(k, v), 'aria-current': r.q.get(k) === v ? 'true' : undefined, 'data-color': k === 'color' ? v : undefined, 'aria-label': text, title: k === 'color' ? text : undefined }, ic && icon(ic), k === 'color' ? (r.q.get(k) === v ? icon('check') : null) : text);
    const used = new Set(live().map(n => n.color).filter(Boolean)), any = kind || color || label;
    const hits = q ? names.filter(n => match(q, n.name) >= 0) : [];
    return [h('h1.sr', { tabindex: -1 }, 'Search'),
      h('div.filters', { role: 'group', 'aria-label': 'Filters' }, f('kind', 'waiting', 'Waiting', 'user-round'), f('kind', 'list', 'Tick lists', 'list-checks'), f('kind', 'picture', 'Pictures', 'image'), f('kind', 'reminder', 'Reminders', 'bell'), byName('labels').map(l => f('label', l.id, l.name, 'tag')), COLOURS.filter(c => used.has(c)).map(c => f('color', c, COLOUR_NAMES[c]))),
      hits.length ? h('p.name-hits', null, hits.map(n => h('a', { href: `#/with/${n.id}` }, 'Everything for ', h('mark', null, n.name)))) : null,
      list.length ? h('section', null, sub(plural(list.length, 'note') + (q ? ` with “${q}”` : '')), wall(cut(list), { inList: n => n.archived ? 'Archive' : '' }), endOf(list))
        : empty(q ? `No note with “${q}”${any ? ' and these filters' : ''}.` : 'No note fits these filters.', any ? h('a.btn', { href: '#/search' + (q ? '?q=' + encodeURIComponent(q) : '') }, 'Clear the filters') : null, q ? h('button.btn', { type: 'button', onclick: () => { go('/'); newFrom(q); } }, `Write a note “${q.slice(0, 30)}”`) : null)];
  },
  settings: settingsView,
};
async function newFrom(text) {
  if (phone.matches) { const n = clean({ ...blank(), text }); await put('notes', n); return go('/note/' + n.id); }
  $('.composer-host').replaceChildren(newComposer(text)); composer.el.classList.remove('empty'); composer.set({}); composer.focus();
}

let allNames = false;
/** The one place where this app differs: who your notes are waiting for. */
function band() {
  const list = waitingNames(shown()); if (!list.length) return null;
  const few = allNames ? list : list.slice(0, phone.matches ? 6 : 12), rest = list.length - few.length;
  return h('section.band', { 'aria-label': 'Waiting for' }, h('h2', null, 'Waiting for'), h('p', null, few.map((n, i) => [h('a', { href: `#/with/${n.id}`, 'aria-label': `${n.name}, ${plural(n.count, 'thing')}` }, n.name, h('sup', null, n.count)), i < few.length - 1 || rest ? h('span.c', { 'aria-hidden': 'true' }, ', ') : null]),
    rest ? h('button', { type: 'button', onclick: () => { allNames = true; draw(); } }, `and ${rest} more`) : null));
}
function welcome() {
  return h('div.welcome', null,
    h('p.big', null, 'Write anything. Start a line with a name and it waits for that person.'),
    h('button.example', { type: 'button', onclick: async () => {
      await addNamed('names', 'Mum');
      newFrom('Mum: return the ladder');
    } }, h('mark', null, 'Mum:'), ' return the ladder', h('span', null, 'Try this line')),
    h('p.links', null, h('a', { href: '#/settings' }, 'Bring notes from Google Keep'), DEMO ? null : h('a', { href: '?demo' }, 'Look around with sample notes')));
}
/** Rename or remove a label or a name. */
function more(kind, it) {
  const what = kind === 'labels' ? 'label' : 'name';
  const b = iconButton('ellipsis-vertical', `Change this ${what}`, () => menu(b, [
    { icon: 'text', name: 'Rename', run: () => {
      const input = h('input', { type: 'text', value: it.name, maxLength: kind === 'labels' ? 40 : 30, required: true, autofocus: true, 'aria-label': 'New name' }), err = h('p.err', { role: 'alert' });
      const p = pop(b, h('form.when', { onsubmit: async e => {
        e.preventDefault(); const name = input.value.trim().replace(/\s*:$/, '');
        if (!name) return; if (byName(kind).some(x => x.id !== it.id && norm(x.name) === norm(name))) { err.textContent = `There is already a ${what} “${name}”.`; return; }
        if (kind === 'names' && !/^\p{L}[^:\n]*$/u.test(name)) { err.textContent = 'A name starts with a letter and has no colon.'; return; }
        p.hidePopover();
        const old = kind === 'names' ? [...store.notes.values()] : [], changed = old.map(n => renameLead(n, it.name, name)), diff = changed.filter((n, i) => plain(n) !== plain(old[i])), was = old.filter((n, i) => plain(changed[i]) !== plain(n));
        await put(kind, { ...it, name }); if (diff.length) await put('notes', ...diff);
        toast(`Renamed to “${name}”.`, async () => { await put(kind, it); if (was.length) await put('notes', ...was); });
      } }, h('label', null, 'New name', input), err, h('button.btn.main', null, 'Rename')), { label: 'Rename' });
      input.select();
    } },
    { icon: 'trash-2', name: kind === 'labels' ? 'Delete label' : 'Forget this name', danger: true, run: async () => {
      const had = kind === 'labels' ? [...store.notes.values()].filter(n => n.labels.includes(it.id)) : [];
      if (had.length) await put('notes', ...had.map(n => ({ ...n, labels: n.labels.filter(x => x !== it.id) })));
      await remove(kind, [it.id]);
      toast(kind === 'labels' ? 'Label deleted. The notes are still there.' : 'Name forgotten. The lines are still in your notes.', async () => { await put(kind, it); if (had.length) await put('notes', ...had); });
      if (parse(base).id === it.id) go('/', { replace: true });
    } }], `Change this ${what}`));
  return b;
}

function settingsView() {
  const choose = (accept, multiple, f) => { const i = h('input', { type: 'file', accept, multiple, hidden: true, onchange: () => { if (i.files.length) f([...i.files]); i.remove(); } }); document.body.append(i); i.click(); };
  const themeRow = h('div.seg', { role: 'group', 'aria-label': 'Light or dark' }, [['', 'As the device', 'monitor'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']].map(([v, t, i]) => h('button', { type: 'button', 'aria-pressed': String((prefs.theme || '') === v), onclick: () => { theme(v); draw(); } }, icon(i), t)));
  const info = h('p.hint', null, ' ');
  navigator.storage?.persisted?.().then(p => { info.textContent = p ? 'The browser has promised to keep them.' : 'The browser may clear them if the device runs out of space.'; });
  const row = (title, text, ...kids) => h('section.set', null, h('div', null, h('h2', null, title), text), h('div.set-do', null, kids));
  const things = kind => { const l = byName(kind); return l.length ? h('ul.things', null, l.map(x => h('li', null, h('a', { href: `#/${kind === 'names' ? 'with' : 'label'}/${x.id}` }, x.name), more(kind, x)))) : h('p.hint', null, kind === 'names' ? 'None yet. Start a line with a name and a colon.' : 'None yet.'); };
  return [head('Settings'),
    row('Bring notes from Google Keep', h('p', null, 'Go to ', h('a', { href: 'https://takeout.google.com', target: '_blank', rel: 'noopener' }, 'takeout.google.com'), ', choose only Keep, download the zip and choose it here. Lists, ticks, labels, colours, pins, archive and pictures come along. Drawings come as pictures. Reminders, sharing and voice notes do not.'), h('button.btn.main', { type: 'button', disabled: busy, onclick: () => choose('.zip,.json', true, importKeep) }, icon('upload'), busy ? 'Reading…' : 'Choose the zip')),
    row('Backup', h('p', null, `Your notes are only on this device, in this browser. A backup file keeps them safe and moves them to another device.${prefs.backup ? ` Last backup: ${when(prefs.backup)}.` : ' You have not made one yet.'}`), h('button.btn', { type: 'button', onclick: async () => { save(await backup(), `oh-and-${new Date().toISOString().slice(0, 10)}.json`); setPref('backup', Date.now()); draw(); } }, icon('download'), 'Save a backup'), h('button.btn', { type: 'button', onclick: () => choose('.json', false, restoreBackup) }, icon('upload'), 'Restore from a file')),
    row('Light or dark', null, themeRow),
    row('People and places', null, things('names')),
    row('Labels', null, things('labels')),
    row('On this device', h('div', null, info, h('p', null, 'On an iPhone or iPad, add this page to the Home Screen. Safari clears pages that were not opened for a while, and the Home Screen version is kept.')), navigator.storage?.persist ? h('button.btn', { type: 'button', onclick: async () => { const ok = await navigator.storage.persist(); toast(ok ? 'The browser will keep your notes.' : 'The browser did not agree. Installing the app or making a backup helps.'); draw(); } }, 'Ask the browser to keep them') : null),
    row('Keys', null, keysTable()),
    row('About', h('p', null, 'Typefaces Figtree and Shrikhand (SIL Open Font Licence), icons Lucide (ISC). No account, no tracking, nothing leaves this device.')),
  ];
}
let busy = false;
async function importKeep(files) {
  busy = true; draw();
  try {
    const json = files.length === 1 && /\.json$/i.test(files[0].name) ? await readBackup(JSON.parse(await files[0].text())) : null;
    if (json) { busy = false; return restoreBackup(files); }
    const { notes: list, skipped } = await readKeep(files);
    if (!list.length) { toast('No Keep notes in this file. Check that Keep was chosen in Takeout.'); return; }
    for (const n of list) for (const [i, p] of n.pics.entries()) try { n.pics[i] = await toPicture(blobOf(p)); } catch { /* kept as it came */ }
    const r = await merge({ notes: list });
    if (r.ok) toast([r.added && `${plural(r.added, 'note')} brought over.`, r.same && `${plural(r.same, 'note was', 'notes were')} already here.`, skipped && `${plural(skipped, 'file')} could not be read.`].filter(Boolean).join(' '), r.added ? r.undo : null, true);
  } catch (e) { toast(e instanceof SyntaxError ? 'This file is damaged and could not be read.' : e.message || 'This file could not be read.'); }
  finally { busy = false; draw(); }
}
async function restoreBackup([f]) {
  try {
    const data = await readBackup(JSON.parse(await f.text()));
    if (!data) return toast('This is not a backup from here. For Google Keep use the button above.');
    const r = await merge(data);
    if (r.ok) toast(r.added || r.updated ? `${plural(r.added + r.updated, 'note')} restored.` : 'Everything in this backup is already here.', r.added || r.updated ? r.undo : null, true);
  } catch { toast('This file is damaged and could not be read.'); }
}
const KEYS = [['any letter', 'on the notes screen: start a note'], ['Esc', 'save and leave the note'], ['Ctrl Enter', 'save and start the next one'], ['Ctrl K  or  /', 'search'], ['Arrows', 'move between notes'], ['Enter', 'open the note'], ['Space', 'select it'], ['Delete', 'move it to the bin'], ['Ctrl Z', 'take back the last thing'], ['Ctrl Y', 'do it again, in a note'], ['Alt ↑ ↓', 'move a list item'], ['- and a space', 'bulleted list'], ['[] and a space', 'tick list'], ['?', 'this list, outside a field']];
const keysTable = () => h('dl.keys', null, KEYS.map(([k, t]) => h('div', null, h('dt', null, k.split('  or  ').map((x, i) => [i ? ' or ' : '', h('kbd', null, x)])), h('dd', null, t))));
function help() { const d = h('dialog.ask.help', { onclose: () => d.remove() }, h('h2', null, 'Keys'), keysTable(), h('button.btn.main', { type: 'button', onclick: () => d.close() }, 'Close')); document.body.append(d); d.showModal(); }

// ---------------------------------------------------------------- frame
function drawSide() {
  const r = parse(base), here = p => base.split('?')[0] === p ? 'page' : undefined;
  const link = (to, ic, name, n) => h('a.nav', { href: '#' + to, 'aria-current': here(to) }, icon(ic), h('span', null, name), n ? h('b', null, n) : null);
  const waiting = new Map(waitingNames(shown()).map(n => [n.id, n.count]));
  const y = side.scrollTop;
  side.replaceChildren(h('nav', { 'aria-label': 'Views' }, link('/', 'notebook-pen', 'Notes'), link('/reminders', 'bell', 'Reminders', shown().filter(isDue).length),
    store.names.size ? [h('h2', null, 'People and places'), byName('names').map(n => h('a.nav.who', { href: `#/with/${n.id}`, 'aria-current': here(`/with/${n.id}`) }, icon('user-round'), h('span', null, n.name), waiting.get(n.id) ? h('b', null, waiting.get(n.id)) : null))] : null,
    store.labels.size ? [h('h2', null, 'Labels'), byName('labels').map(l => link('/label/' + l.id, 'tag', l.name))] : null,
    h('hr'), link('/archive', 'archive', 'Archive'), link('/bin', 'trash-2', 'Bin'), link('/settings', 'settings', 'Settings')));
  side.scrollTop = y;
}
function draw() {
  if (!store.ready) return;
  nameSig = byName('names').map(n => n.name).join('|'); labelSig = byName('labels').map(n => n.name).join('|');
  const r = parse(base), a = document.activeElement, at = a?.closest?.('.card')?.dataset.id, part = a?.classList?.[1] || a?.classList?.[0];
  drawSide();
  const host = $('.composer-host'), here = r.view === '' || r.view === 'label';
  host.hidden = !here || phone.matches;
  if (here && (!composer || (composer.isNew && composer.el.dataset.for !== base && isEmpty(composer.note)))) { host.replaceChildren(newComposer()); composer.el.dataset.for = base; }
  $('#new').hidden = !here;
  if (main.querySelector(':popover-open')) { later = true; return; }       // never pull a menu away from under the pointer
  // a half-typed line in a field of the view survives a redraw
  const typing = a?.matches?.('main input[type=text]') ? { l: a.getAttribute('aria-label'), v: a.value, s: a.selectionStart } : null;
  main.replaceChildren(...(views[r.view] || views[''])(r).filter(Boolean));
  main.dataset.view = r.view || 'home';
  main.querySelectorAll('.due .card').forEach(c => { const n = store.notes.get(c.dataset.id); c.querySelector('.due-do')?.remove(); c.append(h('div.due-do', null, h('button.btn.main', { type: 'button', onclick: () => step(c, () => act.done(store.notes.get(n.id))) }, 'Done'), h('button.btn', { type: 'button', onclick: () => step(c, () => act.later(store.notes.get(n.id))) }, 'Tomorrow'))); });
  main.querySelectorAll('section:not(.due) .due-do').forEach(x => x.remove());
  layout(); rove(); drawSelection(); drawState();
  if (at) { const c = main.querySelector(`.card[data-id="${CSS.escape(at)}"]`); (c?.querySelector('.' + part) || c?.querySelector('.open'))?.focus({ preventScroll: true }); }
  if (typing) { const i = [...main.querySelectorAll('input[type=text]')].find(x => x.getAttribute('aria-label') === typing.l); if (i) { i.value = typing.v; i.focus(); i.setSelectionRange(typing.s, typing.s); } }
}
let later = false;
document.addEventListener('toggle', e => { if (e.newState === 'closed' && later) setTimeout(() => { if (!main.querySelector(':popover-open')) { later = false; draw(); } }); }, true);
function drawState() {
  const bar = $('#trouble'), f = store.failed; bar.hidden = !f && !DEMO; bar.className = f ? 'bad' : 'demo';
  if (f) bar.replaceChildren(icon('circle-alert'), h('p', null, f.when === 'open' ? 'This browser does not let the page store anything. What you write is gone when you close it.' : f.full ? 'The device is full. Your last change is not saved.' : 'Your last change could not be saved.'),
    h('button.btn', { type: 'button', onclick: async () => toast(await retry() ? 'Saved now.' : 'Still not saved. Copy your notes to be safe.') }, 'Try again'), h('button.btn', { type: 'button', onclick: () => act.copy(live()) }, 'Copy all notes'));
  else if (DEMO) bar.replaceChildren(h('p', null, 'A demo with invented notes. Nothing you do here is kept.'), h('a.btn', { href: './', target: '_top' }, 'Open your own'));
}
function theme(v) { setPref('theme', v); v ? document.documentElement.dataset.theme = v : delete document.documentElement.dataset.theme; }

$('#menu').append(icon('menu'));
$('.top .logo').replaceWith(logo('#/'));
$('.find').prepend(icon('search'));
const th = $('#theme'); th.append(icon('sun'), icon('moon'));
th.onclick = () => menu(th, [['', 'As the device', 'monitor'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']].map(([v, name, ic]) => ({ icon: ic, name, on: (prefs.theme || '') === v, run: () => { theme(v); if (parse(base).view === 'settings') draw(); } })), 'Light or dark');
$('#new').append(h('a.new', { href: '#/new' }, 'Write a note'), iconButton('list-checks', 'New tick list', () => { fromPhone(); editor.toList(); }), iconButton('image', 'New note with a picture', () => { fromPhone(); editor.pickPicture(); }));
function fromPhone() { go('/new'); }
$('#q-clear').append(icon('x'));
$('#q-clear').onclick = () => { search.value = ''; go('/'); search.focus(); };
let before = '';
search.addEventListener('input', () => {
  const r = parse(path()), on = r.view === 'search', p = new URLSearchParams(on ? r.q : ''); search.value ? p.set('q', search.value) : p.delete('q');
  if (composer && !composer.isNew) endComposer(false);
  go('/search?' + p, { replace: on });
});
search.addEventListener('focus', () => { if (phone.matches && parse(base).view !== 'search') go('/search'); });
search.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); go('/'); }
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); clearTimeout(before); }
  if (e.key === 'ArrowDown') { e.preventDefault(); main.querySelector('.card .open')?.focus(); }
});
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey, field = e.target.closest?.('input:not([type=checkbox]), textarea, select');
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!dialog.open) search.select(), search.focus(); return; }
  if (e.defaultPrevented || field || document.querySelector('dialog[open], .pop')) return;
  if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) { if (undoLast()) e.preventDefault(); return; }
  if (mod || e.altKey || e.isComposing) return;
  if (e.key === 'Escape' && selected.size) return clear();
  if (e.key === '/') { e.preventDefault(); return search.focus(); }
  if (e.key === '?') { e.preventDefault(); return help(); }
  if (e.key.length === 1 && e.key !== ' ') (parse(base).view === 'with' ? main.querySelector('.add input') : !$('.composer-host').hidden ? composer : null)?.focus();   // the letter lands in the field
});
addEventListener('paste', e => {                                             // paste anywhere starts a note
  if (e.target.closest?.('input, textarea') || dialog.open || $('.composer-host').hidden) return;
  composer.focus(); const files = [...e.clipboardData.files];
  if (files.length) composer.addPictures(files); else { document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { editor?.flush(); composer?.flush(); } else { check(); } });
addEventListener('pagehide', () => { editor?.flush(); composer?.flush(); });
phone.addEventListener('change', () => draw());
$('#menu').setAttribute('popovertarget', 'side');
const drawer = matchMedia('(max-width: 899px)'), setDrawer = () => { drawer.matches ? side.setAttribute('popover', 'auto') : side.removeAttribute('popover'); };
drawer.addEventListener('change', setDrawer); setDrawer();

// ---------------------------------------------------------------- reminders while the app is open
let dueBefore = '';
function check() {
  const due = shown().filter(isDue), key = due.map(n => n.id).join();
  if (key !== dueBefore) { dueBefore = key; if (!dialog.open) draw(); title(); }
  if (DEMO || !('Notification' in window) || Notification.permission !== 'granted') return;
  for (const n of due) if (n.remind.told !== n.remind.at) {
    put('notes', { ...n, remind: { ...n.remind, told: n.remind.at } });
    const o = { body: plain(n).slice(0, 180), tag: n.id, icon: 'icon-192.png' };
    navigator.serviceWorker?.getRegistration().then(r => r ? r.showNotification(firstWords(n), o) : new Notification(firstWords(n), o)).catch(() => {});
  }
}
setInterval(check, 20000);

// ---------------------------------------------------------------- start
let booted = false;                                                            // until then the plain field from index.html stays
onChange(why => {
  if (!booted) return;
  if (why === 'saved' || why === 'failed') { drawState(); return; }
  editor?.refresh(); composer?.refresh();
  if (editor && !store.notes.has(editor.note.id) && !editor.isNew && why === 'other tab') { toast('This note was deleted in another tab.'); return closeNote(); }
  dialog.open ? drawBehind() : draw();
  title();
});
let behind = 0; const drawBehind = () => { clearTimeout(behind); behind = setTimeout(() => { if (dialog.open) draw(); }, 400); };

await start(samples);
early.stop(); booted = true;
const typed = early.text + ($('#early')?.value || '');                              // read last: people type while it loads
$('.composer-host').replaceChildren(newComposer(typed)); composer.el.dataset.for = '/';
if (typed) composer.set({});
base = ['note', 'new'].includes(parse(path()).view) ? '/' : path();
route();
if ((typed || fine.matches) && !parse(path()).view && window === top) { composer.focus(); composer.el.classList.toggle('open', !!typed); }
check();
if (!DEMO && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
