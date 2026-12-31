import { clips, clip, title, fullName, icon, esc } from './parts.js';
import { mmss, spoken } from './util.js';
import { store } from './store.js';
import { EASE, calm, mark, pop } from './motion.js';

const DONE = .95, PAUSE = 5, RATES = [.75, 1, 1.25, 1.5, 2];
const SIZES = [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']];

export const resumeAt = c => {
  const t = store.get().pos[c.id]?.t || 0;
  return t > 8 && t < c.secs * DONE ? t : 0;
};
/** The episode a series goes on with: the one that was started last, else the first one not seen. */
export function nextClip(t) {
  const { pos, seen } = store.get();
  const open = t.clips.filter(c => resumeAt(c)).sort((a, b) => pos[b.id].at - pos[a.id].at)[0];
  return open || t.clips.find(c => !seen[c.id]) || t.clips[0];
}

export function openPlayer(root, { id, fromStart, exit, moved }) {
  let c = clip[id];
  const p = () => store.get().prefs;
  const pref = (k, v) => store.change(s => { s.prefs[k] = v; });

  root.className = 'player';
  root.tabIndex = -1;
  root.setAttribute('aria-label', 'Player');
  root.innerHTML = `
    <video playsinline preload="auto"></video>
    <div class="caps" aria-hidden="true"></div>
    <button class="big" data-do="play" aria-label="Play" tabindex="-1">${icon('play')}</button>
    <div class="wait" role="status" hidden>Loading</div>
    <div class="top bar">
      <button class="round" data-do="exit" aria-label="Back" title="Back (Esc)">${icon('left')}</button>
      <div class="now"><h1></h1><p data-about></p></div>
    </div>
    <div class="low bar">
      <div class="seek">
        <input type="range" min="0" step="1" value="0" aria-label="Position">
        <div class="peek" hidden><video muted playsinline preload="metadata" tabindex="-1"></video><span></span></div>
      </div>
      <div class="keys">
        <button class="round" data-do="play"></button>
        <button class="round" data-do="back" aria-label="10 seconds back" title="10 seconds back (J)">${icon('back10')}</button>
        <button class="round" data-do="fwd" aria-label="10 seconds forward" title="10 seconds forward (L)">${icon('fwd10')}</button>
        <button class="round" data-do="next" aria-label="Next" title="Next (N)">${icon('next')}</button>
        <span class="time"><span data-t>0:00</span> / <span data-d></span></span>
        <span class="sound"><button class="round" data-do="mute"></button><input type="range" min="0" max="1" step="0.05" aria-label="Volume"></span>
        <span class="silent"></span>
        <span class="gapfill"></span>
        <span class="menu" data-menu="caps"><button class="round" aria-expanded="false" aria-label="Captions" title="Captions (C)">${icon('cc')}</button><span class="sheet" hidden></span></span>
        <span class="menu" data-menu="rate"><button class="round word" aria-expanded="false" title="Speed"></button><span class="sheet" hidden></span></span>
        <button class="round" data-do="pip" aria-label="Picture in picture" title="Picture in picture">${icon('pip')}</button>
        <button class="round" data-do="full" title="Full screen (F)">${icon('full')}</button>
      </div>
    </div>
    <div class="over" hidden></div>
    <p class="sr" role="status"></p>`;
  const $ = s => root.querySelector(s);
  const v = $('video'), seek = $('.seek input'), peek = $('.peek'), peekV = $('.peek video'), over = $('.over'), vol = $('.sound input');
  let idle, slow, saved = 0, blobUrl = null, wanted = 0, ranFrom = 0, dead = false, count = null, dragging = false;

  /* ---------- load ---------- */
  function load(next, at = resumeAt(next), auto = true) {
    c = next; wanted = ranFrom = at; saved = 0;
    root.dataset.state = 'load';
    over.hidden = true; clearInterval(count);
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
    v.innerHTML = c.caps ? `<track kind="captions" srclang="en" label="English" src="media/${c.id}.vtt" default>` : '';
    v.poster = c.still;
    v.src = c.media + (at ? `#t=${at}` : '');
    peekV.src = c.media;
    const track = v.textTracks[0];
    if (track) { track.mode = 'hidden'; track.oncuechange = caps; }
    $('.top h1').textContent = fullName(c);
    $('[data-about]').textContent = `${c.no ? `${c.no} of ${title[c.title].clips.length} · ` : ''}${title[c.title].by}, ${c.year}`;
    document.title = `${c.name} · Bobine`;
    seek.max = c.secs; $('[data-d]').textContent = mmss(c.secs);
    const quiet = !c.caps && c.sound === 'Silent film' ? 'Silent film' : c.caps ? 'No sound' : '';
    $('.silent').textContent = quiet; $('.sound').hidden = !!quiet;
    $('[data-menu="caps"]').hidden = !c.caps;
    $('[data-do="next"]').hidden = !following();
    paint(); caps(); media();
    if (auto) go(); else show();
    moved?.(c);
  }
  // Some simple servers cannot send a part of a file. Then nothing can be skipped, so take the file as a whole.
  v.onloadedmetadata = async () => {
    v.playbackRate = p().rate;
    const can = v.seekable.length && v.seekable.end(v.seekable.length - 1) > 1;
    if (!can && !blobUrl) {
      try {
        const mine = c, res = await fetch(c.media);
        if (!res.ok) throw 0;
        const file = await res.blob();
        if (dead || mine !== c) return;
        const at = Math.max(wanted, v.currentTime), on = !v.paused;
        blobUrl = URL.createObjectURL(file); wanted = at;
        v.src = blobUrl; peekV.src = blobUrl;
        if (on) go();
      } catch { failed(); }
    } else if (wanted && Math.abs(v.currentTime - wanted) > 1) v.currentTime = wanted;
  };
  function go() {
    v.volume = p().volume; v.muted = p().muted;
    v.play().catch(e => { if (e.name === 'NotAllowedError') { root.dataset.state = 'paused'; paint(); show(); } });
  }
  const toggle = () => v.paused || v.ended ? go() : v.pause();
  const jump = t => { v.currentTime = Math.min(c.secs - .1, Math.max(0, t)); paint(); show(); };

  /* ---------- what comes after ---------- */
  const following = () => { const all = title[c.title].clips; return all[all.indexOf(c) + 1]; };

  /* ---------- paint ---------- */
  function paint() {
    const t = v.currentTime || wanted || 0, on = !v.paused && !v.ended;
    if (!dragging) { seek.value = t; $('[data-t]').textContent = mmss(t); }
    seek.style.setProperty('--at', `${t / c.secs * 100}%`);
    const b = v.buffered; seek.style.setProperty('--got', `${b.length ? b.end(b.length - 1) / c.secs * 100 : 0}%`);
    seek.setAttribute('aria-valuetext', `${spoken(t)} of ${spoken(c.secs)}`);
    const pb = $('.keys [data-do="play"]');
    if (pb.dataset.on !== String(on)) { pb.dataset.on = on; pb.innerHTML = icon(on ? 'pause' : 'play'); pb.ariaLabel = on ? 'Pause' : 'Play'; pb.title = pb.ariaLabel + ' (Space)'; pop(pb); }
    const m = $('[data-do="mute"]'), off = v.muted || !v.volume;
    if (m.dataset.on !== String(off)) { m.dataset.on = off; m.innerHTML = icon(off ? 'mute' : 'vol'); m.ariaLabel = off ? 'Sound on' : 'Sound off'; m.title = m.ariaLabel + ' (M)'; pop(m); }
    vol.value = off ? 0 : v.volume; vol.style.setProperty('--at', `${vol.value * 100}%`);
    $('[data-menu="rate"] button').textContent = `${v.playbackRate}×`;
    $('[data-menu="rate"] button').setAttribute('aria-label', `Speed, now ${v.playbackRate}`);
    $('[data-menu="caps"] button').toggleAttribute('data-on', p().caps);
    const f = $('[data-do="full"]'), fs = !!document.fullscreenElement; f.ariaLabel = fs ? 'Leave full screen' : 'Full screen';
  }
  function caps() {
    const box = $('.caps'), track = v.textTracks[0];
    const cues = p().caps && c.caps && track?.activeCues ? [...track.activeCues] : [];
    box.innerHTML = cues.length ? `<span>${esc(cues.map(q => q.text).join('\n'))}</span>` : '';
    box.dataset.size = p().capSize;
  }

  /* ---------- remember ---------- */
  function keep() {
    const t = v.currentTime;
    if (!t || root.dataset.state === 'load') return;
    if (t < ranFrom + .2) return;   // opened or jumped to, but not watched: the old place stays
    if (t >= c.secs * DONE) return finish();
    if (t < 3) return;
    store.change(s => { s.pos[c.id] = { t: Math.round(t * 10) / 10, at: Date.now() }; });
  }
  function finish() {
    if (store.get().seen[c.id] && !store.get().pos[c.id]) return;
    store.change(s => { delete s.pos[c.id]; s.seen[c.id] = Date.now(); });
  }

  /* ---------- the end ---------- */
  v.onended = () => {
    finish(); paint();
    const n = following();
    if (n) nextCard(n, p().next); else ended();
  };
  function advance() { load(following(), 0); root.focus(); }
  function nextCard(n, auto) {
    root.dataset.state = 'end'; show();
    over.className = 'over card'; over.hidden = false;
    over.innerHTML = `
      <img src="${n.still}" alt="" style="object-position:${n.focus}">
      <div><p>Next<span data-n></span></p><h2>${esc(n.name)}</h2><p>${mmss(n.secs)}</p>
      <div class="row"><button class="btn main" data-now>${icon('play')}Play now</button><button class="btn quiet" data-stop>Stop here</button></div></div>`;
    over.querySelector('[data-now]').onclick = advance;
    over.querySelector('[data-stop]').onclick = leave;
    over.querySelector('[data-now]').focus();
    $('.sr').textContent = `Next: ${n.name}`;
    if (!auto) return;
    const until = Date.now() + PAUSE * 1000;
    const tick = () => { const s = Math.ceil((until - Date.now()) / 1000); if (s <= 0) { clearInterval(count); advance(); } else over.querySelector('[data-n]').textContent = ` in ${s}`; };
    tick(); count = setInterval(tick, 250);
    // whoever moves on to "Stop here" gets the time to decide
    over.onkeydown = e => { if (e.key === 'Tab') { clearInterval(count); over.querySelector('[data-n]').textContent = ''; } };
  }
  function ended() {
    root.dataset.state = 'end'; show();
    const t = title[c.title], seen = store.get().seen, others = clips.filter(x => x.title !== t.id && x.no < 2);
    const pick = [...others].sort((a, b) => (!!seen[a.id] - !!seen[b.id]) || ((title[b.title].kind === t.kind) - (title[a.title].kind === t.kind))).slice(0, 3);
    over.className = 'over done'; over.hidden = false;
    over.innerHTML = `<h2>That was ${esc(t.name)}.</h2>
      <div class="row"><button class="btn main" data-leave>Done</button><button class="btn second" data-again>Watch it again</button></div>
      <p>Or one more:</p>
      <div class="more">${pick.map(x => `<button data-pick="${x.id}"><span class="frame"><img src="${x.still}" alt="" style="object-position:${x.focus}"></span><b>${esc(fullName(x))}</b><span>${mmss(x.secs)}</span></button>`).join('')}</div>`;
    over.querySelector('[data-again]').onclick = () => { load(t.clips[0], 0); root.focus(); };
    for (const b of over.querySelectorAll('[data-pick]')) b.onclick = () => { load(clip[b.dataset.pick]); root.focus(); };
    over.querySelector('[data-leave]').onclick = leave;
    over.querySelector('[data-leave]').focus();
  }
  function failed() {
    if (dead) return;
    clearTimeout(slow); $('.wait').hidden = true;
    root.dataset.state = 'error'; show();
    const at = v.currentTime || wanted;
    over.className = 'over card'; over.hidden = false;
    over.innerHTML = `<div><h2>${navigator.onLine ? 'This film cannot be loaded' : 'No connection'}</h2>
      <p>${navigator.onLine ? 'The file did not arrive.' : 'Films you keep on this device play without one. Settings has the switch.'}${at > 5 ? ` Your place, ${mmss(at)}, is safe.` : ''}</p>
      <div class="row"><button class="btn main" data-try>Try again</button><button class="btn quiet" data-stop>Back</button></div></div>`;
    over.querySelector('[data-try]').onclick = () => { load(c, at); root.focus(); };
    over.querySelector('[data-stop]').onclick = leave;
    over.querySelector('[data-try]').focus();
  }

  /* ---------- controls come and go ---------- */
  const menuOpen = () => root.querySelector('.menu > [aria-expanded="true"]');
  function show() {
    delete root.dataset.idle; clearTimeout(idle);
    idle = setTimeout(hide, 3000);
  }
  function hide() {
    if (dead) return;
    if (v.paused || v.ended || !over.hidden || menuOpen() || dragging || root.querySelector('.bar:hover, .bar :focus-visible')) return show();
    root.dataset.idle = '';
  }
  function menu(name, open) {
    for (const m of root.querySelectorAll('.menu')) {
      const on = m.dataset.menu === name && open;
      m.querySelector('button').setAttribute('aria-expanded', on);
      const sheet = m.querySelector('.sheet'); sheet.hidden = !on;
      if (!on) continue;
      if (!sheet.innerHTML) sheet.innerHTML = m.dataset.menu === 'rate'
        ? `<span>${RATES.map(r => `<button data-rate="${r}">${r}×</button>`).join('')}</span>`
        : `<span><button data-cap="1">On</button><button data-cap="">Off</button></span><hr><span>${SIZES.map(([k, n]) => `<button data-size="${k}">${n}</button>`).join('')}</span>`;
      chosen();
    }
    show();
  }
  function chosen() {
    for (const b of root.querySelectorAll('.sheet button')) b.setAttribute('aria-pressed', b.dataset.rate ? +b.dataset.rate === v.playbackRate : b.dataset.size ? b.dataset.size === p().capSize : !!b.dataset.cap === p().caps);
    for (const g of root.querySelectorAll('.sheet > span')) mark(g);
  }
  const acts = {
    play: toggle, exit: leave, back: () => jump(v.currentTime - 10), fwd: () => jump(v.currentTime + 10),
    next: () => { if (following()) { keep(); advance(); } },
    mute: () => { v.muted = !(v.muted || !v.volume); if (!v.muted && !v.volume) v.volume = .5; pref('muted', v.muted); pref('volume', v.volume); paint(); },
    full: () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
      else v.webkitEnterFullscreen?.();
    },
    pip: () => document.pictureInPictureElement ? document.exitPictureInPicture() : v.requestPictureInPicture().catch(() => {}),
  };
  $('[data-do="pip"]').hidden = !document.pictureInPictureEnabled;
  $('[data-do="full"]').hidden = !(root.requestFullscreen || v.webkitEnterFullscreen);

  let touch = false;
  root.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
  root.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') show(); });
  root.onclick = e => {
    const b = e.target.closest('[data-do]');
    if (b) { menu(); acts[b.dataset.do](); return show(); }
    const s = e.target.closest('.sheet button');
    if (s) {
      if (s.dataset.rate) { v.playbackRate = +s.dataset.rate; pref('rate', v.playbackRate); menu(); $('[data-menu="rate"] button').focus(); }
      else { if (s.dataset.size) pref('capSize', s.dataset.size); else pref('caps', !!s.dataset.cap); caps(); chosen(); show(); }
      return paint();
    }
    const m = e.target.closest('.menu > button');
    if (m) return menu(m.parentNode.dataset.menu, m.getAttribute('aria-expanded') !== 'true');
    if (menuOpen()) return menu();
    if (e.target !== v || !over.hidden) return;
    if (!touch) return toggle();
    if ('idle' in root.dataset) show(); else if (!v.paused) root.dataset.idle = '';
  };
  root.ondblclick = e => { if (e.target === v && !touch) acts.full(); };

  let play = false;
  seek.addEventListener('pointerdown', () => { dragging = true; play = !v.paused; });
  addEventListener('pointerup', release);
  function release() { if (!dragging) return; dragging = false; if (play) go(); paint(); }
  seek.oninput = () => { if (dragging && !v.paused) v.pause(); v.currentTime = +seek.value; $('[data-t]').textContent = mmss(seek.value); seek.style.setProperty('--at', `${seek.value / c.secs * 100}%`); show(); };
  let asked = 0;
  $('.seek').addEventListener('pointermove', e => {
    const r = seek.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    peek.hidden = false; peek.style.setProperty('--x', x); peek.querySelector('span').textContent = mmss(x * c.secs);
    if (Date.now() - asked > 120 && !peekV.seeking) { asked = Date.now(); peekV.currentTime = x * c.secs; }
  });
  $('.seek').addEventListener('pointerleave', () => { peek.hidden = true; });
  vol.oninput = () => { v.volume = +vol.value; v.muted = !v.volume; pref('volume', v.volume); pref('muted', v.muted); paint(); };

  const KEYS = {
    ' ': toggle, k: toggle, j: acts.back, l: acts.fwd, ArrowLeft: () => jump(v.currentTime - 5), ArrowRight: () => jump(v.currentTime + 5),
    ArrowUp: () => volume(.1), ArrowDown: () => volume(-.1), m: acts.mute, f: acts.full, n: acts.next,
    c: () => { if (c.caps) { pref('caps', !p().caps); caps(); paint(); } },
  };
  const volume = d => { v.muted = false; v.volume = Math.min(1, Math.max(0, Math.round((v.volume + d) * 10) / 10)); pref('volume', v.volume); pref('muted', false); paint(); show(); };
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') {
      const m = menuOpen();
      e.preventDefault();
      if (m) { menu(); m.focus(); } else if (!document.fullscreenElement) leave();
      return;
    }
    show();
    const el = e.target, range = el.matches?.('input[type=range]');
    if (e.key === ' ' && el.closest?.('button')) return;
    if (range && (/^(Home|End|Page)/.test(e.key) || (el === vol && e.key.startsWith('Arrow')))) return;
    if (!over.hidden && e.key !== 'f') return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); return jump(c.secs * e.key / 10); }
    const f = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (f) { e.preventDefault(); f(); }
  }
  addEventListener('keydown', key);

  /* ---------- the video speaks ---------- */
  v.onplay = () => { root.dataset.state = 'play'; paint(); show(); };
  v.onplaying = () => { clearTimeout(slow); $('.wait').hidden = true; root.dataset.state = 'play'; };
  v.onpause = () => { if (v.ended) return; root.dataset.state = 'paused'; keep(); paint(); show(); };
  v.onwaiting = () => { clearTimeout(slow); slow = setTimeout(() => { $('.wait').hidden = false; }, 500); };
  v.onerror = () => { if (v.getAttribute('src')) failed(); };
  v.ontimeupdate = () => { paint(); if (Date.now() - saved > 4000 && !v.paused) { saved = Date.now(); keep(); } };
  v.onseeking = () => { ranFrom = v.currentTime; };
  v.onprogress = v.onseeked = v.onratechange = paint;
  document.addEventListener('fullscreenchange', paint);
  const away = () => keep();
  addEventListener('pagehide', away); document.addEventListener('visibilitychange', away);

  function media() {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: c.name, artist: `${title[c.title].by}, ${c.year}`, album: 'Bobine', artwork: [{ src: new URL(c.still, location.href).href, type: 'image/webp' }] });
    const set = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch { /* not known here */ } };
    set('play', go); set('pause', () => v.pause()); set('seekbackward', acts.back); set('seekforward', acts.fwd);
    set('seekto', d => jump(d.seekTime)); set('nexttrack', following() ? acts.next : null);
  }
  function leave() { keep(); exit(c); }

  load(c, fromStart ? 0 : resumeAt(c));
  root.focus({ preventScroll: true });
  root.animate({ opacity: [0, 1] }, { duration: calm() ? 120 : 200, easing: EASE });

  return () => {
    dead = true; keep();
    clearInterval(count); clearTimeout(idle); clearTimeout(slow);
    removeEventListener('keydown', key); removeEventListener('pointerup', release); removeEventListener('pagehide', away);
    document.removeEventListener('visibilitychange', away); document.removeEventListener('fullscreenchange', paint);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    if (document.pictureInPictureElement) document.exitPictureInPicture?.().catch(() => {});
    v.onerror = v.onpause = v.onseeking = v.ontimeupdate = v.onended = v.onloadedmetadata = null; v.pause();
    // it fades while the page below can be used already
    root.inert = true; root.style.pointerEvents = 'none';
    root.animate({ opacity: [1, 0] }, { duration: calm() ? 120 : 180, easing: EASE, fill: 'forwards' }).finished.finally(() => {
      root.remove(); v.removeAttribute('src'); v.load(); peekV.removeAttribute('src'); peekV.load();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    });
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
  };
}
