import { TAU, clamp, lerp, ease, seg, hash, wob, mix, alpha } from './draw.js';
// Each world is a set of scenes: scene(g, o). o.t = seconds since the cut, o.T = film time, o.k = 0..1 through the shot.

/* ---------- The Second Keeper ---------- */
export function heron(g, x, y, s, { face = 1, look = 0, t = 0, talk = 0, hat } = {}) {
  g.at(x, y, [s * face, s], 0, () => {
    g.line([-6, -100, -10, -50, -6, 0, 14, 0], '#d98a3d', 6); g.line([12, -100, 14, -52, 12, 0, 32, 0], '#c4752c', 6);
    g.blob([-92, -92, -50, -168, 20, -176, 42, -130, 18, -92, -40, -84], '#6f8fa3'); g.blob([-98, -88, -54, -148, 6, -150, -4, -110, -50, -90], '#4a6679');
    const n = Math.sin(t * .9) * 3;
    g.line([24, -146, 60, -184, 16, -226, 34, -272 + n], '#e8ecea', 21, true); g.line([26, -140, 54, -178], '#6f8fa3', 7);
    g.at(34, -274 + n, 1, look, () => {
      g.ell(6, -4, 24, 17, '#f1f3ef'); g.blob([-14, -20, 14, -22, -6, -12, -54, 2, -30, -12], '#22323d');
      g.poly([22, -11, 104, 4 - talk * 6, 22, 0], '#e9a33c'); g.poly([22, 0, 98, 6 + talk * 9, 20, 9], '#c97f22');
      g.circ(14, -8, 5, '#f7cf4e'); g.circ(15, -8, 2.6, '#111');
      if (hat) { g.blob([-24, -16, -20, -46, 20, -46, 24, -16], hat); g.line([-14, -20, 34, -19], hat, 7); }
    });
  });
}
const talkOf = (o, who) => (o.talking === who ? Math.abs(Math.sin(o.T * 13)) : 0);
export const keeper = {
  rock(g, o) {
    const n = o.night || 0, f = o.fog || 0, S = (a, b) => mix(mix(a, b, n), '#c9c6bd', f * .75), lx = g.x(o.lx ?? .24), t = o.T;
    g.sky(S('#dd4f3e', '#0c1c33'), S('#f0825a', '#1d3958'), [.62, S('#fbc793', '#54708a')]);
    if (n > .3) g.stars(70, t, '#fbe9c4', 420);
    const sx = g.x(-.42); g.glow(sx, 455 - n * 250, 260, '#fff0c4', .7 * (1 - f)); g.circ(sx, 455 - n * 250, 74, S('#fff1cd', '#f3ecd2'));
    [[-.7, 170, 1.1], [.02, 250, .8], [.72, 130, 1.2], [.5, 330, .7]].forEach(([cx, cy, s], i) => g.at(((g.x(cx) + t * (4 + i) + g.W) % (g.W + 400)) - g.W / 2 + 0, cy, s, 0, () => { g.rect(-120, 0, 250, 22, S('#f7a77c', '#34506d'), 11); g.rect(-60, -18, 130, 30, S('#f7a77c', '#34506d'), 15); }));
    g.waves(500, 2, 26, S('#7fb0a5', '#1d4257'), S('#4a8f91', '#17384b'), t, 8, 60);
    if (o.boat != null) {
      const bx = lerp(g.x(o.boat), g.x(o.boatTo ?? o.boat), ease(o.k)), by = 566 + Math.sin(t * 1.4) * 7;
      g.at(bx, by, .8, Math.sin(t * 1.1) * .05, () => {
        g.person(10, 12, .62, { coat: '#f4b52b', hat: 'sou', hatC: '#f4b52b', sit: 1, arm: 1.1 + Math.sin(t * 2.4) * .5 });
        g.line([-6, -20, 84 + Math.sin(t * 2.4) * 22, 34], '#e7d3ad', 7); g.poly([-92, -10, 98, -10, 66, 34, -66, 34], S('#8c2f2b', '#5a2830')); g.line([-94, -10, 100, -10], '#f3ddb4', 7);
        if (o.crates) for (let i = 0; i < 3; i++) g.rect(-78 + i * 26, -36 - (i % 2) * 6, 24, 26, ['#d9a05b', '#b97c3f', '#e6c07f'][i], 2);
      });
    }
    if (o.beam !== 0) { // the light, turning
      const a = t * .75, d = Math.cos(a), len = 1700 * d, w = 130 * Math.abs(d) + 40, c = g.c;
      for (const m of [1, -1]) {
        const gr = c.createLinearGradient(lx, 0, lx + len * m || 1, 0); gr.addColorStop(0, alpha('#ffe9a8', .25 + .6 * n + .2 * f)); gr.addColorStop(1, alpha('#ffe9a8', 0));
        g.poly([lx, 226, lx + len * m, 226 - w, lx + len * m, 226 + w, lx, 246], gr);
      }
      g.glow(lx, 236, 170 + 60 * Math.max(0, Math.sin(a)), '#ffe08a', .35 + n * .6);
    }
    g.blob([lx - 330, 740, lx - 230, 620, lx - 120, 600, lx - 40, 560, lx + 80, 556, lx + 170, 612, lx + 280, 650, lx + 360, 760], S('#4b2f3a', '#1b2333'));
    g.blob([lx - 200, 720, lx - 120, 640, lx + 10, 620, lx + 150, 650, lx + 230, 740], S('#65404a', '#252f42'));
    g.poly([lx - 62, 584, lx - 40, 292, lx + 40, 292, lx + 62, 584], S('#fbeeda', '#c7ced2'));
    for (let i = 0; i < 3; i++) { const y = 318 + i * 92, q = (v) => 40 + (v - 292) * .0755; g.poly([lx - q(y), y, lx + q(y), y, lx + q(y + 46), y + 46, lx - q(y + 46), y + 46], S('#c93a34', '#7d2f3b')); }
    g.poly([lx + 14, 292, lx + 40, 292, lx + 62, 584, lx + 26, 584], alpha('#1b1530', .2));
    g.rect(lx - 14, 530, 28, 54, '#22303a', 14); g.circ(lx, 470, 8, '#ffd873'); g.circ(lx, 386, 8, '#22303a');
    g.rect(lx - 58, 278, 116, 15, '#22303a', 3); g.rect(lx - 30, 206, 60, 72, '#ffeaa6', 2);
    for (let i = -1; i < 2; i++) g.line([lx + i * 28, 206, lx + i * 28, 278], '#22303a', 5);
    g.poly([lx - 42, 208, lx, 158, lx + 42, 208], S('#c93a34', '#7d2f3b')); g.line([lx, 160, lx, 134], '#22303a', 5);
    for (let i = -5; i < 6; i++) g.line([lx + i * 11, 278, lx + i * 11, 256], '#22303a', 2.5);
    if (o.bird !== 0) heron(g, lx - 118, 620, .42, { face: -1, t });
    if (o.sock) { g.line([lx - 58, 268, lx - 230, 420], '#e8dcc0', 3); [0, 1, 2].forEach((i) => g.at(lx - 98 - i * 48, 306 + i * 44, .9, Math.sin(t * 2 + i) * .15, () => g.blob([-10, 0, 10, 0, 12, 34, 34, 46, 28, 60, -10, 56], ['#e9a33c', '#4a8f91', '#c93a34'][i]))); }
    g.waves(668, 5, 44, S('#3a8288', '#143348'), S('#0f3a46', '#071826'), t, 18);
    if (n > .5) { const b = Math.abs(Math.cos(t * .75)); for (let i = 0; i < 7; i++) g.fade(.4 * b, () => g.rect(sx - 60 + hash(i) * 40 + Math.sin(t + i) * 14, 690 + i * 28, 90 - i * 6, 5, '#fbe9c4', 3)); }
    if (f) for (let i = 0; i < 7; i++) { const fx = ((hash(i) * 2000 + t * (14 + i * 5)) % (g.W + 900)) - g.W / 2 - 450; g.fade(f * .75, () => g.at(fx, 330 + i * 82, [3.6, 1], 0, () => g.glow(0, 0, 190, '#e6e2d8', .9))); }
    if (o.storm) { g.rain(t, 'rgba(220,235,240,.35)', 130, .5); if (Math.sin(t * 1.9) > .985) g.rect(g.L, 0, g.W, 900, 'rgba(255,250,230,.35)'); }
  },
  lamp(g, o) {
    const t = o.T, dark = o.out ? seg(o.t, o.out, o.out + .4) * (1 - (o.on ? seg(o.t, o.on, o.on + 1) : 0)) : 0;
    g.sky('#14283f', '#27506a', '#0f2d3f');
    g.stars(50, t, '#fbe9c4', 420); g.waves(560, 4, 34, '#1d4a5e', '#0d2b3b', t, 9, 66);
    const lit = 1 - dark, p = .8 + .2 * Math.sin(t * 1.5);
    g.glow(0, 420, 720, '#ffcf6b', .62 * p * lit);
    for (let i = -4; i <= 4; i++) g.rect(i * 210 - 8 + 105, 0, 16, 900, '#1a2229');
    g.rect(g.L, 88, g.W, 16, '#1a2229'); g.rect(g.L, 0, g.W, 60, '#2a1d25');
    g.rect(g.L, 716, g.W, 200, '#3a2530'); g.rect(g.L, 706, g.W, 16, '#5b3a42');
    g.poly([-86, 730, -54, 610, 54, 610, 86, 730], '#8b5a34'); g.rect(-98, 726, 196, 26, '#6e4327', 4);
    const lens = mix('#ffdf8e', '#40596a', dark);
    g.ell(0, 420, 152, 208, mix('#f0a53a', '#2d4656', dark));
    for (let i = 0; i < 6; i++) g.ell(0, 420, 136 - i * 22, 190 - i * 29, i % 2 ? lens : mix('#f7bc52', '#35505f', dark));
    g.circ(0, 420, 26, mix('#fffbe8', '#567', dark));
    for (const y of [286, 352, 420, 488, 554]) { const w = 150 * Math.sqrt(1 - ((y - 420) / 206) ** 2); g.line([-w, y, w, y], alpha('#8a4d1c', .45), 5); }
    g.line([-150, 230, -150, 612], '#6e4327', 9); g.line([150, 230, 150, 612], '#6e4327', 9); g.rect(-168, 212, 336, 22, '#8b5a34', 6);
    const q = Math.min(g.x(.64), 420), fs = g.W < 900 ? .72 : 1;
    g.person(-q, 730, 1.9 * fs, { coat: '#f4b52b', hat: 'wool', hatC: '#b5402f', arm: .4 + wob(t, 1) * .12 + talkOf(o, 'Ives') * .4, arm2: .1, legs: '#22384a', scarf: '#d8e3dc', look: talkOf(o, 'Ives') * -.08 });
    heron(g, q + (fs < 1 ? 24 : 0), 734, 1.35 * fs, { face: -1, t, talk: talkOf(o, 'Heron'), look: o.lookUp ? -.3 : 0, hat: o.hat });
    g.fade(dark * .7, () => g.rect(g.L, 0, g.W, 900, '#07131f'));
  },
  table(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, '#2f5d63');
    for (let x = Math.floor(g.L / 90) * 90; x < g.R; x += 90) g.rect(x, 0, 4, 900, '#28525a');
    const wx = g.x(.0); g.circ(wx, 268, 158, '#6d3f2f');
    g.clip((c) => c.arc(wx, 268, 134, 0, TAU), () => { g.rect(wx - 140, 130, 280, 280, o.night ? '#1b3450' : '#f29a68'); g.circ(wx - 50, 250, 34, '#fff1cd'); g.waves(300, 3, 26, '#3a8288', '#17485a', t, 10, 44); if (o.storm) g.rain(t, 'rgba(230,240,240,.5)', 60, .4); });
    g.line([wx, 134, wx, 402], '#6d3f2f', 9); g.line([wx - 134, 268, wx + 134, 268], '#6d3f2f', 9);
    g.at(g.x(.5), 0, 1, Math.sin(t * .8) * .06, () => { g.line([0, -10, 0, 150], '#1c2f36', 5); g.glow(0, 214, 340, '#ffd478', .5); g.poly([-62, 206, -22, 146, 22, 146, 62, 206], '#e2a13a'); g.ell(0, 206, 62, 10, '#fff0c0'); });
    const px = -Math.min(g.x(.42), 380);
    g.person(px, 790, 2.1, { coat: '#d8e3dc', hat: 'wool', hatC: '#b5402f', beard: o.beard ? '#7a4a2c' : null, sit: 1, arm: .9 + talkOf(o, 'Ives') * .3, look: wob(t) * .05, trim: '#2f5d63' });
    heron(g, -px, 790, 1.7, { face: -1, t, talk: talkOf(o, 'Heron'), hat: o.hat, look: o.lookDown ? .35 : 0 });
    g.rect(g.L, 690, g.W, 40, '#a86b3b'); g.rect(g.L, 726, g.W, 190, '#6d3f2f');
    g.at(0, 690, 1, 0, () => {
      if (o.item === 'letter') { g.poly([-60, -4, 50, -18, 64, 0, -46, 6], '#fff4dc'); g.line([-34, -4, 30, -10], '#99a', 3); }
      else if (o.item === 'tins') for (let i = 0; i < 9; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, q = i - [0, 4, 7][r]; g.rect(-112 + q * 58 + r * 28, -34 - r * 36, 54, 32, ['#c9d6d8', '#a9bdc2'][i % 2], 5); g.rect(-112 + q * 58 + r * 28, -26 - r * 36, 54, 12, ['#d3473a', '#e2a13a'][i % 2]); }
      else { g.blob([-54, 0, -60, -66, 0, -96, 60, -66, 54, 0], '#c93a34'); g.line([44, -40, 84, -74], '#c93a34', 15); g.ring(0, -76, 40, '#22303a', 7, Math.PI, TAU); g.circ(0, -88, 8, '#22303a'); for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; g.fade((1 - k) * .5, () => g.circ(88 + Math.sin(k * 5 + i) * 14, -84 - k * 130, 10 + k * 26, '#f3f0e6')); } }
    });
  },
  close(g, o) {
    const t = o.T, n = o.night || 0; g.sky(mix('#e8604a', '#0f2138', n), mix('#fbc793', '#3a5a74', n)); g.circ(g.x(-.4), 330, 120, '#fff1cd'); g.waves(610, 5, 60, mix('#4a8f91', '#1d4257', n), mix('#0f3a46', '#081a28', n), t, 20);
    heron(g, g.x(.16), 1330, 3.6, { face: -1, t, talk: talkOf(o, 'Heron'), look: wob(t * .5) * .06, hat: o.hat });
    if (o.fog) g.fade(o.fog * .5, () => g.rect(g.L, 0, g.W, 900, '#d8d4ca'));
  },
};

