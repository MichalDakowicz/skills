import { TAU, clamp, lerp, ease, seg, hash, wob, mix, alpha } from './draw.js';

/* ---------- Plot 17 ---------- */
function marrow(g, x, y, s, t = 0, eye = 0) {
  g.at(x, y, s, 0, () => {
    g.fade(.2, () => g.ell(0, 6, 190, 18, '#12331f'));
    g.line([170, -110, 214, -150, 250, -140], '#3f7a34', 17, true); g.blob([-190, -60, -168, -136, -60, -152, 80, -140, 176, -122, 196, -62, 160, -4, 0, 6, -150, 0], '#5c9a3a');
    for (let i = 0; i < 4; i++) g.line([-178, -84 + i * 22, -80, -128 + i * 33, 60, -126 + i * 35, 184, -92 + i * 18], i % 2 ? '#a9cf5e' : '#c9e07f', 11 - i, true);
    g.blob([190, -120, 240, -210, 320, -190, 300, -120, 240, -100], '#3f7a34'); g.line([206, -124, 290, -172], '#2b5a27', 4);
    if (eye) { g.circ(-120, -84, 9, '#12331f'); g.circ(-84, -86, 9, '#12331f'); g.ring(-102, -72, 20, '#12331f', 5, .3, Math.PI - .3); }
  });
}
const cabbage = (g, x, y, s) => { g.blob([x - 40 * s, y, x - 44 * s, y - 40 * s, x, y - 62 * s, x + 44 * s, y - 40 * s, x + 40 * s, y], '#4f9a5a'); g.blob([x - 24 * s, y - 4, x - 26 * s, y - 36 * s, x, y - 50 * s, x + 26 * s, y - 36 * s, x + 24 * s, y - 4], '#8cc56b'); g.line([x, y - 6, x, y - 42 * s], '#4f9a5a', 4 * s); };
const DORA = { coat: '#e4572e', hat: 'sun', hatC: '#f6d04d', skin: '#e9b48c', legs: '#2c4a7c' }, PIOTR = { coat: '#3565a8', hat: 'cap', hatC: '#7a4a2c', skin: '#d79c74', beard: '#efe9dc', legs: '#5b4a35' };
export const plot = {
  beds(g, o) {
    const t = o.T, n = o.night || 0, S = (a, b) => mix(a, b, n); g.sky(S('#ffc9d4', '#1a2350'), S('#ffe9d9', '#4a4a86')); if (n) g.stars(60, t, '#fff', 380);
    const sx = g.x(-.5), sy = o.sunY || 210; g.circ(sx, sy, 82, S('#ff7a59', '#f7efd2')); for (let i = 0; i < 12 && !n; i++) { const a = i / 12 * TAU + t * .08; g.line([sx + Math.cos(a) * 104, sy + Math.sin(a) * 104, sx + Math.cos(a) * 134, sy + Math.sin(a) * 134], '#ff7a59', 12); }
    g.ridge(470, 40, 150, 3, S('#7dc07a', '#22405a')); g.ridge(520, 24, 90, 6, S('#4f9a5a', '#1b3450'));
    const hx = g.x(.52); g.rect(hx - 100, 356, 200, 190, S('#f6d04d', '#6d6a6a')); for (let i = 1; i < 6; i++) g.line([hx - 100 + i * 33, 360, hx - 100 + i * 33, 540], S('#d9a92f', '#565564'), 4); g.poly([hx - 124, 362, hx, 290, hx + 124, 362], S('#c23b4e', '#3d2a4c')); g.rect(hx - 34, 420, 68, 126, S('#2f7a68', '#16283e'), 3); g.text('17', hx, 402, 40, 'Bagel Fat One', S('#c23b4e', '#22283e'));
    g.rect(g.L, 540, g.W, 370, S('#8a5a3a', '#2a2338')); for (let r = 0; r < 4; r++) g.rect(g.L, 570 + r * 92, g.W, 40 + r * 7, S('#6d4229', '#1f1a2e'));
    for (let i = -8; i < 9; i++) if (Math.abs(i * 104) > (g.W < 900 ? 400 : 330)) cabbage(g, i * 104, 592, .8);
    for (let i = -3; i < 4; i++) { const x = g.x(-.68) + i * 44; g.line([x - 14, 570, x + 10, 380], S('#c9905a', '#4b3b4c'), 6); g.line([x + 24, 570, x, 380], S('#c9905a', '#4b3b4c'), 6); for (let l = 0; l < 4; l++) g.ell(x + Math.sin(l * 2 + i) * 16, 540 - l * 42, 17, 11, S('#4f9a5a', '#28506a'), l); }
    for (let i = -14; i < 15; i++) { const x = i * 64 + 22; g.poly([x - 13, 700, x - 13, 626, x, 610, x + 13, 626, x + 13, 700], S('#fff6e6', '#7c82a8')); } g.rect(g.L, 646, g.W, 12, S('#fff6e6', '#7c82a8'));
    if (o.size) marrow(g, 0, 812, o.size[1] === undefined ? o.size[0] : lerp(o.size[0], o.size[1], ease(o.k)), t, o.eye);
    const q = Math.min(g.x(.6), 520), can = (hx2, hy) => { g.rect(hx2 - 8, hy, 56, 46, '#8fb3b5', 6); g.line([hx2 + 46, hy + 30, hx2 + 88, hy - 6], '#8fb3b5', 9); g.circ(hx2 + 90, hy - 8, 9, '#8fb3b5'); for (let i = 0; i < 8; i++) { const k = (t * 1.6 + i / 8) % 1; g.line([hx2 + 92 + k * 34 + i * 2, hy + k * k * 120, hx2 + 94 + k * 34 + i * 2, hy + 10 + k * k * 120], '#bfe6f2', 4); } };
    if (o.dora) g.person(-q, 830, 1.35, { ...DORA, arm: o.talking === 'Dora' ? 1.7 + Math.sin(t * 6) * .3 : o.water === 'dora' ? 1 : .3, hold: o.water === 'dora' ? can : null, look: wob(t) * .05 });
    if (o.piotr) g.person(q, 830, 1.35, { ...PIOTR, face: -1, arm: o.talking === 'Piotr' ? 1.6 + Math.sin(t * 6) * .3 : o.water === 'piotr' ? 1 : .3, hold: o.water === 'piotr' ? can : null, look: wob(t, 3) * .05 });
    for (let i = 0; i < 3 && !n; i++) { const bx = g.x(-.2 + i * .3) + Math.sin(t * .9 + i * 3) * 110, by = 330 + i * 40 + Math.sin(t * 1.7 + i) * 40, f = Math.abs(Math.sin(t * 9 + i)); g.ell(bx - 9 * f, by, 13 * f + 2, 17, ['#fff', '#f6d04d', '#ff7a59'][i], -.4); g.ell(bx + 9 * f, by, 13 * f + 2, 17, ['#fff', '#f6d04d', '#ff7a59'][i], .4); }
  },
  show(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, '#fff0dc'); for (let i = -9; i < 9; i++) g.poly([0, -240, i * 170, 900, i * 170 + 85, 900], '#ffc9d4');
    for (let r = 0; r < 2; r++) for (let i = -12; i < 13; i++) { const x = i * 78 + r * 39, y = 90 + r * 86 + Math.sin(i * .55 + r) * 24, w = Math.sin(t * 2 + i) * 6; g.poly([x - 32, y, x + 32, y + 3, x + w, y + 66], ['#e4572e', '#3565a8', '#f6d04d', '#4f9a5a'][(i + 24) % 4]); }
    g.rect(g.L, 720, g.W, 190, '#7dc07a'); g.rect(-g.W * .36, 604, g.W * .72, 34, '#fff'); g.poly([-g.W * .36, 636, g.W * .36, 636, g.W * .35, 790, -g.W * .35, 790], '#3565a8'); for (let i = -7; i < 8; i++) g.circ(i * g.W * .047, 790, g.W * .024, '#3565a8');
    marrow(g, 0, 606, g.W < 900 ? 1 : 1.5, t, 1); if (o.t > (o.prize ?? 99)) { const s = ease((o.t - o.prize) * 2); g.at(-30, 540, s * 1.2, -.1, () => { for (const m of [-1, 1]) g.poly([m * 6, 20, m * 40, 110, m * 14, 96, m * 2, 112], '#c23b4e'); for (let i = 0; i < 12; i++) g.circ(Math.cos(i / 12 * TAU) * 40, Math.sin(i / 12 * TAU) * 40, 13, '#e4572e'); g.circ(0, 0, 38, '#f6d04d'); g.text('1', 0, 20, 56, 'Bagel Fat One', '#c23b4e'); }); }
    const q = Math.min(g.x(.72), 560); g.person(-q, 850, 1.55, { ...DORA, arm: o.t > (o.prize ?? 99) ? 2.7 : .3 }); g.person(q, 850, 1.55, { ...PIOTR, face: -1, arm: o.t > (o.prize ?? 99) ? 2.7 : .3 });
  },
};

