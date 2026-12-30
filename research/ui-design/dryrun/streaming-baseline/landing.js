import { TITLES, PARTS, byId, clock, lasts, runtime, partName, label, fitWatch } from './shared/catalogue.js';
import { drawFilm, drawPoster, mount, still, fontsReady } from './shared/film.js';
import { icon, wordmark, dog, esc, fitLetters } from './shared/ui.js';
import { Sound } from './shared/sound.js';
import * as store from './shared/store.js';

const $ = (s) => document.querySelector(s), sound = new Sound();
$('.nav .brand').innerHTML = wordmark; $('#dog').innerHTML = dog; $('#dog2').innerHTML = dog;
const going = store.carryOn()[0]; if (going?.t) $('#start').textContent = `Carry on from ${clock(going.t)}`, $('#start').href = `app/#/watch/${going.part.id}`;

/* the screen: real scenes, cut together, with their own captions and sound */
const CUTS = [['second-keeper-1', 39, 47.6], ['lift-music-1', 53, 61.2], ['crumb', 31, 43], ['under-the-ice', 57.6, 68], ['moth-radio', 39, 49.4], ['plot-17', 68, 77.5], ['last-bus-3', 19.5, 34], ['goalkeeper', 51, 65]];
let cut = 0, T0 = CUTS[0][1], last = 0, held = still.matches, loud = false, capNow; const reel = $('#reel'), screen = $('#screen');
const voiced = () => new Set(PARTS[CUTS[cut][0]].lines.map((l) => l.who).filter((w) => w !== '~')).size > 1;
function shown() { const p = PARTS[CUTS[cut][0]]; $('#now').innerHTML = `${esc(p.title.name)}`; screen.href = `app/#/watch/${p.id}?t=${CUTS[cut][1]}`; screen.setAttribute('aria-label', `${p.title.name}. Watch it from here`); }
function buttons() { $('#sound').innerHTML = icon(loud ? 'loud' : 'mute') + (loud ? 'Sound on' : 'Sound'); $('#sound').setAttribute('aria-pressed', loud); $('#hold').innerHTML = icon(held ? 'play' : 'pause'); $('#hold').setAttribute('aria-label', held ? 'Play the scenes' : 'Pause the scenes'); $('#hold').setAttribute('aria-pressed', held); }
mount(reel, (c, w, h) => {
  const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; if (!held) T0 += dt; if (T0 > CUTS[cut][2]) { cut = (cut + 1) % CUTS.length; T0 = CUTS[cut][1]; shown(); if (loud) sound.start(PARTS[CUTS[cut][0]], T0); }
  const p = PARTS[CUTS[cut][0]]; drawFilm(c, w, h, p, T0); if (loud && !held) sound.tick(T0); const l = p.lines.find((x) => x.at <= T0 && x.end > T0), html = !l ? '' : l.who === '~' ? `<span><em>(${esc(l.text)})</em></span>` : `<span>${voiced() ? `<i>${esc(label(p, l.who))}:</i> ` : ''}${esc(l.text)}</span>`; if (html !== capNow) $('#cap').innerHTML = capNow = html;
}, { live: true, dpr: 1.5 });
const hush = () => { if (loud) { loud = false; sound.stop(); buttons(); } };
$('#sound').onclick = () => { loud = !loud; if (loud) { if (held) held = false; sound.start(PARTS[CUTS[cut][0]], T0); } else sound.stop(); buttons(); };
$('#hold').onclick = () => { held = !held; if (held) sound.stop(); else if (loud) sound.start(PARTS[CUTS[cut][0]], T0); buttons(); }; shown(); buttons();
new IntersectionObserver(([e]) => { if (!e.isIntersecting) hush(); }).observe(reel); document.addEventListener('visibilitychange', () => document.hidden && hush());

/* the dog watches the screen, unless you do something more interesting */
let lookT; for (const d of document.querySelectorAll('.dog')) addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = d.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const on = screen.matches(':hover'), dx = e.clientX - r.left - r.width / 2; d.dataset.look = on || Math.abs(dx) < r.width * .55 ? '' : dx < 0 ? 'left' : 'right'; clearTimeout(lookT); lookT = setTimeout(() => document.querySelectorAll('.dog').forEach((x) => { x.dataset.look = ''; }), 2600); }, { passive: true });
document.querySelectorAll('a.btn[href^="app/"]').forEach((a) => { const g = (on) => () => document.querySelectorAll('.dog').forEach((d) => d.classList.toggle('glad', on)); a.addEventListener('pointerenter', g(true)); a.addEventListener('pointerleave', g(false)); a.addEventListener('focus', g(true)); a.addEventListener('blur', g(false)); });