/* ---------- Lift Music ---------- */
const WALL = ['#e8a33d', '#d9657a', '#2f8f83', '#b8472f', '#8c5a86', '#e7c08a', '#4f7fa6', '#c98b9b', '#7f9a4f'];
function room(g, x, y, w, h, i, t) {
  const c = WALL[Math.floor(hash(i) * WALL.length)], f = y + h - 14, lit = hash(i + 9) > .2;
  g.rect(x, y, w, h, c); const c2 = mix(c, '#2b1420', .18);
  if (i % 3 === 0) for (let q = 14; q < w; q += 34) g.rect(x + q, y, 10, h, c2);
  if (i % 3 === 1) for (let q = 20; q < w; q += 40) for (let r = 18; r < h - 20; r += 40) g.circ(x + q + (r % 80 > 40 ? 20 : 0), y + r, 6, c2);
  const k = i % 8, m = x + w / 2;
  g.line([m + w * .1, y, m + w * .1, y + 34], '#2b1420', 3); g.poly([m + w * .1 - 24, y + 54, m + w * .1 - 9, y + 32, m + w * .1 + 9, y + 32, m + w * .1 + 24, y + 54], '#fbe6b0'); if (lit) g.glow(m + w * .1, y + 56, 110, '#fff0b8', .5);
  if (k === 0) { g.rect(x + 24, f - 44, 150, 34, '#6b2436', 12); g.rect(x + 24, f - 74, 150, 46, '#8c3048', 14); g.person(x + 100, f + 22, .62, { coat: '#f3e3c2', sit: 1, hair: '#3a2018', arm: .8 + Math.sin(t * 2) * .2 }); }
  if (k === 1) { g.rect(x + 30, f - 26, 170, 22, '#f3e3c2', 6); g.rect(x + 24, f - 62, 12, 62, '#5b2c1f'); g.rect(x + 44, f - 44, 140, 24, '#2f5d8c', 10); g.circ(x + 58, f - 44, 15, '#e9b48c'); g.text('z', x + 86 + Math.sin(t) * 6, f - 72 - (t * 12) % 26, 24, 'Shrikhand', '#fff4dc'); }
  if (k === 2) { g.rect(x + 40, f - 80, 96, 80, '#3a1d18', 5); g.line([x + 40, f - 40, x + 156, f - 40], '#fff4dc', 9); g.person(x + 190, f, .66, { coat: '#22384a', face: -1, arm: 1.1 + Math.sin(t * 7) * .16, hair: '#d9b25a' }); }
  if (k === 3) { g.person(x + 70, f, .7, { coat: '#fff4dc', walk: t * 5, arm: 2.4 + Math.sin(t * 5) * .4, hair: '#7a2f1f' }); g.person(x + 150, f, .7, { coat: '#22303a', walk: t * 5 + 1.6, face: -1, arm: 2.4 - Math.sin(t * 5) * .4 }); }
  if (k === 4) { g.rect(x + 38, f - 52, 150, 52, '#fff4dc', 22); g.circ(x + 80, f - 62, 18, '#e9b48c'); for (let b = 0; b < 6; b++) g.circ(x + 70 + b * 20, f - 54 - Math.abs(Math.sin(t * 2 + b)) * 8, 12, '#eaf4f4'); }
  if (k === 5) for (let b = 0; b < 4; b++) { const bx = x + 40 + b * 52; g.rect(bx - 14, f - 28, 28, 28, '#b8472f', 3); for (let l = -2; l < 3; l++) g.line([bx, f - 28, bx + l * 13 + Math.sin(t + b) * 3, f - 66 - (3 - Math.abs(l)) * 12], '#2c5a35', 7); }
  if (k === 6) { g.rect(x + 50, f - 62, 130, 8, '#3a1d18'); g.line([x + 62, f - 58, x + 62, f], '#3a1d18', 6); g.line([x + 168, f - 58, x + 168, f], '#3a1d18', 6); g.person(x + 116, f + 6, .62, { coat: '#d9657a', sit: 1, hair: '#22181a', arm: 1.2 }); g.circ(x + 150, f - 74, 12, '#e8a33d'); }
  if (k === 7) { g.circ(x + 90, f - 86, 40, '#f3e3c2'); g.circ(x + 90, f - 86, 31, '#2b1420'); g.line([x + 90, f - 86, x + 90 + Math.cos(t) * 20, f - 86 + Math.sin(t) * 20], '#fff', 4); g.rect(x + 66, f - 48, 48, 48, '#5b2c1f'); g.person(x + 180, f, .6, { coat: '#4f7fa6', hair: '#999', face: -1 }); }
  g.rect(x, f, w, 14, '#4a2130'); g.rect(x, y, w, 7, alpha('#2b1420', .35));
}
const LIFTERS = {
  Mrs: { coat: '#8c3048', hair: '#e9e2d6', trim: '#f3c16b', skin: '#f0c4a0' }, Boy: { coat: '#2f8f83', hat: 'cap', hatC: '#e8a33d', skin: '#b87a54' },
  Man: { coat: '#22303a', hat: 'bowler', hatC: '#171f26', beard: '#5b3524' }, Cello: { coat: '#e7c08a', hair: '#1d1518', skin: '#8a5538', scarf: '#b8472f' },
};
export const lift = {
  building(g, o) {
    const t = o.T, from = o.from ?? 0, to = o.to ?? 3, fl = lerp(from, to, ease((o.t - .8) / Math.max(1, o.len - 2.4))), H = 212, cam = o.still ? 0 : (fl - 1.6) * H * .8;
    g.sky(o.night ? '#1e1b3a' : '#f6c98c', o.night ? '#5a3a63' : '#f3a07a');
    if (o.night) g.stars(50, t);
    const rw = g.W > 1100 ? 300 : 250, cols = Math.max(1, Math.floor((g.W * .47 - 80) / rw)), side = cols * rw;
    for (let i = -1; i < 9; i++) {
      const y = 690 - i * H + cam; if (y > 920 || y < -H - 60) continue;
      if (i === 8) { g.rect(-side - 100, y + H - 26, side * 2 + 200, 30, '#3b1a2a'); g.rect(-90, y + 100, 180, 100, '#3b1a2a'); continue; }
      g.rect(-side - 88, y - 8, side * 2 + 176, H + 10, '#3b1a2a');
      for (let c = 0; c < cols; c++) { room(g, -78 - (c + 1) * rw + 6, y + 6, rw - 12, H - 16, i * 7 + c + 30, t); room(g, 78 + c * rw + 6, y + 6, rw - 12, H - 16, i * 11 + c + 61, t); }
      g.rect(-70, y - 8, 140, H + 10, '#1c0f1a'); g.text(i < 0 ? 'B' : i === 0 ? 'G' : i, -94, y + 34, 20, 'Shrikhand', '#f6c98c', 'right');
    }
    const y = 690 - fl * H + cam; g.line([-14, -20, -14, y + 30], '#8a6a5a', 4); g.line([14, -20, 14, y + 30], '#8a6a5a', 4);
    g.glow(0, y + 110, 210, '#ffd98a', .7); g.rect(-58, y + 26, 116, 168, '#ffe3a1', 6); g.rect(-58, y + 26, 116, 14, '#b8472f', 4);
    (o.who || ['Mrs']).slice(0, 3).forEach((w, i, a) => g.person((i - (a.length - 1) / 2) * 34, y + 190, .6, { ...LIFTERS[w], face: i % 2 ? -1 : 1, arm: .2 }));
    g.line([-58, y + 194, 58, y + 194], '#5b2c1f', 8); g.line([0, y + 34, 0, y + 190], alpha('#5b2c1f', .25), 3);
  },
  hall(g, o) {
    const t = o.T, wall = o.wall || '#e8a33d', open = (o.open ? seg(o.t, o.open, o.open + 1.2) : o.shut ? 0 : 1) * (1 - (o.close ? seg(o.t, o.close, o.close + 1.2) : 0)), w = Math.min(330, g.W * .4), jit = o.jolt && o.t > o.jolt && o.t < o.jolt + .8 ? Math.sin(t * 60) * 7 : 0;
    g.rect(g.L, 0, g.W, 900, wall); for (let x = -1200; x < 1200; x += 120) g.at(x + 60, 0, 1, 0, () => { for (let y = 40; y < 760; y += 120) { g.ell(0, y, 34, 50, mix(wall, '#3b1a2a', .14)); g.ell(0, y, 18, 30, mix(wall, '#ffffff', .12)); } });
    g.rect(g.L, 770, g.W, 140, '#66293c'); g.rect(g.L, 756, g.W, 16, '#f3e3c2');
    g.rect(-w - 44, 146, w * 2 + 88, 626, '#5b2c1f', 10);
    g.clip((c) => c.rect(-w, 190, w * 2, 580), () => {
      g.at(0, jit, 1, 0, () => {
        g.rect(-w, 180, w * 2, 600, o.dark ? '#5a3440' : '#f1b9a6'); for (let i = -3; i <= 3; i++) g.rect(i * 110 - 3, 180, 6, 600, alpha('#8c3048', .35));
        g.glow(0, 200, 520, '#fff0b8', o.dark ? .12 : .75); g.rect(-w, 560, w * 2, 14, '#b98a3a'); g.rect(-w, 746, w * 2, 40, '#6b2436');
        const a = o.who || ['Mrs']; a.forEach((p, i) => g.person((i - (a.length - 1) / 2) * Math.min(190, w * 1.75 / a.length), 762, 1.95, { ...LIFTERS[p], face: i < a.length / 2 ? 1 : -1, arm: .15 + (o.talking === p ? .5 + Math.sin(t * 6) * .25 : 0), look: wob(t, i * 3) * .06, hold: p === 'Cello' && o.cello ? (x, y) => { g.blob([x - 26, y + 70, x - 34, y + 10, x - 12, y - 20, x - 24, y - 60, x + 24, y - 60, x + 14, y - 20, x + 34, y + 10, x + 26, y + 70], '#9c4a22'); g.line([x, y - 50, x, y - 130], '#3a1d18', 8); } : null }));
      });
      for (const s of [-1, 1]) { const dx = s * (w / 2 + open * w); g.rect(dx - w / 2, 180, w, 600, '#c9803a'); g.rect(dx - w / 2 + 20, 210, w - 40, 530, '#dc9750', 12); g.ring(dx, 470, w * .28, '#c9803a', 12); g.ring(dx, 470, w * .16, '#c9803a', 12); }
    });
    g.clip((c) => c.rect(-120, 0, 240, 160), () => g.circ(0, 146, 104, '#5b2c1f')); g.clip((c) => c.rect(-100, 40, 200, 106), () => g.circ(0, 146, 84, '#f3e3c2'));
    const n = o.floor ?? 2, a = Math.PI + (n + .5) / 8 * Math.PI + (o.dial ? Math.sin(t * 9) * .3 : 0);
    for (let i = 0; i < 8; i++) { const b = Math.PI + (i + .5) / 8 * Math.PI; g.circ(Math.cos(b) * 70, 146 + Math.sin(b) * 70, 5, '#8c3048'); }
    g.line([0, 142, Math.cos(a) * 60, 142 + Math.sin(a) * 60], '#b8472f', 8); g.circ(0, 142, 11, '#3b1a2a');
    if (g.W > 1000) {
      const px = w + 150; g.rect(px - 22, 450, 44, 84, '#b98a3a', 8); g.circ(px, 474, 11, o.t % 1.4 < .7 ? '#ffef9e' : '#7a5520'); g.circ(px, 510, 11, '#7a5520');
      const q = -w - 190; g.poly([q - 48, 660, q + 48, 660, q + 34, 770, q - 34, 770], '#b8472f'); for (let l = -4; l < 5; l++) g.line([q, 660, q + l * 22, 560 - (4 - Math.abs(l)) * 24, q + l * 40 + Math.sin(t * .7 + l) * 6, 590 - (4 - Math.abs(l)) * 40], '#2c5a35', 13, true);
      if (o.poster !== 0) { g.rect(px + 90, 260, 170, 220, '#fff4dc', 3); g.text('STAIRS', px + 175, 330, 34, 'Shrikhand', '#b8472f'); g.text('also exist', px + 175, 372, 24, 'Shrikhand', '#3b1a2a'); g.line([px + 120, 440, px + 230, 440], '#b8472f', 8); }
    }
  },
  stairs(g, o) {
    const t = o.T, sx = t * 74, sw = 96, sh = 50, a = o.who || ['Man']; g.rect(g.L, 0, g.W, 900, '#2f8f83');
    // The camera climbs with them: everything slides down and to the left along the slope.
    for (let i = 0; i < 5; i++) { const s = ((i * 620 - sx) % 3100 + 3100) % 3100 - 1550, x = s, y = 250 - s * sh / sw; g.circ(x, y, 104, '#5b2c1f'); g.clip((c) => c.arc(x, y, 86, 0, TAU), () => { g.rect(x - 90, y - 90, 180, 180, '#f6c98c'); g.circ(x + 26, y - 20, 24, '#fff4dc'); g.rect(x - 90, y + 30, 70, 90, '#d98a5a'); g.rect(x - 16, y + 6, 60, 90, '#c9704a'); }); g.line([x - 86, y, x + 86, y], '#5b2c1f', 8); g.line([x, y - 86, x, y + 86], '#5b2c1f', 8); }
    const n = Math.floor(sx / sw), f = sx / sw - n, lift0 = 720;
    for (let i = -14; i < 15; i++) { const x = (i - f) * sw, y = lift0 - (i - f) * sh, k = i + n; g.rect(x, y, sw + 1, 900, k % 2 ? '#1f6a60' : '#247268'); g.rect(x - 6, y - 4, sw + 12, 14, '#f3e3c2'); g.line([x + sw / 2, y, x + sw / 2, y - 168], '#5b2c1f', 7); }
    a.forEach((p, i) => { const x = (i - (a.length - 1) / 2) * 260; g.person(x, lift0 - x * sh / sw - 6 + Math.abs(Math.sin(t * 4.6 + i)) * -9, 1.7, { ...LIFTERS[p], walk: t * 4.6 + i, arm: .6 + (o.talking === p ? .7 : 0), arm2: -.3 }); });
    g.line([g.L, lift0 - 168 - g.L * sh / sw, g.R, lift0 - 168 - g.R * sh / sw], '#e8a33d', 19);
  },
};