/* ---------- Salt Flat Grand Prix ---------- */
const CARS = {
  tub(g, t) { g.blob([-130, -112, -120, -20, 110, -20, 132, -112, 0, -100], '#fbfdff'); g.line([-138, -108, 140, -108], '#c9d8e6', 13); g.line([104, -110, 104, -156, 132, -156, 132, -140], '#c9903a', 9); for (let i = 0; i < 6; i++) g.circ(-90 + i * 30, -116 - Math.abs(Math.sin(t * 3 + i)) * 7, 17, '#eaf6fb'); },
  chair(g) { g.rect(-96, -190, 60, 150, '#a63452', 26); g.rect(-90, -96, 176, 72, '#c4456a', 22); g.rect(46, -128, 52, 100, '#a63452', 22); },
  bed(g) { g.rect(-150, -140, 16, 124, '#5b3a2a', 6); g.rect(140, -96, 14, 80, '#5b3a2a', 6); g.rect(-140, -70, 284, 42, '#f7ead6', 14); g.rect(-30, -82, 174, 54, '#2f7f9a', 14); for (let i = 0; i < 4; i++) g.rect(-20 + i * 42, -82, 16, 54, '#f3c846'); g.rect(-134, -96, 70, 32, '#ffffff', 14); },
  wardrobe(g, t) { g.rect(-80, -260, 160, 232, '#8a5434', 8); g.rect(-92, -276, 184, 22, '#6d3f26', 5); g.rect(-68, -240, 64, 196, '#a66a42', 4); g.rect(4, -240, 64, 196, '#a66a42', 4); g.circ(-14, -140, 6, '#f3c846'); g.circ(14, -140, 6, '#f3c846'); g.poly([60, -200, 100 + Math.sin(t * 5) * 12, -190, 66, -170], '#f0709a'); },
};
function racer(g, x, y, s, kind, t, sp, num, tilt = 0) {
  const b = Math.sin(t * 8 + num) * 3 * sp;
  g.fade(.25, () => g.ell(x, y + 6, 170 * s, 12 * s, '#8a4a6a'));
  g.at(x, y, s, tilt, () => {
    g.at(0, b, 1, 0, () => {
      const D = [{ coat: '#e4452e', hat: 'cap', hatC: '#7a4a2c' }, { coat: '#2f7f9a', hat: 'wool', hatC: '#f3c846', beard: '#fff' }, { coat: '#f3c846', hair: '#3a1d18', skin: '#a56a48' }, { coat: '#6a4a9a', hat: 'bowler', hatC: '#222' }][num % 4];
      const seat = { tub: [-20, -4], chair: [-6, -44], bed: [-70, -26], wardrobe: [0, -226] }[kind];
      const who = () => { g.person(seat[0], seat[1], .86, { ...D, sit: 1, arm: 1.35 }); g.line([seat[0] - 14, seat[1] - 160, seat[0] - 70 - Math.sin(t * 6) * 8, seat[1] - 158 + Math.sin(t * 7) * 14 * sp], '#f0709a', 13); };
      if (kind === 'chair') { CARS.chair(g, t); who(); } else { who(); CARS[kind](g, t); }
      if (kind !== 'wardrobe') { g.line([74, -70, 40, -124], '#22303a', 7); g.line([26, -136, 56, -112], '#22303a', 9); }
      g.circ(-60, -64, 25, '#fff'); g.text(num + 3, -60, -51, 36, 'Racing Sans One', '#22303a');
    });
    for (const w of [-92, 92]) g.at(w, -24, 1, t * 7 * sp, () => { g.circ(0, 0, 30, '#22303a'); g.circ(0, 0, 18, '#f7ead6'); for (let i = 0; i < 4; i++) g.line([0, 0, Math.cos(i * TAU / 4) * 18, Math.sin(i * TAU / 4) * 18], '#22303a', 4); });
    for (let i = 0; i < 6 * Math.min(1, sp * 2); i++) { const k = (t * 1.1 + i / 6) % 1; g.fade((1 - k) * .8, () => g.circ(-140 - k * 170, -10 - k * 34 - hash(i) * 16, 9 + k * 34, '#fff8f2')); }
  });
}
export const salt = {
  race(g, o) {
    const t = o.T, sp = o.speed ?? 1, sx = t * 170 * sp; g.sky('#ff8a5c', '#ffb48a', [.62, '#ffe6d6']); const sun = g.x(.3); g.circ(sun, 330, 150, '#fff3cf'); for (let i = 0; i < 4; i++) g.rect(sun - 170, 356 + i * 30, 340, 6 + i * 4, '#ffbf97');
    g.ridge(500, 70, 170, 2, '#d97a94', sx * .08); g.ridge(530, 40, 110, 6, '#b8567c', sx * .16); g.rect(g.L, 548, g.W, 360, '#fff6ef');
    for (let r = 0; r < 6; r++) { const y = 566 + r * r * 13, w = 120 + r * 70, off = sx * (.25 + r * .19); g.line([g.L, y, g.R, y], '#f3d3cd', 2 + r); for (let i = Math.floor((off + g.L) / w); i * w - off < g.R + w; i++) { const x = i * w - off + (r % 2) * w / 2; g.line([x, y, x + (x / 14), y + (2 * r + 1) * 13], '#f3d3cd', 2 + r); } }
    for (let i = 0; i < 4; i++) { const x = ((i * 640 - sx * .62) % 2560 + 2560) % 2560 - 1280; g.line([x, 640, x, 560], '#22303a', 6); g.poly([x, 560, x + 50, 572, x, 588], i % 2 ? '#e4452e' : '#2f7f9a'); }
    if (o.banner) { const bx = o.bannerIn != null ? lerp(g.R + 500, g.x(.36), ease(o.t / o.bannerIn)) : g.x(.3) - (o.t > (o.go ?? 99) ? (o.t - o.go) * 170 : 0), bw = Math.min(330, g.W * .4); g.line([bx - bw, 640, bx - bw, 206], '#22303a', 16); g.line([bx + bw, 640, bx + bw, 206], '#22303a', 16); g.rect(bx - bw, 200, bw * 2, 96, '#e4452e'); for (let i = 0; i < bw / 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) g.rect(bx - bw + i * 24, 296 + j * 18, 24, 18, '#22303a'); else g.rect(bx - bw + i * 24, 296 + j * 18, 24, 18, '#fff'); g.text(o.banner, bx, 268, 68, 'Racing Sans One', '#fff6ef'); }
    const gs = o.t > (o.go ?? -1) ? sp : 0;
    (o.cars || [['tub', -.52, 650, .74], ['bed', .5, 684, .82], ['wardrobe', -.2, 752, .95], ['chair', .2, 846, 1.12]]).forEach(([k, fx, y, s, drift = 0], i) => racer(g, g.x(fx) + drift * o.t + Math.sin(t * .7 + i * 2) * 26 * sp, y, s, k, t, gs, i, o.tilt && k === o.tilt ? Math.sin(t * 1.4) * .08 - .06 : 0));
    if (o.snail) { const x = g.x(-.7) + o.t * 24, y = 838; g.at(x, y, 1.1, 0, () => { g.blob([-50, 0, -30, -26, 40, -26, 74, -50, 92, -40, 84, -4], '#c9903a'); g.circ(6, -44, 42, '#a63452'); g.ring(6, -44, 27, '#f0709a', 8); g.ring(8, -42, 11, '#f0709a', 7); g.line([80, -44, 96, -80], '#c9903a', 5); g.line([72, -46, 76, -82], '#c9903a', 5); g.circ(96, -82, 5, '#222'); g.circ(76, -84, 5, '#222'); g.text('8', 6, -34, 30, 'Racing Sans One', '#fff'); }); }
  },
};

