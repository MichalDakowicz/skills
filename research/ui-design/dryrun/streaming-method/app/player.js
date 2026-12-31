import { paint, ceiling } from '../shared/scenes.js';
import { clock, spoken } from '../shared/catalog.js';
import * as sound from '../shared/sound.js';
import * as store from '../shared/store.js';
import { esc, face, PLAY } from '../shared/window.js';

const I = {
  pause: '<rect x="4" y="2.5" width="4.4" height="15" rx="1"/><rect x="11.6" y="2.5" width="4.4" height="15" rx="1"/>', play: '<path d="M4.5 2.2v15.6L18 10z"/>', back: '<path d="M12.5 3 5.5 10l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  next: '<path d="M3 3v14l10-7zM14 3h3v14h-3z"/>', loud: '<path d="M2 7v6h3.6L10.5 17V3L5.6 7z"/><path d="M13 6.5a5 5 0 0 1 0 7M15.4 4a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', mute: '<path d="M2 7v6h3.6L10.5 17V3L5.6 7z"/><path d="m13 7.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  full: '<path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', small: '<path d="M7 3v4H3M17 7h-4V3M13 17v-4h4M3 13h4v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', keys: '<path d="M7.2 7.3A2.9 2.9 0 1 1 10 11v1.6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="10" cy="16.2" r="1.4"/>',
  cap: '<path d="M2 3.5h16v13H2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 10h5M12 10h3M5 13.2h3M10 13.2h5" stroke="currentColor" stroke-width="1.8"/>',
};
const icon = n => `<svg viewBox="0 0 20 20" aria-hidden="true">${I[n]}</svg>`;
const turn = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><g ${d > 0 ? 'transform="matrix(-1 0 0 1 24 0)"' : ''}><path d="M9.2 5.1a8.2 8.2 0 1 1-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M11 .9v8L5.4 5z"/></g><text x="12" y="16.6" text-anchor="middle" font-size="8.6" font-weight="700">10</text></svg>`;

export function mount(root, title, ep, { auto, leave, go }) {
  const start = store.progress(ep.key), nextEp = title.eps[ep.n], series = title.kind === 'series';
  let base = start && !start.done ? Math.min(start.t, ep.dur - 1) : 0, since = 0, playing = false, seen = base, drag = false, raf = 0, idle = 0, count = 0, gone = false, lastRoom = 0, line = null;
  const now = () => (playing ? Math.min(ep.dur, base + (performance.now() - since) / 1000) : base);

  root.innerHTML = `<div class="player" data-ui="on">
    <div class="p-top"><button class="p-btn" data-do="leave" aria-label="Leave the player">${icon('back')}</button><div class="p-name"><h1 class="sign" style="${face(title)}">${esc(title.name)}</h1>${series ? `<p>${ep.n}. ${esc(ep.name)}</p>` : ''}</div></div>
    <div class="p-screen" tabindex="0" role="group" aria-label="Picture. Space plays and pauses."><canvas role="img" aria-label="${esc(title.name)}, drawn picture"></canvas><button class="p-big" data-do="play" aria-label="Play">${PLAY}</button><p class="p-hint" aria-hidden="true"></p></div>
    <p class="p-line"></p>
    <div class="p-bar">
      <div class="p-seek"><div class="p-peek" hidden><canvas width="208" height="117"></canvas><b class="num"></b></div><input type="range" class="p-range" min="0" max="${ep.dur}" step="0.1" aria-label="Position"></div>
      <div class="p-row"><button class="p-btn" data-do="play" aria-label="Play">${icon('play')}</button><button class="p-btn" data-do="back" aria-label="Back 10 seconds">${turn(-1)}</button><button class="p-btn" data-do="on" aria-label="Forward 10 seconds">${turn(1)}</button><span class="p-time num"></span><span class="p-gap"></span>
        ${nextEp ? `<button class="p-btn p-wide" data-do="next">${icon('next')}<span>Next episode</span></button>` : ''}<button class="p-btn" data-do="captions" aria-label="Captions">${icon('cap')}</button><span class="p-vol"><button class="p-btn" data-do="mute" aria-label="Mute">${icon('loud')}</button><input type="range" min="0" max="1" step="0.05" aria-label="Volume"></span><button class="p-btn p-keys" data-do="help" aria-label="Keys">${icon('keys')}</button>${document.fullscreenEnabled ? `<button class="p-btn" data-do="full" aria-label="Full screen">${icon('full')}</button>` : ''}</div>
    </div>
    <section class="p-end" hidden aria-label="The end"></section>
    <dialog class="sheet" closedby="any" aria-labelledby="keys-h"></dialog></div>`;
  const $ = s => root.querySelector(s), box = $('.player'), screen = $('.p-screen'), cv = $('.p-screen canvas'), range = $('.p-range'), vol = $('.p-vol input'), end = $('.p-end'), sheet = $('dialog'), peek = $('.p-peek');

  // every action once: buttons, keys and the help sheet all read this table
  const DO = {
    play: { keys: [' ', 'k'], name: 'Play or pause', run: () => (playing ? pause() : play()) },
    back: { keys: ['ArrowLeft', 'j'], name: 'Back 10 seconds', run: () => step(-10) },
    on: { keys: ['ArrowRight', 'l'], name: 'Forward 10 seconds', run: () => step(10) },
    up: { keys: ['ArrowUp'], name: 'Louder', run: () => loud(.1) }, down: { keys: ['ArrowDown'], name: 'Quieter', run: () => loud(-.1) },
    mute: { keys: ['m'], name: 'Mute', run: () => { store.setPref('muted', !store.state.prefs.muted); prefs(); hint(store.state.prefs.muted ? 'Muted' : 'Sound on'); } },
    captions: { keys: ['c'], name: 'Captions', run: () => { store.setPref('captions', !store.state.prefs.captions); prefs(); hint(store.state.prefs.captions ? 'Captions on' : 'Captions off'); } },
    full: { keys: ['f'], name: 'Full screen', run: () => { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen?.().catch(() => hint('Full screen is not available here')); } },
    next: { keys: ['N'], name: 'Next episode', run: () => nextEp && go(nextEp) },
    tenth: { keys: ['0 to 9'], name: 'Jump to 0% to 90%' },
    help: { keys: ['?'], name: 'This list', run: () => help() },
    leave: { keys: ['Escape'], name: 'Leave, the light stays on', run: () => leave() },
  };
  if (!nextEp) delete DO.next;

  const save = () => { if (Math.abs(now() - (store.progress(ep.key)?.t ?? 0)) > .05) store.saveAt(ep.key, now()); };
  function play() {
    if (playing || gone) return; if (base >= ep.dur - .2) base = 0; closeEnd(); since = performance.now(); seen = base; playing = true; ui(); wake(); loop();
    sound.unlock().then(ok => { if (ok && playing && !gone) { sound.volume(level()); sound.play(title, ep, now); } }); // the picture never waits for the sound card
  }
  function pause() { if (!playing) return; base = now(); playing = false; sound.stop(); save(); ui(); wake(); }
  function seek(t, keep) { const was = playing; base = Math.min(Math.max(t, 0), ep.dur - .1); since = performance.now(); seen = base; closeEnd(); if (was && !keep && sound.unlocked()) sound.play(title, ep, now); if (!was || !keep) save(); frame(); }
  const step = d => { seek(now() + d); hint(`${d > 0 ? 'Forward' : 'Back'} 10 s, ${clock(now())}`); wake(); };
  const level = () => (store.state.prefs.muted ? 0 : store.state.prefs.volume);
  function loud(d) { const v = Math.min(1, Math.max(0, Math.round((store.state.prefs.volume + d) * 20) / 20)); store.setPref('volume', v); store.setPref('muted', v === 0); prefs(); hint(`Volume ${Math.round(v * 100)}%`); }
  function prefs() { const p = store.state.prefs, quiet = p.muted || !p.volume; sound.volume(level()); vol.value = level(); vol.style.setProperty('--v', level()); $('[data-do=mute]').innerHTML = icon(quiet ? 'mute' : 'loud'); $('[data-do=mute]').setAttribute('aria-label', quiet ? 'Sound on' : 'Mute'); $('[data-do=captions]').setAttribute('aria-pressed', p.captions); frame(); }
  let hintT; const hint = s => { const h = $('.p-hint'); h.textContent = s; h.classList.add('show'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('show'), 900); };

  function ui() { box.classList.toggle('playing', playing); root.querySelectorAll('[data-do=play]').forEach(b => { b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); if (!b.classList.contains('p-big')) b.innerHTML = icon(playing ? 'pause' : 'play'); }); }
  function wake() { box.dataset.ui = 'on'; clearTimeout(idle); if (playing) idle = setTimeout(() => { if (playing && !drag && !sheet.open && !root.querySelector('.p-bar :focus-visible, .p-top :focus-visible')) box.dataset.ui = 'off'; }, 3000); }

  function frame() {
    if (gone) return; const t = now(), k = Math.min(devicePixelRatio || 1, 2), w = Math.min(1920, Math.round(cv.clientWidth * k)), h = Math.round(w * 9 / 16);
    if (w && cv.width !== w) { cv.width = w; cv.height = h; } paint(cv, title, ep, t, { text: end.hidden });
    if (Math.abs(t - lastRoom) > .5) { lastRoom = t; box.style.setProperty('--room', ceiling(cv).join(' ')); }
    if (!drag) { range.value = t; range.style.setProperty('--v', t / ep.dur); range.setAttribute('aria-valuetext', `${spoken(t)} of ${spoken(ep.dur)}`); }
    $('.p-time').textContent = `${clock(t)} / ${clock(ep.dur)}`;
    const cur = store.state.prefs.captions ? ep.lines.findLast(l => l[0] <= t) : null, text = cur && t < cur[0] + 2 + cur[1].length * .075 ? cur[1] : ''; if (text !== line) { line = text; $('.p-line').innerHTML = text ? `<span>${esc(text)}</span>` : ''; }
  }
  function loop() {
    cancelAnimationFrame(raf); if (!playing) return; const t = now();
    if (t - seen > 90) { base = seen; playing = false; sound.stop(); ui(); wake(); return frame(); } // the computer slept: stay where the person was
    seen = t; frame(); if (t >= ep.dur) return finish(); raf = requestAnimationFrame(loop);
  }
  const beat = setInterval(() => { if (playing) { save(); if (document.hidden) { if (now() - seen > 90) loop(); else { seen = now(); if (seen >= ep.dur) finish(); } } } }, 1000);

  function finish() {
    base = ep.dur; playing = false; sound.stop(); save(); ui(); wake(); const auto = nextEp && store.state.prefs.playNext;
    end.innerHTML = nextEp ? `<h2>That was ${ep.n} of ${title.eps.length}.</h2><p>Next: ${nextEp.n}. ${esc(nextEp.name)}, ${clock(nextEp.dur)}. ${esc(nextEp.story)}</p><div class="p-acts"><button class="btn go" data-end="next">${PLAY}<span>Play the next one</span></button><button class="btn" data-end="leave">Enough for tonight</button></div><label class="switch"><input type="checkbox" data-end="auto" ${auto ? 'checked' : ''}><span>Play the next one by itself</span></label><p class="p-count" role="status"></p>`
      : `<h2>The end.</h2><p>${series ? `All ${title.eps.length} episodes watched. ` : ''}The blind is down on this one.</p><div class="p-acts"><button class="btn go" data-end="leave">Back to the house</button><button class="btn" data-end="again">Watch it again</button></div>`;
    end.hidden = false; frame(); end.querySelector('button').focus({ preventScroll: true }); if (auto) countdown();
  }
  function countdown() { let n = 8; const p = end.querySelector('.p-count'); const tick = () => { p.innerHTML = `Starts in ${n} seconds. <button class="btn bare" data-end="wait">Wait</button>`; if (n-- <= 0) { clearInterval(count); go(nextEp); } }; clearInterval(count); tick(); count = setInterval(tick, 1000); }
  const closeEnd = () => { clearInterval(count); if (!end.hidden) { end.hidden = true; screen.focus({ preventScroll: true }); } };
  end.onclick = e => { const a = e.target.closest('[data-end]')?.dataset.end; if (a === 'next') go(nextEp); if (a === 'leave') leave(); if (a === 'again') { base = 0; play(); } if (a === 'wait') { clearInterval(count); end.querySelector('.p-count').textContent = 'Waiting for you.'; end.querySelector('button').focus(); } if (a === 'auto') { store.setPref('playNext', e.target.checked); clearInterval(count); if (e.target.checked) countdown(); else end.querySelector('.p-count').textContent = ''; } };

  const label = k => ({ ' ': 'Space', ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', Escape: 'Esc', N: 'Shift N' }[k] ?? k.toUpperCase());
  function help() {
    if (sheet.open) return sheet.close(); sheet.innerHTML = `<h2 id="keys-h">Keys</h2><dl>${Object.values(DO).map(a => `<div><dt>${a.name}</dt><dd>${a.keys.map(k => `<kbd>${label(k)}</kbd>`).join(' ')}</dd></div>`).join('')}</dl><label class="switch"><input type="checkbox" ${store.state.prefs.keys ? 'checked' : ''}><span>Letter keys work here. Turn this off if you control the computer by voice.</span></label><form method="dialog"><button class="btn" autofocus>Close</button></form>`;
    sheet.querySelector('input').onchange = e => store.setPref('keys', e.target.checked); sheet.showModal();
  }
  sheet.onclose = () => { screen.focus({ preventScroll: true }); wake(); };

  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || sheet.open) return; const el = e.target, k = e.key, letter = k.length === 1 && k !== ' ';
    if (k === 'Tab' || k === 'Shift') return wake(); if (letter && !store.state.prefs.keys) return;
    if (k === ' ' && el.closest?.('button, a, label, input[type=checkbox]')) return; if (el === vol && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
    if (/^\d$/.test(k)) { e.preventDefault(); seek(ep.dur * k / 10); hint(clock(now())); return wake(); }
    const a = Object.values(DO).find(d => d.run && d.keys.some(q => q === k || (q.length === 1 && q !== 'N' && q === k.toLowerCase() && !e.shiftKey))); if (!a) return;
    if (k === 'Escape' && document.fullscreenElement) return; if (e.repeat && !k.startsWith('Arrow')) return e.preventDefault(); e.preventDefault(); a.run(); if (a !== DO.leave) wake();
  }
  document.addEventListener('keydown', key);

  // one tap shows the controls, a second one on the left or right third jumps; a mouse click pauses
  let tapT = 0, tapX = 0;
  screen.onclick = e => {
    if (e.target.closest('button')) return; if (e.pointerType !== 'touch') return DO.play.run();
    const r = screen.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, twice = e.timeStamp - tapT < 320 && Math.abs(x - tapX) < .25; tapT = twice ? 0 : e.timeStamp; tapX = x;
    if (twice && x < .36) return step(-10); if (twice && x > .64) return step(10); if (box.dataset.ui === 'on' && playing) box.dataset.ui = 'off'; else wake();
  };
  box.onclick = e => { const b = e.target.closest('[data-do]'); if (!b) return; DO[b.dataset.do].run(); if (e.detail && !gone && !sheet.open && b.dataset.do !== 'leave') screen.focus({ preventScroll: true }); if (!gone) wake(); };
  box.onpointermove = e => { if (e.pointerType !== 'touch') wake(); };

  range.oninput = () => { if (!drag) drag = true; const t = +range.value; range.style.setProperty('--v', t / ep.dur); base = t; since = performance.now(); seen = t; closeEnd(); frame(); };
  range.onchange = () => { drag = false; seek(+range.value); wake(); };
  range.addEventListener('pointermove', e => { const r = range.getBoundingClientRect(), k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), t = drag ? +range.value : k * ep.dur; peek.hidden = false; peek.style.setProperty('--x', `${k * r.width}px`); peek.querySelector('b').textContent = clock(t); paint(peek.querySelector('canvas'), title, ep, t, { text: false }); });
  range.addEventListener('pointerleave', () => { peek.hidden = true; }); range.addEventListener('pointerup', e => { if (e.pointerType === 'touch') peek.hidden = true; });
  vol.oninput = () => { store.setPref('volume', +vol.value); store.setPref('muted', +vol.value === 0); prefs(); };

  const away = () => save(), hide = () => { if (document.hidden) save(); else loop(); }, full = () => { const b = $('[data-do=full]'); if (b) { b.innerHTML = icon(document.fullscreenElement ? 'small' : 'full'); b.setAttribute('aria-label', document.fullscreenElement ? 'Leave full screen' : 'Full screen'); } };
  addEventListener('pagehide', away); document.addEventListener('visibilitychange', hide); document.addEventListener('fullscreenchange', full);
  const fit = new ResizeObserver(() => frame()); fit.observe(cv);
  prefs(); ui(); wake(); screen.focus({ preventScroll: true }); if (auto) play();

  return () => { save(); gone = true; playing = false; sound.stop(); cancelAnimationFrame(raf); clearInterval(beat); clearInterval(count); clearTimeout(idle); clearTimeout(hintT); fit.disconnect(); document.removeEventListener('keydown', key); removeEventListener('pagehide', away); document.removeEventListener('visibilitychange', hide); document.removeEventListener('fullscreenchange', full); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
}
