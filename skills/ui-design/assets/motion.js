// Motion on top of changes that are already done. No dependencies. How to use it: references/motion-recipes.md
// Every function makes the change at once and only plays the way there. So no end state depends on an animation,
// a second press never waits, and focus and screen readers are at the goal before the eye is.
// Needs --out, --short, --long and --way on :root, with --way: 0px for reduced motion.

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const ms = (name) => parseFloat(token(name)) * (/\ds$/.test(token(name)) ? 1000 : 1); // builds turn 140ms into .14s
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const inView = (r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight;
const px = (x, y) => `${x}px ${y}px`;
// empty by nature is not a marker: fields and pictures have no child nodes either
const isMarker = (el) => !el.hasChildNodes()
  && !el.matches('input, textarea, select, button, img, svg, video, audio, canvas, iframe, object, embed, progress, meter');

/** The new animation replaces the running one of the same kind, so read the old position before calling. */
function play(el, id, frames, time = '--long') {
  stop(el, id);
  return el.animate(frames, { id, duration: ms(time), easing: token('--out') });
}
function stop(el, id) {
  for (const a of el.getAnimations()) if (a.id === id) a.cancel();
}

// translate makes el the frame of its fixed children: a bar at the bottom of the window would jump to the end of the page
const holdsFixed = (el) => [...el.querySelectorAll('*')].some((x) => getComputedStyle(x).position === 'fixed' && x.getClientRects().length);

/** Something new, or a view that was exchanged.
 *  x, y: the side it comes from, -1, 0 or 1, times --way.
 *  Or an edge of the window, 'left', 'right', 'top', 'bottom', for a drawer or a bottom panel. */
export function arrive(el, x = 0, y = 0, time = '--long') {
  if (typeof x === 'string' && !calm()) return slideIn(el, x);
  // not from 0: with the old content gone that would be a hole for a moment
  play(el, 'fade', [{ offset: 0, opacity: 0.3 }], calm() ? '--short' : time);
  if (calm() || !(x || y) || holdsFixed(el)) return;
  const way = token('--way');
  play(el, 'move', [{ offset: 0, translate: `calc(${x} * ${way}) calc(${y} * ${way})` }], time);
  const root = document.documentElement;
  const r = el.getBoundingClientRect();
  // sticking out at the side must not make the page scroll sideways. A body that clips already is left alone
  if (x && (r.left < 0 || r.right > root.clientWidth) && getComputedStyle(document.body).overflowX === 'visible')
    play(root, 'clip', [{ overflowX: 'clip' }, { overflowX: 'clip' }], time);
}

/** Runs change() at once. Every [data-move] in box then travels from where it was seen to where it is now. */
export function move(box, change) {
  const all = () => new Map([...box.querySelectorAll('[data-move]')].map((el) => [el.dataset.move, el]));
  const outer = (el) => el.parentElement?.closest('[data-move]');
  const was = new Map();
  for (const [key, el] of all()) {
    const r = el.getBoundingClientRect();
    was.set(key, { el, home: el.parentNode, r, looks: inView(r) && measure(el) });
  }
  change();

  const now = all();
  for (const el of now.values()) stop(el, 'move'); // first stop all, then measure all: one layout instead of many
  const list = [...now].map(([key, el]) => ({ el, a: was.get(key)?.r, b: el.getBoundingClientRect() }));
  const way = new Map();
  for (const { el, a, b } of list) if (a?.width) way.set(el, [a.left - b.left, a.top - b.top]);
  const slanted = (x, y) => Math.abs(x) > 1 && Math.abs(y) > 1;
  const crossing = [...way].filter(([el, d]) => !isMarker(el) && !way.has(outer(el)) && slanted(...d)).length > 3;

  for (const { el, a, b } of list) {
    const frame = outer(el);
    const marker = isMarker(el);
    if (!inView(b) && !(a && inView(a))) continue;
    if (frame && !way.has(frame)) continue; // it arrives together with its frame
    if (!a?.width) { arrive(el, 0, 0.5); continue; }
    const [fx, fy] = way.get(frame) || [0, 0]; // what the frame travels is not travelled twice
    const x = way.get(el)[0] - fx;
    const y = way.get(el)[1] - fy;
    if (crossing && !marker && slanted(x, y)) { arrive(el); continue; } // a wall of cards: crossing paths are a mess
    if (Math.abs(x) + Math.abs(y) + (marker && Math.abs(a.width - b.width)) < 1) continue;
    if (calm()) { if (marker) arrive(el); continue; }
    const size = marker && { width: a.width + 'px', height: a.height + 'px' };
    play(el, 'move', [{ offset: 0, translate: px(x, y), ...size }]);
  }

  for (const [key, { el, home, r, looks }] of was) {
    const frame = outer(el)?.dataset.move;
    if (now.has(key) || (frame && !now.has(frame))) continue; // still there, or it goes with its frame
    fade(ghost(el, r, home, now.get(frame) || box, looks));
  }
}

/** Call it right before el closes, or let change() close it.
 *  to: nothing (it fades), an edge of the window, or a function that returns the rectangle it goes back into. */
export function leave(el, change, to) {
  const g = ghost(el, el.getBoundingClientRect());
  try { change?.(); } finally {
    if (g && typeof to === 'string' && !calm()) slideOut(el, g, to);
    else fade(g, typeof to === 'function' ? to() : null);
  }
}

/** el opens out of the rectangle from: a row that becomes its detail. */
export function grow(el, from) {
  if (!from || !inView(from) || calm()) return arrive(el);
  const r = el.getBoundingClientRect();
  play(el, 'fade', [{ offset: 0, opacity: 0 }, { offset: 0.3, opacity: 1 }]);
  play(el, 'move', [
    { offset: 0, translate: px(from.left - r.left, from.top - r.top), clipPath: cut(r, from) },
    { offset: 0.8, clipPath: WHOLE },
    { clipPath: 'inset(-80px round 12px)' }, // the shadow comes last
  ]);
}
const WHOLE = 'inset(0px round 12px)';
const cut = (r, to) => `inset(0px ${r.width - to.width}px ${r.height - to.height}px 0px round 12px)`;

/** Marker in the chosen tab, content from the side of the new one, arrow keys. */
export function tabs(list) {
  const all = [...list.querySelectorAll('[role=tab]')];
  const mark = list.querySelector('[data-move]');
  const panel = (t) => document.getElementById(t.getAttribute('aria-controls'));
  const left = (t) => t.getBoundingClientRect().left;
  const show = (t) => {
    const old = all.find((x) => x.getAttribute('aria-selected') === 'true');
    if (!t || t === old) return;
    move(list, () => {
      for (const x of all) {
        x.setAttribute('aria-selected', x === t);
        x.tabIndex = x === t ? 0 : -1;
        panel(x).hidden = x !== t;
      }
      t.append(mark);
    });
    arrive(panel(t), Math.sign(left(t) - left(old)));
  };
  list.addEventListener('click', (e) => show(e.target.closest('[role=tab]')));
  list.addEventListener('keydown', (e) => {
    const i = all.indexOf(document.activeElement);
    const to = { ArrowRight: all[i + 1], ArrowLeft: all[i - 1], Home: all[0], End: all.at(-1) }[e.key];
    if (!to) return;
    e.preventDefault();
    to.focus();
    show(to);
  });
}

// ---- drawers and bottom panels ----
const going = new WeakMap(); // the copy that is still on its way out: opening again goes on from there
const beyond = (r, edge) => ({
  left: [-r.right, 0], right: [innerWidth - r.left, 0], top: [0, -r.bottom], bottom: [0, innerHeight - r.top],
})[edge];

function slideIn(el, edge) {
  const old = going.get(el);
  const seen = old?.copy.getBoundingClientRect();
  old?.sheet.remove();
  going.delete(el);
  stop(el, 'move');
  const r = el.getBoundingClientRect();
  const from = seen ? [seen.left - r.left, seen.top - r.top] : beyond(r, edge);
  play(el, 'move', [{ offset: 0, translate: px(...from) }]);
}
function slideOut(el, g, edge) {
  const time = { duration: ms('--long'), easing: token('--out'), fill: 'forwards' };
  going.set(el, g);
  g.sheet.animate([{ offset: 1, backgroundColor: 'transparent' }], time);
  g.copy.animate([{ offset: 1, translate: px(...beyond(g.r, edge)) }], time).onfinish = () => {
    g.sheet.remove();
    if (going.get(el) === g) going.delete(el);
  };
}

// ---- the copy that is seen leaving ----
const REPLAYS = 'iframe, object, embed, video, audio'; // a copy of these would load or play again
const style = (x, rules) => {
  for (const [name, value] of Object.entries(rules)) x.style.setProperty(name, value, 'important');
};
/** What parts of the copy cannot get from the page any more: a cell without its table, a box that stands for a video. */
function measure(el) {
  const looks = new Map();
  const add = (x, names, more) => {
    const look = getComputedStyle(x), r = x.getBoundingClientRect();
    looks.set(x, {
      ...Object.fromEntries(names.map((name) => [name, look.getPropertyValue(name)])),
      width: r.width + 'px', height: r.height + 'px', 'box-sizing': 'border-box', 'min-width': 0, 'max-width': 'none', flex: 'none',
      ...more?.(look, r),
    });
  };
  // each cell where it was: browsers disagree on where a row begins, and a lone row lays its cells out anew
  const at = el.getBoundingClientRect();
  if (el.matches('tr, thead, tbody, tfoot')) for (const x of [...(el.rows || [el])].flatMap((row) => [...row.cells]))
    add(x, ['padding', 'border', 'background-color', 'color', 'font', 'text-align'], (look, r) => ({
      display: look.display === 'table-cell' ? 'block' : look.display, position: 'absolute',
      left: r.left - at.left + 'px', top: r.top - at.top + 'px',
      'align-content': { middle: 'center', bottom: 'end' }[look.verticalAlign] || 'normal',
    }));
  for (const x of el.querySelectorAll(REPLAYS))
    add(x, ['display', 'position', 'inset', 'margin', 'border', 'border-radius', 'background-color', 'object-fit']);
  return looks;
}
function draw(canvas, source, width, height) {
  if (!width || !height) return; // drawImage throws
  Object.assign(canvas, { width, height });
  canvas.getContext('2d')?.drawImage(source, 0, 0);
}
/** Stands for something that would load or play again: empty, for a video its current frame. */
function still(x, copy) {
  const box = document.createElement('canvas');
  box.className = x.className;
  box.style.cssText = x.style.cssText;
  draw(box, x, x.videoWidth, x.videoHeight);
  if (copy.pause) { // a video plays without being on the page, too
    copy.autoplay = false;
    copy.removeAttribute('src');
    copy.replaceChildren();
    copy.load();
  }
  copy.replaceWith(box);
  return box;
}
/** The ids that style rules name. Without them the copy would look different, all others would only be found twice. */
let named;
function idsInStyles() {
  if (named) return named;
  named = new Set();
  queueMicrotask(() => { named = null; }); // read once for all rows that leave together
  for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) {
    try {
      for (const rule of sheet.cssRules) for (const id of rule.cssText.match(/#(?:\\.|[\w-]|[^\0-\x7f])+/g) || []) named.add(id);
    } catch { /* a style sheet from another server cannot be read */ }
  }
  return named;
}

/** A dead copy where el was seen. It cannot be pressed, focused or read out. */
function ghost(el, r, home, box = document.body, looks = measure(el)) {
  if (!inView(r)) return null;
  const look = getComputedStyle(el);
  const over = el.matches(':popover-open, dialog');
  const tree = (x) => [x, ...x.querySelectorAll('*')];
  const parts = tree(el.cloneNode(true));
  tree(el).forEach((x, i) => {
    if (x.matches(REPLAYS)) parts[i] = still(x, parts[i]);
    if (x.matches('canvas')) draw(parts[i], x, x.width, x.height);
    if (x.matches('option')) parts[i].selected = x.selected;
    if (looks.has(x)) style(parts[i], looks.get(x));
  });
  const copy = parts[0];
  // the sheet is an empty copy of the parent, so that rules like ".list > li" still fit
  const sheet = home ? home.cloneNode(false) : document.createElement('div');
  const scrolled = tree(el).map((x) => x.scrollTop);
  const scroll = () => parts.forEach((x, i) => {
    if (scrolled[i]) x.scrollTop = scrolled[i];
  });
  const plain = { margin: 0, 'max-width': 'none', 'max-height': 'none', transition: 'none' };
  style(sheet, {
    ...plain, display: 'block', position: 'fixed', inset: 0, width: '100%', height: '100%', padding: 0, border: 0,
    'box-shadow': 'none', overflow: 'clip', 'pointer-events': 'none', color: 'inherit',
    'z-index': over ? 2147483647 : 'auto',
  });
  style(copy, {
    ...plain, display: look.display, position: 'absolute', 'position-area': 'none', inset: 'auto',
    'box-sizing': 'border-box', width: r.width + 'px', height: r.height + 'px',
  });
  // these are animated, and !important would win over an animation
  sheet.style.animation = copy.style.animation = copy.style.translate = copy.style.transform = 'none';
  sheet.style.background = over ? getComputedStyle(el, '::backdrop').backgroundColor : 'none';
  for (const x of [sheet, copy, ...copy.querySelectorAll('[id], [name], [data-move]')]) {
    x.removeAttribute('name'); // a copied radio button would take the choice away from the real one
    x.removeAttribute('data-move');
    // inside an svg they hold it together
    if (x.id && !x.ownerSVGElement && !idsInStyles().has('#' + CSS.escape(x.id))) x.removeAttribute('id');
  }
  copy.removeAttribute('open');
  copy.removeAttribute('popover');
  sheet.inert = true;
  sheet.setAttribute('aria-hidden', 'true');
  sheet.append(copy);
  box.append(sheet);
  if (over) requestAnimationFrame(() => { // above open dialogs. One frame later: during beforetoggle it throws
    if (!sheet.isConnected) return;
    sheet.popover = 'manual';
    sheet.showPopover();
    scroll();
  });
  const at = sheet.getBoundingClientRect(); // not 0,0 if a parent is transformed
  style(copy, { left: r.left - at.left + 'px', top: r.top - at.top + 'px' });
  scroll();
  return { sheet, copy, r, opacity: +look.opacity || 1, clipPath: look.clipPath };
}
function fade(g, to) {
  if (!g) return;
  const far = to && inView(to) && !calm();
  const time = { duration: ms(far ? '--long' : '--short'), easing: token('--out'), fill: 'forwards' };
  if (far) g.copy.animate([
    { clipPath: g.clipPath === 'none' ? WHOLE : g.clipPath, opacity: g.opacity },
    { offset: 0.4, opacity: g.opacity },
    { translate: px(to.left - g.r.left, to.top - g.r.top), clipPath: cut(g.r, to), opacity: 0 },
  ], time);
  const out = far ? [{ offset: 1, backgroundColor: 'transparent' }] : [{ opacity: g.opacity }, { opacity: 0 }];
  g.sheet.animate(out, time).onfinish = () => g.sheet.remove();
}