/* the wall takes the colour of the poster you point at */
const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'Twelve'], total = Math.round(TITLES.reduce((s, t) => s + runtime(t), 0) / 60), films = $('#films');
$('#sum').textContent = `${words[TITLES.length] || TITLES.length} titles, and you can see all of them in ${total} minutes`;
$('#wall').innerHTML = TITLES.map((t) => `<a href="app/#/title/${t.id}" aria-label="${esc(t.name)}. ${esc(t.blurb)}" data-id="${t.id}"><canvas aria-hidden="true"></canvas></a>`).join('');
for (const a of $('#wall').children) { const t = byId[a.dataset.id], m = mount(a.firstChild, (c, w, h, s) => drawPoster(c, w, h, t, t.poster[2] + s), { maxW: 640 }); const on = () => { films.style.setProperty('--wall', t.c.bg); films.dataset.tone = t.c.tone; if (!still.matches) m.play(); }, off = () => m.pause(); a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on()); a.addEventListener('focus', () => a.matches(':focus-visible') && on()); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); }

/* minutes */
let stills = [], set = []; function fit() {
  const n = +$('#range').value; set = fitWatch(n, 3, store.isDone); const left = n * 60 - set.reduce((s, p) => s + p.dur, 0); $('#mins').textContent = `${n} minutes`; $('#range').setAttribute('aria-valuetext', `${n} minutes`); stills.forEach((m) => m.stop());
  const L = $('#line'); L.className = 'strip' + (set.length > 6 ? ' many' : ''); L.innerHTML = set.map((p) => `<li style="--d:${p.dur}"><a href="app/#/title/${p.title.id}"><canvas aria-hidden="true"></canvas><b>${esc(p.title.name)}</b><small>${p.title.kind === 'series' ? `Part ${p.n}, ` : ''}${clock(p.dur)}</small></a></li>`).join('') + (left > 20 ? `<li class="spare" style="--d:${left}"></li>` : '');
  stills = [...L.querySelectorAll('canvas')].map((c, i) => mount(c, (x, w, h) => drawFilm(x, w, h, set[i], set[i].shots[1][0] + 5), { maxW: 700 })); $('#fitgo').textContent = set.length === 1 ? 'Watch this one' : `Watch these ${set.length}`; $('#fitgo').href = `app/#/watch/${set[0].id}?q=1`;
} $('#range').addEventListener('input', fit); fit(); $('#fitgo').addEventListener('click', () => store.change((s) => { s.queue = { ids: set.map((p) => p.id) }; }, true));

/* the cast */
const CAST = [['second-keeper-2', 'Heron', 43, 48.4], ['lift-music-2', 'Lift', 23, 19], ['last-bus-1', 'Ada', 26, 27], ['postcard', 'Volcano', 35, 36], ['goalkeeper', 'Len', 24, 26], ['moth-radio', 'Vesper', 30, 9]];
$('#cast').innerHTML = CAST.map(([id, who, at]) => { const p = PARTS[id], l = p.lines.find((x) => x.at === at && x.who === who); return `<li><button data-id="${id}"><span class="face"><canvas aria-hidden="true"></canvas></span><b>${esc(label(p, who))}</b><q>${esc(l.text)}</q></button></li>`; }).join('');
[...document.querySelectorAll('#cast button')].forEach((b, i) => { const [id, who, at, look] = CAST[i], p = PARTS[id], l = p.lines.find((x) => x.at === at && x.who === who), m = mount(b.querySelector('canvas'), (c, w, h, s) => drawFilm(c, w, h, p, s ? at + s % (l.end - at) : look), { maxW: 560 }); let t; b.onclick = () => { hush(); document.querySelectorAll('#cast .on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); m.play(); const d = sound.say(l.text, p.title.voices[who]) || 2; clearTimeout(t); t = setTimeout(() => { b.classList.remove('on'); m.rest(); }, d * 1000 + 250); }; });

/* one scene, any shape */
if (innerWidth < 700) $('#bender').value = 0; const bend = $('#bend'), box = $('.frame'); function shape() { const k = +$('#bender').value / 100, ar = .62 + k * (1.778 - .62), W = box.clientWidth, H = box.clientHeight, h = Math.min(H, W / ar); bend.style.width = h * ar + 'px'; bend.style.height = h + 'px'; $('#bender').setAttribute('aria-valuetext', k < .2 ? 'Upright phone' : k < .7 ? 'Tablet' : 'Wide screen'); } $('#bender').addEventListener('input', shape); addEventListener('resize', shape); shape();
mount(bend, (c, w, h, s) => drawFilm(c, w, h, PARTS['second-keeper-4'], 69 + s % 11), { live: true, dpr: 1.5 });