/* ---------- Moth Radio (two colours, cut in lino) ---------- */
const K = '#17100e', O = '#f2542d', C = '#f8e3c4';
function moth(g, x, y, s, t, r = 0, flap = 1) {
  g.at(x, y, s, r, () => {
    const f = .55 + .45 * Math.abs(Math.sin(t * 9 * flap)) + (flap ? 0 : .3);
    for (const m of [-1, 1]) g.at(0, 0, [m * f, 1], 0, () => { g.blob([4, -26, 60, -86, 132, -80, 120, -18, 50, 10], C); g.blob([4, -4, 62, 0, 92, 44, 54, 82, 8, 34], C); for (let i = 0; i < 5; i++) g.line([18, -16 + i * 2, 74 + i * 7, -66 + i * 14], K, 4); g.circ(88, -48, 13, O); g.circ(88, -48, 6, K); for (let i = 0; i < 3; i++) g.line([18, 14 + i * 5, 56 + i * 2, 34 + i * 13], K, 4); });
    g.ell(0, 6, 15, 46, O); for (let i = 0; i < 4; i++) g.line([-12, 6 + i * 10, 12, 6 + i * 10], K, 4); g.circ(0, -42, 16, C); g.circ(-6, -44, 4, K); g.circ(6, -44, 4, K); g.line([-6, -56, -24, -84, -40, -88], C, 5, true); g.line([6, -56, 24, -84, 40, -88], C, 5, true);
  });
}
const cuts = (g, n, seed, y0, y1, col = O) => { for (let i = 0; i < n; i++) { const x = g.L + hash(i + seed) * g.W, y = lerp(y0, y1, hash(i * 3 + seed)), l = 14 + hash(i * 7 + seed) * 46; g.poly([x, y, x + l / 2, y - 3, x + l, y + 1, x + l / 2, y + 4], col); } };
export const mothr = {
  desk(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, K); cuts(g, 120, 3, 40, 640);
    const lx = -Math.min(g.x(.5), 420), c = Math.sin(t * 31) > .96 && o.flicker ? .5 : 1;
    g.fade(c, () => { g.poly([lx - 50, 210, lx + 90, 230, lx + 560, 700, lx - 210, 700], O); for (let i = 0; i < 14; i++) g.line([lx + 10 + i * 5, 260, lx - 180 + i * 54, 696], K, 2 + i % 3); });
    g.rect(g.L, 690, g.W, 220, O); for (let i = 0; i < 30; i++) g.line([g.L, 712 + i * 11, g.R, 708 + i * 11 + Math.sin(i) * 9], K, 3 + (i % 3) * 1.4);
    g.line([lx - 110, 696, lx - 150, 420, lx + 10, 200], C, 13); g.poly([lx - 60, 210, lx + 6, 120, lx + 70, 140, lx + 100, 234], C); g.ell(lx - 110, 696, 78, 16, C);
    const rx = Math.min(g.x(.42), 300); g.rect(rx - 210, 420, 420, 270, C, 34); g.rect(rx - 190, 440, 380, 230, K, 24); g.circ(rx - 90, 556, 82, C); for (let i = 0; i < 9; i++) g.line([rx - 160, 500 + i * 14, rx - 20, 500 + i * 14], K, 5); g.rect(rx + 16, 464, 150, 74, O, 6); g.text('ON AIR', rx + 91, 515, 40, 'Londrina Solid', o.off ? K : C); g.line([rx + 24, 560, rx + 160, 560], C, 4); const d = rx + 92 + Math.sin(t * .6) * 56; g.rect(d - 4, 546, 8, 30, O); g.circ(rx + 50, 622, 25, C); g.circ(rx + 126, 622, 25, C); g.line([rx + 160, 420, rx + 200, 190], C, 6); g.circ(rx + 200, 186, 9, O);
    const mx = o.away ? lerp(20, lx + 60, ease(o.k)) : -30; g.line([mx < -29 ? 40 : 40, 690, 40, 580], C, 10); g.circ(40, 560, 27, C); for (let i = -1; i < 2; i++) g.line([18, 560 + i * 11, 62, 560 + i * 11], K, 4); moth(g, o.away ? mx : -56, o.away ? lerp(560, 330, ease(o.k)) : 580 + Math.sin(t * 2) * 4, 1.1, t, .1, o.away ? 1 : o.talking ? .3 : .08);
  },
  bulb(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, O); for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + hash(i) * .05, r0 = 250 + hash(i * 3) * 60, r1 = r0 + 240 + hash(i * 7) * 700, w = .008 + hash(i) * .014; g.poly([Math.cos(a) * r0, 430 + Math.sin(a) * r0, Math.cos(a - w) * r1, 430 + Math.sin(a - w) * r1, Math.cos(a + w) * r1, 430 + Math.sin(a + w) * r1], K); }
    g.circ(0, 430, 232, K); g.circ(0, 430, 212, C); g.circ(0, 430, 180 + Math.sin(t * 2) * 6, '#fff6e6'); g.line([-34, 330, -44, 430, -20, 400, 0, 440, 20, 400, 44, 430, 34, 330], O, 9); g.rect(-60, 150, 120, 80, K, 8); g.rect(-50, 0, 100, 160, K); for (let i = 0; i < 3; i++) g.line([-54, 172 + i * 20, 54, 166 + i * 20], C, 6);
    const n = o.n || 1; for (let i = 0; i < n; i++) { const a = o.a != null ? o.a + o.t * .5 : t * (1.1 + hash(i) * .5) * (i % 2 ? -1 : 1) + i * 2.1, r = 300 + hash(i * 3) * 90 + Math.sin(t * 2 + i) * 30; moth(g, Math.cos(a) * r * Math.min(1, g.W / 860), 430 + Math.sin(a) * r * .92, (n > 1 ? .7 : 1.15), t + i, a + Math.PI / 2 * (i % 2 ? 0 : 2)); }
  },
  roofs(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, K); const ax = g.x(-.1), ay = 250; for (let i = 0; i < 9; i++) { const r = ((t * 60 + i * 110) % 990) + 24; g.fade(1 - r / 1000, () => g.ring(ax, ay, r, O, 13 - r / 100)); } cuts(g, 60, 9, 30, 480, C);
    for (let i = -8; i < 9; i++) { const x = i * 150 + 40, h = 160 + hash(i + 3) * 190, y = 900 - h; g.poly([x - 82, y, x, y - 76, x + 82, y], C); g.rect(x - 70, y, 140, h, K); for (let q = 0; q < 6; q++) g.line([x - 66 + q * 22, y - 4 - (3 - Math.abs(q - 2.6)) * 16, x - 66 + q * 22, y - 4], K, 4); g.rect(x - 70, y, 9, h, C); g.rect(x + 61, y, 9, h, C); const on = o.wake ? hash(i * 5) < o.k * 1.2 : hash(i * 5) > .7; g.rect(x - 24, y + 40, 48, 60, on ? O : C, 2); if (!on) g.rect(x - 18, y + 46, 36, 48, K); g.line([x, y + 40, x, y + 100], K, 5); }
    g.line([ax, ay, ax, 700], C, 9); for (let i = 0; i < 4; i++) g.line([ax - 60 + i * 12, ay + 30 + i * 32, ax + 60 - i * 12, ay + 30 + i * 32], C, 7); moth(g, ax, ay - 50, .72, t, 0, .3);
  },
};

