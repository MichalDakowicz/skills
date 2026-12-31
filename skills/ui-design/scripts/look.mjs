#!/usr/bin/env node
// Usage: node look.mjs <url> <outDir> [--steps file.mjs]
// Pictures at five widths, light and dark, one contact sheet, and three measurements.
// The steps file prepares the page before each picture (sign in, open a dialog, press the theme switch):
//   export default async (page, { width, theme }) => { ... }
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [url, out, flag, stepsFile] = process.argv.slice(2);
const stop = (message) => { console.error(message); process.exit(2); };
if (!url || !out || (flag && (flag !== '--steps' || !stepsFile))) stop('Usage: node look.mjs <url> <outDir> [--steps file.mjs]');

const SIZES = [[390, 844], [768, 1024], [1440, 900], [1920, 1080], [2560, 1440]];
const OVERFLOW_ONLY = [320, 390, 900, 1024]; // measured in a plain window: a phone view zooms out and hides overflow
const THEMES = ['light', 'dark'];
const MAX_HEIGHT = 12000; // shortcut: longer pages are cut, Chromium pictures break near 16000 px; take parts if it matters

const require = createRequire(path.join(process.cwd(), 'x.js')); // the project's own Playwright, or NODE_PATH
let chromium;
for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
  try { ({ chromium } = require(name)); break; } catch { /* try the next name */ }
}
if (!chromium) stop('Playwright not found here. Outside the project run: npm i playwright && npx playwright install chromium, then start this script with NODE_PATH set to that node_modules folder.');
let browser;
for (const channel of [undefined, 'chrome', 'msedge']) {
  // no sound on the user's computer; no subpixel text, its coloured fringes would count as hues
  try { browser = await chromium.launch({ channel, args: ['--mute-audio', '--disable-lcd-text'] }); break; } catch { /* try the next browser */ }
}
if (!browser) stop('No Chromium found. Run: npx playwright install chromium');

const steps = stepsFile && (await import(pathToFileURL(path.resolve(stepsFile)))).default;
fs.mkdirSync(out, { recursive: true });

// Runs in the page before its own scripts. lookInner: areas that scroll inside the page, the largest first.
// What is behind an open modal dialog or inert is out of play, and what lies under an open popover cannot be judged. shortcut: a dialog without showModal() is not recognised, its page is still listed
function helpers() {
  globalThis.lookBehind = (el) => {
    const modal = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('dialog:modal') || null;
    const off = el.closest('[inert]');
    return (!!modal && !modal.contains(el)) || (!!off && !off.contains(modal));
  };
  globalThis.lookUnder = (el, r) => [...document.querySelectorAll(':popover-open')].some((p) => {
    if (p.contains(el)) return false;
    const q = p.getBoundingClientRect(), left = Math.max(q.left, r.left), right = Math.min(q.right, r.right), top = Math.max(q.top, r.top), bottom = Math.min(q.bottom, r.bottom);
    if (right <= left || bottom <= top) return false;
    const e = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    return !e || p.contains(e); // otherwise the popover is the lower one, or an empty layer that lets clicks through
  });
  globalThis.lookName = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join(''));
  globalThis.lookHidden = (e) => e.scrollHeight - e.clientHeight;
  globalThis.lookInner = () => [...document.querySelectorAll('body, body *')].filter((e) => {
    if (lookHidden(e) <= 1 || e.clientHeight <= 1 || e.matches('textarea, select') || !/auto|scroll/.test(getComputedStyle(e).overflowY)) return false;
    if (e === document.body && getComputedStyle(document.documentElement).overflowY === 'visible') return false; // that is the page itself
    return e.checkVisibility({ visibilityProperty: true }) && !lookBehind(e);
  }).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
}

