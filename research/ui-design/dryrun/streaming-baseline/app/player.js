import { drawFilm, mount, fontsReady } from '../shared/film.js';
import { PARTS, clock, lasts, partName, nextPart, label, TITLES, byId } from '../shared/catalogue.js';
import { lerp } from '../shared/draw.js';
import { Sound } from '../shared/sound.js';
import { icon, skipIcon, esc, paint } from '../shared/ui.js';
import * as store from '../shared/store.js';

const root = document.getElementById('player'), sound = new Sound(), STEP = 5;
let P = null; // the film that is open
const $ = (s) => root.querySelector(s);
const prefs = () => store.get().prefs, setPref = (k, v) => store.change((s) => { s.prefs[k] = v; }, true);
const fsOk = () => document.documentElement.requestFullscreen && document.fullscreenEnabled;

export function capHTML(l, p, mode) {
  if (!l || mode === 'off') return ''; if (l.who === '~') return mode === 'sounds' ? `<span><em>(${esc(l.text)})</em></span>` : '';
  const many = new Set(p.lines.map((x) => x.who).filter((x) => x !== '~')).size > 1; return `<span>${many ? `<i>${esc(label(p, l.who))}:</i> ` : ''}${esc(l.text)}</span>`;
}
const queue = () => (P.q ? store.get().queue?.ids || [] : null);
function following() { const q = queue(); if (q) { const i = q.indexOf(P.part.id); return i >= 0 && q[i + 1] ? PARTS[q[i + 1]] : null; } return nextPart(P.part); }

export function open(id, { at = null, q = false, go } = {}) {
  const part = PARTS[id]; close(true); const s = store.prog(id), t = at != null ? Math.min(at, part.credits - .5) : store.started(part) ? s.t : 0;
  P = { part, t, q, go, playing: false, last: 0, idle: 0, raf: 0, ended: false, saved: 0, noNext: false, panel: null, awake: null, touched: false };
  root.hidden = false; document.body.style.overflow = 'hidden'; for (const e of document.querySelectorAll('.top, main')) e.inert = true;
  document.title = `${partName(part)} · Dogwatch`;
  const nx = following(), list = q || part.title.kind === 'series';
  root.className = ''; root.setAttribute('role', 'region'); root.setAttribute('aria-label', `Playing ${partName(part)}`);
  root.innerHTML = `<div class="screen"><canvas role="img" aria-label="${esc(part.title.name)}: the picture. The captions tell the story."></canvas></div>
  <div class="cap" aria-live="off"></div><div class="flash" aria-hidden="true"></div>
  <div class="pl-top"><button class="pb" data-p="back" aria-label="Back" title="Back (Esc)">${icon('back')}</button><div><b>${esc(part.title.name)}</b><span>${part.title.kind === 'series' ? `${part.n}. ${esc(part.name)}` : `By ${esc(part.title.by)}`}</span></div></div>
  <div class="pl-bot"><div class="seek"><div class="peek" hidden><canvas width="384" height="216"></canvas><span></span></div><input type="range" min="0" max="${part.dur}" step="0.1" aria-label="Position"></div>
  <div class="ctl"><button class="pb big" data-p="toggle"></button><button class="pb" data-p="rew" aria-label="Back 5 seconds" title="Back 5 seconds (left arrow)">${skipIcon(-1)}</button><button class="pb" data-p="fwd" aria-label="Forward 5 seconds" title="Forward 5 seconds (right arrow)">${skipIcon(1)}</button>
  ${nx ? `<button class="pb desk" data-p="next" aria-label="Next: ${esc(partName(nx))}" title="Next: ${esc(partName(nx))} (N)">${icon('next')}</button>` : ''}
  <div class="vol"><button class="pb" data-p="mute"></button><input type="range" min="0" max="1" step="0.05" aria-label="Volume"></div><span class="time"></span><span class="gap"></span>
  ${list ? `<button class="pb" data-p="parts" aria-label="${q ? 'Tonight’s watch' : 'All parts'}" title="${q ? 'Your watch' : 'All parts'} (E)" aria-expanded="false">${icon('parts')}</button>` : ''}
  <button class="pb" data-p="opts" aria-label="Captions and speed" title="Captions and speed" aria-expanded="false">${icon('cc')}</button><button class="pb desk" data-p="keys" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">${icon('keys')}</button>
  ${fsOk() ? `<button class="pb" data-p="full"></button>` : ''}</div></div>`;
  P.canvas = $('.screen canvas'); P.c = P.canvas.getContext('2d'); P.seek = $('.seek input'); P.volEl = $('.vol input'); P.ro = new ResizeObserver(layout); P.ro.observe(root);
  sound.vol = prefs().vol; sound.muted = prefs().muted; layout(); chrome(); fontsReady.then(() => P?.part === part && frame());
  // Browsers only allow sound after a tap or a key, so a reload waits for one.
  if (navigator.userActivation?.hasBeenActive ?? false) play(); else { root.insertAdjacentHTML('beforeend', `<div class="ready"><button class="btn main" data-p="toggle">${icon('play')}${t > 3 ? `Carry on from ${clock(t)}` : 'Start the film'}</button></div>`); }
  ($('.ready button') || $('[data-p=toggle]')).focus({ preventScroll: true });
}
export function close(keep) {
  if (!P) return; save(); sound.stop(); cancelAnimationFrame(P.raf); P.ro.disconnect(); wake(false); P.stills?.forEach((m) => m.stop()); P = null; if (keep) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); root.hidden = true; root.innerHTML = ''; document.body.style.overflow = ''; for (const e of document.querySelectorAll('.top, main')) e.inert = false;
}
export const isOpen = () => !!P;
export const state = () => P && { t: P.t, playing: P.playing, id: P.part.id };
function save() { if (P && !P.ended && (P.t > 3 || store.prog(P.part.id).t)) { store.savePos(P.part, P.t); P.saved = P.t; } }
async function wake(on) { try { if (on && !P.awake) P.awake = await navigator.wakeLock?.request('screen'); else if (!on && P?.awake) { P.awake.release(); P.awake = null; } } catch { /* the screen may dim; nothing else changes */ } }

