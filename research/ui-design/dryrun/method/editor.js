// The one editor: composer, open note. Text lines are textareas, tick boxes are rows; ticked rows move to a tray and come back from it.
import { uid, fromText } from './store.js';

/** Element builder. Strings become text nodes, so nothing from a note is ever read as HTML. */
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list' && !k.includes('-')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return el;
}

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Ticked items, ready to be put back. While something is typed only the matching ones show. */
export function tray(lines, typed, putBack) {
  const want = typed.trim().toLowerCase();
  const seen = new Set();
  return lines.filter(l => l.box && l.done && l.t.trim() && (!want || l.t.toLowerCase().includes(want)))
    .filter(l => !seen.has(l.t.trim().toLowerCase()) && seen.add(l.t.trim().toLowerCase()))
    .slice(0, want ? 6 : 60)
    .map(l => h('button', { type: 'button', className: 'back', 'data-k': 'back:' + l.id, 'aria-label': `Put back ${l.t}`, onclick: () => putBack(l) }, l.t));
}
/** If a typed item is already there and ticked, it is the same item coming back. */
export const cameBack = (lines, text) => lines.find(l => l.box && l.done && same(l.t, text));

const LIFT = 1600;     // a ticked row stays put this long after the last tick, so the next tap hits what it aimed at
const SIZES = [[14, 84], [30, 60], [64, 42], [140, 27]];

