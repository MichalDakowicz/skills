// S1 spring -> CSS linear(). zeta = damping ratio (1 - bounce), w = sqrt(stiffness) = 2*PI/duration
function spring(zeta, w, v0 = 0) {
  return t => {
    if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + (w - v0) * t);
    const wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w - v0) / wd * Math.sin(wd * t));
  };
}
function cssSpring(zeta, w, n = 40) {
  const f = spring(zeta, w);
  let end = 3;
  while (end > 0.05 && Math.abs(1 - f(end)) < 0.002 && Math.abs(1 - f(end - 0.016)) < 0.002) end -= 0.01;
  const pts = Array.from({ length: n + 1 }, (_, i) => i === n ? 1 : +f(end * i / n).toFixed(4));
  return { easing: `linear(${pts.join(',')})`, ms: Math.round(end * 1000) };
}

// S4 drag with velocity hand-off, momentum projection and rubberband
const project = (v, d = 0.998) => (v / 1000) * d / (1 - d);          // v in px/s -> extra px
const rubber = (over, dim, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));
function dragY(el, snaps, { onSettle } = {}) {
  let y = 0, start, samples = [], raf;
  const set = v => { y = v; el.style.transform = `translate3d(0,${v}px,0)`; };
  const settle = (to, v) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { set(to); onSettle?.(to); return; }
    const from = y, dist = to - from, t0 = performance.now();
    const f = spring(Math.abs(v) > 300 ? 0.8 : 1, 2 * Math.PI / 0.4, dist ? v / dist : 0);
    const step = now => {
      const t = Math.max(0, now - t0) / 1000, p = f(t);
      if (t > 1 || (t > 0.1 && Math.abs(1 - p) * Math.abs(dist) < 0.5)) { set(to); onSettle?.(to); return; }
      set(from + dist * p); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => {
    cancelAnimationFrame(raf);                 // grab mid-flight: interruptible
    el.setPointerCapture(e.pointerId);
    start = e.clientY - y; samples = [[e.timeStamp, y]];
  });
  el.addEventListener('pointermove', e => {
    if (start === undefined) return;
    let v = e.clientY - start;
    const min = Math.min(...snaps), max = Math.max(...snaps);
    if (v < min) v = min + rubber(v - min, el.offsetHeight);
    if (v > max) v = max + rubber(v - max, el.offsetHeight);
    set(v); samples.push([e.timeStamp, v]);
    while (samples.length > 2 && e.timeStamp - samples[0][0] > 100) samples.shift();
  });
  const up = e => {
    if (start === undefined) return; start = undefined;
    const [t0, y0] = samples[0];
    const v = e.timeStamp - samples.at(-1)[0] > 80 ? 0 : (y - y0) / Math.max(1, e.timeStamp - t0) * 1000;
    const aim = y + project(v);
    settle(snaps.reduce((a, b) => Math.abs(b - aim) < Math.abs(a - aim) ? b : a), v);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

// S5 view transition wrapper: falls back to instant update
function transition(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { update(); return; }
  return document.startViewTransition(update);
}

// S8 blur bridge for text/icon swaps
async function swap(el, html) {
  el.getAnimations().forEach(a => a.cancel());
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = { opacity: 0, filter: 'blur(4px)', transform: calm ? 'none' : 'translateY(.3em)' };
  const on = { opacity: 1, filter: 'blur(0px)', transform: 'none' };
  const out = el.animate([on, { ...off, transform: calm ? 'none' : 'translateY(-.3em)' }], { duration: 100, easing: 'ease-in', fill: 'forwards' });
  try { await out.finished; } catch { return; }
  el.innerHTML = html; out.cancel();
  el.animate([off, on], { duration: 180, easing: 'cubic-bezier(.2,0,0,1)' });
}

// S9 rolling digits (screen readers get the plain number)
function rollNumber(el, value) {
  const s = String(value);
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', s);
  if (el.childElementCount !== s.length) el.innerHTML = [...s].map(() =>
    `<span class="d" aria-hidden="true"><span class="r">${[...'0123456789'].map(n => `<i>${n}</i>`).join('')}</span></span>`).join('');
  [...s].forEach((c, i) => el.children[i].firstChild.style.transform = `translateY(${-c}em)`);
}

// S10 cursor awareness: eyes/tilt that follow, rAF sleeps when settled
function lookAt(el, max = 8) {
  if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, last;
  const tick = now => {
    const k = 1 - Math.exp(-(Math.min(64, now - (last ?? now - 16))) / 90); last = now; // frame-rate independent
    x += (tx - x) * k; y += (ty - y) * k;
    el.style.translate = `${x}px ${y}px`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : (last = undefined, 0);
  };
  addEventListener('pointermove', e => {
    const r = el.parentElement.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1, m = Math.min(max, d / 20);
    tx = dx / d * m; ty = dy / d * m; raf ||= requestAnimationFrame(tick);
  }, { passive: true });
  return () => raf;
}