function layout() {
  if (!P) return; const w = root.clientWidth, h = root.clientHeight, up = h > w * 1.15; // upright phones get the film reframed instead of a thin strip
  const ar = up ? 2 / 3 : 16 / 9; let cw = w, ch = w / ar; if (ch > h) { ch = h; cw = h * ar; } P.up = up;
  const k = Math.min(devicePixelRatio || 1, 2, 1920 / cw) * (P.soft || 1); P.canvas.width = Math.round(cw * k); P.canvas.height = Math.round(ch * k); P.canvas.style.width = cw + 'px'; P.canvas.style.height = ch + 'px';
  P.canvas.style.marginTop = up ? `${-Math.min(90, (h - ch) / 2 - 40)}px` : ''; P.low = up ? Math.max(24, (h - ch) / 2 + 24) : Math.max(20, (h - ch) / 2 + h * .045); capPlace(); draw();
}
const capPlace = () => { const c = $('.cap'); if (c) { const b = P.up ? Math.max(P.low + Math.min(90, (root.clientHeight - P.canvas.clientHeight) / 2 - 40) - 10, 142) : P.low; c.style.bottom = Math.max(b, root.classList.contains('idle') && !P.up ? 0 : 132) + 'px'; if (root.classList.contains('idle') && !P.up) c.style.bottom = P.low + 'px'; } };
const draw = () => { drawFilm(P.c, P.canvas.width, P.canvas.height, P.part, P.t); };
let lastCap;
function frame() { // everything on screen that depends on the second we are at
  draw(); const p = P.part, l = p.lines.find((x) => x.at <= P.t && x.end > P.t && P.t < p.credits), html = capHTML(l, p, prefs().cc); if (html !== lastCap) { lastCap = html; $('.cap').innerHTML = html; $('.cap').style.setProperty('--cs', { s: .8, m: 1, l: 1.36 }[prefs().ccSize]); }
  if (document.activeElement !== P.seek || !P.drag) P.seek.value = P.t; P.seek.style.setProperty('--p', `${P.t / p.dur * 100}%`); P.seek.setAttribute('aria-valuetext', `${clock(P.t)} of ${clock(p.dur)}`); const tm = `${clock(P.t)} / ${clock(p.dur)}`; if ($('.time').textContent !== tm) $('.time').textContent = tm;
  upNext();
}
function loop(now) {
  P.raf = requestAnimationFrame(loop); const dt = Math.min(.25, (now - P.last) / 1000); P.last = now; P.slow = lerp(P.slow || .016, dt, .04); if (P.slow > .03 && (P.soft || 1) > .5) { P.soft = (P.soft || 1) * .75; P.slow = .016; layout(); } // a slow computer gets fewer pixels, not fewer frames
  if (!P.drag) { P.t = Math.min(P.part.dur, P.t + dt * prefs().rate); sound.tick(P.t); }
  frame(); if (Math.abs(P.t - P.saved) > 1) save(); if (P.t >= P.part.dur) return ended();
  if (now > P.idle && !P.panel && !P.drag && now > P.idle + (root.querySelector('.pl-bot :focus-visible, .pl-top :focus-visible, .upnext :focus-visible') ? 3000 : 0)) idle(true); // slower to hide while somebody is tabbing; any key brings it back
}
function idle(on) { if (root.classList.contains('idle') !== on) { root.classList.toggle('idle', on); capPlace(); } }
export function stir(ms = 2600) { if (!P) return; P.idle = performance.now() + ms; idle(false); }
export function play() {
  if (!P || P.playing) return; $('.ready')?.remove(); if (P.t >= P.part.dur - .1) { P.t = 0; P.noNext = false; } if (P.ended) { P.ended = false; $('.after')?.remove(); }
  P.playing = true; P.last = performance.now(); stir(); sound.start(P.part, P.t, prefs().rate); wake(true); P.raf = requestAnimationFrame(loop); chrome();
}
export function pause() { if (!P?.playing) return; P.playing = false; cancelAnimationFrame(P.raf); sound.stop(); wake(false); stir(); save(); chrome(); frame(); }
export const toggle = () => (P.playing ? pause() : play());
function seek(t, note) {
  P.t = Math.max(0, Math.min(P.part.dur - .05, t)); if (P.ended) { P.ended = false; $('.after')?.remove(); chrome(); } if (P.t < P.part.credits) P.noNext = false; if (P.playing && !P.drag) sound.start(P.part, P.t, prefs().rate); save(); frame(); stir(); if (note) flash(note);
}
const by = (d, side) => seek(P.t + d, { side: side ?? (d < 0 ? 18 : 82), html: (d < 0 ? '−' : '+') + Math.abs(d) + ' s' });
function flash({ side = 50, html }) { const f = $('.flash'); f.style.left = side + '%'; f.innerHTML = html; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function volume(v, m = false) { v = Math.round(Math.max(0, Math.min(1, v)) * 20) / 20; setPref('vol', v); setPref('muted', m); sound.level(v, m); chrome(); }
function chrome() {
  const a = $('.ctl [data-p=toggle]'); a.innerHTML = icon(P.ended ? 'again' : P.playing ? 'pause' : 'play'); a.setAttribute('aria-label', P.ended ? 'Watch again' : P.playing ? 'Pause' : 'Play'); a.title = `${P.playing ? 'Pause' : 'Play'} (space)`;
  const { vol, muted } = prefs(), off = muted || !vol, m = $('[data-p=mute]'); m.innerHTML = icon(off ? 'mute' : 'loud'); m.setAttribute('aria-label', off ? 'Turn sound on' : 'Mute'); m.title = `${off ? 'Turn sound on' : 'Mute'} (M)`; P.volEl.value = muted ? 0 : vol; P.volEl.style.setProperty('--p', `${(muted ? 0 : vol) * 100}%`); P.volEl.setAttribute('aria-valuetext', `${Math.round((muted ? 0 : vol) * 100)} percent`);
  const f = $('[data-p=full]'); if (f) { const on = !!document.fullscreenElement; f.innerHTML = icon(on ? 'unfull' : 'full'); f.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); f.title = f.getAttribute('aria-label') + ' (F)'; }
}
const stillAt = (id, t) => `<span class="still"><canvas data-still="${id}" data-t="${t}" aria-hidden="true"></canvas></span>`;
const goodFrame = (p) => p.shots[Math.min(1, p.shots.length - 1)][0] + 5;
function mountStills() { root.querySelectorAll('canvas[data-still]:not([data-on])').forEach((c) => { c.dataset.on = 1; (P.stills ||= []).push(mount(c, (x, w, h) => drawFilm(x, w, h, PARTS[c.dataset.still], +c.dataset.t), { maxW: 600 })); }); }