/* ---------- Last Bus to Orrery Lane ---------- */
const RIDERS = {
  Ada: { coat: '#e2553f', hair: '#2a1b22', skin: '#c98d66', scarf: '#f3d9a4' }, Driver: { coat: '#2e4b7a', hat: 'cap', hatC: '#1c2f52', beard: '#c9c3bb' },
  Ladder: { coat: '#6a8f5a', hat: 'wool', hatC: '#e9a13a', skin: '#e9b48c' }, Ghost: { coat: '#b9c4e8', hair: '#e8ecff', skin: '#dfe4ff', legs: '#8f9bd0' },
};
function theBus(g, x, y, s, o, lights = 1) {
  g.at(x, y, s, 0, () => {
    const t = o.T; if (lights) { const c = g.c, gr = c.createLinearGradient(400, 0, 950, 0); gr.addColorStop(0, 'rgba(255,226,150,.55)'); gr.addColorStop(1, 'rgba(255,226,150,0)'); g.poly([394, -96, 1000, -160, 1000, 30, 394, -60], gr); }
    g.rect(-400, -470, 800, 424, '#1f7a5c', 46); g.rect(-400, -272, 800, 34, '#f3d9a4'); g.rect(-400, -96, 800, 50, '#165a47', 14);
    for (const [wy, n] of [[-440, 7], [-222, 6]]) for (let i = 0; i < n; i++) { const wx = -368 + i * 106; g.rect(wx, wy, 94, 118, '#ffc66b', 12); g.fade(.4, () => g.rect(wx, wy, 94, 40, '#fff0c4', 12)); const k = hash(i + wy + (o.crowd || 0)); if (k > .62) g.clip((c) => c.roundRect(wx, wy, 94, 118, 12), () => g.person(wx + 46, wy + 186, .78, { ...Object.values(RIDERS)[Math.floor(k * 40) % 4], sit: 1, face: k > .8 ? 1 : -1 })); }
    g.rect(270, -222, 100, 176, '#0f3f33', 10); g.rect(280, -212, 80, 158, '#ffd98f', 6); g.line([320, -212, 320, -54], '#0f3f33', 6);
    g.rect(150, -474, 226, 34, '#141026', 6); g.text(o.sign || 'ORRERY LANE', 263, -448, 26, 'Big Shoulders', '#ffb43c');
    for (const wx of [-250, 180]) { g.circ(wx, -40, 60, '#0f3f33'); g.circ(wx, -36, 50, '#14101f'); g.at(wx, -36, 1, t * 5 * (o.speed ?? 1), () => { g.circ(0, 0, 24, '#8b93a8'); for (let i = 0; i < 5; i++) g.circ(Math.cos(i / 5 * TAU) * 14, Math.sin(i / 5 * TAU) * 14, 4, '#14101f'); }); }
    g.circ(388, -80, 14, '#fff4cf'); g.circ(-390, -80, 9, '#ff4b3a');
  });
}
export const bus = {
  street(g, o) {
    const t = o.T, sp = (o.speed ?? 1), sx = t * 300 * sp, sc = Math.min(1, g.W / 1000), up = o.space === 2 ? 1 : o.space ? ease(o.k * 1.3) : 0;
    g.sky(mix('#120f2e', '#080618', up), mix('#2c2160', '#1b1245', up), [.75, mix('#8a3f6e', '#33206b', up)]); g.stars(60 + up * 80, t, '#ffe9c2', 420 + up * 480);
    g.at(0, up * 1000, 1, 0, () => {
      for (let l = 0; l < 3; l++) { const wd = 170 + l * 50, off = sx * (.08 + l * .14); for (let i = Math.floor((off + g.L) / wd) - 1; i * wd - off < g.R; i++) { const h = 150 + hash(i + l * 77) * (300 - l * 30), x = i * wd - off, c = ['#2b2158', '#221a4a', '#181338'][l]; g.rect(x, 700 - h, wd + 2, h + 10, c); if (hash(i * 5 + l) > .6) g.poly([x, 700 - h, x + wd / 2, 650 - h, x + wd, 700 - h], c); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 60 - 1; b++) if (hash(i * 31 + a * 7 + b * 3 + l) > .55) g.rect(x + 22 + a * (wd / 3.4), 724 - h + b * 58, 22 + l * 4, 30, ['#7a4a72', '#d98a4a', '#ffc66b'][l], 2); } }
      g.rect(g.L, 700, g.W, 210, '#14102c'); g.rect(g.L, 700, g.W, 12, '#3a2f66');
      for (let i = -1; i < 14; i++) { const x = ((i * 220 - sx * .98) % 2860 + 2860) % 2860 - 1430; g.rect(x, 836, 110, 9, '#4b3f7d', 4); }
      for (let i = 0; i < 5; i++) { const x = ((i * 700 - sx) % 3500 + 3500) % 3500 - 1750; g.line([x, 706, x, 200, x + 70, 180], '#0d0a20', 13); g.glow(x + 80, 200, 260, '#ffb04a', .75); g.ell(x + 78, 190, 34, 11, '#fff0c4'); g.fade(.35, () => g.at(x + 78, 790, [1, 3], 0, () => g.glow(0, 0, 60, '#ffb04a', .8))); }
    });
    if (up) { g.fade(up, () => { [[-.62, 210, 86, '#e9743f'], [.7, 640, 120, '#5b8fd6'], [.2, 130, 38, '#f3d9a4']].forEach(([x, y, r, c], i) => { const px = g.x(x) - o.t * (6 + i * 5); y += o.py || 0; g.ring(0, 1500, 900 + i * 260, alpha('#b9a4ff', .35), 3); g.glow(px, y, r * 2, c, .35); g.circ(px, y, r, c); g.ell(px - r * .2, y - r * .25, r * .6, r * .2, mix(c, '#ffffff', .3), -.3); if (i === 1) g.at(px, y, [1, .28], -.3, () => g.ring(0, 0, r * 1.6, '#ffe9c2', 13)); }); }); }
    theBus(g, (o.bx ?? -.02) * g.W / 2 + (o.go ? o.t * o.go : 0), 800 - up * 150 + Math.sin(t * 9) * 2.4 * sp + up * Math.sin(t) * 14, sc, o);
    if (!o.dry) g.rain(t, 'rgba(180,190,255,.34)', 130, .3);
  },
  inside(g, o) {
    const t = o.T, sx = t * 420 * (o.speed ?? 1); g.rect(g.L, 0, g.W, 900, '#1d5b49');
    g.rect(g.L, 0, g.W, 120, '#f3d9a4'); g.rect(g.L, 100, g.W, 14, '#c9a868'); g.rect(g.L, 560, g.W, 350, '#164a3c');
    const n = Math.ceil(g.W / 460);
    for (let i = -n; i <= n; i++) { const x = i * 440 - 200; if (x > g.R || x < g.L - 400) continue; g.clip((c) => c.roundRect(x, 160, 400, 350, 34), () => { g.rect(x, 160, 400, 350, o.space ? '#0c0826' : '#17123a'); if (o.space) for (let j = 0; j < 22; j++) g.circ(x + (hash(j + i * 9) * 460 - sx * .06 % 460 + 460) % 460, 160 + hash(j * 3 + i) * 350, 1 + hash(j) * 3, '#ffe9c2'); for (let j = 0; j < 9; j++) { const px = ((hash(j * 7) * 2400 - sx * (.4 + hash(j) * .7)) % 2400 + 2400) % 2400 - 1200, r = 16 + hash(j * 3) * 46; g.fade(o.space ? .3 : .75, () => g.circ(px, 220 + hash(j * 11) * 240, r, ['#ff9d3c', '#e2553f', '#ffd98f', '#6b7bd6'][j % 4])); } if (!o.space) for (let j = 0; j < 14; j++) { const k = (t * .5 + hash(j)) % 1; g.line([x + hash(j * 5) * 400 - k * 60, 160 + k * 350, x + hash(j * 5) * 400 - k * 60 - 9, 178 + k * 350], 'rgba(210,220,255,.55)', 4); } }); g.c.strokeStyle = '#0f3f33'; g.c.lineWidth = 12; g.c.beginPath(); g.c.roundRect(x, 160, 400, 350, 34); g.c.stroke(); }
    const bob = Math.sin(t * 9) * 2.4 * (o.speed ?? 1), a = o.who || ['Ada'];
    a.forEach((p, i) => { const x = (i - (a.length - 1) / 2) * Math.min(420, g.W * .42), f = i < a.length / 2 ? 1 : -1; g.rect(x - 116, 470 + bob, 232, 430, '#8c2f4a', 40); g.rect(x - 96, 492 + bob, 192, 300, '#a63c58', 30);
      g.person(x, 872 + bob, 2.15, { ...RIDERS[p], face: a.length === 1 ? 1 : f, sit: 1, arm: .7 + (o.talking === p ? Math.sin(t * 6) * .3 : 0), look: wob(t, i * 2) * .05, hold: p === 'Ada' && o.coin ? (hx, hy) => { g.glow(hx, hy, 50, '#ffd98f', .8); g.circ(hx, hy, 11, '#ffd34d'); } : null });
      if (p === 'Ladder' || o.ladder === p) g.at(x + f * 96, 900, 1, f * .07, () => { g.line([-32, 0, -32, -790], '#d9a05b', 12); g.line([32, 0, 32, -790], '#d9a05b', 12); for (let r = 0; r < 12; r++) g.line([-32, -40 - r * 64, 32, -40 - r * 64], '#b97c3f', 9); }); });
    g.line([g.L, 66, g.R, 66], '#8b93a8', 11); for (let i = -4; i < 5; i++) g.at(i * 190 + 90, 66, 1, Math.sin(t * 2.2 + i * .3) * .13, () => { g.line([0, 0, 0, 56], '#5b3a2a', 8); g.ring(0, 78, 22, '#fff4dc', 8); });
    g.rect(g.L, 838 + bob, g.W, 70, '#0f3228');
  },
  stop(g, o) {
    const t = o.T, arr = o.arrive ? seg(o.t, o.arrive, o.arrive + 3.4) : 0; g.sky('#120f2e', '#2c2160', [.8, '#6a3568']); g.stars(50, t, '#ffe9c2', 400);
    for (let i = -7; i < 8; i++) { const h = 180 + hash(i + 40) * 200; g.rect(i * 150, 700 - h, 152, h, '#1f1845'); if (hash(i) > .5) g.rect(i * 150 + 50, 740 - h, 30, 40, '#c97a45', 2); }
    g.rect(g.L, 700, g.W, 210, '#14102c'); const x = -Math.min(g.x(.3), 330);
    if (o.arrive) theBus(g, lerp(g.R + 620, g.x(.42), arr), 812, .92 * Math.min(1, g.W / 1000), { ...o, speed: 1 - arr }, 0);
    g.glow(x, 420, 480, '#ffd98f', .65); g.rect(x - 190, 330, 380, 22, '#0d0a20', 6); g.rect(x - 176, 350, 10, 372, '#0d0a20'); g.rect(x + 166, 350, 10, 372, '#0d0a20'); g.rect(x - 160, 356, 320, 270, 'rgba(255,226,160,.16)'); g.rect(x - 120, 632, 240, 16, '#8c2f4a', 4); g.rect(x - 100, 646, 10, 70, '#0d0a20'); g.rect(x + 90, 646, 10, 70, '#0d0a20');
    g.rect(x - 60, 354, 120, 10, '#fff4cf', 4); g.line([x + 240, 720, x + 240, 320], '#0d0a20', 9); g.circ(x + 240, 300, 40, '#e2553f'); g.text('9', x + 240, 318, 48, 'Big Shoulders', '#fff4dc');
    (o.who || ['Ada']).forEach((p, i) => g.person(x - 20 + i * 104, 722, 1.28, { ...RIDERS[p], arm: .2 + (o.talking === p ? .5 : 0), look: wob(t, i) * .08, face: i ? -1 : 1 }));
    g.fade(.3, () => g.at(x, 780, [2.6, .5], 0, () => g.glow(0, 0, 160, '#ffd98f', .9))); if (!o.dry) g.rain(t, 'rgba(180,190,255,.34)', 110, .2);
  },
};

