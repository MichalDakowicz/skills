import { TITLES, FLOORS, byId, clock } from './shared/catalog.js';
import { paint, ceiling } from './shared/scenes.js';
import { windowHTML, hangAll, fonts, applyLight, onSystemLight } from './shared/window.js';
import * as store from './shared/store.js';

const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
const light = () => applyLight(store.state.prefs.light); light(); onSystemLight(light); store.onChange(light);
const room = t => `app/#/title/${t.id}`, on = (t, at, ep = t.eps[0]) => ({ state: 'lit', ep, t: at });

$('#hero-wins').innerHTML = [['umbrella-weather', 57, 'round'], ['the-kite-exam', 34, 'arch'], ['night-goods', 12, 'triple']].map(([id, at, shape]) => { const t = byId(id); return windowHTML(t, { href: room(t), shape, st: on(t, at), name: false }).replace('<a ', `<a aria-label="${t.name}" `); }).join('');
$('#floors').innerHTML = [3, 2, 1].map(f => `<section class="floor" aria-labelledby="f${f}"><h3 id="f${f}"><b aria-hidden="true">${f}</b> ${FLOORS[f]}</h3><div class="row">${TITLES.filter(t => t.floor === f).map(t => windowHTML(t, { href: room(t) })).join('')}</div></section>`).join('');

/* ---------- the flat you can leave ---------- */
const film = byId('salt-moon'), ep = film.eps[0]; let demoT = 40, home = true;
$('#demo').innerHTML = windowHTML(film, { tag: 'div', name: false, st: on(film, demoT) }); $('.room').style.setProperty('--hue', film.hue);
const demoWin = $('#demo .win');
$('#demo-btn').onclick = () => {
  home = !home; $('.room').classList.toggle('dark', !home); const at = clock(demoT);
  $('#when').textContent = home ? 'Wednesday, 22:45' : 'Tuesday, 23:11'; $('#leave-h').textContent = home ? 'There you are.' : 'Good night.';
  $('#demo-say').textContent = home ? `It went on from ${at}. Same second, same crawler, no scrolling to find it.` : `You left at ${at}. The room is dark, the window is not. That is how you find it again.`;
  $('#demo-btn').textContent = home ? 'Leave again' : 'Come back the next evening'; $('#demo-go').hidden = home; $('#demo-go').textContent = `Go on from ${at} in the app`;
};
$('#demo-go').onclick = () => store.saveAt(ep.key, demoT); // the promise is real: the app opens at this second

/* ---------- switches that spring back ---------- */
const NO = [['Previews that start by themselves', 'In the app a window stays still until you go in.'], ['A sign-up before you see anything', 'You are already inside.'], ['Credits squeezed into a corner', 'They run in full. They take nine seconds.']];
$('#switches').innerHTML = NO.map(([a, say]) => `<li><button class="wall-switch"><i></i></button><p><b>${a}</b><span>${say}</span></p></li>`).join('');
document.querySelectorAll('.wall-switch').forEach((b, i) => { b.setAttribute('aria-label', `Try the switch: ${NO[i][0]}. It springs back.`); b.onclick = () => { b.classList.add('up'); setTimeout(() => b.classList.remove('up'), 420); }; });

/* ---------- people come home: a floor lights up window by window when you reach it ---------- */
const arrive = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; arrive.unobserve(e.target); [2, 0, 3, 1].forEach((n, i) => setTimeout(() => e.target.children[n].classList.add('tonight'), calm.matches ? 0 : 200 + i * 260)); }), { threshold: .45 });
document.querySelectorAll('#floors .row').forEach(r => arrive.observe(r));

/* ---------- life in the windows: only those on screen, 15 pictures a second ---------- */
let paused = calm.matches, last = 0, prev = 0, clockT = 0; const seen = new Set();
const watch = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))));
function tick(now) {
  requestAnimationFrame(tick); if (now - last < 66) return; const dt = Math.min(.2, (now - prev) / 1000); prev = last = now; if (paused) return; clockT += dt;
  if (home && seen.has(demoWin)) { demoT += dt; if (demoT > ep.dur - 12) demoT = 8; demoWin.style.setProperty('--done', (demoT / ep.dur).toFixed(4)); }
  for (const w of seen) { const t = byId(w.dataset.id), e = t.eps[w.dataset.ep - 1], c = w.querySelector('canvas'), at = w === demoWin ? demoT : 6 + (+w.dataset.at - 6 + clockT) % (e.dur - 16); if (c.width > 300 || w === demoWin) { paint(c, t, e, at, { text: false }); if (w.classList.contains('lit') && Math.random() < .08) w.style.setProperty('--glow', ceiling(c).join(' ')); if (w !== demoWin && w.classList.contains('lit')) w.style.setProperty('--done', (at / e.dur).toFixed(4)); } }
}
const pause = $('#pause'), say = () => { pause.setAttribute('aria-pressed', paused); pause.textContent = paused ? 'Let the windows play' : 'Pause the windows'; }; pause.onclick = () => { paused = !paused; say(); }; say();

fonts.then(() => {
  hangAll(document, byId); document.querySelectorAll('.win').forEach(w => watch.observe(w)); requestAnimationFrame(tick);
  // the sign is painted on the tiles: line its texture up with the wall
  const sign = $('.painted'), fit = () => { const r = sign.getBoundingClientRect(); sign.style.backgroundPosition = `${-r.left}px ${-(r.top + scrollY)}px, 0 0`; }; fit(); addEventListener('resize', fit);
});
