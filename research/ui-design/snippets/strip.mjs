// S11 frame strip: freeze every CSS transition/animation/WAAPI at exact times and screenshot
import { chromium } from '../../node_modules/playwright/index.mjs';
import fs from 'fs'; import { pathToFileURL } from 'url';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 240, height: 200 } });
await p.goto(pathToFileURL('index.html').href);
const times = [0, 40, 80, 120, 160, 220];
await p.evaluate(async () => { document.getElementById('p').showPopover(); await new Promise(requestAnimationFrame);
  window.anims = document.getAnimations().filter(a => a.timeline === document.timeline); anims.forEach(a => a.pause()); });
const shots = []; const rows = [];
for (const t of times) {
  rows.push(await p.evaluate(t => { anims.forEach(a => a.currentTime = t); const s = getComputedStyle(document.getElementById('p')); return { t, opacity: (+s.opacity).toFixed(2), transform: s.transform }; }, t));
  shots.push((await p.screenshot()).toString('base64'));
}
await p.setViewportSize({ width: 240 * times.length, height: 220 });
await p.setContent(`<body style="margin:0;display:flex;font:14px monospace">${shots.map((s, i) => `<div style="border-right:2px solid red">${times[i]}ms<br><img width=238 src="data:image/png;base64,${s}"></div>`).join('')}`);
fs.writeFileSync('strip.png', await p.screenshot());
console.table(rows);
const ok = rows[0].opacity === '0.00' && rows.at(-1).opacity === '1.00' && rows[2].opacity > 0.3;
console.log('S11 strip', ok ? 'PASS' : 'FAIL');
// S12 jank probe: frames over 25ms and long animation frames during an interaction
await p.goto(pathToFileURL('index.html').href);
const probe = () => p.evaluate(async busy => { const gaps = []; let last, on = true; const loaf = [];
  if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) new PerformanceObserver(l => loaf.push(...l.getEntries().map(e => Math.round(e.duration)))).observe({ type: 'long-animation-frame' });
  requestAnimationFrame(function f(n) { if (last) gaps.push(n - last); last = n; if (on) requestAnimationFrame(f); });
  await new Promise(r => setTimeout(r, 100)); document.getElementById('p').togglePopover();
  if (window.__busy) { const e = performance.now() + 120; while (performance.now() < e); }
  await new Promise(r => setTimeout(r, 400)); on = false;
  return { frames: gaps.length, worst: Math.round(Math.max(...gaps)), dropped: gaps.filter(g => g > 25).length, loaf }; });
const clean = await probe(); await p.evaluate(() => window.__busy = 1); const janky = await probe();
console.log('clean', clean, 'janky', janky, 'S12 probe', janky.worst > 90 && janky.worst > clean.worst ? 'PASS' : 'FAIL');
await b.close();