export function mountEditor(root, { onInput, onDone, label = 'Note text', placeholder = '' }) {
  let note, past = [], future = [], known = '', typedAt = 0, typedIn = '', timer;
  const lifted = new Set();
  const list = h('div', { className: 'lines' }), back = h('div', { className: 'tray' });
  root.replaceChildren(list, back);

  const line = id => note.lines.find(l => l.id === id);
  const field = id => list.querySelector(`[data-id="${CSS.escape(id)}"] textarea`);
  const current = () => list.contains(document.activeElement) ? document.activeElement.closest('[data-id]')?.dataset.id : undefined;
  const caret = () => { const id = current(), f = id && field(id); return f ? { id, at: f.selectionStart } : null; };

  function grow(f) {
    if (CSS.supports('field-sizing', 'content')) return;
    f.style.height = 'auto'; f.style.height = f.scrollHeight + 'px';
  }
  // Few words, big type. Only the first text line is ever big, and it only changes in steps so typing stays calm.
  function size() {
    const first = note.lines[0], f = first && !first.box && field(first.id);
    for (const other of list.querySelectorAll('textarea')) if (other !== f) other.style.fontSize = '';
    if (!f) return;
    const text = first.t || placeholder, room = list.clientWidth || 300;
    const long = Math.max(...text.split(/\s+/).map(w => w.length), 1);
    const step = SIZES.find(([max, px]) => text.length <= max && text.split('\n').length < 4 && long * px * .47 <= room);
    f.style.fontSize = step ? step[1] + 'px' : '';
    f.classList.toggle('loud', !!step);
    grow(f);
  }

  function row(l) {
    const f = h('textarea', { rows: 1, spellcheck: true, dir: 'auto', enterKeyHint: l.box ? 'next' : 'enter', 'aria-label': l.box ? 'List item' : label });
    if (!l.box) return h('div', { className: 'txt', 'data-id': l.id }, f);
    return h('div', { className: 'item', 'data-id': l.id },
      h('input', { type: 'checkbox', onchange: e => tick(l.id, e.target.checked) }), f);
  }
  function draw(focus) {
    const have = new Map([...list.children].map(e => [e.dataset.id, e]));
    const shown = note.lines.filter(l => !l.done || lifted.has(l.id));
    const rows = shown.map(l => {
      let e = have.get(l.id);
      if (!e || e.classList.contains('item') !== !!l.box) e = row(l);
      const f = e.querySelector('textarea'), c = e.querySelector('input');
      if (f.value !== l.t) f.value = l.t;
      f.placeholder = !l.box && note.lines.length === 1 ? placeholder : '';
      if (c) { c.checked = !!l.done; c.ariaLabel = l.t || 'Empty item'; }
      e.classList.toggle('done', !!l.done);
      return e;
    });
    // Place new rows before removing old ones, so a phone keyboard has no moment without a focused field.
    rows.forEach((e, i) => { if (list.children[i] !== e) list.insertBefore(e, list.children[i] ?? null); });
    const f = focus && field(focus.id);
    if (f) { f.focus(); const at = Math.min(focus.at ?? f.value.length, f.value.length); f.setSelectionRange(at, at); }
    for (const e of [...list.children]) if (!rows.includes(e)) e.remove();
    list.querySelectorAll('textarea').forEach(grow);
    size(); drawTray();
  }
  function drawTray() {
    const id = current(), typing = id && line(id)?.box ? line(id).t : '';
    const chips = note.lines.some(l => l.done && !lifted.has(l.id)) ? tray(note.lines.filter(l => !lifted.has(l.id)), typing, l => change(() => { l.done = false; if (typing && id) line(id).t = ''; }, typing ? { id } : null)) : [];
    back.hidden = !chips.length;
    back.replaceChildren(...(chips.length ? [h('p', {}, typing ? 'Put back' : 'Ticked. Press one to put it back.'), h('div', {}, chips),
      !typing && h('button', { type: 'button', className: 'word', onclick: () => { change(() => { note.lines = note.lines.filter(l => !l.done); }); (list.querySelector('textarea'))?.focus(); } }, 'Clear ticked')].filter(Boolean) : []));
  }

  // Neighbouring text lines are one text. Returns where the caret ends up.
  function tidy(focus) {
    const out = [];
    for (const l of note.lines) {
      const last = out.at(-1);
      if (last && !last.box && !l.box) {
        if (focus?.id === l.id) focus = { id: last.id, at: last.t.length + 1 + (focus.at ?? l.t.length) };
        last.t += '\n' + l.t;
      } else out.push(l);
    }
    note.lines = out.length ? out : [{ id: uid(), t: '' }];
    return focus && note.lines.some(l => l.id === focus.id) ? focus : focus && { id: note.lines.at(-1).id };
  }
  function keep() { past.push(known); if (past.length > 200) past.shift(); future = []; }
  function saved() { known = JSON.stringify({ lines: note.lines, focus: caret() }); onInput(note); }
  function change(fn, focus = caret()) {
    keep(); typedAt = 0;
    const to = fn() ?? focus;
    draw(tidy(to)); saved();
  }
  function travel(from, to) {
    if (!from.length) return;
    to.push(known);
    const s = JSON.parse(from.pop());
    note.lines = s.lines; lifted.clear(); typedAt = 0;
    draw(s.focus || { id: s.lines.at(-1).id }); saved();
  }
  function tick(id, on) {
    if (on) lifted.add(id);
    change(() => { line(id).done = on; }, null);
    settle();
  }
  function settle() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!lifted.size) return;
      if (list.querySelector('.item.done:hover') || list.querySelector('.item.done :focus-visible')) return settle();
      lifted.clear(); draw(caret());
    }, LIFT);
  }

  // Text line -> tick boxes for the rows between two positions.
  function toBoxes(l, from, to, strip = /^\s*[-*•]\s+/) {
    const start = l.t.lastIndexOf('\n', from - 1) + 1, stop = l.t.indexOf('\n', to), end = stop < 0 ? l.t.length : stop;
    const boxes = l.t.slice(start, end).split('\n').map(t => ({ id: uid(), t: t.replace(strip, ''), box: true, done: false }));
    const before = l.t.slice(0, start).replace(/\n$/, ''), after = l.t.slice(end + 1);
    note.lines.splice(note.lines.indexOf(l), 1,
      ...(start > 0 ? [{ id: uid(), t: before }] : []), ...boxes, ...(after ? [{ id: uid(), t: after }] : []));
    return { id: boxes.at(-1).id };
  }
  function toggleBox() {
    const id = current() ?? note.lines.at(-1).id, l = line(id), f = field(id);
    if (!l) return;
    change(() => {
      if (l.box) { note.lines[note.lines.indexOf(l)] = { id: l.id, t: l.t }; return { id: l.id, at: f?.selectionStart }; }
      return toBoxes(l, f?.selectionStart ?? l.t.length, f?.selectionEnd ?? l.t.length);
    });
  }

  list.addEventListener('input', e => {
    if (!e.target.matches('textarea')) return;
    const f = e.target, id = current(), l = line(id);
    if (!l) return;
    if (l.box && f.value.includes('\n')) f.value = f.value.replace(/\n/g, ' ');   // phone keyboards may skip keydown
    if (typedIn !== id || Date.now() - typedAt > 900) keep();
    typedIn = id; typedAt = Date.now();
    l.t = f.value;
    const at = f.selectionStart, start = l.t.lastIndexOf('\n', at - 1) + 1, typed = l.t.slice(start, at);
    if (!l.box && !e.isComposing && /^(?:[-*•] |\[ ?\] ?)$/.test(typed)) {
      const to = toBoxes(l, at, at, /^(?:[-*•] |\[ ?\] ?)/);
      typedAt = 0; draw(tidy({ ...to, at: 0 }));
    } else { grow(f); size(); if (l.box) { f.previousSibling.ariaLabel = l.t || 'Empty item'; drawTray(); } }
    saved();
  });
  list.addEventListener('paste', e => {
    const text = e.clipboardData?.getData('text/plain') ?? '', l = line(current()), f = e.target;
    if (!l || !text.includes('\n')) return;
    const lines = l.box ? text.split(/\r?\n/).filter(t => t.trim()).map(t => fromText(t)[0]).filter(Boolean).map(x => ({ id: x.id, t: x.t, box: true, done: !!x.done })) : fromText(text);
    if (!lines.length || !l.box && lines.every(x => !x.box)) return;
    e.preventDefault();
    change(() => {
      const before = l.t.slice(0, f.selectionStart), after = l.t.slice(f.selectionEnd), i = note.lines.indexOf(l);
      const kind = t => ({ id: uid(), t, ...(l.box ? { box: true, done: false } : {}) });
      note.lines.splice(i, 1, ...(before ? [kind(before)] : []), ...lines, ...(after ? [kind(after)] : []));
      return { id: lines.at(-1).id };
    });
  });
  root.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    const mod = e.ctrlKey || e.metaKey, key = e.key.toLowerCase();
    if (e.key === 'Escape' || (mod && e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); return onDone(e.key === 'Escape' ? 'leave' : 'next'); }
    if (mod && key === 'z') { e.preventDefault(); return e.shiftKey ? travel(future, past) : travel(past, future); }
    if (mod && key === 'y') { e.preventDefault(); return travel(future, past); }
    if (mod && e.shiftKey && e.code === 'Digit8') { e.preventDefault(); return toggleBox(); }
    const f = e.target;
    if (!f.matches('.lines textarea') || mod) return;
    const l = line(current()), i = note.lines.indexOf(l), at = f.selectionStart, plain = at === f.selectionEnd;
    const seen = note.lines.filter(x => !x.done || lifted.has(x.id)), j = seen.indexOf(l);
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const other = seen[j + (e.key === 'ArrowUp' ? -1 : 1)];
      e.preventDefault();
      if (other && l.box) change(() => { const k = note.lines.indexOf(other); note.lines.splice(i, 1); note.lines.splice(k, 0, l); });
    } else if (e.key === 'Enter' && l.box) {
      e.preventDefault();
      const twin = l.t.trim() && cameBack(note.lines.filter(x => x !== l), l.t);
      if (!l.t.trim()) change(() => { note.lines[i] = { id: l.id, t: '' }; return { id: l.id, at: 0 }; });
      else if (twin) change(() => { twin.done = false; l.t = ''; return { id: l.id, at: 0 }; });
      else change(() => { const next = { id: uid(), t: l.t.slice(at), box: true, done: false }; l.t = l.t.slice(0, at); note.lines.splice(i + 1, 0, next); return { id: next.id, at: 0 }; });
    } else if (e.key === 'Backspace' && plain && at === 0 && (l.box || j > 0)) {
      if (l.box) { e.preventDefault(); change(() => { note.lines[i] = { id: l.id, t: l.t }; return { id: l.id, at: 0 }; }); }
      else if (!l.t) { e.preventDefault(); change(() => { note.lines.splice(i, 1); return { id: seen[j - 1].id }; }); }
    } else if (e.key === 'ArrowUp' && plain && j > 0 && (at === 0 || l.box && f.clientHeight < 45)) {
      e.preventDefault(); draw({ id: seen[j - 1].id });
    } else if (e.key === 'ArrowDown' && plain && j < seen.length - 1 && (at === f.value.length || l.box && f.clientHeight < 45)) {
      e.preventDefault(); draw({ id: seen[j + 1].id });
    }
  });
  list.addEventListener('focusin', drawTray);

  return {
    show(n) { note = n; past = []; future = []; lifted.clear(); typedAt = 0; clearTimeout(timer); draw(); known = JSON.stringify({ lines: note.lines, focus: null }); },
    /** Another tab changed this note: take its text, keep the caret where it was. */
    sync(n) { if (JSON.stringify(n.lines) !== JSON.stringify(note.lines)) { note = n; draw(caret()); known = JSON.stringify({ lines: n.lines, focus: caret() }); } else note = n; },
    focus(end = true) { const f = [...list.querySelectorAll('textarea')].at(end ? -1 : 0); f?.focus(); f?.setSelectionRange(f.value.length, f.value.length); },
    note: () => note, toggleBox, refit: () => note && size(),
  };
}
