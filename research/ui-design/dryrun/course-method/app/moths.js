// One drawing system for all moths. Wings are sampled curves, bands are the same curve pulled
// towards the wing root, so every pattern stays inside its wing without clipping.
const bez = (p, n = 16) => {
  const out = [];
  for (let i = 0; i + 3 < p.length; i += 3) for (let k = 0; k < n; k++) {
    const t = k / n, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    out.push([0, 1].map(a => w.reduce((s, v, j) => s + v * p[i + j][a], 0)));
  }
  return out;
};
const wing = (root, pts) => ({ root, pts: bez(pts) });
const SHAPES = {
  hawk: {
    f: wing([104, 62], [[103, 58], [126, 44], [160, 22], [193, 17], [197, 18], [196, 24], [192, 30], [176, 50], [160, 72], [146, 84], [130, 84], [114, 80], [103, 74]]),
    h: wing([104, 78], [[103, 72], [120, 78], [136, 82], [150, 86], [154, 98], [142, 114], [130, 120], [118, 118], [108, 104], [103, 94]]),
  },
  broad: {
    f: wing([104, 62], [[103, 56], [122, 36], [150, 22], [178, 20], [188, 22], [186, 34], [182, 46], [178, 66], [168, 82], [156, 92], [138, 90], [118, 84], [103, 76]]),
    h: wing([104, 80], [[103, 74], [124, 82], [146, 88], [158, 96], [166, 112], [152, 134], [134, 138], [118, 138], [108, 120], [103, 102]]),
  },
  round: {
    f: wing([104, 62], [[103, 56], [120, 30], [148, 14], [172, 16], [190, 20], [190, 44], [184, 60], [178, 78], [166, 88], [154, 92], [136, 92], [116, 86], [103, 76]]),
    h: wing([104, 80], [[103, 74], [126, 80], [156, 86], [166, 102], [170, 122], [152, 142], [134, 144], [116, 144], [106, 124], [103, 104]]),
  },
  tail: {
    f: wing([104, 62], [[103, 56], [122, 32], [152, 16], [184, 22], [190, 25], [184, 36], [178, 48], [172, 66], [160, 80], [148, 88], [132, 88], [116, 84], [103, 76]]),
    h: wing([104, 80], [[103, 74], [122, 80], [142, 86], [152, 94], [158, 110], [142, 118], [138, 130], [136, 142], [146, 152], [142, 157], [132, 158], [118, 128], [103, 104]]),
  },
};
const at = (w, t, s) => { const p = w.pts[Math.min(w.pts.length - 1, Math.round(t * (w.pts.length - 1)))]; return [w.root[0] + (p[0] - w.root[0]) * s, w.root[1] + (p[1] - w.root[1]) * s]; };
const n1 = v => v.toFixed(1);
const ring = (w, { s = 1, a = 0, f = 9, ph = 0, fill = 'none', line, sw = 1, o = 1 }) =>
  `<polygon points="${w.pts.map((p, i) => { const k = s + a * Math.sin(i / w.pts.length * Math.PI * 2 * f + ph); return n1(w.root[0] + (p[0] - w.root[0]) * k) + ',' + n1(w.root[1] + (p[1] - w.root[1]) * k); }).join(' ')}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${o < 1 ? ` opacity="${o}"` : ''}/>`;
