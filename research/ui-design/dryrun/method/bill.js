// Sets a short text the way a newspaper bill is set: every line is narrowed or widened until it fills the measure.
// Sizes come out as a share of the measure, so a set bill scales with its card and never needs setting twice.
const STOPS = [62, 80, 100, 125];
const LEAD = .92;
const seen = new Map();          // word -> width in em at each stop
const GAP = '\u00a0';          // measured like a word
let ruler;

/** Longest text that is set as a bill, and the longest single word one can hold. */
export const MAX_CHARS = 64, MAX_WORD = 22;
export const isShort = t => t.length <= MAX_CHARS && !t.includes('\n') && t.split(/\s+/).every(w => w.length <= MAX_WORD);

/** Measure all unseen words in one layout pass. Call with every text you are about to set. */
export function prepare(texts) {
  const words = [...new Set([GAP, ...texts.flatMap(t => t.split(/\s+/))])].filter(w => w && !seen.has(w));
  if (!words.length) return;
  if (!ruler) {
    ruler = document.createElement('div');
    ruler.setAttribute('aria-hidden', 'true');
    ruler.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;contain:strict;white-space:pre;font:800 100px/1 Archivo,sans-serif;letter-spacing:-.02em';
    document.body.append(ruler);
  }
  const spans = words.map(w => STOPS.map(s => {
    const el = document.createElement('span');
    el.textContent = w; el.style.cssText = `position:absolute;font-stretch:${s}%`;
    ruler.append(el);
    return el;
  }));
  words.forEach((w, i) => seen.set(w, spans[i].map(el => el.getBoundingClientRect().width / 100)));
  ruler.replaceChildren();
}
export const forget = () => seen.clear();   // the font arrived after a first measurement

const lineWidth = words => STOPS.map((_, s) => words.reduce((sum, w) => sum + seen.get(w)[s], seen.get(GAP)[s] * (words.length - 1)));

// Split words into k lines so that the widest line is as narrow as it can be.
function split(words, k) {
  const mid = words.map(w => seen.get(w)[1] + seen.get(GAP)[1]);
  let best = { max: Infinity };
  (function go(from, left, cuts, max) {
    if (max >= best.max) return;
    if (left === 1) {
      const last = mid.slice(from).reduce((a, b) => a + b, 0);
      if (Math.max(max, last) < best.max) best = { max: Math.max(max, last), cuts };
      return;
    }
    let sum = 0;
    for (let i = from; i <= words.length - left; i++) { sum += mid[i]; go(i + 1, left - 1, [...cuts, i + 1], Math.max(max, sum)); }
  })(0, k, [], 0);
  const cuts = [0, ...best.cuts, words.length];
  return cuts.slice(1).map((c, i) => words.slice(cuts[i], c));
}

// Which stretch makes this line `want` em wide.
function stretchFor(widths, want) {
  if (want <= widths[0]) return STOPS[0];
  for (let i = 1; i < STOPS.length; i++) if (want <= widths[i])
    return STOPS[i - 1] + (STOPS[i] - STOPS[i - 1]) * (want - widths[i - 1]) / (widths[i] - widths[i - 1]);
  return STOPS.at(-1);
}

/** @returns {{text:string,size:number,wdth:number}[]} size is a share of the measure; tall is the most height to use, same unit */
export function setBill(text, tall = .95, most = .5) {
  const words = text.trim().split(/\s+/), given = text.trim().split('\n').map(l => l.split(/\s+/));
  prepare([text]);
  let best;
  // A line break in the text is a decision, not a suggestion.
  for (let k = given.length; k <= Math.min(words.length, given.length > 1 ? given.length : 6); k++) {
    const goal = Math.min(most, tall / (k * LEAD));
    const lines = (given.length > 1 ? given : split(words, k)).map(ws => {
      const w = lineWidth(ws);
      const size = 1 / goal < w[0] ? 1 / w[0] : 1 / goal > w.at(-1) ? Math.min(1 / w.at(-1), goal * 1.35) : goal;
      return { text: ws.join(' '), size, wdth: stretchFor(w, 1 / size) };
    });
    const small = Math.min(...lines.map(l => l.size));
    if (!best || small > best.small * 1.04) best = { small, lines };
  }
  return best.lines;
}

/** Fill `el` with set lines. Text goes in as text; screen readers get the plain sentence. */
export function drawBill(el, text, tall, most) {
  el.classList.add('bill'); el.dir = 'auto';
  el.replaceChildren(...setBill(text, tall, most).map((l, i) => {
    const s = document.createElement('span');
    s.className = 'ln';
    s.textContent = (i ? ' ' : '') + l.text;
    s.style.cssText = `font-size:${(l.size * 99.6).toFixed(2)}cqi;font-stretch:${l.wdth.toFixed(1)}%;--i:${i}`;
    return s;
  }));
}