// An app whose body is as high as the window scrolls inside: its picture would end at the first screen. A taller window lets
// that area grow the way the layout means it. Afterwards, what is still hidden is a finding, so no gap is silent.
async function openInner(page, width, height, where) {
  const area = await page.evaluateHandle(() => {
    const e = lookInner()[0], s = document.scrollingElement || document.documentElement;
    // a page that scrolls more than its area is no such app, and its 100vh parts must stay as they are
    return e && (document.querySelector('dialog:modal') || lookHidden(e) > lookHidden(s)) ? e : null;
  });
  const read = () => area.evaluate((e) => e && { hidden: lookHidden(e), content: e.scrollHeight });
  const first = await read();
  let tall = height;
  for (let now = first, i = 0; now && now.hidden > 1 && tall < MAX_HEIGHT && i < 12; i++) { // more than once for max-height: 80vh
    tall = Math.min(MAX_HEIGHT, Math.ceil(tall + now.hidden));
    await page.setViewportSize({ width, height: tall });
    await page.waitForTimeout(100);
    const next = await read();
    // shortcut: a fixed height, or content that grows with the window (100vh inside, endless lists), is only reported; take parts if it matters
    if (next.hidden >= now.hidden || next.content > first.content + 20) { await page.setViewportSize({ width, height }); break; }
    now = next;
  }
  await page.waitForTimeout(100);
  for (const { what, hidden } of await page.evaluate(() => lookInner().map((e) => ({ what: lookName(e), hidden: lookHidden(e) }))))
    note('not checked, hidden in a scroll area', what, where, `${hidden} px`, hidden);
}

// Runs in the page. Hit areas are walked with elementFromPoint, so padding added with ::before counts.
function findTargets() {
  const name = (e) => (e.getAttribute('aria-label') || e.innerText || e.placeholder || e.title || e.outerHTML.slice(0, 50)).trim().replace(/\s+/g, ' ').slice(0, 40);
  const small = [], covered = [];
  const all = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=switch],[role=tab],[role=menuitem],[role=slider]';
  for (const el of document.querySelectorAll(all)) {
    if (el.disabled || !el.checkVisibility({ visibilityProperty: true }) || lookBehind(el)) continue;
    const labels = [...(el.labels || [])];
    const box = (e) => [...e.getClientRects()].sort((a, b) => b.width * b.height - a.width * a.height)[0] || e.getBoundingClientRect();
    let at = el;
    if (box(el).width <= 1 || box(el).height <= 1) at = labels[0]; // a hidden input behind a drawn control
    if (!at) continue;
    // A link inside a sentence is exempt from the size rule.
    if (el.matches('a') && getComputedStyle(el).display === 'inline' && el.parentElement.innerText.trim().length > el.innerText.trim().length + 3) continue;
    at.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    if (lookUnder(el, box(at))) continue;
    const r = box(at), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const hit = (px, py) => { const e = document.elementFromPoint(px, py); return !!e && (el.contains(e) || labels.some((l) => l.contains(e))); };
    if (!hit(x, y)) {
      const top = document.elementFromPoint(x, y);
      if (top && !top.contains(el)) covered.push(name(el)); // null or a parent: parked outside or scrolled away
      continue;
    }
    const reach = (dx, dy) => { let n = 0; while (n < 24 && hit(x + dx * (n + 1), y + dy * (n + 1))) n++; return n; };
    const w = reach(-1, 0) + reach(1, 0) + 1, h = reach(0, -1) + reach(0, 1) + 1;
    if (w < 24 || h < 24) small.push({ name: name(el), size: `${w}x${h}${w > 48 || h > 48 ? '+' : ''}` });
  }
  scrollTo({ top: 0, behavior: 'instant' });
  return { small, covered };
}

function findOverflow(width) {
  const extra = document.documentElement.scrollWidth - width;
  if (extra < 1) return null;
  const wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > width + 1)
    .sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0];
  return { extra, by: wide ? lookName(wide) : '?' };
}

