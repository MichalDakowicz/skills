// One curve, four helpers. Everything starts from where it is now, so a second press never waits and never jumps back.
export const EASE = 'cubic-bezier(.2, .7, .2, 1)';
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => quiet.matches;
let keys = false;
addEventListener('keydown', () => { keys = true; }, true);
addEventListener('pointerdown', () => { keys = false; }, true);
export const byKeys = () => keys;

const near = r => r.bottom > -200 && r.top < innerHeight + 200 && r.width > 0;
const over = (node, r) => {
  Object.assign(node.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 4, pointerEvents: 'none' });
  node.inert = true; node.setAttribute('aria-hidden', 'true'); node.classList.add('ghost');
  document.body.append(node);
  return node;
};

/** New content comes in. side: -1 from the left, 1 from the right, 0 only fades. */
export function enter(el, side = 0, ms = 220) {
  if (!el) return;
  el.getAnimations().forEach(a => a.id === 'enter' && a.cancel());
  el.animate(calm() ? { opacity: [0, 1] } : { opacity: [0, 1], translate: [`${side * 28}px 0`, '0 0'] }, { duration: calm() ? 120 : ms, easing: EASE, id: 'enter' });
}

/** Runs update() and lets things with the same data-k travel to their new place. What is gone fades, what is new comes in. */
export function flip(root, update) {
  const old = new Map();
  for (const el of root.querySelectorAll('[data-k]')) { const r = el.getBoundingClientRect(); if (near(r)) old.set(el.dataset.k, [r, el]); }
  update();
  const now = new Set(), moved = new Map();
  for (const el of root.querySelectorAll('[data-k]')) {
    const k = el.dataset.k, r = el.getBoundingClientRect(), was = old.get(k)?.[0];
    now.add(k);
    if (!near(r)) continue;
    if (!was) { el.animate(calm() ? { opacity: [0, 1] } : { opacity: [0, 1], scale: [.96, 1] }, { duration: calm() ? 120 : 220, easing: EASE }); continue; }
    const outer = moved.get(el.parentElement.closest('[data-k]')) || [0, 0];   // a card in a row that moves itself
    const x = was.left - r.left - outer[0], y = was.top - r.top - outer[1];
    moved.set(el, [was.left - r.left, was.top - r.top]);
    if (!calm() && (Math.abs(x) > 1 || Math.abs(y) > 1)) el.animate({ translate: [`${x}px ${y}px`, '0 0'] }, { duration: 260, easing: EASE });
  }
  if (old.size) for (const [k, [r, el]] of old) if (!now.has(k) && !el.matches('section')) {
    const g = over(el.cloneNode(true), r);
    g.animate(calm() ? { opacity: [1, 0] } : { opacity: [1, 0], scale: [1, .96] }, { duration: 140, easing: EASE, fill: 'forwards' }).finished.finally(() => g.remove());
  }
}

/** One picture travels between two places, over everything, without holding anything up. */
let trip = null;
export function stopTravel() { trip?.(); }
export function travel(src, focus, from, to) {
  stopTravel();
  const b = to?.getBoundingClientRect();
  if (!from || !b || !near(b) || !near(from) || calm()) return to && enter(to);
  const img = Object.assign(new Image(), { src, alt: '' });
  img.style.cssText = `object-fit:cover;object-position:${focus};border-radius:8px`;
  over(img, from);
  to.style.opacity = 0;
  const px = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  const a = img.animate([px(from), px(b)], { duration: 280, easing: EASE, fill: 'forwards' });
  const end = trip = () => { if (trip === end) trip = null; to.style.opacity = ''; img.remove(); };
  a.finished.then(end, end);
}

/** The marker behind the chosen one of a group. CSS moves it (.marker), so it can be turned round halfway. */
export function mark(group) {
  if (!group) return;
  let m = group.querySelector(':scope > .marker'); const fresh = !m;
  if (fresh) { m = document.createElement('i'); m.className = 'marker'; m.setAttribute('aria-hidden', 'true'); group.prepend(m); }
  const on = [...group.children].find(x => x !== m && (x.matches('[aria-current], [aria-pressed="true"]') || x.querySelector(':scope > :checked')));
  m.toggleAttribute('data-off', !on);
  if (!on) return;
  const wasOff = fresh || m.dataset.was === 'off' || !m.style.width;
  if (wasOff) m.style.transition = 'opacity 140ms';
  Object.assign(m.style, { translate: `${on.offsetLeft}px ${on.offsetTop}px`, width: on.offsetWidth + 'px', height: on.offsetHeight + 'px' });
  if (wasOff) { m.offsetWidth; m.style.transition = ''; }
}

/** A picture that is not here yet fades in when it is. */
export function pictures(root) {
  for (const i of root.querySelectorAll('img')) if (!i.complete) {
    i.style.opacity = 0;
    i.addEventListener('load', () => { i.style.opacity = ''; i.animate({ opacity: [0, 1] }, { duration: 220, easing: EASE }); }, { once: true });
    i.addEventListener('error', () => { i.style.opacity = ''; }, { once: true });
  }
}
/** Light and dark pass over. As animations, not as a transition rule: such a rule would replace the elements' own movements. */
const COLOURS = ['backgroundColor', 'color', 'borderTopColor', 'boxShadow', 'fill'];
export function recolour(update) {
  const old = [...document.querySelectorAll('body, body *')].filter(el => near(el.getBoundingClientRect())).map(el => { const s = getComputedStyle(el); return [el, s, COLOURS.map(c => s[c])]; });
  update();
  const todo = [];
  for (const [el, s, was] of old) {
    el.getAnimations().forEach(a => a.id === 'theme' && a.cancel());
    const from = {}; COLOURS.forEach((c, i) => { if (s[c] !== was[i]) from[c === 'borderTopColor' ? 'borderColor' : c] = was[i]; });
    if (Object.keys(from).length) todo.push([el, from]);
  }
  for (const [el, from] of todo) el.animate([from, {}], { duration: calm() ? 120 : 280, easing: EASE, id: 'theme' });
}
/** The icon of a button changes. */
export const pop = b => b?.querySelector('svg')?.animate(calm() ? { opacity: [0, 1] } : { opacity: [.2, 1], scale: [.6, 1] }, { duration: 150, easing: EASE });
