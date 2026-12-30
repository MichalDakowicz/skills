// node --test look.test.mjs (needs Playwright, see look.mjs). Each case is a mistake the tool could make.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const run = (body) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
  try {
    fs.writeFileSync(path.join(dir, 'p.html'), `<!doctype html><meta name=viewport content="width=device-width"><style>body{margin:0;font:16px sans-serif;background:#fff;color:#000}</style>${body}`);
    execFileSync(process.execPath, [fileURLToPath(new URL('look.mjs', import.meta.url)), pathToFileURL(path.join(dir, 'p.html')).href, dir], { stdio: ['ignore', 'pipe', 'inherit'] });
    assert.ok(fs.statSync(path.join(dir, 'sheet.png')).size > 1000);
    return JSON.parse(fs.readFileSync(path.join(dir, 'findings.json'), 'utf8'));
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