const veins = (w, c, o = .3, sw = .7) => `<path d="${[.2, .3, .38, .46, .54, .62, .7].map(t => { const [x, y] = at(w, t, .97); return `M${w.root}Q${n1((w.root[0] + x) / 2)} ${n1((w.root[1] + y) / 2 - 3)} ${n1(x)} ${n1(y)}`; }).join('')}" stroke="${c}" stroke-width="${sw}" fill="none" opacity="${o}"/>`;
const spot = (w, t, s, r, cols) => { const [x, y] = at(w, t, s); return cols.map((c, i) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * (1 - i / cols.length))}" fill="${c}"/>`).join(''); };
const mark = (d, c, sw = 5) => `<path d="${d}" stroke="${c}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// each entry: shape, body colours, and wings(side) => [forewing marks, hindwing marks]; side is 1 right, -1 left
const K = {
  name: { sh: 'tail', b: ['#f1f0dc', '#c9d6a4'], w: (f, h) => [
    ring(f, { fill: '#7b3550' }) + ring(f, { s: .965, fill: '#bcd896' }) + ring(f, { s: .72, a: .01, line: '#8fb36c', sw: 1.4 }) + veins(f, '#5d7f45') + spot(f, .37, .62, 7.5, ['#7b3550', '#f3f3df', '#bcd896']),
    ring(h, { fill: '#a9ca82' }) + ring(h, { s: .955, fill: '#c6dfa2' }) + veins(h, '#5d7f45') + spot(h, .4, .55, 6.5, ['#7b3550', '#f3f3df', '#c6dfa2'])] },
  bracket: { sh: 'hawk', b: ['#e47fa6', '#8f8b45'], w: (f, h, s) => [
    ring(f, { fill: '#d9618f' }) + ring(f, { s: .95, a: .012, f: 7, fill: '#8f8d48' }) + ring(f, { s: .8, a: .012, f: 5, fill: '#e58bae' }) + ring(f, { s: .72, a: .01, f: 5, fill: '#a5a158' }) + ring(f, { s: .4, fill: '#87853f' }) + veins(f, '#4f4e22', .28)
      + (s < 0 ? mark('M164 33C150 41 146 52 149 66', '#fbf3e4', 5) : ''),
    ring(h, { fill: '#f0a5c0' }) + ring(h, { s: .9, a: .02, fill: '#dd6b97' }) + ring(h, { s: .55, a: .03, fill: '#2c2620' }) + veins(h, '#5a1f38')] },
  quote: { sh: 'broad', b: ['#6a4025', '#d9743a'], w: (f, h, s) => [
    ring(f, { fill: '#5b3520' }) + ring(f, { s: .95, a: .03, f: 6, fill: '#f1e4c6' }) + ring(f, { s: .82, a: .05, f: 5, fill: '#6a4025' }) + ring(f, { s: .5, a: .05, f: 4, fill: '#f1e4c6' }) + ring(f, { s: .38, a: .04, f: 4, fill: '#6a4025' })
      + (s < 0 ? '<g fill="#fff6dc"><path d="M150 44q8-1 7 8q-1 9-9 12q3-6 1-10q-5-1-5-5q0-5 6-5z"/><path d="M166 40q8-1 7 8q-1 9-9 12q3-6 1-10q-5-1-5-5q0-5 6-5z"/></g>' : ''),
    ring(h, { fill: '#f0a24c' }) + ring(h, { s: .95, fill: '#e0702f' }) + spot(h, .36, .74, 7, ['#25202a', '#3d4f86']) + spot(h, .54, .76, 6.5, ['#25202a', '#3d4f86']) + spot(h, .46, .42, 6, ['#25202a', '#3d4f86'])] },
  token: { sh: 'broad', b: ['#fbf8ec', '#f0c04a'], w: (f, h, s) => [
    ring(f, { fill: '#cfc9b2' }) + ring(f, { s: .97, fill: '#faf7ea' }) + veins(f, '#a39c84', .35)
      + [[.18, .5], [.24, .75], [.3, .55], [.34, .86], [.42, .68], [.5, .86], [.55, .55], [.62, .8], [.7, .62]].map(([t, q]) => spot(f, t, q, 2.6, ['#26241f'])).join('') + (s > 0 ? spot(f, .39, .46, 6.5, ['#d2497f']) : spot(f, .39, .46, 2.6, ['#26241f'])),
    ring(h, { fill: '#cfc9b2' }) + ring(h, { s: .97, fill: '#f4efdc' }) + veins(h, '#a39c84', .35) + spot(h, .36, .78, 2.6, ['#26241f']) + spot(h, .52, .8, 2.6, ['#26241f'])] },
  nofn: { sh: 'broad', b: ['#8d8f88', '#5f625e'], w: (f, h) => [
    ring(f, { fill: '#63675f' }) + ring(f, { s: .95, a: .02, f: 11, fill: '#a8aa9e' }) + ring(f, { s: .8, a: .03, f: 9, line: '#5b5f57', sw: 1.6 }) + ring(f, { s: .62, a: .03, f: 7, fill: '#8e9187' }) + ring(f, { s: .4, a: .03, f: 7, line: '#5b5f57', sw: 1.4 }) + veins(f, '#3d403a', .3),
    ring(h, { fill: '#c3c7bb' }) + ring(h, { s: .94, a: .015, fill: '#23262b' }) + mark('M132 98C126 106 126 116 131 124', '#8fb6e6', 6.5) + mark('M144 98C151 106 150 115 143 123', '#8fb6e6', 6.5)] },
  undef: { sh: 'hawk', b: ['#3a3126', '#d99a35'], w: (f, h) => [
    ring(f, { fill: '#8a5a24' }) + ring(f, { s: .93, fill: 'var(--glass,#f4f1e2)' }) + veins(f, '#6d4a22', .75, 1.1) + ring(f, { s: .5, line: '#8a5a24', sw: 1.2, o: .5 }),
    ring(h, { fill: '#8a5a24' }) + ring(h, { s: .91, fill: 'var(--glass,#f4f1e2)' }) + veins(h, '#6d4a22', .75, 1.1)] },
  const: { sh: 'broad', b: ['#1f1d22', '#2e2b31'], w: (f, h) => [
    ring(f, { fill: '#1f1d22' }) + ring(f, { s: .9, fill: '#c5283f' }) + ring(f, { s: .82, fill: '#26242a' }) + mark('M128 52L150 78', '#c5283f', 7) + mark('M150 38L170 62', '#c5283f', 7) + veins(f, '#000', .35),
    ring(h, { fill: '#1f1d22' }) + ring(h, { s: .92, fill: '#c5283f' }) + veins(h, '#4d0b18', .4)] },
  twice: { sh: 'round', b: ['#b98a78', '#7d5a55'], w: (f, h) => [
    ring(f, { fill: '#e9d3bd' }) + ring(f, { s: .94, fill: '#7a4f53' }) + ring(f, { s: .86, a: .025, f: 9, fill: '#c29a88' }) + ring(f, { s: .5, a: .03, f: 5, line: '#7a4f53', sw: 2 }) + veins(f, '#5d3a3e', .25) + spot(f, .3, .66, 9.5, ['#2b2023', '#e7c86e', '#2b2023', '#f7efe0']) + spot(f, .56, .66, 9.5, ['#2b2023', '#e7c86e', '#2b2023', '#f7efe0']),
    ring(h, { fill: '#e9d3bd' }) + ring(h, { s: .94, fill: '#7a4f53' }) + ring(h, { s: .84, a: .025, fill: '#d1ab95' }) + spot(h, .34, .6, 9, ['#2b2023', '#e7c86e', '#2b2023', '#f7efe0']) + spot(h, .56, .62, 9, ['#2b2023', '#e7c86e', '#2b2023', '#f7efe0'])] },
  loop: { sh: 'round', b: ['#e8b53b', '#c8862a'], w: (f, h) => [
    ring(f, { fill: '#b9702a' }) + ring(f, { s: .95, fill: '#efc14b' }) + ring(f, { s: .8, a: .012, f: 8, line: '#b9702a', sw: 1.6 }) + veins(f, '#8f5a1c', .3) + spot(f, .4, .56, 13, ['#b9702a', '#f6dc8c', '#b9702a', '#f6dc8c', '#6b3c18']),
    ring(h, { fill: '#b9702a' }) + ring(h, { s: .94, fill: '#e59b3a' }) + spot(h, .42, .55, 21, ['#23252f', '#5f83b5', '#23252f', '#8fb0d4', '#23252f', '#f4f1e4'])] },
  quiet: { sh: 'broad', b: ['#8c8069', '#6f6552'], w: (f, h) => [
    ring(f, { fill: '#5f5646' }) + [.95, .87, .79, .7, .61, .52, .43, .34].map((s, i) => ring(f, { s, a: .022, f: 8 + i % 3, ph: i * 1.3, fill: i % 2 ? '#857a63' : '#a3987e' })).join('') + veins(f, '#4c4435', .35),
    ring(h, { fill: '#6f6552' }) + [.94, .84, .74, .64, .5].map((s, i) => ring(h, { s, a: .02, f: 7, ph: i, fill: i % 2 ? '#9b9078' : '#b7ac92' })).join('') + veins(h, '#4c4435', .25)] },
  early: { sh: 'broad', b: ['#4c4a58', '#6b6472'], w: (f, h) => [
    ring(f, { fill: '#d9cfb8' }) + ring(f, { s: .94, a: .015, f: 9, fill: '#3b3a49' }) + ring(f, { s: .7, a: .03, f: 5, fill: '#d9cfb8' }) + ring(f, { s: .64, a: .03, f: 5, fill: '#54526a' }) + ring(f, { s: .4, a: .02, fill: '#3b3a49' }) + veins(f, '#17161f', .3) + '<path d="M158 36a9 9 0 1 0 5 15a7.4 7.4 0 0 1-5-15z" fill="#f3e6b8"/>',
    ring(h, { fill: '#d9cfb8' }) + ring(h, { s: .93, fill: '#6d6a80' }) + ring(h, { s: .7, a: .02, line: '#d9cfb8', sw: 2 }) + veins(h, '#17161f', .25)] },
  mixed: { sh: 'broad', b: ['#e9dcbf', '#a99a78'], w: (f, h, s) => { const [a, b, c] = s < 0 ? ['#1e6a68', '#3f9c93', '#cfeadd'] : ['#a3541f', '#dd8a3b', '#fbe3b4']; return [
    ring(f, { fill: a }) + ring(f, { s: .94, a: .02, f: s < 0 ? 5 : 12, fill: b }) + ring(f, { s: .72, a: .025, f: s < 0 ? 4 : 12, fill: c }) + ring(f, { s: .62, a: .025, f: s < 0 ? 4 : 12, fill: b }) + veins(f, a, .5) + spot(f, .4, .8, 4, [a]),
    ring(h, { fill: a }) + ring(h, { s: .92, a: .02, f: s < 0 ? 5 : 10, fill: b }) + ring(h, { s: .55, fill: c }) + veins(h, a, .4)]; } },
};
export const mothIds = Object.keys(K);

const cache = {};
function inner(id) {
  if (cache[id]) return cache[id];
  const k = K[id], s = SHAPES[k.sh], r = rnd(id.length * 977 + id.charCodeAt(0));
  const side = d => { const [f, h] = k.w(s.f, s.h, d); return `<g class="hw">${h}</g><g class="fw">${f}</g>`; };
  let fur = '', seg = '', ant = '';
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 5 + r() * 4, x = 100 + Math.cos(a) * d * .95, y = 65 + Math.sin(a) * d * 1.5; fur += `M${n1(x)} ${n1(y)}l${n1(Math.cos(a) * 3.4)} ${n1(Math.sin(a) * 2.4 + 2)}`; }
  for (let i = 0; i < 6; i++) seg += `<path d="M${n1(94.6 + i * .7)} ${84 + i * 6}q${n1(5.4 - i * .7)} 3.4 ${n1(10.8 - i * 1.4)} 0" stroke="${k.b[0]}" stroke-width="1.6" fill="none" opacity=".75"/>`;
  for (let i = 0; i < 9; i++) { const t = i / 9, x = 103 + 24 * t, y = 48 - 26 * t + 8 * t * t; ant += `M${n1(x)} ${n1(y)}l${n1(5 - 3.4 * t)} ${n1(.6 + t)}M${n1(x)} ${n1(y)}l${n1(-1.4 + t)} ${n1(-5 + 3 * t)}`; }
  const antenna = `<path d="M102 50C108 42 116 34 127 30${ant}" stroke="${id === 'const' ? '#3a3740' : k.b[1]}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  return cache[id] = `<g class="ant">${antenna}<g transform="matrix(-1 0 0 1 200 0)">${antenna}</g></g><g class="wl"><g transform="matrix(-1 0 0 1 200 0)">${side(-1)}</g></g><g class="wr">${side(1)}</g>`
    + `<path d="M94 74C93 96 96 116 100 124C104 116 107 96 106 74Z" fill="${k.b[1]}"/>${seg}<ellipse cx="100" cy="66" rx="8.6" ry="13" fill="${k.b[0]}"/><path d="${fur}" stroke="${k.b[0]}" stroke-width="1.5" stroke-linecap="round"/><path d="${fur}" stroke="#000" stroke-width=".5" stroke-linecap="round" opacity=".22"/><circle cx="100" cy="51" r="5" fill="${k.b[1]}"/><circle cx="96.4" cy="49" r="1.7" fill="#1a1712"/><circle cx="103.6" cy="49" r="1.7" fill="#1a1712"/>`;
}
/** SVG of a moth. Decorative by default: the name always stands next to it as text. */
export const moth = (id, cls = '') => `<svg class="moth ${cls}" viewBox="0 8 200 154" aria-hidden="true" focusable="false">${inner(K[id] ? id : 'quiet')}</svg>`;
