// S11b strip for rAF-driven motion (GSAP, custom springs): fake the clock, step it
import { chromium } from '../../node_modules/playwright/index.mjs';
const b = await chromium.launch(); const p = await b.newPage();
await p.clock.install();
await p.setContent('<div id=e style="width:20px;height:20px"></div>');
await p.clock.pauseAt(Date.now() + 1000);
await p.evaluate(() => { const t0 = performance.now(); requestAnimationFrame(function f() { const t = Math.min(1, (performance.now() - t0) / 400); document.getElementById('e').style.transform = `translateX(${200 * t}px)`; if (t < 1) requestAnimationFrame(f); }); });
const xs = [];
for (let i = 0; i < 5; i++) { xs.push(await p.evaluate(() => Math.round(new DOMMatrix(getComputedStyle(document.getElementById('e')).transform).m41))); await p.clock.runFor(100); }
console.log(xs, 'S11b', xs[0] === 0 && xs[2] > 80 && xs[2] < 120 && xs[4] >= 190 ? 'PASS' : 'FAIL');
await b.close();
