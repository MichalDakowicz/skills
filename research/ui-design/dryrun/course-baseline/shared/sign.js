// A flip-dot board: 96 x 19 discs, drawn on a canvas.
export const COLS = 96, ROWS = 19;

// Classic 5x7 font, one byte per column, top pixel in the lowest bit. Characters 32 to 126.
const HEX =
  "0000000000|00005f0000|0007000700|147f147f14|242a7f2a12|2313086462|3649562050|0000070000|001c224100|0041221c00|" +
  "2a1c7f1c2a|08083e0808|0050300000|0808080808|0060600000|2010080402|3e5149453e|00427f4000|4261514946|2141454b31|" +
  "1814127f10|2745454539|3c4a494930|0171090503|3649494936|064949291e|0036360000|0056360000|0814224100|1414141414|" +
  "0041221408|0201510906|324979413e|7e1111117e|7f49494936|3e41414122|7f4141413e|7f49494941|7f09090901|3e4149497a|" +
  "7f0808087f|00417f4100|2040413f01|7f08142241|7f40404040|7f020c027f|7f0408107f|3e4141413e|7f09090906|3e4151215e|" +
  "7f09192946|4649494931|01017f0101|3f4040403f|1f2040201f|3f4038403f|6314081463|0708700807|6151494543|007f414100|" +
  "0204081020|0041417f00|0402010204|4040404040|0001020400|2054545478|7f48444438|3844444428|384444487f|3854545418|" +
  "087e090102|0c5252523e|7f08040478|00447d4000|2040443d00|7f10284400|00417f4000|7c04780478|7c08040478|3844444438|" +
  "7c14141408|081414187c|7c08040408|4854545424|043f444020|3c4040207c|1c2040201c|3c4030403c|4428102844|0c5050503c|" +
  "4464544c44|0008364100|00007f0000|0041360800|0201020402";
const GLYPHS = HEX.split("|").map((h) => {
  const cols = h.match(/../g).map((b) => parseInt(b, 16));
  while (cols.length > 1 && !cols[0]) cols.shift();
  while (cols.length > 1 && !cols.at(-1)) cols.pop();
  return cols;
});
GLYPHS[0] = [0, 0, 0];
// letters that reach below the line, two rows deeper than the classic font
for (const [ch, cols] of Object.entries({ g: [0x38, 0x144, 0x144, 0x144, 0xfc], j: [0x100, 0x100, 0xfd], p: [0x1fc, 0x44, 0x44, 0x44, 0x38], q: [0x38, 0x44, 0x44, 0x44, 0x1fc], y: [0x3c, 0x140, 0x140, 0x140, 0xfc], ",": [0x100, 0xe0], ":": [0x6c, 0x6c] })) GLYPHS[ch.charCodeAt(0) - 32] = cols;
const BOX = [0x7f, 0x41, 0x41, 0x7f]; // anything the board has no shape for

function columns(text) {
  const plain = text.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l").replace(/Ł/g, "L").replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  return [...plain].flatMap((ch, i) => [...(i ? [0] : []), ...(GLYPHS[ch.codePointAt(0) - 32] || BOX)]);
}
const bitmap = (cols) => Array.from({ length: 9 }, (_, y) => cols.map((c) => (c >> y) & 1));

// Doubles a bitmap and rounds the diagonals (the Scale2x rule).
function double(src) {
  const at = (y, x) => src[y]?.[x] ?? 0;
  return src.flatMap((row, y) => {
    const top = [], bottom = [];
    row.forEach((p, x) => {
      const u = at(y - 1, x), d = at(y + 1, x), l = at(y, x - 1), r = at(y, x + 1);
      const mix = u !== d && l !== r;
      top.push(mix && l === u ? l : p, mix && u === r ? r : p);
      bottom.push(mix && l === d ? l : p, mix && d === r ? r : p);
    });
    return [top, bottom];
  });
}