// Runs in the page. Every piece of text with its colour (any CSS colour format) and its boxes.
function findText() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const list = [];
  const clippedAway = (p) => { // hidden for the eye and left for screen readers
    const s = getComputedStyle(p), [t, r, b, l] = (s.clip.match(/-?[\d.]+px|auto/g) || []).map(parseFloat);
    if (/^inset\((50|100)%( round .*)?\)$/.test(s.clipPath) || (/absolute|fixed/.test(s.position) && (r - l <= 1 || b - t <= 1))) return true;
    const q = p.getBoundingClientRect();
    return p !== document.body && p !== document.documentElement && s.overflow !== 'visible' && s.display !== 'inline' && (q.width <= 1 || q.height <= 1);
  };
  const add = (el, text, rects, color) => {
    const s = getComputedStyle(el), size = parseFloat(s.fontSize);
    if (el.closest(':disabled,[aria-disabled=true]') || !el.checkVisibility({ visibilityProperty: true }) || lookBehind(el)) return;
    let [r, g, b, a] = rgba(color); a /= 255;
    for (let p = el; p; p = p.parentElement) {
      if (clippedAway(p)) return;
      a *= +getComputedStyle(p).opacity;
    }
    if (a < 0.05) return; // hidden on purpose, or painted with a background picture
    const boxes = [...rects].filter((q) => !lookUnder(el, q)).map((q) => [q.left + scrollX, q.top + scrollY, q.width, q.height].map(Math.round)).filter((q) => q[2] > 1 && q[3] > 1);
    if (boxes.length) list.push({ text: text.trim().replace(/\s+/g, ' ').slice(0, 40), boxes, rgb: [r, g, b], a, need: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5 });
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement;
    if (!n.data.trim() || el.closest('script,style,noscript,template,option')) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const s = getComputedStyle(el);
    add(el, n.data, range.getClientRects(), el.ownerSVGElement ? s.fill : s.webkitTextFillColor);
  }
  for (const el of document.querySelectorAll('input,textarea')) {
    if (/^(checkbox|radio|range|color|file|hidden|image)$/.test(el.type) || !(el.value || el.placeholder)) continue;
    add(el, el.value || el.placeholder, [el.getBoundingClientRect()], getComputedStyle(el, el.value ? null : '::placeholder').color);
  }
  return list;
}

// Runs in a blank page. One picture has all text in magenta, one has none: where they differ are the letters,
// even letters that vanish into their ground. The picture without text shows what lies behind those pixels.
async function measure({ marked, without, items }) {
  const load = async (b64) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g;
  };
  const [A, B] = [await load(marked), await load(without)];
  const lum = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const bad = [];
  for (const t of items) {
    const letters = [];
    for (let [x, y, w, h] of t.boxes) {
      const right = Math.min(x + w, A.canvas.width), bottom = Math.min(y + h, A.canvas.height); // off the picture is not moved onto it
      x = Math.max(0, x); y = Math.max(0, y); w = right - x; h = bottom - y;
      if (w < 1 || h < 1) continue;
      const a = A.getImageData(x, y, w, h).data, b = B.getImageData(x, y, w, h).data;
      for (let i = 0; i < a.length; i += 4) {
        if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) < 60) continue;
        const back = [b[i], b[i + 1], b[i + 2]], front = t.rgb.map((v, k) => v * t.a + back[k] * (1 - t.a));
        const [hi, lo] = [lum(front), lum(back)].sort((p, q) => q - p);
        letters.push((hi + 0.05) / (lo + 0.05));
      }
    }
    if (!letters.length) continue; // covered or cut off
    const worst = letters.sort((p, q) => p - q)[Math.floor(letters.length * 0.05)]; // 5th percentile, one stray pixel is no finding
    if (worst < t.need - 0.05) bad.push({ text: t.text, ratio: +worst.toFixed(1), need: t.need });
  }
  return bad;
}

