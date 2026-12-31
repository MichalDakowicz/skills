import { ICONS } from './icons.js';
import { leadOf } from './lines.js';

export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !k.startsWith('aria') && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
export function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name];
  return s;
}
export const iconButton = (name, label, onclick, props = {}) =>
  h('button.ib', { type: 'button', 'aria-label': label, title: props.key ? `${label} (${props.key})` : label, onclick, ...props, key: undefined }, icon(name));
export const logo = href => h('a.logo', { href, 'aria-label': 'Oh, and: your notes' }, 'Oh', h('i', null, ','), ' and');
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const save = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };

// ---- text with painted names and links ----
const URLS = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)])/g;
export function painted(text, names, { links = true, said = false } = {}) {
  return text.split('\n').flatMap((raw, i) => {
    const l = leadOf(raw, names), ticked = said || /^\s*(?:[-*•]\s+|\d+[.)]\s+)?✓/u.test(raw);
    const rest = s => links ? s.split(URLS).map((p, j) => j % 2 ? h('a', { href: p, target: '_blank', rel: 'noopener', textContent: p.replace(/^https?:\/\/(www\.)?/, '') }) : p) : [s];
    const line = l?.known ? [raw.slice(0, l.from), h(ticked ? 'span' : 'mark', null, raw.slice(l.from, l.to)), ...rest(raw.slice(l.to))] : rest(raw);
    return [i ? '\n' : null, ticked ? h('s', null, line) : line];
  }).flat(9).filter(x => x !== null);
}

/** A text field that paints known names as they are typed. */
export function field({ value = '', names, title = false, ...props }) {
  const back = h('div.hl-back', { 'aria-hidden': 'true' });
  const area = h('textarea', { rows: 1, value, spellcheck: true, ...props });
  let before = null;
  const paint = () => {
    const v = area.value, list = names();
    const nodes = title && list.some(n => n.name.toLowerCase() === v.replace(/:\s*$/, '').trim().toLowerCase()) ? [h('mark', null, v)] : painted(v, list, { links: false });
    back.replaceChildren(...nodes, v ? '\u200b' : (area.placeholder || '') + '\u200b');
    const now = back.querySelectorAll('mark').length;
    if (before !== null && now > before) [...back.querySelectorAll('mark')].forEach(m => m.classList.add('new'));
    before = now;
  };
  area.addEventListener('input', paint);
  paint();
  const el = h('div.hl', null, back, area);
  return Object.assign(el, { area, paint, set(v) { area.value = v; paint(); } });
}

// ---- menus ----
let wasOpen = null;
addEventListener('pointerdown', e => { wasOpen = e.target.closest?.('[aria-expanded="true"]') || null; }, true);

export function pop(anchor, content, { label, menu = false, onclose } = {}) {
  if (wasOpen === anchor) { wasOpen = null; return null; }
  const el = h('div.pop', { popover: 'auto', role: menu ? 'menu' : 'dialog', 'aria-label': label }, content);
  anchor.after(el);
  anchor.setAttribute('aria-expanded', 'true');
  el.showPopover();
  if (!matchMedia('(max-width: 599px)').matches) {
    const a = anchor.getBoundingClientRect(), w = el.offsetWidth, t = el.offsetHeight, vh = innerHeight;
    const below = a.bottom + 6 + t <= vh - 8 || a.top < vh - a.bottom;
    el.style.left = Math.max(8, Math.min(a.left, innerWidth - w - 8)) + 'px';
    el.style.top = Math.max(8, below ? Math.min(a.bottom + 6, vh - t - 8) : a.top - t - 6) + 'px';
  }
  const inside = el.querySelector('[autofocus], [role^="menuitem"], input, button');
  inside?.focus({ preventScroll: true });
  el.addEventListener('toggle', e => {
    if (e.newState !== 'closed') return;
    const had = el.contains(document.activeElement) || document.activeElement === document.body;
    anchor.removeAttribute('aria-expanded');
    el.remove();
    if (had && anchor.isConnected) anchor.focus({ preventScroll: true });
    onclose?.();
  });
  if (menu) el.addEventListener('keydown', e => {
    const all = [...el.querySelectorAll('[role^="menuitem"]')], i = all.indexOf(document.activeElement);
    const to = { ArrowDown: (i + 1) % all.length, ArrowUp: (i - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); all[to].focus(); }
    if (e.key === 'Tab') { e.preventDefault(); el.hidePopover(); }
  });
  return el;
}
export function menu(anchor, items, label) {
  const close = () => el?.hidePopover();
  const el = pop(anchor, items.filter(Boolean).map(it => it === '-' ? h('hr') : h('button.mi' + (it.danger ? '.danger' : ''), {
    type: 'button', role: it.on === undefined ? 'menuitem' : 'menuitemradio', 'aria-checked': it.on === undefined ? undefined : String(it.on),
    onclick: () => { close(); it.run(anchor); },
  }, icon(it.icon), h('span', null, it.name), it.on ? icon('check') : it.key ? h('kbd', null, it.key) : null)), { label, menu: true });
  return el;
}

// ---- messages ----
let toastTimer = 0, lastUndo = null;
const live = h('div.sr', { role: 'status' });
document.body?.append(live);
export function say(text) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 30); }
export function toast(text, undo, stay) {
  document.querySelector('.toast')?.remove();
  lastUndo = undo || null;
  const el = h('div.toast', { popover: 'manual' }, h('span', null, text),
    undo && h('button', { type: 'button', onclick: () => undoLast() }, 'Undo'), iconButton('x', 'Close message', () => el.remove()));
  (document.querySelector('dialog[open]') || document.body).append(el);
  el.showPopover();
  say(text);
  const run = () => { clearTimeout(toastTimer); if (!stay) toastTimer = setTimeout(() => el.remove(), 8000); };
  const hold = () => clearTimeout(toastTimer);
  el.addEventListener('pointerenter', hold); el.addEventListener('focusin', hold);
  el.addEventListener('pointerleave', run); el.addEventListener('focusout', run);
  run();
}
/** A message in a dialog that closes moves to the page. */
export function rescueToast(dialog) {
  const t = dialog.querySelector('.toast');
  if (t) { document.body.append(t); t.showPopover(); }
}
export function undoLast() {
  if (!lastUndo) return false;
  const f = lastUndo; lastUndo = null;
  document.querySelector('.toast')?.remove();
  f(); say('Undone');
  return true;
}
