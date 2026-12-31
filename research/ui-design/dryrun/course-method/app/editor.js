// A textarea with colours drawn behind it. A real textarea keeps undo, spell-out, phone keyboards
// and screen readers working.
import { paint, lineOf } from './lex.js';
import { moth } from './moths.js';
import { arrive, leave } from './fly.js';

const insert = (ta, text) => { // execCommand is the only way that keeps the browser's own undo
  if (!document.execCommand('insertText', false, text)) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
};
export function editor(host, { code = '', label, describe, readonly, onInput, tabMoves = () => false }) {
  host.innerHTML = `<div class="ed"><div class="ed-in"><div class="nums" aria-hidden="true"></div><div class="stack"><pre class="ink" aria-hidden="true"></pre>${readonly ? '' : '<textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>'}</div></div></div>`;
  const box = host.firstChild, inn = box.firstChild, nums = inn.children[0], stack = inn.children[1], ink = stack.children[0], ta = stack.children[1];
  let value = code, seat = null, line = 0;
  const draw = () => {
    ink.innerHTML = paint(value) + '\n';
    const n = value.split('\n').length;
    if (nums.childElementCount !== n) nums.innerHTML = Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('');
    nums.querySelector('.hit')?.classList.remove('hit');
    if (line && nums.children[line - 1]) nums.children[line - 1].classList.add('hit');
    inn.style.setProperty('--at', line);
    inn.classList.toggle('has-hit', line > 0 && line <= n);
  };
  const seatAt = () => {
    if (!seat) return;
    const cs = getComputedStyle(ink), lh = parseFloat(cs.lineHeight), c = document.createElement('canvas').getContext('2d');
    c.font = `${cs.fontSize} ${cs.fontFamily}`;
    const end = stack.offsetLeft + parseFloat(cs.paddingLeft) + Math.max(...value.split('\n').slice(Math.max(0, line - 2), line + 1).map(l => c.measureText(l).width)) + 14; // clear of the lines above and below too
    seat.classList.remove('gutter'); // no room beside the line: it sits on the line number instead of on the code
    const w = seat.offsetWidth, room = end + w + 8 <= box.clientWidth;
    seat.classList.toggle('gutter', !room);
    seat.style.left = (room ? end : 0) + 'px';
    seat.style.top = parseFloat(cs.paddingTop) + (line - .5) * lh - seat.offsetHeight * .5 + 'px';
  };
  // The sheet clips what is on it, so a flying moth is lifted onto the page for the flight.
  const lift = el => { const r = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'flyer'; f.innerHTML = el.innerHTML; Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' }); document.body.append(f); return f; };
  const off = el => { leave(lift(el)); el.remove(); };
  if (ta) {
    ta.value = code; ta.setAttribute('aria-label', label); if (describe) ta.setAttribute('aria-describedby', describe);
    let free = false; // after Escape, Tab moves on
    ta.addEventListener('input', () => { value = ta.value; draw(); onInput?.(value); });
    ta.addEventListener('blur', () => { free = false; });
    ta.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'Escape') { free = true; return; }
      const s = ta.selectionStart, end = ta.selectionEnd, v = ta.value, ls = v.lastIndexOf('\n', s - 1) + 1;
      if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (free || tabMoves()) return;
        e.preventDefault();
        if (v.slice(s, end).includes('\n') || e.shiftKey) {
          const le = v.indexOf('\n', end) < 0 ? v.length : v.indexOf('\n', end), old = v.slice(ls, le);
          const neu = old.split('\n').map(l => e.shiftKey ? l.replace(/^ {1,2}/, '') : '  ' + l).join('\n');
          if (neu === old) return;
          ta.setSelectionRange(ls, le); insert(ta, neu);
          s === end ? ta.setSelectionRange(Math.max(ls, s + neu.length - old.length), Math.max(ls, s + neu.length - old.length)) : ta.setSelectionRange(ls, ls + neu.length);
        } else insert(ta, '  ');
      } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        const pad = /^ */.exec(v.slice(ls, s))[0], opens = /[{[(]$/.test(v.slice(ls, s).trimEnd());
        if (opens && /^[}\])]/.test(v.slice(end))) { insert(ta, `\n${pad}  \n${pad}`); const c = s + 3 + pad.length; ta.setSelectionRange(c, c); }
        else insert(ta, '\n' + pad + (opens ? '  ' : ''));
      } else if (e.key === '}' && s === end && /^ {2,}$/.test(v.slice(ls, s))) { e.preventDefault(); ta.setSelectionRange(s - 2, s); insert(ta, '}'); }
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) free = false;
    });
  }
  draw();
  const api = {
    get code() { return value; }, el: ta,
    set(v, keepUndo) { if (ta && keepUndo) { ta.focus(); ta.select(); v ? insert(ta, v) : document.execCommand('delete'); if (ta.value !== v) ta.value = v; } else if (ta) ta.value = v; value = v; draw(); },
    type(t) { ta?.focus(); insert(ta, t); },
    focus() { ta?.focus({ preventScroll: true }); },
    /** Puts a moth on a line. `fly`: the first time this kind is met. */
    land(id, at, fly) {
      if (seat && seat.dataset.id === id && line === at) return;
      if (seat) { off(seat); seat = null; }
      line = at; draw();
      if (!at) return;
      seat = document.createElement('div'); seat.className = 'seat'; seat.dataset.id = id; seat.innerHTML = moth(id);
      inn.append(seat); seatAt();
      const lh = parseFloat(getComputedStyle(ink).lineHeight);
      if (at * lh > box.scrollTop + box.clientHeight || (at - 1) * lh < box.scrollTop) box.scrollTop = Math.max(0, (at - 2) * lh);
      if (fly) { const s = seat, f = lift(s); s.style.visibility = 'hidden'; arrive(f).then(() => { f.remove(); s.style.visibility = ''; }); }
    },
    release() { const had = !!seat; if (seat) off(seat); seat = null; line = 0; draw(); return had; },
  };
  document.fonts?.ready.then(seatAt);
  new ResizeObserver(seatAt).observe(box);
  return api;
}
export { lineOf };