function upNext() {
  const p = P.part, nx = following(), show = nx && P.t >= p.credits && !P.noNext && !P.ended, el = $('.upnext'); if (!show) { el?.remove(); return; } const auto = prefs().auto;
  if (!el) { root.insertAdjacentHTML('beforeend', `<div class="upnext">${stillAt(nx.id, goodFrame(nx))}<b>${esc(partName(nx))}</b><p>${lasts(nx.dur)}</p><div class="acts"><button class="btn main" data-p="next">${auto ? 'Next in ' : 'Play next'}<span></span><i></i></button><button class="btn" data-p="stay">Not now</button></div></div>`); mountStills(); stir(4000); }
  if (auto) { const left = p.dur - P.t; $('.upnext .main span').textContent = Math.ceil(left); $('.upnext .main i').style.transform = `scaleX(${1 - left / (p.dur - p.credits)})`; } else $('.upnext .main i').style.transform = 'scaleX(0)';
}
function ended() {
  cancelAnimationFrame(P.raf); P.playing = false; sound.stop(); wake(false); store.savePos(P.part, P.part.dur); const nx = following(); if (nx && prefs().auto && !P.noNext) return next();
  P.ended = true; $('.upnext')?.remove(); const T = P.part.title, more = TITLES.filter((t) => t !== T && !store.seen(t)).sort((a, b) => b.moods.filter((m) => T.moods.includes(m)).length - a.moods.filter((m) => T.moods.includes(m)).length).slice(0, 3);
  const all = P.q && !nx; root.insertAdjacentHTML('beforeend', `<div class="after"><div><h2 class="big">${all ? 'That was your watch.' : T.kind === 'series' && !nx ? 'That was the last part.' : 'The end.'}</h2></div><div class="acts">${nx ? `<button class="btn main" data-p="next">${icon('play')}Next: ${esc(partName(nx))}</button>` : ''}<button class="btn" data-p="toggle">${icon('again')}Watch again</button><button class="btn" data-p="home">Back to Tonight</button></div>${more.length && !nx ? `<div class="posters">${P.go.posters(more)}</div>` : ''}</div>`);
  paint(T, $('.after')); P.go.mountPosters(root); chrome(); stir(1e9); $('.after .btn').focus({ preventScroll: true });
}
function next() { const nx = following(); if (nx) P.go.to(`#/watch/${nx.id}${P.q ? '?q=1' : ''}`, true); }
function panel(k) {
  const was = P.panel; $('.panel')?.remove(); root.querySelectorAll('[aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', 'false')); P.panel = null; const btn = $(`[data-p=${k || was}]`); if (!k || was === k) { btn?.focus({ preventScroll: true }); return stir(); }
  const pr = prefs(), seg = (name, opts, v) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([a, b]) => `<button data-set="${name}" data-v="${a}" aria-pressed="${String(a) === String(v)}">${b}</button>`).join('')}</div>`;
  let h; if (k === 'opts') h = `<h2>Captions</h2>${seg('cc', [['off', 'Off'], ['words', 'Words'], ['sounds', 'Words and sounds']], pr.cc)}<h2>Caption size</h2>${seg('ccSize', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], pr.ccSize)}<h2>Speed</h2>${seg('rate', [[.5, '0.5'], [.75, '0.75'], [1, '1'], [1.25, '1.25'], [1.5, '1.5'], [2, '2']], pr.rate)}`;
  else { const L = queue()?.map((i) => PARTS[i]) || P.part.title.parts; h = `<h2>${P.q ? 'Your watch' : esc(P.part.title.name)}</h2><ol>${L.map((p) => { const s = store.prog(p.id); return `<li><a href="#/watch/${p.id}${P.q ? '?q=1' : ''}" ${p === P.part ? 'aria-current="true"' : ''}>${stillAt(p.id, store.started(p) ? s.t : goodFrame(p))}<span><b>${p.title.kind === 'film' ? '' : `${p.n}. `}${esc(partName(p))}</b><small>${p === P.part ? 'Playing now' : s.done ? 'Seen' : store.started(p) ? `Stopped at ${clock(s.t)}` : lasts(p.dur)}</small></span></a></li>`; }).join('')}</ol>`; }
  root.insertAdjacentHTML('beforeend', `<div class="panel" role="dialog" aria-label="${k === 'opts' ? 'Captions and speed' : 'Parts'}">${h}</div>`); P.panel = k; btn.setAttribute('aria-expanded', 'true'); mountStills(); $('.panel [aria-pressed=true], .panel [aria-current], .panel button, .panel a').focus({ preventScroll: true }); stir();
}
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen(); if (P?.up) screen.orientation?.lock?.('landscape').catch(() => {}); } } catch { flash({ html: 'Full screen is blocked here' }); } }
document.addEventListener('fullscreenchange', () => P && chrome());

const ACT = { back: () => P.go.back(), home: () => P.go.to('#/'), toggle: () => toggle(), rew: () => by(-STEP), fwd: () => by(STEP), next, stay: () => { P.noNext = true; upNext(); }, mute: () => { const p = prefs(); volume(p.vol || .5, !p.muted && !!p.vol); }, full, parts: () => panel('parts'), opts: () => panel('opts'), keys: () => P.go.keys() };
root.addEventListener('click', (e) => {
  const b = e.target.closest('[data-p], [data-set]'); if (!P) return;
  if (!b) { if (P.panel && !e.target.closest('.panel')) panel(); return; }
  if (b.dataset.set) { const k = b.dataset.set, v = k === 'rate' ? +b.dataset.v : b.dataset.v; setPref(k, v); b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (k === 'rate' && P.playing) sound.start(P.part, P.t, v); lastCap = null; frame(); stir(); return; }
  ACT[b.dataset.p](); if (e.detail && P && b.isConnected && !P.panel) b.blur(); // a mouse click should not leave Space tied to that button
});
let tap = 0, tapX = 0, tapT; root.addEventListener('pointerup', (e) => {
  if (!P || !e.target.closest('.screen') || e.button) return; if (P.panel) return; const now = performance.now(), x = e.clientX / innerWidth, dbl = now - tap < 300 && Math.abs(x - tapX) < .2; tap = dbl ? 0 : now; tapX = x;
  if (e.pointerType === 'mouse') { if (dbl && fsOk()) full(); return toggle(); }
  clearTimeout(tapT); if (dbl && (x < .4 || x > .6)) { by(x < .5 ? -STEP : STEP, x < .5 ? 22 : 78); tap = now; return; } // each further tap skips again
  if (!P.playing) return toggle(); const hid = root.classList.contains('idle'); tapT = setTimeout(() => { if (P) hid ? stir(3200) : idle(true); }, hid ? 0 : 260);
});
root.addEventListener('pointermove', (e) => { if (P && e.pointerType === 'mouse') stir(); });
root.addEventListener('focusin', () => P && stir());
root.addEventListener('input', (e) => { if (!P) return; if (e.target === P.seek) { P.drag = true; P.t = Math.min(+P.seek.value, P.part.dur - .05); sound.stop(); if (P.ended) seek(P.t); frame(); peek(P.t); stir(); } if (e.target === P.volEl) volume(+P.volEl.value); });
root.addEventListener('change', (e) => { if (P && e.target === P.seek) { P.drag = false; peek(null); seek(+P.seek.value); } });
function peek(t) { const el = $('.peek'); if (t == null) { el.hidden = true; return; } el.hidden = false; const k = t / P.part.dur, w = $('.seek').clientWidth; el.style.left = Math.max(96, Math.min(w - 96, 9 + k * (w - 18))) + 'px'; el.lastChild.textContent = clock(t); drawFilm(el.firstChild.getContext('2d'), 384, 216, P.part, t); }
root.addEventListener('pointermove', (e) => { if (!P || P.drag) return; if (e.target === P.seek && e.pointerType === 'mouse') { const r = P.seek.getBoundingClientRect(); peek(Math.max(0, Math.min(1, (e.clientX - r.left - 9) / (r.width - 18))) * P.part.dur); } else if (!$('.peek').hidden) peek(null); });

export function key(e) { // returns true when the player used the key
  if (!P || e.ctrlKey || e.metaKey || e.altKey) return false; const k = e.key, el = document.activeElement, inPanel = el?.closest?.('.panel'), onBtn = el?.matches?.('button, a'); stir();
  if (k === 'Escape') { if (P.panel) panel(); else P.go.back(); return true; } if (inPanel || (P.ended && onBtn && (k === ' ' || k === 'Enter'))) return false;
  if ((k === ' ' && !onBtn) || k.toLowerCase() === 'k') { toggle(); return true; } if (el === P.volEl && k.startsWith('Arrow')) return false;
  if (k === 'ArrowLeft' || k.toLowerCase() === 'j') { by(-STEP); return true; } if (k === 'ArrowRight' || k.toLowerCase() === 'l') { by(STEP); return true; }
  if (k === 'ArrowUp' || k === 'ArrowDown') { const p = prefs(); volume((p.muted ? 0 : p.vol) + (k === 'ArrowUp' ? .1 : -.1)); flash({ html: icon(prefs().vol ? 'loud' : 'mute') + Math.round(prefs().vol * 100) + '%' }); return true; }
  if (/^[0-9]$/.test(k)) { seek(P.part.dur * +k / 10); return true; } if (k === 'Home') { seek(0); return true; } if (k === 'End') { seek(P.part.credits); return true; }
  const m = { m: 'mute', f: 'full', n: 'next', e: 'parts' }[k.toLowerCase()]; if (m) { if ((m !== 'parts' || $('[data-p=parts]')) && (m !== 'full' || fsOk())) ACT[m](); return true; }
  if (k.toLowerCase() === 'c') { const o = { sounds: 'words', words: 'off', off: 'sounds' }[prefs().cc]; setPref('cc', o); lastCap = null; frame(); flash({ html: { off: 'Captions off', words: 'Captions: words', sounds: 'Captions: words and sounds' }[o] }); return true; }
  return false;
}
let slept = false; document.addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { slept = P.playing; pause(); save(); } else if (slept) { slept = false; play(); } });
addEventListener('pagehide', save);