/* ---------- Postcard from a Volcano ---------- */
function cone(g, x, y, s, t, o) {
  g.at(x, y, s, 0, () => {
    g.poly([-420, 0, -96, -400, 96, -400, 420, 0], '#a3244e'); g.poly([20, -400, 96, -400, 420, 0, 150, 0], '#7c1741'); g.blob([-96, -400, 0, -416, 96, -400, 70, -330, 30, -290, 6, -340, -30, -250, -60, -330], '#ff8a3d'); g.ell(0, -400, 96, 17, '#4a0f2b'); g.ell(0, -398, 74, 11, '#ffb347');
    for (let i = 0; i < 8; i++) { const k = (t * .13 + i / 8) % 1, q = o.angry ? 1.5 : o.bare ? .5 : 1; g.fade((1 - k) * .95, () => g.circ(Math.sin(k * 4 + i) * 30 + k * 130, -424 - k * 300 * q, (24 + k * 74) * q, ['#fff1dc', '#ffd9c4'][i % 2])); }
    for (let i = 0; i < 9; i++) g.poly([-330 + i * 76, -20 - (i % 3) * 16, -306 + i * 76, -64 - (i % 3) * 16, -282 + i * 76, -20 - (i % 3) * 16], '#0e6e6a');
    if (o.face) { g.circ(-46, -186, 13, '#2b0a1a'); g.circ(46, -186, 13, '#2b0a1a'); g.circ(-42, -190, 4, '#fff'); g.circ(50, -190, 4, '#fff'); const m = o.talking === 'Volcano' ? 8 + Math.abs(Math.sin(t * 11)) * 20 : 5; g.ell(0, -136, 30, m, '#2b0a1a'); }
  });
}
export const volcano = {
  card(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, '#f4c9a8'); const m = o.full ? -20 : Math.min(60, g.W * .05), w = g.W - m * 2; if (!o.full) { g.rect(g.L + m + 10, m + 14, w, 900 - m * 2, '#d99f7a', 6); g.rect(g.L + m, m, w, 900 - m * 2, '#fff6e2', 6); } const p = o.full ? 0 : m + 22;
    g.clip((c) => (o.full ? c.rect(g.L - 9, -300, g.W + 18, 1300) : c.rect(g.L + p, p, g.W - p * 2, 900 - p * 2)), () => {
      g.sky('#0f8f97', '#57c0b0', [.66, '#ffe7ae']); const sx = g.x(.56); g.circ(sx, 250, 72, '#fff6e2'); if (!o.bare) [[-.6, 210], [.24, 150], [.86, 330]].forEach(([x, y], i) => { const cx = g.x(x) + Math.sin(t * .1 + i) * 40; g.rect(cx - 110, y, 220, 26, '#fff6e2', 13); g.rect(cx - 50, y - 24, 120, 40, '#fff6e2', 20); });
      cone(g, g.x(o.vx ?? -.08), 640, Math.min(1, g.W / 780), t, o); g.waves(630, 6, 40, '#0f8f97', '#0a4f63', t, 15, 70);
      if (o.boat) g.at(lerp(g.x(.9), g.x(.3), o.k), 700 + Math.sin(t * 1.5) * 6, 1, Math.sin(t) * .05, () => { g.poly([-60, 0, 70, 0, 44, 32, -40, 32], '#fff6e2'); g.poly([4, -6, 4, -110, 66, -10], '#e8413c'); g.poly([-6, -6, -6, -90, -46, -10], '#ffb347'); });
      const px = g.x(.86); g.line([px + 30, 910, px - 6, 700, px - 60, 520], '#5b2b1c', 28, true); for (let i = 0; i < 7; i++) { const a = -2.9 + i * .52 + Math.sin(t * 1.1 + i) * .06, tx = px - 60 + Math.cos(a) * 170, ty = 520 + Math.sin(a) * 110 + 50; g.blob([px - 60, 512, px - 60 + Math.cos(a) * 90, 500 + Math.sin(a) * 110, tx, ty, px - 60 + Math.cos(a) * 80, 536 + Math.sin(a) * 60], i % 2 ? '#0b5b4b' : '#12806a'); }
    });
    if (o.greet) { g.text('Greetings from', g.L + p + 40, p + 92, 66, 'Yellowtail', '#fff6e2', 'left'); }
  },
  back(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, '#0f8f97'); for (let i = -12; i < 13; i++) g.line([i * 150 - 300, 0, i * 150 + 300, 900], '#0c8088', 34); const nar = g.W < 900, s = nar ? Math.min(.8, g.W / 740) : Math.min(1, g.W / 1450);
    g.at(nar ? 290 * s : 0, 450, s, -.035, () => {
      g.rect(-608, -372, 1230, 760, 'rgba(6,50,60,.35)', 6); g.rect(-620, -390, 1230, 760, '#fff6e2', 6); g.line([60, -320, 60, 300], '#e3cfa6', 5); for (let i = 0; i < 4; i++) g.line([120, 0 + i * 78, 550, 0 + i * 78], '#e3cfa6', 4);
      g.rect(390, -340, 170, 200, '#a3244e', 3); g.clip((c) => c.rect(400, -330, 150, 180), () => { g.rect(400, -330, 150, 180, '#ffb347'); g.poly([400, -150, 460, -270, 490, -270, 550, -150], '#a3244e'); g.circ(476, -290, 17, '#fff6e2'); g.circ(496, -308, 22, '#fff6e2'); }); g.at(350, -230, 1, -.3, () => { g.ring(0, 0, 66, 'rgba(60,30,60,.55)', 6); for (let i = 0; i < 4; i++) g.line([60, -30 + i * 20, 180, -34 + i * 20], 'rgba(60,30,60,.45)', 5); });
      const L = o.text || [], tot = L.join('').length; let left = Math.floor(clamp(o.t / Math.max(1, o.len - 3)) * tot);
      L.forEach((l, i) => { const p = l.slice(0, Math.max(0, left)); left -= l.length; g.text(p, -570, -250 + i * 78, 60, 'Yellowtail', '#22365e', 'left'); });
      (o.addr || ['Everyone else', 'Down there', 'The sea']).forEach((l, i) => g.text(l, 130, -12 + i * 78, 56, 'Yellowtail', '#22365e', 'left'));
    });
  },
  erupt(g, o) {
    const t = o.T; volcano.card(g, { ...o, full: 1, angry: 1, face: 1, boat: 0 }); const vx = g.x(-.08), vy = 640 - 400 * Math.min(1, g.W / 780);
    g.glow(vx, vy, 420, '#ffb347', .8); for (let i = 0; i < 46; i++) { const k = (t * .26 + hash(i)) % 1, a = -Math.PI / 2 + (hash(i * 3) - .5) * 1.9, v = 620 + hash(i * 5) * 700; const x = vx + Math.cos(a) * v * k, y = vy + Math.sin(a) * v * k + 900 * k * k; g.at(x, y, .6 + k * .9, k * 7 + i, () => { const f = Math.cos(k * 13 + i); g.at(0, 0, [1, Math.max(.2, Math.abs(f))], 0, () => { g.rect(-34, -23, 68, 46, '#fff6e2', 2); g.rect(-29, -18, 58, 36, f > 0 ? '#57c0b0' : '#fff6e2'); if (f > 0) g.poly([-20, 18, 0, -10, 20, 18], '#a3244e'); else { g.rect(14, -15, 12, 14, '#e8413c'); g.line([-24, -8, 2, -8], '#22365e', 3); g.line([-24, 2, 0, 2], '#22365e', 3); } }); }); }
  },
};

