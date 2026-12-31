// node --test motion.test.mjs (needs Playwright like look.mjs; browsers that are not installed are skipped).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const engines = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const code = fs.readFileSync(new URL('../assets/motion.js', import.meta.url), 'utf8');
const recipes = fs.readFileSync(new URL('../references/motion-recipes.md', import.meta.url), 'utf8');
const css = [...recipes.matchAll(/```css\r?\n(.*?)```/gs)].map((m) => m[1]).join(''); // what people copy is what is tested
const silent = { chromium: { args: ['--mute-audio'] }, firefox: { firefoxUserPrefs: { 'media.volume_scale': '0.0' } } };
const html = `<!doctype html><style>:root{--out:cubic-bezier(.23,1,.32,1);--short:140ms;--long:240ms;--way:16px}
  @media (prefers-reduced-motion:reduce){:root{--way:0px}} body{margin:0} .tabs{display:flex;isolation:isolate}
  .tabs button{position:relative;width:90px;height:40px;border:0} i{position:absolute;inset:0 auto auto 0;width:100%;height:100%;z-index:-1}
  li{height:40px} #d{position:fixed;inset:0 auto 0 0;width:300px;height:100%;margin:0;border:0;padding:0}</style>
  <div class=tabs role=tablist><button role=tab id=t1 aria-controls=p1 aria-selected=true>A<i data-move=m></i></button><button role=tab id=t2 aria-controls=p2 aria-selected=false>B</button></div>
  <p id=p1>one</p><p id=p2 hidden>two</p><div id=frame><ul>${[1, 2, 3].map((n) => `<li data-move=r${n} id=r${n}><button>${n}</button></li>`).join('')}</ul></div>
  <button id=o popovertarget=d>open</button><div id=d popover><button>in</button></div>`;

