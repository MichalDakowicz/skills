// Every picture of every show. scene(c, t, s) paints one moment on a 1600 x 900 stage:
// t is seconds inside the shot, s holds the shot's settings. No state, so any second can be drawn at any time.
export const W = 1600, H = 900;
const TAU = Math.PI * 2;
const { sin, cos, abs, floor, min, max, hypot } = Math;
const rnd = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const mod = (a, n) => ((a % n) + n) % n;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, k) => { a = hex(a); b = hex(b); k = clamp(k); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k)))})`; };
const alpha = (h, a) => `rgba(${hex(h)},${a})`;

const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; };
const rad = (c, x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, max(r, .1)); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; };
const box = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } };
const disc = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, max(r, 0), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } };
const poly = (c, pts, f) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = f; c.fill(); };
const line = (c, pts, col, w) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const glow = (c, x, y, r, col, a = 1) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; box(c, x - r, y - r, r * 2, r * 2, rad(c, x, y, r, [alpha(col, .9), [.25, alpha(col, .35)], alpha(col, 0)])); c.restore(); };
const ridge = (c, base, amp, step, off, seed, f) => { c.beginPath(); c.moveTo(-20, H); const i0 = floor(off / step) - 1; for (let i = i0; i * step - off < W + step * 2; i++) c.lineTo(i * step - off, base - amp * (rnd(i * 3.7 + seed) * .7 + .3 * rnd(floor(i / 3) + seed * 9))); c.lineTo(W + 20, H); c.closePath(); c.fillStyle = f; c.fill(); };
const stars = (c, t, n, seed, yMax, a = 1, dx = 0) => { for (let i = 0; i < n; i++) { const r = rnd(i + seed), tw = .55 + .45 * sin(t * (.6 + r * 1.6) + i); c.globalAlpha = a * tw * (.3 + .7 * r); disc(c, mod(rnd(i * 2.3 + seed) * W - dx, W), rnd(i * 5.1 + seed) * yMax, .8 + r * r * 2.4, '#fff'); } c.globalAlpha = 1; };
// people are pegs: a round head on a coat, seen from far away
const peg = (c, x, y, h, coat, head = '#f1c9a5', lean = 0) => { c.save(); c.translate(x, y); c.rotate(lean); c.beginPath(); c.moveTo(-h * .2, 0); c.quadraticCurveTo(-h * .2, -h * .66, 0, -h * .68); c.quadraticCurveTo(h * .2, -h * .66, h * .2, 0); c.closePath(); c.fillStyle = coat; c.fill(); disc(c, 0, -h * .8, h * .15, head); c.restore(); };

const S = {};

S['salt-moon'] = (c, t, s) => {
  const x = (s.x ?? 0) + t * (s.v ?? 26), dusk = s.dusk ?? 0;
  box(c, 0, 0, W, 600, lin(c, 0, 0, 0, 600, [blend('#0d3d4d', '#120f33', dusk), blend('#3f9a97', '#4b2a63', dusk), blend('#f6c7a8', '#e0708a', dusk)]));
  stars(c, t, 90, 3, 380, .25 + dusk * .75);
  const px = (s.px ?? 1090) - t * 1.2, py = s.py ?? 300, r = s.pr ?? 215;
  const ring = front => { c.save(); c.translate(px, py); c.rotate(-.32); c.scale(1, .24); for (const [q, w, a] of [[1.5, .13, .85], [1.76, .2, .5], [2.02, .05, .7]]) { c.beginPath(); c.arc(0, 0, r * q, front ? 0 : Math.PI, front ? Math.PI : TAU); c.lineWidth = r * w; c.strokeStyle = alpha('#fbe3c6', a); c.stroke(); } c.restore(); };
  ring(false);
  c.save(); disc(c, px, py, r); c.clip();
  box(c, px - r, py - r, r * 2, r * 2, lin(c, px - r, py - r, px + r, py + r, ['#ffe0b8', '#ee8d73', '#7d3358']));
  c.translate(px, py); c.rotate(-.32);
  for (let i = -6; i < 7; i++) box(c, -r, i * r / 6 + 4 * sin(i * 3), r * 2, r * (.03 + .05 * rnd(i + 20)), alpha(i % 2 ? '#fff1d8' : '#8a2f55', .16));
  c.restore(); ring(true);
  ridge(c, 575, 90, 150, x * .1, 4, blend('#d99a92', '#5e2f61', dusk));
  ridge(c, 590, 54, 90, x * .22, 8, blend('#c57f86', '#48234f', dusk));
  box(c, 0, 570, W, 330, lin(c, 0, 570, 0, 900, [blend('#ffe9de', '#b5648a', dusk), blend('#eab8b1', '#6e3a72', dusk), blend('#a9626f', '#2f1a45', dusk)]));
  for (let row = 0; row < 9; row++) { // salt plates in perspective
    const y0 = 570 + 330 * (row / 9) ** 1.9, y1 = 570 + 330 * ((row + 1) / 9) ** 1.9, w = 60 + row * 58, off = x * (.35 + row * .22);
    const ed = blend('#fff7f1', '#e6a0bd', dusk), i0 = floor(off / w) - 1;
    line(c, [[0, y0], [W, y0]], alpha('#ffffff', .1 + row * .02), 1 + row * .3);
    for (let i = i0; i * w - off < W + w; i++) { const j = (rnd(i + row * 31) - .5) * w * .7; c.globalAlpha = .5; line(c, [[i * w - off, y0], [i * w - off + j, (y0 + y1) / 2], [i * w - off + w * .3, y1]], ed, 1 + row * .45); c.globalAlpha = 1; if (rnd(i * 7 + row) > .8) box(c, i * w - off, y0, w * .8, y1 - y0, alpha('#ffffff', .1)); }
  }
  const z = s.z ?? 1, cx = s.cx ?? 520, cy = s.cy ?? 740, hop = s.stop ? 0 : 3 * sin(t * 7), roll = s.stop ? 0 : t * 2.6;
  c.save(); c.translate(cx, cy); c.scale(z, z);
  c.save(); c.scale(1, .16); disc(c, 0, 30, 230, 'rgba(70,20,50,.35)'); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[150, -70], [760, -150], [760, 60]], lin(c, 150, 0, 760, 0, [alpha('#ffe9a8', .1 + dusk * .5), alpha('#ffe9a8', 0)])); c.restore();
  c.translate(0, hop);
  line(c, [[-110, -140], [-128, -262]], '#4b3247', 5); disc(c, -128, -264, 8, sin(t * 4) > 0 ? '#ff5a4d' : '#7a2b34');
  if (sin(t * 4) > 0) glow(c, -128, -264, 60, '#ff5a4d', .8);
  rr(c, -190, -110, 350, 86, 22, '#e2572f'); rr(c, -190, -110, 350, 30, [22, 22, 0, 0], '#ff7d46');
  rr(c, -150, -166, 250, 76, [40, 60, 8, 8], '#fff4e8'); for (let i = 0; i < 3; i++) { rr(c, -122 + i * 68, -146, 50, 40, 9, i === s.dark ? '#5a4150' : '#ffc65c'); if (i !== s.dark) glow(c, -97 + i * 68, -126, 58, '#ffb040', .45); }
  if (!s.empty) peg(c, 38, -104, 44, '#7a3551');
  for (let i = 0; i < 4; i++) { const wx = -148 + i * 92; disc(c, wx, -14, 40, '#3a2438'); disc(c, wx, -14, 25, '#8d6b7c'); for (let k = 0; k < 3; k++) { const a = roll + k * TAU / 6; line(c, [[wx - 24 * cos(a), -14 - 24 * sin(a)], [wx + 24 * cos(a), -14 + 24 * sin(a)]], '#3a2438', 5); } }
  if (!s.stop) for (let i = 0; i < 9; i++) { const k = mod(t * .8 + i / 9, 1); disc(c, -210 - k * 260, 8 - k * 60 * rnd(i), 8 + k * 44, alpha('#fff3ea', .22 * (1 - k))); }
  c.restore();
};

S['postcards-from-the-deep'] = (c, t, s) => {
  const d = clamp((s.d0 ?? 0) + t * (s.dv ?? .004)), floorIn = s.floor;
  box(c, 0, 0, W, H, lin(c, 0, 0, 0, H, [blend('#4fd3cf', '#07243f', d * 1.25), blend('#157f9b', '#050f2a', d * 1.25), blend('#0b4470', '#02040f', d * 1.2)]));
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const x = 160 + i * 230 + 50 * sin(t * .3 + i * 2); poly(c, [[x, -10], [x + 70 + 30 * sin(i), -10], [x + 330, 900], [x + 60, 900]], lin(c, 0, 0, 0, 800, [alpha('#c9fff2', .22 * (1 - d) ** 2), alpha('#c9fff2', 0)])); }
  c.restore();
  for (let i = 0; i < 70; i++) disc(c, mod(rnd(i) * W + 12 * sin(t * .4 + i), W), mod(rnd(i * 3) * H - t * (8 + 14 * rnd(i * 5)), H), 1 + 2 * rnd(i * 9), `rgba(220,255,250,${.12 + .25 * rnd(i * 4)})`);
  if (floorIn) { ridge(c, 830, 120, 120, 40, 6, '#061227'); for (const [x, h] of [[1180, 190], [1290, 130], [1090, 100]]) { poly(c, [[x - 46, H], [x - 18, 830 - h], [x + 18, 830 - h], [x + 52, H]], '#0c1a36'); glow(c, x, 825 - h, 90, '#ff7a3c', .8); for (let i = 0; i < 8; i++) { const k = mod(t * .22 + i / 8, 1); disc(c, x + 34 * sin(k * 7 + i), 825 - h - k * 330, 10 + k * 46, alpha('#8aa4c9', .16 * (1 - k))); } } ridge(c, 880, 70, 70, 10, 2, '#030813'); }
  const fish = (n, x0, y0, sp, col, sz) => { for (let i = 0; i < n; i++) { const x = mod(x0 + rnd(i) * 420 + t * sp, W + 700) - 350, y = y0 + 150 * (rnd(i * 2) - .5) + 16 * sin(t * 1.3 + i), g = sz * (.6 + .6 * rnd(i * 8)), w = sin(t * 9 + i) * g * .25, q = sp > 0 ? 1 : -1; poly(c, [[x + g * q, y], [x, y - g * .36], [x - g * .7 * q, y - w * .4], [x - g * 1.3 * q, y - g * .38 + w], [x - g * 1.2 * q, y + g * .38 + w], [x - g * .7 * q, y], [x, y + g * .36]], col); } };
  if (d < .55) { fish(26, 200, 250, 46, alpha('#063750', .55), 24); fish(18, 900, 640, -38, alpha('#ffd27a', .75), 18); }
  const jelly = (x, y, r, col, ph) => { const p = 1 + .13 * sin(t * 1.9 + ph); glow(c, x, y, r * 3.1, col, .5); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let k = -4; k <= 4; k++) { c.beginPath(); for (let q = 0; q <= 14; q++) { const yy = y + q * r * .24, xx = x + k * r * .2 * p + (q * r * .035) * sin(t * 1.6 - q * .5 + k + ph); q ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.strokeStyle = alpha(col, .42); c.lineWidth = abs(k) % 2 ? r * .035 : r * .09; c.stroke(); }
    c.beginPath(); c.ellipse(x, y, r * p, r * .82 / p, 0, Math.PI, TAU); for (let k = 0; k < 6; k++) c.quadraticCurveTo(x - r * p + (k * 2 + 1) * -(-r * p / 6), y + r * .2, x - r * p + (k + 1) * r * p / 3, y); c.closePath(); c.fillStyle = lin(c, x, y - r, x, y + r * .2, [alpha('#ffffff', .85), alpha(col, .75), alpha(col, .25)]); c.fill(); c.restore(); };
  for (const j of s.jellies ?? []) jelly(j[0] + 24 * sin(t * .35 + j[2]), j[1] - t * 5 + 12 * sin(t * 1.9 + j[2]), j[2], j[3], j[0]);
  const x = (s.sx ?? 640) + 16 * sin(t * .4), y = (s.sy ?? 430) + 13 * sin(t * .7), a = .45 + .16 * sin(t * .5), z = s.z ?? 1;
  c.save(); c.translate(x, y); c.scale(z, z); c.rotate(.03 * sin(t * .7));
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(128, 34); c.rotate(a); poly(c, [[0, -9], [720, -150], [720, 150], [0, 9]], lin(c, 0, 0, 720, 0, [alpha('#fff3b8', .32 + d * .3), alpha('#fff3b8', 0)])); c.restore();
  for (let i = 0; i < 12; i++) { const k = mod(t * .35 + i / 12, 1); c.beginPath(); c.arc(-170 - 40 * rnd(i) + 14 * sin(k * 9 + i), -20 - k * 420, 3 + 9 * rnd(i * 3), 0, TAU); c.strokeStyle = `rgba(225,255,250,${.6 * (1 - k)})`; c.lineWidth = 2; c.stroke(); }
  c.save(); c.translate(-176, 4); c.scale(cos(t * 9), 1); rr(c, -9, -48, 18, 96, 9, '#c4620f'); c.restore();
  poly(c, [[-160, -14], [-104, -48], [-104, 52], [-160, 18]], '#c9690f');
  rr(c, -46, -112, 78, 60, [18, 18, 0, 0], '#e88a17'); line(c, [[8, -110], [8, -156], [38, -156]], '#c9690f', 11);
  c.beginPath(); c.ellipse(0, 0, 150, 76, 0, 0, TAU); c.fillStyle = lin(c, 0, -76, 0, 76, ['#ffd84a', '#f7a51c', '#9c4a12']); c.fill();
  for (const [px, r] of [[-62, 21], [2, 21], [80, 37]]) { disc(c, px, -4, r + 7, '#8a4410'); disc(c, px, -4, r, '#fff0b0'); glow(c, px, -4, r * 2.4, '#ffd36b', .5); } peg(c, 80, 26, 40, '#13405c');
  c.restore();
};

S['slow-comet'] = (c, t, s) => {
  const n = s.night ?? 1, tr = (s.trail ?? .02) + t * (s.tv ?? .003);
  box(c, 0, 0, W, H, lin(c, 0, 0, 0, 780, [blend('#25407c', '#0a0b2c', n), blend('#7d5aa0', '#2a2363', n), blend('#ff9d6b', '#c65a6a', n), blend('#ffd59a', '#f2a65e', n)]));
  c.save(); c.lineCap = 'round'; for (let i = 0; i < 210; i++) { const r = 60 + rnd(i) * 1150, a = rnd(i * 3) * TAU + t * .006, q = rnd(i * 7); c.beginPath(); c.arc(470, 250, r, a, a + tr); c.strokeStyle = `rgba(${q > .7 ? '255,214,170' : q > .4 ? '190,214,255' : '255,255,255'},${(.25 + .65 * q) * n})`; c.lineWidth = .9 + q * 1.9; c.stroke(); } c.restore();
  const cx = (s.cx ?? 1060) + t * 2.4, cy = (s.cy ?? 270) + t * .9, L = s.len ?? 620, sc = s.cs ?? 1;
  c.save(); c.translate(cx, cy); c.rotate(-.42); c.scale(sc, sc); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const sp = (i - 4) * .055; poly(c, [[0, -10], [-L * (-1) * (.7 + .3 * rnd(i)), -L * sp - 22 + 6 * sin(t + i)], [L * (.7 + .3 * rnd(i)), -L * sp + 26], [0, 10]], lin(c, 0, 0, L, 0, [alpha(i % 2 ? '#8fd0ff' : '#fff0cf', .26), alpha('#7f8dff', 0)])); }
  for (let i = 0; i < 50; i++) { const k = mod(rnd(i) + t * .05, 1); disc(c, k * L, (rnd(i * 4) - .5) * k * L * .42, 1.6 * (1 - k) + .5, `rgba(255,245,220,${.8 * (1 - k)})`); }
  c.restore(); glow(c, cx, cy, 130 * sc, '#cfe6ff', 1); disc(c, cx, cy, 13 * sc, '#ffffff');
  ridge(c, 700, 190, 190, 30, 12, blend('#8c5d8e', '#4b2f68', n)); ridge(c, 770, 160, 140, 80, 5, blend('#5d3b70', '#2a1c4c', n));
  c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, 800); c.quadraticCurveTo(300, 690, 520, 668); c.lineTo(720, 668); c.quadraticCurveTo(1000, 720, 1610, 850); c.lineTo(1610, H); c.fillStyle = blend('#2c1f45', '#120d2b', n); c.fill();
  const slit = (s.turn ?? 0) + t * .012, ox = 620, oy = 668;
  box(c, ox - 104, oy - 86, 208, 90, '#e8dccb'); box(c, ox - 104, oy - 86, 208, 90, lin(c, ox - 104, 0, ox + 104, 0, [alpha('#1a1238', .75), alpha('#1a1238', .1), alpha('#ffcf8a', .15)]));
  c.beginPath(); c.arc(ox, oy - 86, 116, Math.PI, 0); c.closePath(); c.fillStyle = lin(c, ox - 116, 0, ox + 116, 0, ['#4a4274', '#cfc3c6', '#fff0d8']); c.fill();
  c.save(); c.beginPath(); c.arc(ox, oy - 86, 116, Math.PI, 0); c.closePath(); c.clip(); const sx = ox + 96 * sin(slit * 6 + .3); box(c, sx - 17, oy - 210, 34, 130, '#ffb648'); line(c, [[sx, oy - 120], [sx + 22, oy - 196]], '#3a2a55', 13); c.restore(); glow(c, sx, oy - 150, 130, '#ffa53c', .55);
  rr(c, ox + 38, oy - 56, 34, 60, [17, 17, 0, 0], '#ffc05e'); glow(c, ox + 55, oy - 26, 90, '#ffa53c', .5); if (!s.alone) peg(c, ox + 170, oy + 14, 62, '#d5475a'); if (s.two) peg(c, ox + 214, oy + 20, 52, '#3f7f9c');
};

S['night-goods'] = (c, t, s) => {
  const v = s.v ?? 170, x = (s.x ?? 0) + t * v, h = s.h ?? 0;
  box(c, 0, 0, W, 640, lin(c, 0, 0, 0, 640, [blend('#1b1546', '#0b1130', h), blend('#5a2f7c', '#1c2a5c', h), blend('#e0607a', '#3f5a92', h), blend('#ffb070', '#86a5c4', h)]));
  stars(c, t, 100, 9, 330, .8); const mx = s.mx ?? 1180; glow(c, mx, 210, 280, '#ffdca8', .45); disc(c, mx, 210, 74, '#fff0cf'); disc(c, mx - 22, 194, 12, 'rgba(214,170,130,.35)'); disc(c, mx + 24, 232, 18, 'rgba(214,170,130,.3)');
  ridge(c, 560, 120, 260, x * .03, 3, blend('#7c3b78', '#2b3a6e', h)); ridge(c, 610, 90, 170, x * .08, 7, blend('#4c2562', '#1b2750', h));
  for (let i = floor(x * .16 / 210) - 1; i * 210 - x * .16 < W + 200; i++) { const hx = i * 210 - x * .16; if (rnd(i * 5) > .55) { box(c, hx, 578, 46, 34, '#241240'); poly(c, [[hx - 6, 580], [hx + 23, 556], [hx + 52, 580]], '#1c0d33'); box(c, hx + 14, 588, 10, 12, '#ffc35c'); glow(c, hx + 19, 594, 34, '#ffb347', .6); } }
  box(c, 0, 606, W, 300, lin(c, 0, 606, 0, 900, [blend('#331a4f', '#141d40', h), '#0c0718']));
  if (s.river) { box(c, 0, 730, W, 170, lin(c, 0, 730, 0, 900, ['#8b4a78', '#1b1440'])); for (let i = 0; i < 40; i++) box(c, mod(rnd(i) * W - x * .5, W), 740 + rnd(i * 2) * 150, 60 + 90 * rnd(i * 4), 2.5, 'rgba(255,205,160,.28)'); for (let i = floor(x / 380) - 1; i * 380 - x < W; i++) poly(c, [[i * 380 - x, 706], [i * 380 - x + 46, 706], [i * 380 - x + 60, 900], [i * 380 - x - 14, 900]], '#1c1033'); }
  else for (let i = floor(x * 1.0 / 26); i * 26 - x < W + 30; i++) box(c, i * 26 - x, 718, 15, 9, '#231437');
  box(c, 0, 706, W, 7, '#c79ab0');
  const tx = (s.tx ?? 1130) + (s.tv ?? 0) * t, bob = 1.5 * sin(t * 11), r = 26, roll = (x + tx) / r;
  const wheel = wx => { disc(c, wx, 682, r, '#150b22'); disc(c, wx, 682, r - 9, '#5c3a63'); line(c, [[wx, 682], [wx + 15 * cos(roll), 682 + 15 * sin(roll)]], '#d9a7b5', 5); };
  if (!s.noTrain) {
    const cols = ['#b8403f', '#2d6d78', '#c98a2c', '#5a4a8a', '#8d3558', '#37705a'];
    for (let i = 0; i < 9; i++) { const wx = tx - 470 - i * 268; if (wx > W || wx < -300) continue; const y = 560 + 1.4 * sin(t * 11 + i * 2); box(c, wx + 4, 640, 246, 16, '#1b0f2b'); const k = (i + (s.load ?? 0)) % 3; if (k === 0) { rr(c, wx, y, 250, 84, 6, cols[i % 6]); for (let q = 1; q < 6; q++) box(c, wx + q * 42, y + 6, 4, 72, 'rgba(0,0,0,.22)'); box(c, wx + 98, y + 8, 56, 70, 'rgba(0,0,0,.25)'); } else if (k === 1) { rr(c, wx + 4, y + 14, 242, 68, 34, cols[i % 6]); rr(c, wx + 20, y + 22, 210, 12, 6, 'rgba(255,255,255,.2)'); rr(c, wx + 104, y + 2, 42, 16, 5, '#1b0f2b'); } else { box(c, wx + 6, y + 40, 238, 42, '#3b2548'); for (let q = 0; q < 6; q++) disc(c, wx + 32 + q * 37, y + 36 - (q % 2) * 6, 24, blend('#8c5a34', '#c58a4e', rnd(q + i))); } wheel(wx + 48); wheel(wx + 202); disc(c, wx + 240, 632, 5, '#ff5b4d'); glow(c, wx + 240, 632, 26, '#ff5b4d', .7); }
    c.save(); c.translate(tx, bob); c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[214, 610], [1100, 520], [1100, 740]], lin(c, 214, 0, 1000, 0, [alpha('#ffe6a0', .6), alpha('#ffe6a0', 0)])); c.restore();
    rr(c, -205, 520, 420, 124, [14, 60, 8, 8], '#d4412f'); box(c, -205, 588, 420, 14, '#ffd9a0'); rr(c, -205, 520, 420, 26, [14, 60, 0, 0], 'rgba(255,255,255,.14)'); rr(c, 96, 536, 78, 42, [6, 26, 4, 4], '#ffd27a'); glow(c, 135, 557, 90, '#ffbe55', .55); peg(c, 122, 578, 42, '#2a1a3c'); for (let i = 0; i < 5; i++) rr(c, -184 + i * 48, 540, 32, 34, 4, 'rgba(30,10,30,.35)'); box(c, -205, 640, 420, 18, '#1b0f2b'); disc(c, 208, 610, 12, '#fff4cf'); glow(c, 208, 610, 90, '#ffe08a', 1); [-160, -96, 90, 154].forEach(wheel); c.restore();
  }
  for (let i = floor(x / 620) - 1; i * 620 - x < W + 100; i++) { const px = i * 620 - x + 200; box(c, px, 330, 11, 400, '#150b22'); box(c, px - 44, 356, 100, 9, '#150b22'); c.beginPath(); c.moveTo(px - 38, 354); c.quadraticCurveTo(px + 310, 432, px + 582, 354); c.strokeStyle = 'rgba(12,6,24,.75)'; c.lineWidth = 3; c.stroke(); }
  if (s.signal) { const gx = s.gx ?? 420, on = s.green ? t > s.green : false; box(c, gx, 250, 17, 480, '#0e0718'); rr(c, gx - 34, 236, 84, 164, 42, '#0e0718'); disc(c, gx + 8, 280, 27, on ? '#3a1020' : '#ff4a3f'); disc(c, gx + 8, 354, 27, on ? '#58f0a0' : '#0f3326'); glow(c, gx + 8, on ? 354 : 280, 210, on ? '#3df09a' : '#ff4a3f', .85); rr(c, gx - 70, 600, 116, 116, 6, '#2a1740'); box(c, gx - 48, 624, 46, 40, '#ffce73'); peg(c, gx - 24, 664, 36, '#46224e'); }
  ridge(c, 905, 60, 46, x * 1.5, 2, '#08040f');
};

S['the-lift-is-thinking'] = (c, t, s) => {
  const FH = 330, pos = (s.y ?? 0) + min(t, s.stop ?? 1e9) * (s.v ?? 40);
  box(c, 0, 0, W, H, '#e2a52b');
  const papers = ['#e9b53c', '#d96f3f', '#5aa39a', '#e7cfa2', '#c2546a', '#7f9f55', '#d98b2e', '#4f7f9b'];
  const i0 = floor(pos / FH) - 1;
  for (let i = i0; i < i0 + 5; i++) for (const side of [0, 1]) {
    const y = H / 2 + 165 - (i + 1) * FH + pos, x = side ? 1010 : 0, w = 590, q = floor(rnd(i * 2 + side + 40) * 8), col = papers[q], lit = rnd(i * 9 + side) > .25;
    box(c, x, y, w, FH, col); for (let u = 0; u < w; u += 34) box(c, x + u, y, q % 2 ? 3 : 15, FH, 'rgba(255,255,255,.08)');
    const f = y + FH - 26, kind = floor(rnd(i * 5 + side * 3 + 2) * 6), m = x + (side ? 120 : 90), dark = '#33203a';
    if (kind === 0) { rr(c, m, f - 120, 230, 78, 24, '#a33d4d'); rr(c, m - 18, f - 84, 266, 62, 20, '#c04f5b'); peg(c, m + 90, f - 40, 130, dark); }
    if (kind === 1) { rr(c, m, f - 178, 210, 178, 8, '#3a2630'); for (let u = 0; u < 12; u++) box(c, m + 12 + u * 15.6, f - 84, 13, 26, u % 3 ? '#fff4df' : '#fff4df'); peg(c, m + 262, f, 150, '#2d6170'); }
    if (kind === 2) { rr(c, m, f - 84, 280, 76, [8, 8, 40, 40], '#fff6e6'); for (let u = 0; u < 7; u++) disc(c, m + 34 + u * 36, f - 90 - 8 * sin(t * 2 + u), 22, 'rgba(255,255,255,.9)'); peg(c, m + 210, f - 72, 100, '#e59a7a'); }
    if (kind === 3) { box(c, m, f - 92, 250, 12, dark); box(c, m + 18, f - 82, 10, 82, dark); box(c, m + 222, f - 82, 10, 82, dark); disc(c, m + 90, f - 104, 16, '#fff'); peg(c, m - 24, f, 140, '#2f7a6b'); peg(c, m + 284, f, 150, '#8a3f63'); }
    if (kind === 4) { for (let u = 0; u < 5; u++) { const a = -1.3 + u * .65; c.save(); c.translate(m + 90, f - 80); c.rotate(a + .04 * sin(t + u)); c.beginPath(); c.ellipse(0, -76, 26, 78, 0, 0, TAU); c.fillStyle = u % 2 ? '#2f6b4a' : '#3f8a58'; c.fill(); c.restore(); } poly(c, [[m + 44, f - 84], [m + 136, f - 84], [m + 122, f], [m + 58, f]], '#b4532f'); rr(c, m + 220, f - 210, 130, 90, 4, '#fff1d6'); disc(c, m + 285, f - 165, 26, '#e0673f'); }
    if (kind === 5) { for (let r = 0; r < 3; r++) { box(c, m, f - 60 - r * 68, 270, 9, dark); for (let u = 0; u < 11; u++) box(c, m + 8 + u * 23, f - 60 - r * 68 - 36 - 14 * rnd(u + r * 11 + i), 16, 36 + 14 * rnd(u + r * 11 + i), papers[(u + r) % 8]); } peg(c, m + 330, f, 128, '#b8443f'); }
    if (lit) { const lx = x + (side ? 440 : 420); line(c, [[lx, y + 26], [lx, y + 70]], dark, 4); poly(c, [[lx - 34, y + 104], [lx - 14, y + 68], [lx + 14, y + 68], [lx + 34, y + 104]], '#fff0c0'); glow(c, lx, y + 110, 240, '#ffca5a', .33); } else box(c, x, y, w, FH, 'rgba(30,22,60,.62)');
    box(c, x, y + FH - 26, w, 26, '#5a3440'); box(c, x, y + FH - 26, w, 6, '#8a5450');
  }
  box(c, 590, 0, 420, H, '#143c44'); box(c, 590, 0, 420, H, lin(c, 590, 0, 1010, 0, ['rgba(0,0,0,.5)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.4)'])); box(c, 566, 0, 24, H, '#6b3f48'); box(c, 1010, 0, 24, H, '#6b3f48');
  for (const rx of [622, 970]) box(c, rx, 0, 8, H, '#2f6a70'); for (let i = -1; i < 9; i++) box(c, 606, mod(i * 130 + pos, 1170) - 130, 388, 7, '#1f525a'); for (let i = i0; i < i0 + 5; i++) { const y = H / 2 + 165 - (i + 1) * FH + pos; c.fillStyle = 'rgba(255,220,150,.85)'; c.font = '700 54px Truculenta, sans-serif'; c.textAlign = 'center'; c.fillText(String(mod(i + (s.f0 ?? 2), 40)), 646, y + 80); }
  const sh = s.stop && t > s.stop ? 0 : 1.6 * sin(t * 13); line(c, [[780, 0], [780, 260]], '#0a1f24', 6); line(c, [[820, 0], [820, 260]], '#0a1f24', 6);
  c.save(); c.translate(800, 450 + sh); glow(c, 0, 0, 420, '#ffce60', .55); rr(c, -152, -196, 304, 392, 16, '#b8401f'); rr(c, -134, -172, 268, 344, 8, '#ffdf8f'); box(c, -134, -172, 268, 344, lin(c, 0, -172, 0, 172, ['#fff6cf', '#ffd06a', '#e88f3a'])); box(c, -134, 40, 268, 8, '#b8662a'); rr(c, -46, -192, 92, 22, 6, '#2b1720'); const th = floor(t * 1.6) % 4; for (let i = 0; i < 3; i++) disc(c, -22 + i * 22, -181, 6, i < th ? '#ffd24a' : '#6b4230');
  (s.who ?? [['#2f6f86', 210], ['#a43b55', 180]]).forEach(([col, h], i, a) => peg(c, (i - (a.length - 1) / 2) * 84, 172, h, col, ['#f1c9a5', '#c98d64', '#8d5b3f'][i % 3], .02 * sin(t * 1.1 + i * 2))); box(c, -134, 172, 268, 10, '#8a3a1a'); c.restore();
};

S['tide-office'] = (c, t, s) => {
  const tide = (s.tide ?? 0) + t * (s.tv ?? 0), wet = s.wet ?? 0;
  box(c, 0, 0, W, H, lin(c, 0, 0, W, H, ['#16324a', '#1d4a5c', '#12263c']));
  c.save(); c.beginPath(); c.moveTo(610, 660); c.lineTo(610, 330); c.arc(850, 330, 240, Math.PI, 0); c.lineTo(1090, 660); c.closePath(); c.clip();
  box(c, 610, 60, 480, 620, lin(c, 0, 60, 0, 620, ['#0c2350', '#2f6d9a', '#a9d8d6'])); stars(c, t, 60, 5, 300, .8); const my = s.my ?? 230; glow(c, 910, my, 250, '#fff2c8', .55); disc(c, 910, my, 62, '#fff7dc'); disc(c, 890, my - 12, 10, 'rgba(180,170,140,.3)');
  for (let i = 0; i < 6; i++) { const y = 520 - tide * 240 + i * 34; c.beginPath(); c.moveTo(600, H); for (let x = 600; x <= 1110; x += 15) c.lineTo(x, y + (5 + i * 2) * sin(x * .017 + t * (.8 + i * .12) + i * 1.7) + 3 * sin(x * .05 - t)); c.lineTo(1110, H); c.closePath(); c.fillStyle = blend('#5fb0b8', '#0d3350', i / 5); c.fill(); } for (let i = 0; i < 18; i++) box(c, 910 + (rnd(i) - .5) * (60 + i * 7) + 6 * sin(t * 2 + i), 528 - tide * 240 + i * 8, 26 + 18 * rnd(i * 3), 3, 'rgba(255,246,214,.5)');
  if (s.boat) { const bx = 650 + mod(t * 12 + s.boat, 480), by = 535 - tide * 240 + 4 * sin(t * 1.3); poly(c, [[bx - 34, by], [bx + 34, by], [bx + 22, by + 18], [bx - 22, by + 18]], '#d8492f'); poly(c, [[bx, by - 62], [bx, by - 6], [bx + 34, by - 6]], '#fff2dc'); }
  c.restore();
  c.beginPath(); c.moveTo(610, 670); c.lineTo(610, 330); c.arc(850, 330, 240, Math.PI, 0); c.lineTo(1090, 670); c.closePath(); c.lineWidth = 22; c.strokeStyle = '#e9e2cf'; c.stroke(); box(c, 844, 92, 12, 570, '#e9e2cf'); box(c, 610, 326, 480, 12, '#e9e2cf'); box(c, 580, 660, 540, 24, '#e9e2cf');
  for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) { const x = 60 + k * 98, y = 84 + r * 84, open = s.open === r * 5 + k ? 20 * ease(t / 2) : 0; rr(c, x, y + open * .4, 88, 74, 5, blend('#8d5a3c', '#5b3a35', rnd(r * 5 + k))); rr(c, x + 24, y + 16 + open * .4, 40, 18, 2, '#f1e3c1'); disc(c, x + 44, y + 52 + open * .4, 6, '#e3b25b'); if (open) box(c, x, y - 4, 88, 12, '#10202f'); }
  const cx = 1330, cy = 240; disc(c, cx, cy, 112, '#e9e2cf'); disc(c, cx, cy, 96, '#17344a'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, [[cx + 80 * sin(a), cy - 80 * cos(a)], [cx + 90 * sin(a), cy - 90 * cos(a)]], '#e9e2cf', i % 3 ? 3 : 7); } const h = t * .12 + (s.hour ?? 1); line(c, [[cx, cy], [cx + 72 * sin(h * 2.4), cy - 72 * cos(h * 2.4)]], '#ffb85c', 6); line(c, [[cx, cy], [cx + 46 * sin(h * .2 + 1), cy - 46 * cos(h * .2 + 1)]], '#ffb85c', 9); disc(c, cx, cy, 9, '#ffb85c');
  box(c, 0, 790, W, 110, '#0b1a2b'); rr(c, 560, 690, 880, 34, 6, '#a4623c'); box(c, 560, 716, 880, 12, '#6f3c2b'); box(c, 600, 724, 34, 170, '#6f3c2b'); box(c, 1366, 724, 34, 170, '#6f3c2b');
  for (const [px, n, sd] of [[640, s.stack ?? 7, 1], [1220, s.stack2 ?? 11, 5]]) for (let i = 0; i < n; i++) box(c, px + 9 * (rnd(i + sd) - .5), 676 - i * 15, 128, 12, ['#f3e7c8', '#7fb3b0', '#e2a45d', '#d6705a'][floor(rnd(i * 3 + sd) * 4)]);
  peg(c, 900, 692, 300, s.coat ?? '#d15f45', '#eec19c', .018 * sin(t * .9)); if (s.guest) peg(c, 1090, 692, 270, s.guest, '#b97b56', -.02 * sin(t * .8)); box(c, 560, 690, 880, 34, '#a4623c'); box(c, 560, 690, 880, 6, '#d08a5a');
  line(c, [[1160, 690], [1140, 560], [1040, 510]], '#e9e2cf', 9); poly(c, [[990, 536], [1022, 484], [1062, 500], [1066, 558]], '#e8b23f'); c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[996, 538], [1064, 558], [1130, 692], [800, 692]], lin(c, 1030, 530, 960, 692, [alpha('#ffdf95', .75), alpha('#ffb75a', .1)])); c.restore(); glow(c, 1020, 560, 330, '#ffb75a', .3); poly(c, [[850, 688], [980, 688], [1000, 698], [830, 698]], '#fff6dd');
  if (wet) { const y = H - wet * 190 - t * (s.rise ?? 1.4); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + 6 * sin(x * .012 + t * 1.2) + 3 * sin(x * .031 - t * 1.7)); c.lineTo(W, H); c.closePath(); c.fillStyle = lin(c, 0, y, 0, H, [alpha('#7fe0d8', .62), alpha('#0f5f7a', .85)]); c.fill(); for (let i = 0; i < 5; i++) { const px = mod(rnd(i) * W + t * 14, W + 200) - 100; c.save(); c.translate(px, y + 4 + 5 * sin(t * 1.3 + i)); c.rotate(.12 * sin(t + i)); box(c, -36, -12, 72, 16, '#fdf3d8'); c.restore(); } }
};

S['cactus-motel'] = (c, t, s) => {
  const h = clamp((s.h ?? 0) + t * (s.hv ?? .004)), gy = 650;
  box(c, 0, 0, W, gy + 10, lin(c, 0, 0, 0, gy, [blend('#5a2a7c', '#0d1038', h), blend('#e0457a', '#34205f', h), blend('#ff8a4a', '#8a2f6c', h), blend('#ffd27a', '#e0635c', h)])); stars(c, t, 120, 15, 420, h);
  const sy = 440 + h * 330; glow(c, 560, sy, 420, '#ffb45c', .8 * (1 - h * .7)); disc(c, 560, sy, 130, lin(c, 0, sy - 130, 0, sy + 130, ['#fff3b0', '#ff9b52']));
  const mesa = (x, w, hh, col) => poly(c, [[x, gy], [x + w * .13, gy - hh * .55], [x + w * .2, gy - hh * .62], [x + w * .24, gy - hh], [x + w * .74, gy - hh], [x + w * .8, gy - hh * .6], [x + w * .9, gy - hh * .5], [x + w, gy]], col);
  mesa(-90, 560, 190, blend('#b23c6c', '#4a1f58', h)); mesa(330, 300, 110, blend('#c54a6c', '#56245e', h)); mesa(980, 760, 240, blend('#9a3268', '#3b1a50', h));
  box(c, 0, gy, W, 250, lin(c, 0, gy, 0, H, [blend('#c24a4e', '#33163f', h), blend('#5c1f3f', '#160a26', h)])); poly(c, [[620, gy], [660, gy], [1240, H], [120, H]], blend('#4a2342', '#150c22', h)); for (let i = 0; i < 9; i++) { const k = mod(i / 9 + t * (s.drive ?? 0), 1) ** 2.4, y = gy + k * 250; poly(c, [[640 + k * 34, y], [640 + k * 40 + 3, y], [640 + k * 46 + 5, y + 6 + k * 26], [640 + k * 34 - 2, y + 6 + k * 26]], '#ffcf7a'); }
  const cactus = (x, y, q, col) => { c.save(); c.translate(x, y); c.scale(q, q); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 44; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -240); c.stroke(); c.lineWidth = 30; c.beginPath(); c.moveTo(0, -90); c.lineTo(-62, -90); c.lineTo(-62, -170); c.moveTo(0, -130); c.lineTo(58, -130); c.lineTo(58, -200); c.stroke(); c.restore(); };
  cactus(130, 740, 1.15, blend('#4a1d3f', '#140a22', h)); cactus(420, 676, .4, blend('#6b2748', '#1f0f30', h)); cactus(1500, 850, 1.5, '#1d0d28');
  const mx = 860, my = 520; rr(c, mx, my, 560, 146, 4, blend('#e88a6a', '#5a2a52', h)); box(c, mx - 22, my - 14, 604, 22, blend('#fbe0b8', '#8a4a68', h)); for (let i = 0; i < 5; i++) { const lit = (s.rooms ?? [1, 0, 1, 1, 0])[i], x = mx + 24 + i * 108; rr(c, x, my + 40, 38, 106, 3, ['#2d8f8a', '#d23f55', '#f2b13d', '#2d8f8a', '#d23f55'][i]); rr(c, x + 46, my + 48, 44, 50, 3, lit ? '#ffdf80' : '#3a1b3f'); if (lit) glow(c, x + 68, my + 74, 110, '#ffb84a', .25 + .3 * h); }
  const nx = s.nx ?? 760, fl = sin(t * 31) > -.86 || sin(t * 2.3) < .3 ? 1 : .25; box(c, nx - 9, 210, 18, 462, '#2a1230'); rr(c, nx - 120, 120, 240, 268, 26, '#2a1230'); c.save(); c.shadowBlur = 38; c.globalAlpha = fl; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = c.strokeStyle = '#4dffb0'; c.lineWidth = 12; c.beginPath(); c.moveTo(nx, 288); c.lineTo(nx, 158); c.moveTo(nx, 250); c.lineTo(nx - 36, 250); c.lineTo(nx - 36, 212); c.moveTo(nx, 232); c.lineTo(nx + 36, 232); c.lineTo(nx + 36, 192); c.stroke(); c.shadowColor = c.fillStyle = '#ff5d8f'; c.font = '700 66px Truculenta, sans-serif'; c.textAlign = 'center'; c.fillText('MOTEL', nx, 358); c.restore(); glow(c, nx, 250, 330, '#ff4f8a', .28 * fl * (.4 + h));
  c.font = '600 30px Truculenta, sans-serif'; c.textAlign = 'center'; rr(c, nx - 84, 402, 168, 46, 8, '#2a1230'); c.fillStyle = s.full ? '#ff6b5a' : '#ffd27a'; c.fillText(s.full ? 'NO ROOMS' : 'ONE ROOM', nx, 436);
  if (s.car != null) { const x = s.car + t * (s.cv ?? 60), y = 742; c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[x + 118, y - 20], [x + 620, y - 70], [x + 620, y + 34]], lin(c, x + 118, 0, x + 620, 0, [alpha('#fff0b0', .55), alpha('#fff0b0', 0)])); c.restore(); rr(c, x - 78, y - 78, 140, 50, [26, 34, 0, 0], '#ffe7c0'); rr(c, x - 60, y - 68, 48, 32, 6, '#5a2a52'); rr(c, x - 4, y - 68, 48, 32, 6, '#5a2a52'); rr(c, x - 128, y - 36, 250, 42, [14, 18, 8, 8], '#2ba39a'); disc(c, x - 74, y + 8, 22, '#160a20'); disc(c, x + 70, y + 8, 22, '#160a20'); disc(c, x - 74, y + 8, 9, '#cbb'); disc(c, x + 70, y + 8, 9, '#cbb'); disc(c, x + 118, y - 16, 8, '#fff7d0'); disc(c, x - 124, y - 18, 7, '#ff4242'); glow(c, x - 124, y - 18, 50, '#ff4242', .8); }
  for (const [px, col, hh] of s.who ?? []) peg(c, px, 706, hh ?? 96, col);
};

S['a-city-for-marbles'] = (c, t, s) => {
  const pal = ['#f0503c', '#2a5bd7', '#ffc42e', '#2fae86', '#f58ab0', '#7a4bd0'], z = s.z ?? 1;
  box(c, 0, 0, W, H, lin(c, 0, 0, 0, H, [s.top ?? '#bfe3ff', s.bot ?? '#ffe6d6']));
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2 - (s.ox ?? 0), -H / 2 - (s.oy ?? 0) - (s.pan ?? 0) * t);
  disc(c, 1290, 190, 92, '#fff4c4');
  for (let i = 0; i < 12; i++) { const x = -160 + i * 165, hh = 200 + 260 * rnd(i + 3); box(c, x, 830 - hh, 130, hh, 'rgba(120,140,220,.22)'); if (i % 2) { c.beginPath(); c.arc(x + 65, 830 - hh, 65, Math.PI, 0); c.fillStyle = 'rgba(120,140,220,.22)'; c.fill(); } else poly(c, [[x, 830 - hh], [x + 65, 830 - hh - 80], [x + 130, 830 - hh]], 'rgba(120,140,220,.22)'); }
  const tower = (x, y, w, h, col, roof) => { box(c, x, y, w, h, col); box(c, x + w * .72, y, w * .28, h, 'rgba(40,20,80,.16)'); if (roof === 1) poly(c, [[x - 12, y], [x + w / 2, y - w * .8], [x + w + 12, y]], pal[(pal.indexOf(col) + 2) % 6]); if (roof === 2) { c.beginPath(); c.arc(x + w / 2, y, w / 2, Math.PI, 0); c.fillStyle = pal[(pal.indexOf(col) + 3) % 6]; c.fill(); } for (let r = 0; r < floor(h / 92); r++) { const k = (r + floor(x)) % 3; rr(c, x + w * .28, y + 26 + r * 92, w * .34, 50, k ? [w * .17, w * .17, 0, 0] : w * .17, 'rgba(255,255,255,.82)'); } };
  tower(70, 330, 150, 520, pal[1], 1); tower(236, 520, 120, 330, pal[4], 2); tower(1380, 300, 150, 550, pal[0], 2); tower(1258, 560, 110, 290, pal[3], 1); tower(690, 640, 130, 210, pal[5], 0); tower(840, 700, 170, 150, pal[2], 2);
  box(c, 0, 846, W, 200, '#3a2a6a'); box(c, 0, 846, W, 14, '#ffd9c0');
  const P = [[250, 196], [780, 262], [780, 300], [420, 372], [420, 410], [1010, 492], [1010, 530], [520, 604], [520, 640], [1180, 742], [1240, 846]]; // ramps
  for (const [a, b, col] of [[0, 1, 0], [2, 3, 3], [4, 5, 1], [6, 7, 0], [8, 9, 5]]) { line(c, [[P[a][0], P[a][1] + 24], [P[b][0], P[b][1] + 24]], 'rgba(40,20,80,.18)', 26); c.lineCap = 'round'; line(c, [[P[a][0] - 6, P[a][1] + 18], [P[b][0] + 6, P[b][1] + 18]], pal[col], 17); line(c, [[P[a][0], P[a][1] + 12], [P[b][0], P[b][1] + 12]], 'rgba(255,255,255,.4)', 3); c.lineCap = 'butt'; for (const q of [.2, .8]) { const x = mix(P[a][0], P[b][0], q), y = mix(P[a][1], P[b][1], q) + 26; box(c, x - 5, y, 10, 846 - y, 'rgba(58,42,106,.5)'); } }
  const seg = P.slice(1).map((p, i) => hypot(p[0] - P[i][0], p[1] - P[i][1])), dur = seg.map((l, i) => i % 2 && i < 9 ? .22 : l / 235), T = dur.reduce((a, b) => a + b), n = s.n ?? 9;
  for (let i = 0; i < n; i++) { let u = mod(t + i * T / n, T), k = 0; while (u > dur[k]) u -= dur[k++]; const q = k % 2 && k < 9 ? (u / dur[k]) ** 2 : u / dur[k], x = mix(P[k][0], P[k + 1][0], q), y = mix(P[k][1], P[k + 1][1], q) - 14, col = s.one != null && i !== 0 ? '#c9c4e6' : pal[(i + (s.one ?? 0)) % 6]; disc(c, x + 4, y + 26, 13, 'rgba(40,20,80,.2)'); disc(c, x, y, 24, rad(c, x - 8, y - 9, 36, ['#ffffff', [.25, col], blend(col, '#2a1a5a', .55)])); const a = t * 4 + i; c.beginPath(); c.ellipse(x, y, 15, 5, a, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.stroke(); disc(c, x - 8, y - 9, 5, 'rgba(255,255,255,.95)'); }
  for (const [x, y, r, col, v] of [[1130, 330, 120, 2, .5], [1110, 330, 44, 0, -.9], [330, 700, 74, 0, -.8]]) { for (let i = 0; i < 8; i++) { const a = t * v + i * TAU / 8; line(c, [[x, y], [x + r * cos(a), y + r * sin(a)]], pal[col], 11); disc(c, x + r * cos(a), y + r * sin(a), 15, pal[(i % 2) * 3 + 1]); } c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.strokeStyle = pal[col]; c.lineWidth = 9; c.stroke(); disc(c, x, y, 16, '#3a2a6a'); }
  const up = mod(t * .16, 1); box(c, 176, 170, 8, 676, '#3a2a6a'); for (let i = 0; i < 6; i++) { const y = 846 - mod(up + i / 6, 1) * 660; rr(c, 160, y - 34, 56, 30, [4, 4, 15, 15], pal[2]); disc(c, 188, y - 40, 20, pal[i % 6]); disc(c, 182, y - 47, 5, '#fff'); }
  for (const [px, col, h] of s.who ?? []) peg(c, px, 850, h, col); c.restore();
};

S['umbrella-weather'] = (c, t, s) => {
  box(c, 0, 0, W, H, lin(c, 0, 0, W, H, [s.g0 ?? '#2a4468', s.g1 ?? '#1a2746']));
  for (let y = 0; y < 16; y++) for (let x = -1; x < 22; x++) { const q = rnd(x + y * 40); rr(c, x * 78 + (y % 2) * 39, y * 58, 73, 53, 9, `rgba(${q > .5 ? '160,196,232' : '8,14,34'},${.04 + .09 * q})`); }
  for (let i = 0; i < 8; i++) { c.save(); c.translate(130 + i * 200, 470); c.rotate(-.22); rr(c, -46, -250, 92, 500, 6, 'rgba(232,240,246,.72)'); c.restore(); }
  for (const [x, y, w, h] of [[300, 760, 330, 90], [1240, 170, 390, 110], [980, 820, 220, 60]]) { c.beginPath(); c.ellipse(x, y, w / 2, h / 2, -.12, 0, TAU); c.fillStyle = lin(c, x - w / 2, y, x + w / 2, y, ['rgba(255,190,120,.55)', 'rgba(140,190,235,.5)', 'rgba(240,130,150,.45)']); c.fill(); }
  c.lineWidth = 2.5; for (let i = 0; i < 34; i++) { const k = mod(t * 1.1 + rnd(i), 1), n = floor(t * 1.1 + rnd(i)), x = rnd(i * 3 + n) * W, y = rnd(i * 7 + n) * H; c.beginPath(); c.ellipse(x, y, 6 + k * 34, 4 + k * 24, 0, 0, TAU); c.strokeStyle = `rgba(214,234,250,${.5 * (1 - k)})`; c.stroke(); }
  const umb = (x, y, r, a, b, rot) => { c.save(); c.translate(x + r * .2, y + r * .32); disc(c, 0, 0, r * 1.02, 'rgba(6,10,28,.42)'); c.restore(); c.save(); c.translate(x, y); c.rotate(rot); for (let i = 0; i < 8; i++) { const a0 = i * TAU / 8, a1 = a0 + TAU / 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * cos(a0), r * sin(a0)); c.quadraticCurveTo(r * .9 * cos((a0 + a1) / 2), r * .9 * sin((a0 + a1) / 2), r * cos(a1), r * sin(a1)); c.closePath(); c.fillStyle = i % 2 ? a : b; c.fill(); } c.strokeStyle = 'rgba(20,14,40,.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const q = i * TAU / 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * cos(q), r * sin(q)); c.stroke(); } c.restore(); disc(c, x, y, r, rad(c, x - r * .35, y - r * .4, r * 1.35, ['rgba(255,255,255,.5)', [.4, 'rgba(255,255,255,0)'], 'rgba(20,10,50,.4)'])); disc(c, x, y, r * .06, '#f8efe0'); };
  const grey = [['#5b7596', '#6d89ab'], ['#3f5878', '#4d688a'], ['#7f8fa9', '#94a4bd'], ['#2f7a86', '#3d929e'], ['#6a5a8c', '#7d6da1'], ['#a8647a', '#bd788e']];
  for (let i = 0; i < (s.n ?? 15); i++) { const dir = i % 2 ? 1 : -1, sp = 34 + 40 * rnd(i * 5), x = mod(rnd(i * 11 + 3) * 1900 + dir * t * sp, 1900) - 150, y = 90 + (i * 137) % 760 + 9 * sin(t * 1.4 + i); if ((s.pair ?? []).some(p => hypot(p[0] + p[2] * t - x, p[1] + p[3] * t - y) < 175)) continue; const [a, b] = grey[i % 6]; umb(x, y, 62 + 22 * rnd(i * 2), a, b, t * .12 * dir + i); }
  (s.pair ?? []).forEach((p, i) => umb(p[0] + p[2] * t + 5 * sin(t * 2 + i), p[1] + p[3] * t + 6 * sin(t * 2.4 + i * 2), p[4] ?? 118, ...(i ? ['#ffc933', '#ffe07a'] : ['#e8323c', '#ff6a5c']), t * .16 * (i ? -1 : 1)));
  c.strokeStyle = 'rgba(210,230,250,.34)'; c.lineWidth = 2.4; for (let i = 0; i < (s.rain ?? 90); i++) { const k = mod(rnd(i * 13) + t * 1.7, 1), x = rnd(i * 17) * W, y = rnd(i * 19) * H, a = 1 - k; line(c, [[x + (x - 800) * a * .14, y + (y - 450) * a * .14], [x + (x - 800) * a * .06, y + (y - 450) * a * .06]], 'rgba(214,232,250,.4)', 2.2); }
};

S['the-kite-exam'] = (c, t, s) => {
  const d = s.eve ?? 0, wind = s.wind ?? 1;
  box(c, 0, 0, W, H, lin(c, 0, 0, 0, H, [blend('#1f8fe0', '#3a4f9f', d), blend('#7fcdf2', '#f08d8a', d), blend('#e9f7e2', '#ffd59a', d)])); glow(c, 1330, 190 + d * 300, 330, '#fff2a8', .7); disc(c, 1330, 190 + d * 300, 74, '#fffbe0');
  const cloud = (x, y, q, a) => { c.globalAlpha = a; for (const [dx, dy, r] of [[-120, 10, 56], [-50, -28, 82], [44, -14, 72], [116, 14, 50]]) disc(c, x + dx * q, y + dy * q, r * q, '#fff'); rr(c, x - 176 * q, y + 4 * q, 342 * q, 62 * q, 31 * q, '#fff'); c.globalAlpha = 1; };
  for (let i = 0; i < 6; i++) cloud(mod(rnd(i) * 2000 + t * (6 + i * 3) * wind, 2100) - 200, 120 + rnd(i * 4) * 380, .55 + .7 * rnd(i * 6), .86);
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, 700); c.quadraticCurveTo(420, 610, 860, 716); c.quadraticCurveTo(1240, 800, W, 690); c.lineTo(W, H); c.fillStyle = lin(c, 0, 640, 0, H, [blend('#8fce5c', '#6d8a4c', d), blend('#2f8a5a', '#2f4f4c', d)]); c.fill();
  for (let i = 0; i < 120; i++) { const x = rnd(i) * W, y = 740 + rnd(i * 3) * 160, sw = 7 * sin(t * 2 * wind + x * .01); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - 14, x + sw, y - 26); c.strokeStyle = blend(rnd(i * 5) > .5 ? '#bfe87a' : '#2c7a4c', '#3f5f4c', d); c.lineWidth = 3; c.stroke(); }
  const pal = [['#ef3e36', '#ffb52e'], ['#ffffff', '#ef3e36'], ['#7a3fd0', '#ff8ac0'], ['#ffd22e', '#1d4fbf'], ['#12806a', '#ffe9a8'], ['#ff7a2e', '#fff1c8'], ['#1b2f78', '#6fd0ff']];
  (s.kites ?? [[330, 200, 88], [620, 330, 62], [840, 150, 104], [1080, 360, 60], [180, 420, 54]]).forEach(([x, y, r, gx], i) => {
    const a = .24 * sin(t * .9 * wind + i * 1.7), kx = x + 34 * sin(t * .7 * wind + i), ky = y + 24 * sin(t * 1.1 * wind + i * 2), hx = gx ?? 160 + i * 230, hy = 716 + 22 * sin(i * 2); c.beginPath(); c.moveTo(kx, ky + r * .3); c.quadraticCurveTo((kx + hx) / 2 + 50, (ky + hy) / 2 + 90, hx + 12, hy - 50); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke(); peg(c, hx, hy, 84, pal[i % 7][0] === '#ffffff' ? '#24457a' : pal[i % 7][0], '#e8b58c', -.09);
    c.save(); c.translate(kx, ky); c.rotate(a + .3); const [p, q] = pal[i % 7]; for (let k = 1; k < 10; k++) { const tx = 16 * sin(t * 3 * wind - k * .8 + i), ty = r * 1.35 + k * r * .24; if (k % 2) { c.save(); c.translate(tx, ty); c.rotate(.6 * sin(t * 3 - k)); poly(c, [[-r * .15, -r * .09], [r * .15, r * .09], [r * .15, -r * .09], [-r * .15, r * .09]], k % 4 === 1 ? p : q); c.restore(); } } c.beginPath(); c.moveTo(0, r * 1.3); for (let k = 1; k < 10; k++) c.lineTo(16 * sin(t * 3 * wind - k * .8 + i), r * 1.35 + k * r * .24); c.strokeStyle = 'rgba(40,40,80,.5)'; c.lineWidth = 2; c.stroke();
    poly(c, [[0, -r], [r * .72, -r * .1], [0, r * 1.3], [-r * .72, -r * .1]], p); poly(c, [[0, -r], [r * .72, -r * .1], [0, -r * .1]], q); poly(c, [[0, -r * .1], [0, r * 1.3], [-r * .72, -r * .1]], q); c.restore(); });
  if (s.desk) { box(c, 1170, 700, 260, 14, '#6b3f2a'); box(c, 1190, 712, 12, 74, '#6b3f2a'); box(c, 1398, 712, 12, 74, '#6b3f2a'); peg(c, 1250, 702, 130, '#24345f'); peg(c, 1350, 702, 118, '#7a2f4a', '#c98d64'); box(c, 1170, 696, 260, 18, '#8a5638'); box(c, 1284, 684, 34, 12, '#fff'); }
};

S['fog-then-tram'] = (c, t, s) => {
  const f = s.fog ?? .7, x0 = s.x0 ?? 1900, x = x0 + t * (s.v ?? -46), g0 = '#a9bfae', dk = s.dark ?? .55;
  box(c, 0, 0, W, H, lin(c, 0, 0, 0, 700, [blend('#7f9a92', '#132a30', dk), blend('#c9d3b8', '#4a6a62', dk), blend('#e9dfb8', '#a99f6c', dk)]));
  for (let L = 0; L < 4; L++) { const col = blend(blend('#9fb3a6', '#48665f', dk), '#10201f', L * .24), w = 130 + L * 46, base = 690; for (let i = -1; i < 13; i++) { const bx = i * w + L * 37, h = 240 + 200 * rnd(i * 3 + L * 17) - L * 14; if (rnd(i + L * 7) < .12) continue; box(c, bx, base - h, w - 6, h + 20, col); if (rnd(i * 2 + L) > .5) poly(c, [[bx - 5, base - h], [bx + w / 2, base - h - 60], [bx + w - 1, base - h]], col); else { box(c, bx + w * .2, base - h - 34, 16, 40, col); } if (L > 0) for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (rnd(i * 31 + r * 7 + q + L) > .74 - (s.wake ?? 0)) box(c, bx + 20 + q * (w - 36) / 3, base - h + 30 + r * 48, 15, 22, alpha('#ffcf7a', .28 + L * .2)); } box(c, 0, 200, W, 520, lin(c, 0, 240, 0, 720, [alpha('#c4d2bb', 0), alpha(dk > .4 ? '#8fa893' : '#dfe6cf', f * .52)])); }
  box(c, 0, 690, W, 210, lin(c, 0, 690, 0, 900, [blend('#8fa093', '#4f6a60', dk), '#101d1f'])); box(c, 0, 762, W, 5, 'rgba(230,240,220,.5)'); box(c, 0, 806, W, 7, 'rgba(230,240,220,.55)');
  line(c, [[0, 316], [800, 336], [1600, 316]], 'rgba(12,24,26,.75)', 3);
  for (let i = 0; i < 4; i++) { const lx = 150 + i * 440; box(c, lx, 330, 10, 410, '#0f1f20'); line(c, [[lx + 5, 334], [lx + 62, 322]], '#0f1f20', 7); disc(c, lx + 66, 332, 13, '#fff0b8'); glow(c, lx + 66, 332, 220, '#ffcb6a', .42); c.save(); c.globalCompositeOperation = 'lighter'; box(c, lx + 30, 770, 72, 130, lin(c, 0, 770, 0, 900, [alpha('#ffc564', .3), alpha('#ffc564', 0)])); c.restore(); }
  if (!s.none) { const y = 470; c.save(); c.translate(x, 1.4 * sin(t * 9)); const v = (s.v ?? -46) <= 0 ? -1 : 1, fx = v < 0 ? 0 : 640; c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[fx, y + 220], [fx + v * 760, y + 150], [fx + v * 760, y + 330]], lin(c, fx, 0, fx + v * 760, 0, [alpha('#fff0b4', .55), alpha('#fff0b4', 0)])); c.restore();
    line(c, [[300, y], [350, y - 70], [300, y - 136]], '#13211f', 6); rr(c, 0, y, 640, 292, [54, 54, 16, 16], '#c93a2b'); box(c, 0, y + 172, 640, 16, '#f7e2b0'); rr(c, 0, y, 640, 30, [54, 54, 0, 0], '#f7e2b0'); for (let i = 0; i < 6; i++) { rr(c, 26 + i * 100, y + 50, 88, 104, 10, '#ffd978'); if (i % 2 === (s.seat ?? 0)) peg(c, 70 + i * 100, y + 154, 84, ['#5a3a4c', '#2f5a5e', '#6b4a2f'][i % 3], '#5f3f3a'); } glow(c, 320, y + 100, 460, '#ffb84a', .42); rr(c, 250, y + 200, 140, 54, 6, '#9c2a22'); c.fillStyle = '#f7e2b0'; c.font = '700 44px Truculenta, sans-serif'; c.textAlign = 'center'; c.fillText(s.no ?? '11', 320, y + 243); disc(c, fx - v * 18, y + 216, 15, '#fffbe0'); glow(c, fx - v * 18, y + 216, 150, '#ffeaa0', 1); for (const wx of [110, 190, 450, 530]) { disc(c, wx, y + 300, 30, '#0c1617'); disc(c, wx, y + 300, 12, '#5d6f68'); } c.save(); c.globalAlpha = .32; c.globalCompositeOperation = 'lighter'; box(c, 10, y + 334, 620, 96, lin(c, 0, y + 334, 0, y + 430, ['#c96a34', '#000000'])); c.restore(); c.restore(); }
  for (const [px, col, h] of s.who ?? []) { peg(c, px, 770, h ?? 150, col); c.save(); c.globalAlpha = .2; c.translate(px, 772); c.scale(1, -.5); peg(c, 0, 0, h ?? 150, col); c.restore(); }
  for (let i = 0; i < 9; i++) { const fx = mod(rnd(i) * 2400 + t * (10 + 14 * rnd(i * 3)), 2400) - 400, fy = 420 + rnd(i * 5) * 380; c.save(); c.translate(fx, fy); c.scale(1, .26); disc(c, 0, 0, 480, rad(c, 0, 0, 480, [alpha(g0, f * .36), alpha(g0, 0)])); c.restore(); }
};

S['basement-orchestra'] = (c, t, s) => {
  const bpm = s.bpm ?? 96, b = t * bpm / 60, hit = n => (1 - mod(b / n, 1)) ** 3, heat = s.heat ?? .7;
  box(c, 0, 0, W, H, lin(c, 0, 0, W, H, ['#4a1a24', '#2b0f1e', '#160a18'])); for (let y = 0; y < 15; y++) for (let x = -1; x < 14; x++) rr(c, x * 124 + (y % 2) * 62, y * 60, 118, 54, 3, `rgba(255,150,110,${.02 + .05 * rnd(x * 9 + y)})`);
  const pipe = (pts, w, col) => { c.lineJoin = 'round'; line(c, pts, blend(col, '#1a0710', .55), w); line(c, pts.map(p => [p[0] - w * .08, p[1] - w * .1]), col, w * .7); line(c, pts.map(p => [p[0] - w * .2, p[1] - w * .22]), 'rgba(255,232,200,.45)', w * .12); for (const p of pts.slice(1, -1)) { disc(c, p[0], p[1], w * .68, blend(col, '#1a0710', .35)); disc(c, p[0] - 3, p[1] - 4, w * .42, col); } };
  const cop = '#e07a43', brass = '#e8b04a', verd = '#4fa694';
  pipe([[-20, 120], [420, 120], [420, 330], [760, 330]], 46, cop); pipe([[-20, 210], [300, 210], [300, 640], [640, 640]], 34, verd); pipe([[1620, 90], [1180, 90], [1180, 260], [1020, 260]], 40, brass); pipe([[1620, 700], [1330, 700], [1330, 420], [1110, 420]], 52, cop);
  for (let i = 0; i < 9; i++) { const h = 170 + 150 * abs(sin(i * .62 + .5)), x = 470 + i * 76, y = 330 - 20, on = rnd(floor(b * 2) * 3 + i) > .62 ? hit(.5) : 0; rr(c, x, y - h, 56, h, [28, 28, 4, 4], lin(c, x, 0, x + 56, 0, ['#8a3f22', '#ffbf73', '#a34e28'])); rr(c, x + 14, y - 66, 28, 18, 5, blend('#2b0f1e', '#ffe08a', on)); if (on > .05) { glow(c, x + 28, y - 60, 120, '#ffb347', on); for (let q = 0; q < 3; q++) disc(c, x + 28 + 12 * sin(q * 2 + b), y - h - 20 - (1 - on) * 90 - q * 18, 12 + (1 - on) * 26, `rgba(255,235,215,${.3 * on})`); } }
  rr(c, 440, 306, 740, 34, 6, '#6e2f22'); rr(c, 440, 306, 740, 8, 4, '#b0603a');
  const bx = 800, by = 600, pulse = .75 + .25 * hit(1); rr(c, bx - 230, by - 210, 460, 430, [180, 180, 24, 24], '#54212a'); rr(c, bx - 206, by - 188, 412, 390, [160, 160, 16, 16], lin(c, bx - 206, 0, bx + 206, 0, ['#7a2f2c', '#b34c36', '#5a2028'])); for (let i = 0; i < 9; i++) disc(c, bx - 180 + i * 45, by + 184, 7, '#e8b04a'); glow(c, bx, by + 66, 520, '#ff7a2a', heat * pulse * .75); disc(c, bx, by + 60, 112, '#2a0d14'); disc(c, bx, by + 60, 94, rad(c, bx, by + 90, 110, ['#fff2b0', [.4, '#ffa62e'], '#d3341e'])); for (let i = 0; i < 7; i++) { const fx = bx - 66 + i * 22, fh = (40 + 46 * rnd(i)) * (.7 + .5 * abs(sin(t * 5 + i * 2))) * (.5 + heat * .6); c.beginPath(); c.moveTo(fx - 14, by + 130); c.quadraticCurveTo(fx - 10, by + 130 - fh * .6, fx + 5 * sin(t * 7 + i), by + 130 - fh); c.quadraticCurveTo(fx + 12, by + 130 - fh * .5, fx + 14, by + 130); c.fillStyle = 'rgba(255,240,150,.7)'; c.fill(); } for (let i = 0; i < 5; i++) box(c, bx - 66 + i * 30, by - 34, 9, 188, '#2a0d14'); c.beginPath(); c.arc(bx, by + 60, 103, 0, TAU); c.lineWidth = 20; c.strokeStyle = '#3a141c'; c.stroke();
  for (const [x, y, r, k] of [[bx, by - 116, 46, 1], [600, 640, 38, 2], [1110, 420, 44, 1.5]]) { disc(c, x, y, r + 8, '#c98a3a'); disc(c, x, y, r, '#fff3d8'); for (let i = 0; i < 7; i++) { const a = -2.3 + i * .77; line(c, [[x + r * .72 * sin(a), y - r * .72 * cos(a)], [x + r * .88 * sin(a), y - r * .88 * cos(a)]], i > 4 ? '#d3341e' : '#4a1a24', 4); } const a = -1.6 + 2.6 * hit(k); line(c, [[x, y], [x + r * .74 * sin(a), y - r * .74 * cos(a)]], '#d3341e', 5); disc(c, x, y, 6, '#4a1a24'); }
  for (const [x, y, n] of [[420, 330, 1], [300, 420, 2], [1330, 560, 1.5], [1180, 176, .75]]) { c.save(); c.translate(x, y); c.rotate(b * TAU / 8 / n); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); line(c, [[0, 0], [0, -34]], '#d3341e', 9); } c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.lineWidth = 10; c.strokeStyle = '#d3341e'; c.stroke(); disc(c, 0, 0, 9, '#ffd9a0'); c.restore(); }
  box(c, 0, 800, W, 100, '#12070f'); box(c, 0, 800, W, 5, '#6e2f22');
  peg(c, s.cx ?? 1190, 806, 210, '#2f7f8a', '#eebd94', .05 * sin(b * Math.PI)); const a = -.9 + .5 * sin(b * Math.PI); line(c, [[(s.cx ?? 1190) - 26, 700], [(s.cx ?? 1190) - 26 - 90 * cos(a), 700 + 90 * sin(a) - 30]], '#ffd9a0', 9);
  (s.who ?? []).forEach(([px, col, h], i) => peg(c, px, 806, h, col, ['#c98d64', '#f1c9a5'][i % 2], .04 * sin(b * Math.PI + i)));
};

let grain; // one small noise sheet, reused by every picture
const noise = () => { if (grain) return grain; const g = Object.assign(document.createElement('canvas'), { width: 160, height: 160 }), x = g.getContext('2d'), d = x.createImageData(160, 160); for (let i = 0; i < 25600; i++) { const v = rnd(i) * 255; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); return grain = g; };

/** Paint second `t` of an episode, cropped to fill the canvas around the focus point. */
export function paint(canvas, title, ep, t, { fx = title.fx ?? .5, text = true, zoom = 1 } = {}) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  let k = 0, u = clamp(t, 0, ep.dur - .001); while (k < ep.shots.length - 1 && u >= ep.shots[k].d) u -= ep.shots[k++].d;
  const s = ep.shots[k], q = max(w / W, h / H) * zoom, vx = mix(0, w - W * q, fx), vy = mix(0, h - H * q, title.fy ?? .5);
  c.setTransform(q, 0, 0, q, vx, vy); c.globalAlpha = 1; c.lineCap = 'butt';
  const [z0, z1, ax, ay] = s.cam ?? [1, 1, .5, .5], z = mix(z0, z1, u / s.d); c.translate(W * ax * (1 - z), H * ay * (1 - z)); c.scale(z, z); S[title.id](c, u, s);
  c.setTransform(q, 0, 0, q, vx, vy); c.globalAlpha = 1;
  const cut = max(1 - u / .5, k < ep.shots.length - 1 ? 1 - (s.d - u) / .5 : 0, 0); if (text && cut > 0) box(c, 0, 0, W, H, `rgba(6,8,10,${cut})`);
  box(c, 0, 0, W, H, rad(c, 800, 420, 1080, ['rgba(0,0,0,0)', [.6, 'rgba(0,0,0,0)'], 'rgba(0,0,0,.3)']));
  if (text) credits(c, title, ep, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .06; c.globalCompositeOperation = 'overlay'; c.fillStyle = c.createPattern(noise(), 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

function credits(c, title, ep, t) {
  const left = ep.dur - t, face = `${title.wght} 132px Truculenta, sans-serif`; c.textAlign = 'center'; c.fontStretch = 'normal';
  if (t > 1.5 && t < 6) { c.globalAlpha = ease((t - 1.5) / .8) * ease((6 - t) / .8); box(c, 0, 0, W, H, 'rgba(6,8,10,.34)'); c.fillStyle = '#fff'; c.font = face; c.fillText(title.name, 800, 470); if (title.kind === 'series') { c.font = '500 46px Truculenta, sans-serif'; c.fillText(`${ep.n}. ${ep.name}`, 800, 545); } c.globalAlpha = 1; }
  if (left < 9) { c.globalAlpha = ease((9 - left) / 1.2); box(c, 0, 0, W, H, 'rgba(6,8,10,.66)'); c.fillStyle = '#fff'; c.font = '700 74px Truculenta, sans-serif'; c.fillText(title.name, 800, 330); c.font = '500 36px Truculenta, sans-serif'; [`written by ${title.people[0]}`, `with the voices of ${title.people.slice(1).join(' and ')}`, 'drawn and scored by code'].forEach((l, i) => c.fillText(l, 800, 430 + i * 58)); c.globalAlpha = 1; }
}

/** The colour a television would throw on the ceiling: the average of a painted canvas, a little purer than it is. */
export function ceiling(canvas) {
  const p = Object.assign(document.createElement('canvas'), { width: 6, height: 6 }), x = p.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0, 6, 6);
  const d = x.getImageData(0, 0, 6, 6).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 144; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const mean = (r + g + b) / 3, far = [r, g, b].map(v => max(0, mean + (v - mean) * 2.1)), up = 250 / max(...far, 1); return far.map(v => Math.round(v * up));
}