// Runs in a blank page. Share of strongly coloured pixels and the hues above 1 % of the area, pictures left out.
// OKLCH chroma: from .045 a pixel has a hue; light ones are strong from there, dark ones from .1.
async function countColour({ b64, skip }) {
  const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
  const g = new OffscreenCanvas(im.width, im.height).getContext('2d'); g.drawImage(im, 0, 0);
  for (const box of skip) g.clearRect(...box);
  const d = g.getImageData(0, 0, im.width, im.height).data, bins = Array(36).fill(0), hues = [];
  const lin = Array.from({ length: 256 }, (_, v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  let all = 0, strong = 0;
  for (let y = 0; y < im.height; y += 3) for (let x = 0; x < im.width; x += 3) {
    const i = (y * im.width + x) * 4; if (!d[i + 3]) continue;
    const [r, gr, b] = [lin[d[i]], lin[d[i + 1]], lin[d[i + 2]]]; all++;
    const l = Math.cbrt(0.4122 * r + 0.5363 * gr + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * gr + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * gr + 0.63 * b);
    const L = 0.2105 * l + 0.7936 * m - 0.0041 * s, A = 1.978 * l - 2.4286 * m + 0.4506 * s, B = 0.0259 * l + 0.7828 * m - 0.8087 * s, C = Math.hypot(A, B);
    if (C < 0.045) continue;
    bins[Math.floor((Math.atan2(B, A) * 18 / Math.PI + 36) % 36)]++;
    if (L > 0.6 || C > 0.1) strong++;
  }
  for (; all;) { // no pixel left when pictures cover the page. The fullest bin with its neighbours, about 50 degrees, is one hue
    const top = bins.indexOf(Math.max(...bins)), near = [-2, -1, 0, 1, 2].map((k) => (top + k + 36) % 36);
    if (near.reduce((n, k) => n + bins[k], 0) < all / 100) break;
    hues.push(top * 10 + 5); for (const k of near) bins[k] = 0;
  }
  return { strong: Math.round(strong / (all || 1) * 100), hues };
}

const found = new Map(); // one line per finding, with every size where it shows
const note = (kind, what, where, detail, badness) => {
  const key = kind + what, old = found.get(key);
  if (!old) found.set(key, { kind, what, detail, badness, where: [where] });
  else { old.where.push(where); if (badness > old.badness) Object.assign(old, { detail, badness }); }
};
const open = async (width, height, theme, touch, where) => {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce', hasTouch: touch, isMobile: touch, bypassCSP: true });
  await context.addInitScript(helpers);
  const page = await context.newPage();
  page.on('pageerror', (e) => note('script error', e.message.split('\n')[0], where, '', 0));
  await page.goto(url, { waitUntil: 'load' }).catch((e) => stop(`Cannot open ${url}: ${e.message.split('\n')[0]}`));
  await page.evaluate(() => document.fonts.ready);
  await steps?.(page, { width, theme });
  return page;
};
const checkOverflow = async (page, width, where) => {
  const wide = await page.evaluate(findOverflow, width);
  if (wide) note('sideways overflow', wide.by, where, `${wide.extra} px too wide`, wide.extra);
};
const lab = await browser.newPage();
const colours = [];
const shots = [];
for (const theme of THEMES) for (const [width, height] of SIZES) {
  const where = `${width} ${theme}`, touch = width < 1000;
  const page = await open(width, height, theme, touch, where);
  await page.evaluate(async () => { // wake lazy pictures and scroll reveals
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 20000); y += innerHeight / 2) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); }
    scrollTo({ top: 0, behavior: 'instant' });
    const e = lookInner()[0], was = e?.scrollTop; // pictures that load late change its height, so before it is measured
    for (let y = 0; e && y < Math.min(e.scrollHeight, 20000); y += Math.max(e.clientHeight, 300) / 2) { e.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); }
    e?.scrollTo({ top: was, behavior: 'instant' }); // a chat stands at its end
  });
  await openInner(page, width, height, where);
  await page.waitForTimeout(400);

  const full = await page.evaluate(() => document.documentElement.scrollHeight);
  if (full > MAX_HEIGHT) note('picture cut', `page is ${full} px high, only ${MAX_HEIGHT} checked`, where, '', 0);
  const shoot = () => page.screenshot({ fullPage: true, animations: 'disabled', ...(full > MAX_HEIGHT && { clip: { x: 0, y: 0, width, height: MAX_HEIGHT } }) });
  const items = await page.evaluate(findText);
  const picture = await shoot();
  const paint = async (color) => {
    const css = await page.addStyleTag({ content: `*,*::placeholder{-webkit-text-fill-color:${color}!important;text-decoration-color:transparent!important;caret-color:transparent!important;transition:none!important}svg text,svg tspan{fill:${color}!important}` });
    const data = (await shoot()).toString('base64');
    await css.evaluate((e) => e.remove());
    return data;
  };
  const marked = await paint('#f0f'), without = await paint('transparent');
  fs.writeFileSync(path.join(out, `${width}-${theme}.png`), picture);
  shots.push({ width, theme, data: picture.toString('base64') });

  const skip = await page.evaluate(() => [...document.querySelectorAll('img,video,canvas')].map((e) => e.getBoundingClientRect()).map((r) => [r.left + scrollX, r.top + scrollY, r.width, r.height]));
  const c = await lab.evaluate(countColour, { b64: picture.toString('base64'), skip });
  colours.push({ where, ...c });

  for (const b of await lab.evaluate(measure, { marked, without, items })) note('contrast', `"${b.text}"`, where, `${b.ratio}, needs ${b.need}`, -b.ratio);
  if (!touch) await checkOverflow(page, width, where);
  const { small, covered } = await page.evaluate(findTargets);
  for (const s of small) note('target under 24 px', `"${s.name}"`, where, s.size, 0);
  for (const c of covered) note('control covered by something else', `"${c}"`, where, '', 0);
  await page.context().close();
}
for (const width of OVERFLOW_ONLY) {
  const page = await open(width, 800, 'light', false, String(width));
  await checkOverflow(page, width, String(width));
  await page.context().close();
}