/* ---------- Eleven Umbrellas ---------- */
const UMB = ['#d8392f', '#f2b91d', '#1f5fa8', '#17242e', '#f3f0e6', '#2a8c6a', '#e78fa3', '#1f5fa8', '#17242e', '#d8622f', '#7aa7c7'];
function umbrella(g, x, y, r, c, rot) {
  g.fade(.2, () => g.circ(x + 26, y + 34, r * .98, '#1b2a38'));
  g.at(x, y, r / 100, rot, () => {
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU, m = (a + b) / 2, k = g.c; k.fillStyle = mix(c, i % 2 ? '#000000' : '#ffffff', i % 2 ? .1 : .1); k.beginPath(); k.moveTo(0, 0); k.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); k.quadraticCurveTo(Math.cos(m) * 88, Math.sin(m) * 88, Math.cos(b) * 100, Math.sin(b) * 100); k.fill(); g.line([0, 0, Math.cos(a) * 99, Math.sin(a) * 99], mix(c, '#000000', .25), 2.4); g.circ(Math.cos(a) * 101, Math.sin(a) * 101, 3.6, '#17242e'); }
    g.circ(0, 0, 7, '#17242e');
  });
}
function topPerson(g, x, y, rot, t, c = '#8a6a4a') { g.fade(.2, () => g.ell(x + 12, y + 16, 44, 34, '#1b2a38')); g.at(x, y, 1, rot, () => { g.ell(16 * Math.sin(t * 6), -22, 12, 9, '#17242e'); g.ell(-16 * Math.sin(t * 6), 22, 12, 9, '#17242e'); g.ell(0, 0, 22, 44, c); g.circ(3, 0, 19, '#3a241a'); g.ell(20, 0, 5, 6, '#e9b48c'); }); }
export const umbrellas = {
  square(g, o) {
    const t = o.T, u = o.t, n = 11, sp = Math.max(1, g.W / 1200), k = ease(o.k);
    g.rect(g.L, 0, g.W, 900, o.dark ? '#8fa3b0' : '#c7d3d8');
    g.at(0, 450, o.zoom ? lerp(o.zoom[0], o.zoom[1], k) : 1, o.spin ? lerp(o.spin[0], o.spin[1], k) : 0, () => {
      const lo = o.zoom ? 1300 : g.R + 60;
      for (let y = -900; y < 900; y += 75) for (let x = -Math.ceil(lo / 150) * 150; x < lo; x += 150) { const q = (Math.round(y / 75) & 1) * 75; if (Math.abs(y) < 700) g.rect(x + q + 3, y + 3, 144, 69, hash(x * .7 + y * 1.3) > .5 ? '#bccad0' : '#d2dcdf', 4); }
      for (let i = 0; i < 46; i++) { const p = (t * (.7 + hash(i) * .5) + hash(i * 7)) % 1, e = Math.floor(t * (.7 + hash(i) * .5) + hash(i * 7)); g.fade((1 - p) * .55, () => g.ring((hash(i + e * 3.3) - .5) * lo * 2, (hash(i * 5 + e * 1.7) - .5) * 1100, p * 32, '#ffffff', 3)); }
      const P = {
        cross: (i) => { const d = i % 3, v = (u + 3) * (70 + hash(i) * 50) + i * 311, wx = g.W + 260, x = v % wx - wx / 2, y = v % 1160 - 580; return d === 0 ? [x, -330 + (i / 3) * 215] : d === 1 ? [-x, -250 + ((i - 1) / 3) * 210] : [(((i - 2) / 3) - 1) * g.W * .27, y]; },
        ring: (i) => { const a = i / n * TAU + u * .35, r = 300 - 60 * Math.sin(u * .6); return [Math.cos(a) * r, Math.sin(a) * r]; },
        gather: (i) => { const a = i * 2.4, r0 = 900, r1 = i ? 62 * Math.sqrt(i) * 1.6 : 0, r = lerp(r0, r1, ease(u / 5 - i * .05)); return [Math.cos(a) * r, Math.sin(a) * r]; },
        line: (i) => [((i - 5) * 158 + u * 26 - 100), Math.sin(u * 1.4 + i * .6) * 90],
        scatter: (i) => { const a = i * 2.4, r = lerp(62 * Math.sqrt(i) * 1.6, 1500, ease(u / 13 - .05)); return [Math.cos(a) * r, Math.sin(a) * r]; },
        poster: (i) => [[-150, -300], [118, -238], [-70, -96], [178, -20], [-206, 60], [30, 100], [220, 190], [-110, 250], [90, 330], [-248, -160], [256, 380]][i],
      }[o.move || 'cross'];
      if (o.twelfth) { const w = o.twelfth === 'mid' ? [0, 0] : [lerp(-g.W * .55, g.W * .2, o.k), 60 + Math.sin(u) * 30]; topPerson(g, w[0], w[1], o.twelfth === 'mid' ? wob(t) * .4 : 0, o.twelfth === 'mid' ? 0 : t); }
      for (let i = n - 1; i >= 0; i--) { if (o.only != null && o.only !== i) continue; const [x, y] = P(i); umbrella(g, x, y, 84 + hash(i * 4) * 16, UMB[i], u * (hash(i) - .5) * .8 + i); }
    });
    g.rain(t, 'rgba(255,255,255,.35)', 50, .05, 30);
  },
};

