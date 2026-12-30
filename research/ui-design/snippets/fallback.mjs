// S3b exit that also works where CSS cannot (Firefox, Safari)
import { chromium, firefox, webkit } from '../../node_modules/playwright/index.mjs';
for (const t of [chromium, firefox, webkit]) { const b = await t.launch(); const p = await b.newPage();
  await p.setContent('<div popover id=m>menu</div>');
  const r = await p.evaluate(async () => {
    async function closeSoft(el) { await el.animate({ opacity: 0, scale: .97 }, { duration: 120, easing: 'ease-in' }).finished; el.hidePopover(); }
    m.showPopover(); const c = closeSoft(m); await new Promise(r => setTimeout(r, 50));
    const mid = getComputedStyle(m).display + ' ' + (+getComputedStyle(m).opacity).toFixed(2); await c; return [mid, getComputedStyle(m).display, m.getAnimations().length]; });
  console.log(t.name(), r, 'S3b', r[0].startsWith('block') && r[1] === 'none' ? 'PASS' : 'FAIL'); await b.close(); }