for (const [width] of SIZES) {
  const [light, dark] = THEMES.map((t) => shots.find((s) => s.width === width && s.theme === t).data);
  if (light === dark) note('one look only', 'light and dark pictures are identical (a switch in the page needs --steps)', String(width), '', 0);
}

const column = { 390: 130, 768: 190, 1440: 290, 1920: 370, 2560: 480 };
await lab.setViewportSize({ width: 1540, height: 800 });
await lab.setContent(`<style>body{margin:12px;background:#777;font:14px sans-serif;color:#fff}div{display:flex;gap:12px;align-items:start;margin-bottom:16px}figure{margin:0}img{display:block;width:100%;max-height:1100px;object-fit:cover;object-position:top}</style>${
  THEMES.map((t) => `<div>${shots.filter((s) => s.theme === t).map((s) => `<figure style="width:${column[s.width]}px">${s.width} ${t}<img src="data:image/png;base64,${s.data}"></figure>`).join('')}</div>`).join('')}`);
await lab.waitForFunction(() => [...document.images].every((i) => i.complete));
await lab.screenshot({ path: path.join(out, 'sheet.png'), fullPage: true });
await browser.close();

const all = [...found.values()].sort((a, b) => a.kind.localeCompare(b.kind) || b.badness - a.badness);
fs.writeFileSync(path.join(out, 'findings.json'), JSON.stringify(all, null, 1));
for (const kind of new Set(all.map((f) => f.kind))) {
  const list = all.filter((f) => f.kind === kind);
  console.log(`\n${kind}: ${list.length}`);
  for (const f of list.slice(0, 12)) console.log(`  ${f.what} ${f.detail}  [${f.where.length === 10 ? 'every size' : f.where.join(', ')}]`);
  if (list.length > 12) console.log(`  and ${list.length - 12} more in findings.json`);
}
if (!all.length) console.log('Nothing measured as wrong.');
console.log('\ncolour without pictures (a number, no verdict):');
for (const { where, strong, hues } of colours) console.log(`  ${where}: ${strong}% strong, ${hues.length} hue${hues.length === 1 ? '' : 's'}${hues.length ? ` (${hues.join(', ')})` : ''}`);
console.log(`\nNow look at ${path.join(out, 'sheet.png')}: empty areas on wide screens, order of importance and beauty are not measured.`);