/* ---------- Under the Ice, a Piano ---------- */
export function piano(g, x, y, s, r) {
  g.at(x, y, s, r, () => {
    g.poly([-140, -30, 40, -168, 170, -112, 150, -30], '#0c1a24'); g.poly([-122, -34, 40, -152, 152, -106, 138, -34], '#8f4a2a'); g.line([20, -34, 74, -124], '#0c1a24', 6);
    g.blob([-190, -34, 160, -34, 186, -30, 184, 26, 150, 34, -190, 34, -200, 0], '#13242f'); g.rect(-206, -6, 112, 18, '#fbf6e6', 3);
    for (let i = 0; i < 9; i++) if (i % 7 !== 2 && i % 7 !== 6) g.rect(-198 + i * 12, -6, 6, 10, '#0c1a24'); g.rect(-206, 10, 120, 24, '#0c1a24', 5);
    for (const lx of [-160, 20, 140]) { g.poly([lx - 12, 30, lx + 12, 30, lx + 7, 126, lx - 7, 126], '#0c1a24'); g.circ(lx, 128, 9, '#d9a63f'); } g.line([-60, 34, -60, 100, -40, 108], '#0c1a24', 7);
  });
}
function diver(g, x, y, s, t, r = 0) {
  g.at(x, y, s, r, () => {
    g.line([-20, 10, -74, 20 + Math.sin(t * 3) * 14, -118, 18 + Math.sin(t * 3 - .6) * 24], '#e8622f', 21, true); g.line([-20, 4, -70, -4 - Math.sin(t * 3) * 14, -112, -6 - Math.sin(t * 3 - .6) * 24], '#c94d22', 21, true);
    g.ell(0, 0, 44, 24, '#e8622f'); g.rect(-34, -36, 56, 20, '#f3d14e', 9); g.line([20, 6, 60, 22 + Math.sin(t * 2) * 8], '#e8622f', 15); g.circ(52, -8, 27, '#d9a63f'); g.circ(60, -8, 17, '#0d3d52'); g.ell(64, -14, 5, 7, '#cfeef0', .4);
    for (let i = 0; i < 6; i++) { const k = (t * .5 + i / 6) % 1; g.fade(1 - k, () => g.ring(48 + Math.sin(k * 9 + i) * 9, -40 - k * 230, 4 + k * 11, '#d8f4f2', 2.6)); }
  });
}
export const ice = {
  above(g, o) {
    const t = o.T; g.sky('#f4c7b8', '#f7e6da', [.5, '#dff0ef']); g.circ(g.x(-.4), 330, 62, '#fff8e8'); g.ridge(420, 60, 190, 2, '#bfdcdf', 0); g.ridge(446, 40, 130, 5, '#d9ecec', 0);
    g.rect(g.L, 470, g.W, 440, '#eef6f4'); for (let i = 0; i < 12; i++) g.line([g.L + hash(i) * g.W, 520 + i * 34, g.L + hash(i) * g.W + 130, 514 + i * 34], '#d2e6e6', 5);
    const hx = g.x(.12); g.ell(hx, 690, 210, 52, '#9fcdd3'); g.ell(hx, 698, 196, 44, '#0f4a60'); g.ell(hx - 30, 706, 90, 12, '#1d6a80'); g.poly([hx - 210, 690, hx - 300, 720, hx - 190, 712], '#9fcdd3');
    if (o.piano) piano(g, hx, lerp(560, 800, ease(o.k * 1.2)), .8, lerp(0, -.35, o.k)); if (o.piano) g.rect(hx - 240, 742, 480, 170, '#eef6f4');
    g.person(hx - Math.min(300, g.W * .34), 720, 1.05, { coat: '#e8622f', hat: 'wool', hatC: '#13242f', scarf: '#f3d14e', arm: .3 + (o.talking ? .5 : 0), look: o.piano ? .2 : wob(t) * .05 });
    for (let i = 0; i < 60; i++) g.circ(((hash(i) * g.W * 1.3 + t * 26) % (g.W + 40)) + g.L, (hash(i * 3) * 940 + t * (40 + hash(i) * 40)) % 940, 2 + hash(i * 7) * 4, '#ffffff');
  },
  deep(g, o) {
    const t = o.T, d = o.deep || 0; g.sky(mix('#8fdcd8', '#0f5a70', d), mix('#1f8097', '#0a3448', d), mix('#0b3b52', '#04141f', d));
    g.fade(1 - d * .7, () => { g.poly([g.L, 0, g.R, 0, g.R, 40, g.x(.6), 66, g.x(.3), 38, g.x(.05), 60, g.x(-.4), 40, g.x(-.7), 70, g.L, 44], '#e4f7f4'); g.ell(g.x(.1), 20, 160, 34, '#ffffff'); for (let i = 0; i < 6; i++) { const x = g.x(-.7 + i * .28) + Math.sin(t * .3 + i) * 40, c = g.c, gr = c.createLinearGradient(0, 40, 0, 760); gr.addColorStop(0, 'rgba(230,255,248,.3)'); gr.addColorStop(1, 'rgba(230,255,248,0)'); g.poly([x - 30, 40, x + 40, 40, x - 60 + i * 26, 800, x - 260 + i * 30, 800], gr); } });
    if (o.whale) { const wx = lerp(g.R + 700, g.L - 500, o.whale === 'mid' ? .5 + (o.k - .5) * .1 : o.k), wy = 400 + Math.sin(t * .6) * 24; g.at(wx, wy, g.W < 900 ? .8 : 1.15, Math.sin(t * .5) * .03, () => {
      const f = Math.sin(t * 1.1) * 40; g.blob([-560, 10, -500, -110, -250, -170, 100, -130, 420, -40, 640, f - 10, 760, f - 90, 820, f - 80, 760, f, 830, f + 80, 750, f + 60, 620, f + 30, 360, 70, 60, 130, -300, 140, -520, 90], mix('#2f6f8c', '#1a4a63', d)); g.blob([-552, 30, -300, 60, 60, 60, 240, 74, 40, 128, -300, 138, -510, 92], '#a9d3d3');
      for (let i = 0; i < 6; i++) g.line([-500 + i * 20, 48 + i * 13, -200 + i * 30, 72 + i * 11], alpha('#2f6f8c', .5), 4, true); g.circ(-340, 12, 13, '#08202c'); g.circ(-344, 8, 4, '#fff'); g.blob([-190, 90, -90, 100, -60, 230 + f * .5, -140, 220 + f * .5], '#245a74'); }); }
    if (o.piano !== 0) piano(g, g.x(o.px ?? .06), lerp(o.y0 ?? 200, o.y1 ?? 560, o.k), o.ps || 1, Math.sin(t * .5) * .16 + (o.tilt || 0));
    if (o.diver) diver(g, g.x(o.dx ?? -.45) + Math.sin(t * .4) * 26, lerp(o.dy0 ?? 200, o.dy1 ?? 500, o.k), 1.1, t, .22);
    for (let i = 0; i < 26; i++) { const k = (t * .12 + hash(i)) % 1; g.fade(.5 * (1 - k), () => g.ring(g.x((hash(i * 3) - .5) * 1.8) + Math.sin(t + i) * 12, 900 - k * 860, 3 + hash(i * 5) * 9, '#d8f4f2', 2.4)); }
  },
  floor(g, o) {
    const t = o.T, x = g.x(.08); g.sky('#0d4a5e', '#0a3448', '#051a27'); g.fade(.5, () => g.poly([x - 60, 0, x + 60, 0, x + 380, 760, x - 380, 760], 'rgba(180,240,230,.28)'));
    g.ridge(720, 60, 220, 3, '#0a2c3c'); g.ridge(790, 24, 160, 8, '#123c48'); const fs = g.W < 900 ? .66 : 1; piano(g, x + (fs < 1 ? 50 : 0), 822 - 160 * fs, 1.25 * fs, 0);
    g.at(x + (fs < 1 ? 50 : 0) - 330 * fs, 822 - 182 * fs, 1.15 * fs, 0, () => { g.line([-10, 60, 20, 130, 60, 134], '#c94d22', 23); g.blob([-34, -52, 26, -52, 34, 66, -34, 66], '#e8622f'); g.rect(-54, -44, 26, 84, '#f3d14e', 10); const h = o.play ? Math.sin(t * 7) * 9 : 0; g.line([6, -26, 60, 6, 108, -4 + h], '#ff7a40', 19); g.circ(0, -84, 33, '#d9a63f'); g.circ(11, -84, 20, '#0d3d52'); for (let i = 0; i < 5; i++) { const k = (t * .4 + i / 5) % 1; g.fade(1 - k, () => g.ring(Math.sin(k * 8 + i) * 12, -124 - k * 300, 4 + k * 12, '#d8f4f2', 2.6)); } });
    g.rect(x + (fs < 1 ? 50 : 0) - 380 * fs, 822 - 84 * fs, 90 * fs, 52 * fs, '#0c1a24', 8);
    if (o.play) for (let i = 0; i < 14; i++) { const k = (t * .16 + i / 14) % 1; g.fade((1 - k) * k * 4, () => { const nx = x - 180 + Math.sin(k * 6 + i * 2) * 110 + i * 26 - 60, ny = 600 - k * 560, c = ['#ffe28a', '#ff9d7a', '#9df0dc'][i % 3]; g.glow(nx, ny, 60, c, .7); g.ell(nx, ny, 13, 10, c, -.3); g.line([nx + 11, ny - 3, nx + 11, ny - 46], c, 4); }); }
    for (let i = 0; i < 5; i++) { const jx = g.x(-.8 + i * .42), jy = 250 + (i % 2) * 130 + Math.sin(t * .7 + i) * 30, p = 1 + Math.sin(t * 1.6 + i) * .1; g.fade(.75, () => { for (let l = -2; l < 3; l++) g.line([jx + l * 13, jy, jx + l * 15 + Math.sin(t * 2 + l) * 9, jy + 46, jx + l * 13, jy + 96], '#e6a9c4', 4, true); g.blob([jx - 44 * p, jy + 8, jx - 38 * p, jy - 42, jx + 38 * p, jy - 42, jx + 44 * p, jy + 8], '#f3c3d6'); }); }
  },
};

