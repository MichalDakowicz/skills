import { Frame, clamp, ease, seg } from './draw.js';
import * as A from './worlds-a.js';
import * as B from './worlds-b.js';
import { label } from './catalogue.js';
const WORLDS = { ...A, ...B };

export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const fontsReady = Promise.all(['Caprasimo', 'Josefin Sans', 'Racing Sans One', 'Shrikhand', 'Gloock', 'Bagel Fat One', 'Yellowtail', 'Graduate', 'Dela Gothic One'].map((f) => `40px "${f}"`)
  .concat('900 40px "Big Shoulders"', '900 40px "Londrina Solid"', '700 40px "Courier Prime"', '700 40px "Josefin Sans"', 'italic 600 40px "Bodoni Moda"').map((f) => document.fonts.load(f))).catch(() => {});

const fontOf = (t, s) => `${t.italic ? 'italic ' : ''}${t.weight || 400} ${s}px "${t.font}"`;
// Lettering is set by width, so a title always fits its poster.
function letters(g, t, y, { k = 1, col, x = 0, show = 1, lines } = {}) {
  const c = g.c; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col || t.lock.col;
  for (const [i, [s, w]] of (lines || t.lock.l).entries()) {
    c.font = fontOf(t, 100); const size = w * k / c.measureText(s).width * 100; c.font = fontOf(t, size); const m = c.measureText(s), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent;
    const a = ease((show * 1.6 - i * .3)); y += up; g.fade(a, () => c.fillText(s, x, y + (1 - a) * 26)); y += dn + 22 * k;
  }
  return y;
}
const lettersH = (g, t, k) => { let h = 0; g.c.save(); g.c.globalAlpha = 0; h = letters(g, t, 0, { k }) - 22 * k; g.c.restore(); return h; };

function scene(g, world, name, t, params, T, extra = {}) {
  g.at(0, params.dy || 0, 1, 0, () => WORLDS[world][name](g, { T, t, k: clamp(t / (params.len || 14)), len: 14, ...params, ...extra }));
}
export function drawFilm(c, w, h, p, t) {
  const g = new Frame(c, w, h), T = p.title, dur = p.dur; t = clamp(t, 0, dur); g.begin();
  const plate = T.c.bg, ink = T.c.acc;
  if (t > 3 && t < p.credits + 1) {
    let i = p.shots.length - 1; while (i && p.shots[i][0] > t) i--;
    const [at, name, params] = p.shots[i], len = (p.shots[i + 1]?.[0] ?? p.credits + 1) - at, ln = p.lines.find((l) => l.at <= t && l.end > t);
    WORLDS[T.world][name](g, { len, ...params, T: t, t: t - at, k: clamp((t - at) / (params.len || len)), talking: ln && ln.who !== '~' ? ln.who : null });
  }
  g.begin();
  if (t < 4) { // title card, then it lifts away
    const up = seg(t, 3.1, 4) * 960; g.at(0, -up, 1, 0, () => {
      g.rect(g.L - 5, -5, g.W + 10, 910, plate); g.blob([g.L - 5, 880, g.R + 5, 880, g.R + 5, 905, 0, 905 + 30 * seg(t, 3.1, 3.5), g.L - 5, 905], plate);
      const k = Math.min(1.45, g.W / 600), hh = lettersH(g, T, k), y = 450 - hh / 2 - (T.parts.length > 1 ? 50 : 0), end = letters(g, T, y, { k, col: ink, show: seg(t, .1, 1.5) });
      if (T.parts.length > 1) g.fade(seg(t, 1, 1.7), () => g.text(`${p.n}. ${p.name}`, 0, end + 60, Math.min(46, g.W / 15), 'Familjen Grotesk', T.c.ink, 'center', '600'));
    });
  }
  if (t > p.credits) {
    const s = t - p.credits, up = (1 - seg(s, 0, 1)) * 910; g.at(0, up, 1, 0, () => {
      g.rect(g.L - 5, -5, g.W + 10, 920, plate); const who = [...new Set(p.lines.map((l) => l.who))].filter((x) => x !== '~').map((x) => label(p, x));
      const rows = [['Written and drawn by', T.by], ['Mumbled by', new Intl.ListFormat('en-GB').format(who)]];
      rows.forEach(([a, b], i) => g.fade(seg(s, .7 + i * .5, 1.5 + i * .5), () => { g.text(a, 0, 330 + i * 190, 34, 'Familjen Grotesk', T.c.ink, 'center', '500'); g.text(b, 0, 396 + i * 190, Math.min(60, g.W / 17), 'Familjen Grotesk', ink, 'center', '700'); }));
    });
  }
  g.grain(t);
}
export function drawPoster(c, w, h, title, t = title.poster[2]) {
  const g = new Frame(c, w, h), [name, params, base] = title.poster; g.begin(); scene(g, title.world, name, t, params, t + 6 - base + 3);
  g.begin(); const L = title.lock; if (L.plate) g.rect(g.L - 2, L.plate[1], g.W + 4, L.plate[2] - L.plate[1] + 5, L.plate[0]); letters(g, title, L.y); g.grain(1);
}
export function drawHero(c, w, h, title, t) {
  const g = new Frame(c, w, h), [name, params] = title.hero, narrow = w < h * 1.1; g.begin();
  const [pn, pp] = title.poster; // a phone-shaped hero uses the poster's composition
  narrow ? scene(g, title.world, pn, t, pp, t + 6) : scene(g, title.world, name, t, params, t + 6); g.begin(); g.grain(t);
}

// One canvas that keeps itself sharp and only works while it is on screen.
export function mount(canvas, paint, { live = false, maxW = 1600, dpr = 2 } = {}) {
  const c = canvas.getContext('2d'); let on = false, raf = 0, t0 = performance.now(), base = 0, dead = false, playing = live, seen = false;
  const size = () => { const r = canvas.getBoundingClientRect(); if (!r.width) return false; const k = Math.min(devicePixelRatio || 1, dpr, maxW / r.width), w = Math.round(r.width * k), h = Math.round(r.height * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } return true; };
  const now = () => (playing && !still.matches ? base + (performance.now() - t0) / 1000 : base);
  const draw = () => { if (!dead && size()) { try { paint(c, canvas.width, canvas.height, now()); } catch (e) { console.error(e); dead = true; } } };
  const loop = () => { raf = 0; if (!on || dead) return; draw(); if (playing && !still.matches) raf = requestAnimationFrame(loop); };
  const kick = () => { if (!raf && on) raf = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !seen) { seen = true; fontsReady.then(kick); } if (on) kick(); }, { rootMargin: '120px' }); io.observe(canvas);
  const ro = new ResizeObserver(kick); ro.observe(canvas);
  return {
    play() { if (playing) return; t0 = performance.now(); playing = true; kick(); }, pause() { base = now(); playing = false; }, redraw: kick, get playing() { return playing; }, get t() { return now(); },
    rest() { playing = false; base = 0; kick(); }, stop() { dead = true; io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); },
  };
}