function layout(text) {
  const grid = new Uint8Array(COLS * ROWS);
  const put = (rows, top) => {
    const left = Math.max(0, Math.floor((COLS - rows[0].length) / 2));
    rows.forEach((row, y) => row.forEach((on, x) => { if (on && left + x < COLS && top + y < ROWS) grid[(top + y) * COLS + left + x] = 1; }));
  };
  const line = text.replace(/\s+/g, " ").trim();
  if (!line) return grid;
  const one = columns(line);
  if (one.length * 2 <= COLS) put(double(bitmap(one)), 2);
  else if (one.length <= COLS) put(bitmap(one), 6);
  else {
    // two lines, broken at the last space that fits
    const words = line.split(" ");
    let first = words.shift();
    while (words.length && columns(first + " " + words[0]).length <= COLS) first += " " + words.shift();
    put(bitmap(columns(first)), 1);
    if (words.length) put(bitmap(columns(words.join(" "))), 11);
  }
  return grid;
}

export class Sign {
  constructor(host) {
    this.canvas = document.createElement("canvas");
    host.classList.add("sign");
    host.setAttribute("role", "img");
    host.append(this.canvas);
    this.host = host;
    this.grid = new Uint8Array(COLS * ROWS);
    this.from = this.grid;
    this.start = 0;
    this.playing = 0;
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    this.jitter = Float32Array.from({ length: COLS * ROWS }, (_, i) => (i % COLS) * 2.4 + Math.random() * 40);
    this.label("");
    new ResizeObserver(() => this.resize()).observe(this.canvas);
  }
  label(text) {
    this.text = text;
    this.host.setAttribute("aria-label", text ? `Bus sign showing: ${text}` : "Bus sign, empty");
  }
  resize() {
    const w = Math.round(this.canvas.clientWidth * devicePixelRatio);
    if (!w) return;
    this.pitch = w / COLS;
    this.canvas.width = w;
    this.canvas.height = Math.round(this.pitch * ROWS);
    this.animate();
  }
  set(text) {
    this.playing++;
    this.flip(String(text));
  }
  flip(text) {
    this.label(text);
    this.from = this.grid;
    this.grid = layout(text);
    this.start = performance.now();
    this.animate();
  }
  animate() {
    cancelAnimationFrame(this.raf);
    if (this.draw(performance.now())) this.raf = requestAnimationFrame(() => this.animate());
  }
  // Shows several texts one after another. A newer call wins.
  async play(texts) {
    const mine = ++this.playing;
    const hold = Math.min(1000, Math.max(260, 7000 / texts.length));
    for (const [i, text] of texts.entries()) {
      if (i) await new Promise((r) => setTimeout(r, hold));
      if (mine !== this.playing) return;
      this.flip(text);
    }
  }
  draw(now) {
    if (!this.pitch) return false;
    const c = this.canvas.getContext("2d"), p = this.pitch, r = p * 0.43;
    c.fillStyle = "#131512";
    c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const t = this.calm.matches ? 1e9 : now - this.start;
    let busy = false;
    const on = new Path2D(), off = new Path2D();
    for (let i = 0; i < this.grid.length; i++) {
      let lit = this.grid[i], thin = 1;
      if (this.from[i] !== lit) {
        const k = Math.min(1, Math.max(0, (t - this.jitter[i]) / 150));
        if (k < 1) busy = true;
        if (k < 0.5) lit = this.from[i];
        thin = Math.max(0.12, Math.abs(Math.cos(Math.PI * k)));
      }
      const x = ((i % COLS) + 0.5) * p, y = (Math.floor(i / COLS) + 0.5) * p, path = lit ? on : off;
      path.moveTo(x + r * Math.SQRT1_2, y + r * Math.SQRT1_2);
      path.ellipse(x, y, r, r * thin, Math.PI / 4, 0, 7);
    }
    c.fillStyle = "#2c2f2a"; c.fill(off);
    c.fillStyle = "#f0ea3a"; c.fill(on);
    return busy;
  }
}
