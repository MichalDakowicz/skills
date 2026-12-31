// node --test look.test.mjs (needs Playwright, see look.mjs). Each case is a mistake the tool could make.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const launch = () => createRequire(path.join(process.cwd(), 'x.js'))('playwright').chromium.launch({ args: ['--mute-audio'] });

const run = (body, { zoom = '', steps = '', read = () => {} } = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
  try {
    fs.writeFileSync(path.join(dir, 'p.html'), `<!doctype html><meta name=viewport content="width=device-width"><style>body{margin:0;font:16px sans-serif;background:#fff;color:#000}</style>${body}`);
    fs.writeFileSync(path.join(dir, 's.mjs'), `export default async (page) => { ${steps} }`);
    const said = execFileSync(process.execPath, [fileURLToPath(new URL('look.mjs', import.meta.url)), pathToFileURL(path.join(dir, 'p.html')).href, dir, '--zoom', zoom, '--steps', path.join(dir, 's.mjs')], { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
    assert.ok(fs.statSync(path.join(dir, 'sheet.png')).size > 1000);
    read(fs.readFileSync(path.join(dir, 'zoom.png')));
    return Object.assign(JSON.parse(fs.readFileSync(path.join(dir, 'findings.json'), 'utf8')), { said, high: fs.readFileSync(path.join(dir, '1440-light.png')).readUInt32BE(20) });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
};
const of = (all, kind) => all.filter((f) => f.kind === kind).map((f) => f.what);

test('finds the real faults and leaves the look-alikes alone', () => {
  const all = run(`
    <style>button{all:unset;display:block;width:16px;height:16px;margin:40px;position:relative;background:#000}
    .grown::before{content:"";position:absolute;inset:-14px}
    .split{background:linear-gradient(90deg,#fff 50%,#777 50%);color:#767676;width:300px;white-space:nowrap;overflow:hidden}</style>
    <button aria-label=tiny></button><button class=grown aria-label=grown></button>
    <p class=split>grey words that run from white onto a grey half of the picture</p>
    <p style="background:#fff;color:#fff">lost words</p><p>plain words</p>
    <div id=wide style="width:350px;height:9px"></div>
    <label><input type=checkbox style="position:absolute;opacity:0;width:1px;height:1px"><span style="display:inline-block;padding:20px">drawn box</span></label>`);
  assert.deepEqual(of(all, 'target under 24 px'), ['"tiny"']); // counts the enlarged hit area and the label
  const contrast = of(all, 'contrast').join();
  assert.match(contrast, /grey words/); // passes on white (4.5), fails on the pixels it really covers
  assert.match(contrast, /lost words/); // same colour as the ground leaves no letters to find
  assert.doesNotMatch(contrast, /plain words/);
  const wide = all.find((f) => f.kind === 'sideways overflow');
  assert.equal(wide.what, 'div#wide'); // 350 px fits on 390 and breaks only at 320
  assert.deepEqual(wide.where, ['320']);

  const layered = run(`
    <style>button{all:unset;display:block;width:60px;height:60px;background:#eee} [popover]{margin:0;border:0;inset:0 auto auto 0;width:300px;height:150px;background:#111;color:#fff}</style>
    <p>behind words</p><button>behind button</button>
    <dialog style="margin:0;border:0;padding:0;width:350px;height:400px">
      <p>under words</p><button>under button</button>
      <div popover=manual>menu words that lie across <br><br>the text and the button</div>
      <p style="margin-top:160px;color:#ccc">weak words</p><p inert style="color:#ddd">asleep words</p>
    </dialog><script>document.querySelector('dialog').showModal(); document.querySelector('[popover]').showPopover()</script>`);
  // Dimmed text behind a dialog and text under a menu are no faults. The dialog itself is still checked.
  assert.deepEqual(of(layered, 'contrast'), ['"weak words"']);
  assert.deepEqual(of(layered, 'control covered by something else'), []);
  assert.deepEqual(of(layered, 'target under 24 px'), []);
});

test('controls under a panel are summed, other covers are named', () => {
  const all = run(`<style>button{display:block;width:100px;height:40px}aside,#lid{position:absolute;left:0;width:200px;background:#eee}</style>
    <button>one</button><button>two</button><button>three</button><aside style="top:0;height:80px"></aside><div id=lid style="top:80px;height:40px"></div>`);
  assert.deepEqual(of(all, 'control covered by something else'), ['"three"']);
  assert.deepEqual(all.filter((f) => f.kind === 'controls under a panel that lies above them').map((f) => [f.what, f.detail]), [['aside', '2 covered']]);
});

test('counts hues and strong colour the way the eye does', () => {
  const { said } = run(`<style>div,img{display:block;height:200px;width:100%}</style>
    <div style="background:oklch(.8 .1 300)"></div>
    <div style="background:oklch(.8 .1 357)"></div><div style="background:oklch(.8 .1 3)"></div>
    <div style="background:oklch(.31 .08 165)"></div><div style="background:oklch(.955 .025 90)"></div>
    <img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" style="background:lime">`);
  // 5 bands of 200 px: a wrong conversion moves the angles, red on both sides of 0 is one hue, the picture is left out,
  // the deep band has a hue but is not strong, the pale one is neither.
  const [, strong, hues] = said.match(/1440 light: (\d+)% strong, \d+ hues? \((.*?)\)/);
  assert.equal(strong, '60');
  const near = (angle) => hues.split(', ').filter((h) => Math.abs(((h - angle + 540) % 360) - 180) <= 10).length;
  assert.deepEqual([hues.split(', ').length, near(0), near(165), near(300)], [3, 1, 1, 1]);
});

test('black text on white has no hue', () => {
  // subpixel text (Windows, some Linux) has red and blue edges that were counted as hues
  const { said } = run(`<p style="margin:0;font:13px/14px sans-serif;overflow-wrap:anywhere">${'illicit will '.repeat(900)}</p>`);
  assert.match(said, /390 light: 0% strong, 0 hues/);
});

test('a page that is one picture ends with no hues', () => {
  const { said } = run(`<img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" style="position:fixed;inset:0;width:100%;height:100%">`);
  assert.match(said, /1440 light: 0% strong, 0 hues/);
});

test('text hidden from the eye is not listed', () => {
  // Each hidden text is white and lies on black words, where measuring it would report a fault.
  const all = run(`<style>p{margin:0;height:40px}a,span{position:absolute;left:0;top:0;color:#fff;white-space:nowrap}</style>
    <p>black words that run under every one of the hidden texts</p>
    <a style="clip-path:inset(50%)">inset link</a>
    <a style="clip:rect(0 0 0 0)">rect link</a>
    <a style="top:-9rem">above link</a><a style="left:-999em">left link</a>
    <span style="width:1px;height:1px;overflow:hidden"><b>boxed words</b></span>`);
  assert.deepEqual(of(all, 'contrast'), []);
});

test('an inner scroll area is opened, or it says what was not checked', () => {
  const app = (inside) => run(`<style>body{height:100vh;display:flex;flex-direction:column} header,footer{height:50px} main{flex:1;min-height:0;overflow:auto} p{margin:0}</style>
    <header>top</header><main>${inside}<div style="height:1200px"></div><p style="color:#ccc;height:100px">weak words far down</p></main><footer>bottom</footer>`);
  const plain = app('');
  assert.deepEqual([of(plain, 'contrast'), of(plain, 'not checked, hidden in a scroll area'), plain.high], [['"weak words far down"'], [], 1400]);

  // a part as high as the window would grow with it, for ever: the picture stays as it is and the gap is named
  const hero = app('<div style="height:100vh;background:#eee"></div>');
  assert.deepEqual([of(hero, 'not checked, hidden in a scroll area'), hero.high], [['main'], 900]);

  // a page that scrolls itself keeps its 100vh parts, whatever small area scrolls in it
  const page = run('<section style="height:100vh">first</section><section style="height:100vh">second</section><pre id=code style="height:100px;overflow:auto">' + 'line<br>'.repeat(40) + '</pre>');
  assert.deepEqual([of(page, 'not checked, hidden in a scroll area'), page.high < 2000], [['pre#code'], true]);

  // a dialog that may take 80% of the window needs more than one step
  const dialog = run(`<div style="height:1000px">page</div><dialog style="border:0;padding:0;max-height:80vh;overflow:auto"><div style="height:1500px">in</div><p style="color:#ccc;margin:0">weak end</p></dialog>
    <script>document.querySelector('dialog').showModal()</script>`);
  assert.deepEqual([of(dialog, 'contrast'), of(dialog, 'not checked, hidden in a scroll area')], [['"weak end"'], []]);
});

test('the zoom sheet shows a step of one pixel, and the states as they look', async () => {
  // Every colour stands for one thing that could be missed: the fill made longer by a shadow, hover, focus, a piece asked for
  // by selector, and #00f only inside :is(), whose comma does not divide the list.
  // td..x is no selector and must not end the run. A click comes first: after one, focus() alone shows no ring.
  let sheet;
  run(`<style>table{border-collapse:collapse;width:600px;margin:20px} td{height:35px;padding:0} tr{border-top:1px solid #0a0;cursor:pointer} tr.on{background:#a0a;box-shadow:8px 0 #a0a} tr:hover:not(.on){background:#fa0}
    button:focus-visible{outline:3px solid #0aa} b,i{display:block;width:50px;height:50px;background:#00f} i{background:#f05;margin-top:900px}</style>
    <table><tr><td>a<tr class=on><td>b<tr><td>c</table><button>go</button><b></b><i></i>`, { zoom: 'i, :is(b, u), td..x', steps: "await page.click('button')", read: (png) => { sheet = png; } });
  const page = await (await launch()).newPage();
  const seen = await page.evaluate(async (b64) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const g = new OffscreenCanvas(im.width, im.height).getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, im.width, im.height).data, is = (i, c) => d[i] === c[0] && d[i + 1] === c[1] && d[i + 2] === c[2];
    const count = (c) => { let n = 0; for (let i = 0; i < d.length; i += 4) n += is(i, c); return n; };
    // the top edge of the fill, column by column: a jump of five picture pixels between neighbours is the step
    let steps = 0;
    const top = (x, y) => is((y * im.width + x) * 4, [170, 0, 170]) && !is(((y - 1) * im.width + x) * 4, [170, 0, 170]);
    for (let y = 6; y < im.height; y++) for (let x = 0; x < im.width - 1; x++)
      if (top(x + 1, y) && is(((y - 1) * im.width + x) * 4, [0, 170, 0]) && !is(((y - 1) * im.width + x + 1) * 4, [0, 170, 0])) steps++;
    return { steps, hover: count([255, 170, 0]), focus: count([0, 170, 170]), asked: count([255, 0, 85]), listed: count([0, 0, 255]) };
  }, sheet.toString('base64')).finally(() => page.context().browser().close());
  assert.ok(seen.steps >= 2 && seen.hover > 5000 && seen.focus > 1000, JSON.stringify(seen));
  assert.deepEqual([seen.asked >= 125000, seen.listed >= 125000], [true, true], JSON.stringify(seen)); // 50 px, five times enlarged, two themes
});