/* ---------- Goalkeeper in Fog ---------- */
function goalie(g, x, y, s, t, o = {}) {
  g.at(x, y, s, 0, () => {
    const b = Math.sin(t * 2.2) * 3; g.line([-20, -92, -30, -8], '#1b2422', 26); g.line([20, -92, 32, -8], '#1b2422', 26); g.line([-30, -40, -30, -10], '#e8e4d6', 23); g.line([32, -40, 32, -10], '#e8e4d6', 23); g.line([-44, -4, -22, -4], '#111', 15); g.line([24, -4, 48, -4], '#111', 15);
    const a = o.arms ?? .5, up = (m) => { const hx = m * (46 + Math.sin(a) * 66), hy = -186 + Math.cos(a) * 80 + b; g.line([m * 34, -186 + b, m * 62, -150 + b + (Math.cos(a) < 0 ? -60 : 0), hx, hy], '#c4231f', 27, true); g.circ(hx, hy + 6, 20, '#f3efe0'); g.circ(hx, hy + 6, 13, '#d9d3bd'); }; up(-1); up(1);
    g.blob([-44, -206 + b, 44, -206 + b, 52, -150, 44, -82, 0, -76, -44, -82, -52, -150], '#e2312a'); g.text('1', 0, -122 + b, 62, 'Graduate', '#f3efe0'); g.rect(-14, -226 + b, 28, 24, '#dba27c'); g.circ(0, -246 + b, 33, '#e4b08a'); g.blob([-36, -248 + b, -34, -292 + b, 34, -292 + b, 36, -248 + b, 0, -264 + b], '#3b3f36'); g.line([-34, -262 + b, 40, -262 + b], '#2a2d26', 11); g.circ(-11, -242 + b, 3.6, '#1a1a1a'); g.circ(11, -242 + b, 3.6, '#1a1a1a'); g.line([-12, -226 + b, 0, -222 + b, 12, -226 + b], '#8a5a44', 4, true); g.blob([-18, -234 + b, 0, -240 + b, 18, -234 + b, 0, -228 + b], '#6b4a35');
  });
}
function sheep(g, x, y, s, t, face = 1) { g.at(x, y, [s * face, s], 0, () => { for (const l of [-32, -14, 16, 34]) g.line([l, -30, l + Math.sin(t * 3 + l) * 3, 0], '#22282a', 9); for (let i = 0; i < 11; i++) g.circ(Math.cos(i / 11 * TAU) * 42, -58 + Math.sin(i / 11 * TAU) * 22, 23, '#f7f5ec'); g.ell(0, -58, 46, 28, '#f7f5ec'); g.ell(64, -76, 21, 15, '#22282a', .5); g.ell(48, -88, 14, 6, '#22282a', -.4); g.circ(66, -80, 3, '#fff'); g.circ(50, -90, 14, '#f7f5ec'); }); }
export const goal = {
  pitch(g, o) {
    const t = o.T, f = o.clear ? 1 - ease(o.k * 1.2) : (o.fog ?? .8); g.sky('#b9c6c2', '#d5dcd4', [.6, '#dde3d9']);
    for (let i = -8; i < 9; i++) { const x = i * 130; g.fade(1 - f * .9, () => { g.rect(x - 66, 330, 132, 120, i % 2 ? '#7c8f8c' : '#6c807e'); for (let q = 0; q < 10; q++) g.circ(x - 52 + q * 12, 350 + (q % 3) * 26, 5, '#a9b8b4'); }); } g.fade(1 - f * .8, () => { g.rect(g.L, 312, g.W, 20, '#4f6361'); for (const x of o.bare ? [] : [-.8, .8]) { g.line([g.x(x), 440, g.x(x), 110], '#4f6361', 11); g.rect(g.x(x) - 60, 80, 120, 50, '#4f6361', 4); for (let i = 0; i < 6; i++) g.circ(g.x(x) - 42 + (i % 3) * 42, 94 + Math.floor(i / 3) * 24, 9, '#fffbe2'); } });
    g.rect(g.L, 446, g.W, 460, '#5f9468'); for (let i = -12; i < 12; i += 2) g.poly([i * 60, 446, (i + 1) * 60, 446, (i + 1) * 210, 910, i * 210, 910], '#6ba274');
    g.line([g.L, 640, g.R, 640], '#f1f4ea', 8); g.line([-520, 640, -760, 840, 760, 840, 520, 640], '#f1f4ea', 9); g.circ(0, 870, 11, '#f1f4ea');
    const gw = Math.min(400, g.W * .43); for (let i = 0; i <= 16; i++) g.line([-gw + i * gw / 8, 356, -gw * .92 + i * gw * .115, 622], 'rgba(255,255,255,.55)', 2.4); for (let i = 0; i < 9; i++) g.line([-gw, 370 + i * 30, gw, 370 + i * 30], 'rgba(255,255,255,.55)', 2.4); g.line([-gw, 640, -gw, 350, gw, 350, gw, 640], '#ffffff', 17);
    const walk = o.pace ? Math.sin(t * .7) * gw * .5 : 0; goalie(g, walk, 680, 1.02, t, { arms: o.dive ? 2.4 + Math.sin(t * 4) * .2 : .5 + Math.sin(t * 1.1) * .15 });
    if (o.sheep) { for (let i = 0; i < 4; i++) sheep(g, g.x([-.62, .55, .8, -.85][i]) + Math.sin(t * .2 + i) * 14, 700 + i * 34, .8 + i * .12, t, i % 2 ? -1 : 1); if (o.shot) { const k = clamp((o.t - o.shot) / 1.5); sheep(g, 190, 890, 1.6, t, -1); g.at(lerp(90, -gw * .62, ease(k)), lerp(872, 500, k) - Math.sin(k * Math.PI) * 90, lerp(1.3, .7, k), k * 9, () => { g.circ(0, 0, 24, '#fff'); g.poly([0, -10, 10, -3, 6, 9, -6, 9, -10, -3], '#22282a'); for (let i = 0; i < 5; i++) g.circ(Math.cos(i * 1.256 - 1.57) * 21, Math.sin(i * 1.256 - 1.57) * 21, 5, '#22282a'); }); } }
    for (let i = 0; i < 12; i++) { const x = ((hash(i) * 2600 + t * (18 + hash(i * 3) * 34)) % (g.W + 1000)) - g.W / 2 - 500; g.fade(f * 1.1, () => g.at(x, 330 + (i % 5) * 110, [3, 1], 0, () => g.glow(0, 0, 230, '#e6ebe3', .95))); } g.fade(f * .45, () => g.rect(g.L, 0, g.W, 900, '#dfe5dd'));
  },
  close(g, o) {
    const t = o.T; g.sky('#c3cec9', '#e2e7de'); g.fade(.5, () => { const p = g.x(-.62); g.rect(p - 14, 0, 28, 900, '#fff'); for (let i = 0; i < 14; i++) g.line([p, i * 74, g.L - 100, i * 74 + 60], '#fff', 3); });
    goalie(g, g.x(.06), 1330, 3.7, t, { arms: o.cup ? 2.6 : .4 }); for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; g.fade((1 - k) * .7, () => g.circ(g.x(.06) + 50 + k * 190, 500 - k * 70 + i * 10, 20 + k * 70, '#ffffff')); }
    for (let i = 0; i < 7; i++) { const x = ((hash(i) * 2600 + t * (22 + i * 7)) % (g.W + 1000)) - g.W / 2 - 500; g.fade((o.fog ?? .7), () => g.at(x, 420 + i * 80, [3, 1], 0, () => g.glow(0, 0, 220, '#eef1ea', .8))); }
  },
};

