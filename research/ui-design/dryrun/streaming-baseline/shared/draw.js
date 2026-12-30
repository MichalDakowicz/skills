// Drawing kit for every film. The frame is always 900 units high; x = 0 is the middle,
// and the width follows the canvas, so one scene fills a wide player, a tall poster or a phone.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const wob = (t, seed = 0) => Math.sin(t * 1.3 + seed) * .6 + Math.sin(t * 2.7 + seed * 2.1) * .4;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join('');
};
export const alpha = (h, a) => `rgba(${hex(h)},${clamp(a)})`;

let grainTile;
function grain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement('canvas');
  grainTile.width = grainTile.height = 256;
  const c = grainTile.getContext('2d'), d = c.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = hash(i * .37) > .5 ? 255 : 0;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = hash(i * 1.91) * 26;
  }
  c.putImageData(d, 0, 0);
  return grainTile;
}

const discs = {};
function disc(col) {
  if (discs[col]) return discs[col];
  const d = discs[col] = document.createElement('canvas'); d.width = d.height = 256;
  const c = d.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, col); g.addColorStop(.4, alpha(col, .38)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  return d;
}

export class Frame {
  constructor(c, w, h) { this.c = c; this.pw = w; this.ph = h; this.W = 900 * w / h; this.L = -this.W / 2; this.R = this.W / 2; }
  x(f) { return f * this.W / 2; }
  begin() { const s = this.ph / 900; this.c.setTransform(s, 0, 0, s, this.pw / 2, 0); this.c.lineCap = this.c.lineJoin = 'round'; }
  grain(t = 0) {
    const c = this.c; c.save(); c.setTransform(1, 0, 0, 1, -hash(Math.floor(t * 8)) * 200, -hash(Math.floor(t * 8) + 5) * 200);
    c.fillStyle = c.createPattern(grain(), 'repeat'); c.globalAlpha = .36; c.fillRect(0, 0, this.pw + 256, this.ph + 256); c.restore();
  }
  sky(...stops) {
    const gr = this.c.createLinearGradient(0, 0, 0, 900);
    stops.forEach((s, i) => (Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / Math.max(1, stops.length - 1), s)));
    this.c.fillStyle = gr; this.c.fillRect(this.L - 5, -300, this.W + 10, 1210);
  }
  at(x, y, s, r, fn) {
    const c = this.c; c.save(); c.translate(x, y); if (r) c.rotate(r);
    if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s);
    fn(); c.restore();
  }
  fade(a, fn) { const c = this.c, p = c.globalAlpha; c.globalAlpha = p * clamp(a); fn(); c.globalAlpha = p; }
  clip(fn, inner) { const c = this.c; c.save(); c.beginPath(); fn(c); c.clip(); inner(); c.restore(); }
  rect(x, y, w, h, f, r = 0) { const c = this.c; c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  circ(x, y, r, f) { const c = this.c; c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
  ring(x, y, r, col, w, a0 = 0, a1 = TAU) { const c = this.c; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, Math.max(0, r), a0, a1); c.stroke(); }
  ell(x, y, rx, ry, f, rot = 0) { const c = this.c; c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); c.fill(); }
  poly(p, f) { const c = this.c; c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
  // Closed smooth shape through the midpoints of its corners.
  blob(p, f) {
    const c = this.c, n = p.length / 2, m = (i) => [(p[2 * (i % n)] + p[2 * ((i + 1) % n)]) / 2, (p[2 * (i % n) + 1] + p[2 * ((i + 1) % n) + 1]) / 2];
    c.fillStyle = f; c.beginPath(); c.moveTo(...m(n - 1));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(p[2 * i], p[2 * i + 1], ...m(i));
    c.closePath(); c.fill();
  }
  line(p, col, w = 4, smooth = false) {
    const c = this.c; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]);
    if (!smooth || p.length < 6) for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    else {
      for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
      c.lineTo(p[p.length - 2], p[p.length - 1]);
    }
    c.stroke();
  }
  ridgeY(x, y, amp, len, seed) { return y - amp * (.6 * Math.sin(x / len + seed * 7) + .3 * Math.sin(x / len * 2.3 + seed * 13) + .1 * Math.sin(x / len * 5.1 + seed * 3)); }
  ridge(y, amp, len, seed, f, dx = 0, base = 905) {
    const c = this.c; c.fillStyle = f; c.beginPath(); c.moveTo(this.L - 10, base);
    for (let x = this.L - 10; x <= this.R + 20; x += 14) c.lineTo(x, this.ridgeY(x + dx, y, amp, len, seed));
    c.lineTo(this.R + 20, base); c.fill();
  }
  waves(y0, n, gap, from, to, t, amp = 16, len = 74) {
    const c = this.c;
    for (let i = 0; i < n; i++) {
      const k = n > 1 ? i / (n - 1) : 0, a = amp * (.5 + k), l = len * (.6 + k * .8), y = y0 + i * gap * (.7 + k * .6);
      const dx = t * (12 + 22 * k) * (i % 2 ? 1 : -1) + i * 37, bob = Math.sin(t * .9 + i) * 5;
      c.fillStyle = mix(from, to, k); c.beginPath(); c.moveTo(this.L - 20, 905);
      for (let x = this.L - 20; x <= this.R + 24; x += 8) c.lineTo(x, y + bob - Math.abs(Math.sin((x + dx) / l)) * a);
      c.lineTo(this.R + 24, 905); c.fill();
    }
  }
  glow(x, y, r, col, a = 1) { // one soft disc per colour, reused: gradients are the dearest thing in these scenes
    const c = this.c, p = c.globalAlpha; c.globalAlpha = p * clamp(a); c.drawImage(disc(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = p;
  }
  text(s, x, y, size, font, col, align = 'center', weight = '') {
    const c = this.c; c.font = `${weight} ${size}px "${font}"`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y);
  }
  rain(t, col, n = 90, slant = .18, len = 46) {
    const c = this.c; c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < n; i++) {
      const sp = 900 + hash(i) * 500, y = (hash(i + 50) * 1000 + t * sp) % 1000 - 50, x = this.L - 100 + hash(i + 99) * (this.W + 300) - y * slant;
      c.moveTo(x, y); c.lineTo(x - len * slant, y + len);
    }
    c.stroke();
  }
  stars(n, t, col = '#fff6dc', ymax = 600) {
    for (let i = 0; i < n; i++) this.fade(.35 + .65 * Math.abs(Math.sin(t * .6 + i * 2)), () => this.circ(this.L + hash(i * 3) * this.W, hash(i * 3 + 1) * ymax, .8 + hash(i * 3 + 2) * 2.4, col));
  }

  // A paper person, about 200 units high, standing on (x, y).
  person(x, y, s, o = {}) {
    const { coat = '#c33', skin = '#e9b48c', legs = '#1c2a33', hat, hatC = '#222', walk = null, face = 1, arm = .2, arm2 = null, hair, beard, scarf, sit, hold, look = 0, trim } = o;
    this.at(x, y, [s * face, s], 0, () => {
      const sw = walk == null ? 0 : Math.sin(walk) * 24, bob = walk == null ? 0 : -Math.abs(Math.cos(walk)) * 5;
      if (!sit) {
        this.line([-9, -72 + bob, -11 - sw, -5], legs, 17); this.line([9, -72 + bob, 11 + sw, -5], mix(legs, '#000000', .25), 17);
        this.line([-13 - sw, -4, -sw, -4], '#14181b', 12); this.line([9 + sw, -4, 24 + sw, -4], '#14181b', 12);
      }
      this.at(0, bob, 1, 0, () => {
        const A = (a, c2) => { const hx = Math.sin(a) * 62, hy = -132 + Math.cos(a) * 62; this.line([0, -132, hx, hy], c2, 21); this.circ(hx + Math.sin(a) * 9, hy + Math.cos(a) * 9, 10, skin); return [hx, hy]; };
        if (arm2 != null) A(arm2, mix(coat, '#000000', .3));
        this.blob([-20, -164, 20, -164, 32, -128, 46, -44, 0, -36, -46, -44, -32, -128], coat);
        if (trim) for (let i = 0; i < 3; i++) this.circ(12, -122 + i * 26, 4, trim);
        this.at(3, -166, 1, look, () => {
          if (hair) this.ell(-6, -22, 28, 27, hair);
          this.circ(0, -16, 25, skin); this.circ(24, -14, 7, skin); this.circ(11, -20, 3.2, '#1a1a1a');
          if (beard) this.blob([-16, -8, 24, -8, 22, 14, 4, 30, -16, 14], beard);
          if (hair) this.blob([-28, -30, -10, -46, 18, -42, 20, -30, -6, -28, -22, -6], hair);
          if (hat === 'cap') { this.blob([-28, -26, -24, -48, 14, -52, 26, -26], hatC); this.line([12, -27, 38, -25], hatC, 7); }
          if (hat === 'bowler') { this.blob([-24, -28, -24, -64, 24, -64, 24, -28], hatC); this.line([-34, -29, 34, -29], hatC, 8); }
          if (hat === 'wool') { this.blob([-29, -22, -26, -58, 24, -58, 27, -22], hatC); this.line([-24, -27, 24, -27], mix(hatC, '#ffffff', .3), 12); this.circ(0, -56, 9, mix(hatC, '#ffffff', .3)); }
          if (hat === 'sou') { this.blob([-26, -26, -20, -56, 20, -56, 26, -26], hatC); this.poly([-48, -14, -24, -34, 26, -34, 36, -24], hatC); }
          if (hat === 'sun') { this.ell(0, -30, 48, 9, hatC); this.blob([-22, -30, -20, -56, 20, -56, 22, -30], hatC); }
        });
        if (scarf) this.line([-18, -158, 0, -152, 20, -158], scarf, 14, true);
        const h = A(arm, mix(coat, '#000000', .14)); if (hold) hold(h[0] + Math.sin(arm) * 12, h[1] + Math.cos(arm) * 12);
      });
    });
  }
}