for (const name of ['chromium', 'firefox', 'webkit']) for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`${name}, ${reducedMotion}`, async (t) => {
    const browser = await engines[name].launch(silent[name]).catch(() => null);
    if (!browser) return t.skip('not installed');
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion });
    await page.setContent(html);
    await page.evaluate(async (js) => {
      window.m = await import('data:text/javascript,' + encodeURIComponent(js));
      window.$ = (s) => document.querySelector(s);
      window.left = (e) => e.getBoundingClientRect().left;
      window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
      m.tabs($('.tabs'));
      $('#d').addEventListener('beforetoggle', (e) => { if (e.newState === 'closed') m.leave($('#d'), null, 'left'); });
    }, code);
    const calm = reducedMotion === 'reduce';

    // a second press on the way: the marker leaps to an end, or two panels stay visible
    const tab = await page.evaluate(async () => {
      $('#t2').click(); await wait(50); const mid = left($('i')); $('#t1').click();
      const back = left($('i')); await wait(350);
      return { mid, back, end: left($('i')), panels: [$('#p1').hidden, $('#p2').hidden] };
    });
    assert.deepEqual([tab.end, tab.panels], [0, [false, true]]);
    if (!calm) assert.ok(tab.mid > 0 && Math.abs(tab.back - tab.mid) < 1, JSON.stringify(tab));

    // the leaving row swallows a press, is found by Tab, or stays for ever
    await page.evaluate(() => { $('#r2 button').onclick = () => { window.hit = true; }; m.move($('#frame'), () => $('#r1').remove()); });
    const at = await page.evaluate(() => {
      window.held = document.getAnimations().filter((a) => a.id !== 'move'); // the copy stays on top of the row until the press is done
      held.forEach((a) => a.pause()); document.getAnimations().forEach((a) => { if (a.id === 'move') a.finish(); });
      $('#r2 button').focus(); const r = $('#r2').getBoundingClientRect(); return [r.left + 8, r.top + 10, document.activeElement.textContent];
    });
    await page.mouse.click(at[0], at[1]);
    await page.evaluate(() => held.forEach((a) => a.play()));
    assert.deepEqual([await page.evaluate(() => window.hit), at[2]], [true, '2']);

    // a drawer opened again on its way out: it starts from outside once more, or two of them are seen
    const drawer = await page.evaluate(async () => {
      const d = $('#d'); $('#o').focus(); d.showPopover(); m.arrive(d, 'left'); await wait(350);
      d.hidePopover(); await wait(50); const out = left($('body > [inert] > *')), focus = document.activeElement.id;
      d.showPopover(); m.arrive(d, 'left'); const again = left(d), copies = document.querySelectorAll('[inert]').length;
      await wait(350); const end = left(d); d.hidePopover(); await wait(350);
      return { out, again, copies, focus, end, rest: document.querySelectorAll('[inert]').length };
    });
    assert.deepEqual([drawer.end, drawer.rest, drawer.focus], [0, 0, 'o'], JSON.stringify(drawer));
    if (!calm) assert.ok(drawer.out < 0 && Math.abs(drawer.again - drawer.out) < 1 && drawer.copies === 0, JSON.stringify(drawer));

    // an empty field or a picture is taken for a marker and stretched out of its old size
    const sizes = await page.evaluate(() => {
      const box = document.createElement('div');
      box.innerHTML = '<textarea data-move=a></textarea><input data-move=b><img alt="" data-move=c><i data-move=d></i>';
      document.body.append(box);
      for (const el of box.children) el.style.cssText = 'position:static;display:block;box-sizing:border-box;width:50px;height:20px';
      m.move(box, () => { for (const el of box.children) el.style.width = '200px'; });
      const seen = [...box.children].map((el) => Math.round(el.getBoundingClientRect().width));
      box.remove();
      return seen;
    });
    assert.deepEqual(sizes, [200, 200, 200, calm ? 200 : 50]);

    // content that comes from the right makes the page scroll sideways
    await page.evaluate(() => { document.documentElement.style.setProperty('--long', '1s'); $('#t2').click(); });
    await page.mouse.move(100, 300);
    await page.mouse.wheel(40, 0);
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => scrollX), 0);
  });

  if (reducedMotion === 'no-preference') test(`${name}, text stays readable while the theme changes`, async (t) => {
    const browser = await engines[name].launch(silent[name]).catch(() => null);
    if (!browser) return t.skip('not installed');
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setContent(`<!doctype html><style>${css}
      :root { color-scheme: light; --ground: light-dark(#faf6f5, #140f0e); --ink: light-dark(#241a18, #ece7e6); --quiet: light-dark(#635b59, #a9a3a1);
        --main: light-dark(#241a18, #ece7e6); --on-main: light-dark(#faf6f5, #140f0e); --tint: light-dark(#ddd, #333) }
      .dark { color-scheme: dark } body { background: var(--ground); color: var(--ink) } .button { color: var(--ink) }</style>
      <div class=tabs><button role=tab aria-selected=true>A<i></i></button><button role=tab>B</button></div><button class=button>C</button>`);
    await page.waitForTimeout(300);
    const { worst, end } = await page.evaluate(async () => {
      const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const light = (c) => {
        g.fillStyle = c; g.fillRect(0, 0, 1, 1);
        const [r, gr, b] = [...g.getImageData(0, 0, 1, 1).data].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * gr + 0.0722 * b;
      };
      const pairs = [['[aria-selected=true]', 'i'], ['.button', '.button'], ['body', 'body']];
      const read = () => pairs.map(([text, under]) => {
        const [a, b] = [light(getComputedStyle(document.querySelector(text)).color), light(getComputedStyle(document.querySelector(under)).backgroundColor)];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
      const worst = read(), start = performance.now();
      document.documentElement.className = 'dark';
      while (performance.now() - start < 500) {
        await new Promise(requestAnimationFrame);
        read().forEach((v, i) => { worst[i] = Math.min(worst[i], v); });
      }
      return { worst, end: read() };
    });
    assert.ok(Math.min(...end) > 12, `end ${end}`);
    assert.ok(Math.min(...worst) > 2.5, `label, button, text: ${worst}`); // both fading: 1.0 to 1.5
  });
}