/* ---------- Crumb ---------- */
function ant(g, x, y, s, t, face = 1, o = {}) {
  g.at(x, y, [s * face, s], o.rot || 0, () => {
    for (let i = 0; i < 3; i++) for (const m of [0, 1]) { const p = Math.sin(t * 11 + i * 2.1 + m * 3) * (o.still ? 0 : 9); g.line([-8 + i * 9, -26, -26 + i * 26 + p * .5, -44, -34 + i * 34 + p, 0], m ? '#2b1512' : '#4a221a', 4.6); }
    g.ell(-34, -32, 27, 18, '#2b1512', .1); g.ell(-40, -38, 9, 5, '#7a4032', .1); g.ell(0, -28, 14, 10, '#2b1512'); g.ell(28, -34, 17, 14, '#2b1512'); g.circ(35, -38, 3.8, '#fff'); g.circ(36, -38, 1.8, '#000');
    g.line([36, -44, 48, -64 + Math.sin(t * 5) * 3, 64, -60], '#2b1512', 3.4, true); g.line([30, -46, 38, -68, 54, -70 + Math.sin(t * 4) * 3], '#2b1512', 3.4, true);
    if (o.crumb) theCrumb(g, 8, -70, .5 * o.crumb, 0); if (o.hat) { g.rect(18, -60, 20, 14, '#d43a3a', 2); g.line([12, -47, 44, -47], '#d43a3a', 4); }
  });
}
function theCrumb(g, x, y, s, r = 0) { g.at(x, y, s, r, () => { g.blob([-80, 20, -92, -30, -50, -72, 0, -60, 40, -84, 88, -40, 78, 24, 30, 48, -30, 40], '#e6b368'); g.blob([-60, 6, -66, -28, -30, -52, 10, -44, 44, -60, 66, -30, 50, 8, 10, 22], '#f3cf8f'); for (let i = 0; i < 11; i++) g.ell(-50 + hash(i) * 110, -44 + hash(i * 3) * 60, 4 + hash(i * 5) * 8, 3 + hash(i * 7) * 5, '#c98f44', hash(i)); }); }
function cloth(g, y0, sx = 0) { // checks running to a vanishing point
  g.rect(g.L, y0, g.W, 910 - y0, '#fff7ee'); const w = 190, H = y0 - 260, at = (z) => y0 + (910 - y0) * z, px = (i, y) => (i * w - sx) * (y - H) / (910 - H), z = [0, .07, .15, .245, .355, .485, .635, .81, 1.02], n = Math.ceil(g.W / w * 1.6);
  const i0 = Math.floor(sx / w);
  for (let r = 0; r < 8; r++) for (let i = i0 - n; i < i0 + n; i++) { const on = i & 1, o2 = r & 1; if (on || o2) { const a = at(z[r]), b = at(z[r + 1]) + 1; g.poly([px(i, a), a, px(i + 1, a), a, px(i + 1, b), b, px(i, b), b], on && o2 ? '#d43a3a' : '#f0a09a'); } }
}
export const crumb = {
  table(g, o) {
    const t = o.T, sx = o.go ? t * 60 : 0; g.sky('#8fd0cf', '#c9ebe2'); const wx = g.x(-.5) - sx * .1; g.rect(wx - 190, -20, 380, 420, '#f7fbf6', 8); g.rect(wx - 166, -20, 332, 396, '#fff0b8'); g.line([wx, -20, wx, 380], '#f7fbf6', 14); g.rect(wx - 230, 392, 460, 26, '#f7fbf6', 5);
    cloth(g, 430, sx * .6); const cx = g.x(.42) - sx * .3 + (o.cup || 0); g.fade(.2, () => g.ell(cx + 30, 600, 340, 46, '#5a1420')); g.ell(cx, 584, 330, 48, '#fdfdf8'); g.ell(cx, 578, 270, 34, '#dfe9ec'); g.blob([cx - 200, 180, cx + 200, 180, cx + 206, 400, cx + 130, 590, cx - 130, 590, cx - 206, 400], '#2f6fb0'); g.ring(cx + 226, 360, 72, '#2f6fb0', 32, -1.6, 1.8); g.ell(cx, 206, 190, 32, '#fdfdf8'); g.ell(cx, 212, 170, 24, '#6d3a22'); for (let i = 0; i < 4; i++) g.circ(cx - 120 + i * 80, 400 + (i % 2) * 30, 21, '#fdfdf8'); for (let i = 0; i < 3; i++) { const k = (t * .24 + i / 3) % 1; g.fade((1 - k) * .55, () => g.line([cx - 50 + i * 50, 180 - k * 60, cx - 30 + i * 50 + Math.sin(t + i) * 20, 110 - k * 80, cx - 50 + i * 50, 40 - k * 90], '#ffffff', 21, true)); }
    const n = o.n || 6, base = 800; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * Math.min(150, g.W / (n * .92)) + (o.go ? Math.sin(t + i) * 5 : 0); ant(g, x, base + Math.sin(i * 1.7) * 16, 1.15, t + i * .4, 1, { still: !o.go, hat: i === n - 1 && o.boss, crumb: 0 }); } if (o.carry !== 0) theCrumb(g, 0, base - 116 + Math.sin(t * 6) * (o.go ? 4 : 0), 1.25, Math.sin(t * 3) * .03);
  },
  macro(g, o) {
    const t = o.T; g.rect(g.L, 0, g.W, 900, '#fff7ee'); const w = 330, sx = o.go ? t * 70 : 60; for (let r = 0; r < 3; r++) for (let i = -5; i < 6; i++) { const x = ((i * w - sx) % (w * 10) + w * 10) % (w * 10) - w * 5, on = (i % 2 + 2) % 2; if (on || r % 2 === 0) g.rect(x, r * w - 60, w + 1, w + 1, on && r % 2 === 0 ? '#d43a3a' : '#f0a09a'); } for (let i = 0; i < 60; i++) g.line([g.L, i * 15, g.R, i * 15], 'rgba(255,255,255,.1)', 4);
    const q = o.who ?? 1; g.fade(.2, () => g.ell(0, 760, 420, 30, '#5a1420')); if (q > 1) { const as = g.W < 900 ? 1.9 : 3.6; ant(g, -Math.min(g.x(.5), 330), 760, as, t, 1, { still: !o.go, hat: o.boss }); ant(g, Math.min(g.x(.5), 330), 760, as, t + 1, -1, { still: 1 }); if (o.crumb) theCrumb(g, 0, 700, 1.3); } else { ant(g, -40, 780, 5.2, t, 1, { still: !o.go, hat: o.boss }); if (o.crumb) theCrumb(g, 0, 300 + Math.sin(t * 6) * 6, 2.8, Math.sin(t * 2.4) * .04); }
  },
  edge(g, o) {
    const t = o.T; g.sky('#8fd0cf', '#4c8f94'); const e = g.x(-.02); for (let i = 0; i < 6; i++) g.poly([g.x(-.1 + i * .22), 910, g.x(-.05 + i * .2), 800, g.x(.08 + i * .2), 800, g.x(.14 + i * .22), 910], i % 2 ? '#3f7f84' : '#5a9ea2');
    g.rect(g.L, 480, e - g.L, 100, '#b57a43'); g.rect(g.L, 560, e - g.L, 26, '#8f5a2e'); g.rect(g.L, 462, e - g.L + 8, 24, '#fff7ee'); for (let i = 0; i < 14; i++) { const x = e - 60 - i * 120; g.rect(x, 462, 60, 24, '#d43a3a'); g.poly([x + 4, 486, x + 56, 486, x + 56, 560, x + 30, 590 + Math.sin(t + i) * 4, x + 4, 560], '#f0a09a'); }
    const n = o.chain || 0; for (let i = 0; i < 3; i++) ant(g, e - 110 - i * 130, 462, 1.2, t + i, 1, { still: 1, hat: i === 0 && o.boss }); for (let i = 0; i < n; i++) if (o.t > i * .7) ant(g, e + 26 + Math.sin(t * 1.3) * i * 4, 500 + i * 62, .95, t + i, 1, { rot: Math.PI / 2, still: 1 }); if (o.fall) { const k = clamp((o.t - o.fall) / 2.4); theCrumb(g, e + 70 + k * 90, 420 + k * k * 620, .8, k * 7); } else if (o.crumb !== 0) theCrumb(g, e - 40 + Math.sin(t * 1.2) * 7, 424, .8, Math.sin(t * 1.2) * .1);
  },
};