/* ---------- The Weight of a Small Moon ---------- */
function theMoon(g, x, y, r, rot = 0) { g.glow(x, y, r * 3.4, '#ffe9a6', .55); g.circ(x, y, r, '#ffe7a0'); g.at(x, y, r / 100, rot, () => { [[-34, -30, 22], [30, 14, 28], [-18, 42, 14], [44, -44, 12], [-62, 20, 9], [6, -66, 10]].forEach(([a, b, c]) => { g.circ(a, b, c, '#f0cb74'); g.circ(a + 3, b + 3, c * .8, '#f7d98a'); }); }); }
function moonSky(g, t) { g.sky('#2c1838', '#5c2e5e', [.8, '#a85a78']); g.stars(90, t, '#ffe9c2', 640); }
const CARRIER = { coat: '#e8dfd0', hat: 'bowler', hatC: '#1d1026', legs: '#1d1026', scarf: '#d8493f' };
export const moon = {
  hill(g, o) {
    const t = o.T, y = (x) => 690 - x * .2; moonSky(g, t); g.ridge(600, 80, 260, 4, '#6b3a6b', t * 3); g.ridge(690, 60, 180, 7, '#4d2851', t * 7);
    g.poly([g.L - 10, y(g.L), g.R + 10, y(g.R), g.R + 10, 910, g.L - 10, 910], '#2c1838');
    for (let i = 0; i < 9; i++) { const x = ((i * 260 - t * 34) % 2340 + 2340) % 2340 - 1170, h = 90 + hash(i) * 90; if (x > g.L - 80 && x < g.R + 80) { g.poly([x - 34, y(x) + 8, x, y(x) - h, x + 34, y(x) + 8], '#1d1026'); g.poly([x - 26, y(x) - h * .4, x, y(x) - h * 1.25, x + 26, y(x) - h * .4], '#1d1026'); } }
    const r = o.r || (g.W < 900 ? 132 : 170), mx = g.x(o.mx ?? (g.W < 900 ? -.38 : -.16)), my = y(mx) - r - 18 + Math.sin(t * 5) * 3, px = mx + r + 116; theMoon(g, mx, my, r, t * .1); g.line([mx - r * .8, y(mx - r) - 8, px - 16, y(px) - 100], '#c9a07a', 9); g.line([mx - r * .9, y(mx) + 6, mx + r * .9, y(mx + r) + 4], '#8a5a48', 13); for (const w of [-.55, .55]) g.at(mx + r * w, y(mx + r * w) - 6, 1, t * 2, () => { g.circ(0, 0, 27, '#8a5a48'); g.circ(0, 0, 18, '#2c1838'); for (let i = 0; i < 3; i++) g.line([Math.cos(i * 1.05) * 22, Math.sin(i * 1.05) * 22, -Math.cos(i * 1.05) * 22, -Math.sin(i * 1.05) * 22], '#8a5a48', 5); });
    g.at(px, y(px) + 4, 1, .1, () => g.person(0, 0, 1.05, { ...CARRIER, walk: o.rest ? null : t * 4.4, arm: -.9, arm2: -.7, look: .12 }));
  },
  door(g, o) {
    const t = o.T; moonSky(g, t); g.ridge(720, 40, 300, 2, '#4d2851'); g.rect(g.L, 760, g.W, 150, '#2c1838'); const x = g.x(.34);
    g.rect(x - 170, 400, 340, 370, '#8d4a6b'); g.poly([x - 214, 410, x, 220, x + 214, 410], '#1d1026'); g.rect(x + 80, 240, 46, 100, '#1d1026'); g.rect(x - 60, 560, 120, 210, '#1d1026', 60); g.rect(x - 50, 570, 100, 200, '#f0b45a', 50); g.rect(x - 140, 470, 60, 60, '#f0b45a', 4); g.rect(x + 80, 470, 60, 60, '#f0b45a', 4); g.line([x + 110, 470, x + 110, 530], '#8d4a6b', 5); g.line([x - 110, 470, x - 110, 530], '#8d4a6b', 5);
    const nud = o.push ? Math.max(0, Math.sin(t * 2.4)) * 16 : 0, r = Math.min(180, g.W * .2), mx = x - 90 - r - 30 + nud; theMoon(g, mx, 762 - r, r, nud * .01); g.person(mx - r - 46, 766, 1.1, { ...CARRIER, arm: o.push ? 1.5 : 2.5, arm2: o.push ? 1.3 : null, look: o.push ? .1 : -.2 });
  },
  roof(g, o) {
    const t = o.T; moonSky(g, t); const rise = o.rise ? ease(o.k * 1.1) * 560 : 0;
    for (let l = 0; l < 2; l++) for (let i = -6; i < 7; i++) { const x = i * 190 + l * 90, h = 120 + hash(i + l * 40) * 130, c = l ? '#2c1838' : '#4d2851', y = 640 + l * 110; g.rect(x - 76, y - h + 60, 152, h + 300, c); g.poly([x - 96, y - h + 64, x, y - h - 40, x + 96, y - h + 64], mix(c, '#000000', .2)); if (hash(i * 3 + l) > .3) g.rect(x - 20, y - h + 100, 40, 48, '#f0b45a', 3); if (l) g.rect(x - 20, y - h + 200, 40, 48, hash(i) > .5 ? '#f0b45a' : '#1d1026', 3); }
    theMoon(g, 0, 448 - rise, 150 + rise * .05, t * .06); g.rect(-190, 590, 380, 330, '#7a3f63'); g.poly([-240, 600, 0, 470, 240, 600], '#1d1026'); g.rect(-40, 680, 80, 90, '#f0b45a', 4); g.line([0, 680, 0, 770], '#7a3f63', 6); g.person(-150, 570, .9, { ...CARRIER, arm: o.rise ? 2.6 + Math.sin(t * 5) * .2 : .8, look: o.rise ? -.4 : -.1 });
  },
  lake(g, o) {
    const t = o.T; g.sky('#2c1838', '#5c2e5e', [.52, '#a85a78']); g.stars(90, t, '#ffe9c2', 420); g.ridge(500, 60, 240, 5, '#4d2851', 0, 560); g.rect(g.L, 540, g.W, 370, '#3a1f48');
    const x = lerp(g.x(-.25), g.x(.12), o.k), b = Math.sin(t * 1.1) * 6; for (let i = 0; i < 12; i++) g.fade(.75 - i * .055, () => g.rect(x - 130 + i * 6 + Math.sin(t * 1.4 + i * .9) * 26, 690 + i * 18, 260 - i * 12, 8, '#ffe7a0', 4));
    theMoon(g, x + 26, 530 + b, 128, .2); g.person(x - 158, 660 + b, 1, { ...CARRIER, sit: 1, arm: 1 + Math.sin(t * 1.6) * .4 }); g.blob([x - 260, 606 + b, x + 210, 606 + b, x + 160, 692 + b, x - 200, 692 + b], '#8a4a4a'); g.line([x - 232, 630 + b, x + 180, 630 + b], '#e8dfd0', 7);
    for (let i = 0; i < 9; i++) g.line([g.L + ((hash(i) * g.W + t * 14) % g.W), 600 + i * 34, g.L + ((hash(i) * g.W + t * 14) % g.W) + 100, 600 + i * 34], alpha('#a85a78', .5), 4);
  },
};
