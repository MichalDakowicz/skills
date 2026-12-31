import { titles, title, clip, icon, esc, plural } from './app/js/parts.js';
import { search, mmss } from './app/js/util.js';
import { nextClip, resumeAt } from './app/js/player.js';
import { EASE, mark, pictures, pop } from './app/js/motion.js';

const $ = s => document.querySelector(s), A = 'app/';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the screen */
const SHOW = ['beetle', 'coffee', 'cam2', 'spring', 'swallow', 'serp', 'glass', 'motorist'];
const video = $('.screen video'), img = $('.screen img'), still = $('[data-still]'), now = $('[data-now]'), strip = $('.reelstrip');
let on = clip[SHOW[0]], moving = !calm, top = null;
strip.innerHTML = SHOW.map(id => `<button data-id="${id}" aria-label="${esc(clip[id].name)}" title="${esc(clip[id].name)}"><img src="${A}${clip[id].still}" alt="" width="640" height="480" style="object-position:${clip[id].focus}"></button>`).join('');
function label() {
  now.href = `${A}#/play/${on.id}`; now.innerHTML = `${icon('play')}${esc(on.name)}, ${mmss(on.secs)}`;
  for (const b of strip.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.id === on.id);
  mark(strip);
  still.innerHTML = icon(moving ? 'pause' : 'play'); still.ariaLabel = still.title = moving ? 'Stop the picture' : 'Let the picture run';
}
function picture(el) { el.src = A + on.still; el.alt = `From “${on.name}”, ${on.year}`; el.style.objectPosition = on.focus; }
function start() {
  delete video.dataset.on;
  if (!moving) return video.removeAttribute('src'), video.load();
  video.style.objectPosition = on.focus; video.src = `${A}${on.media}#t=${on.from}`; video.play().catch(() => {});
}
// the new picture comes in over the running one, which goes on until it is covered; the last one pressed wins
function show(id) {
  if (id === on.id) return;
  on = clip[id]; label();
  const mine = img.cloneNode(); picture(mine); top?.after(mine) || video.after(mine); const under = top; top = mine;
  mine.animate({ opacity: [0, 1] }, { duration: calm ? 120 : 260, easing: EASE }).finished.then(() => {
    under?.remove(); if (top !== mine) return;
    picture(img); start(); mine.remove(); top = null;
  });
}
video.onplaying = () => { video.dataset.on = ''; };
video.ontimeupdate = () => { if (video.currentTime > on.from + 12) video.currentTime = on.from; };   // the good part, again
strip.onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.id); };
still.onclick = () => { moving = !moving; label(); pop(still); if (!moving) video.pause(); else if (video.getAttribute('src')) video.play().catch(() => {}); else start(); };
label(); picture(img); start();
new IntersectionObserver(([e]) => { if (!moving) return; if (e.isIntersecting) video.play().catch(() => {}); else video.pause(); }).observe(video);
addEventListener('resize', () => mark(strip)); document.fonts.ready.then(() => mark(strip));

/* frames */
const frame = t => `<a href="${A}#/film/${t.id}"><span class="frame"><img src="${A}${t.still}" alt="" loading="lazy" width="640" height="480" style="object-position:${t.focus}"></span><b>${esc(t.name)}</b><span class="meta"><span class="len">${t.eps ? `${plural(t.eps.length, 'film')}, ` : ''}${mmss(t.secs)}</span> <span>${t.year}</span></span></a>`;
$('.films .wall').innerHTML = titles.map(frame).join('');
pictures($('.films'));

/* the app's own search */
const lq = $('#lq'), hits = $('.hits');
function find() {
  const list = search(titles, lq.value).slice(0, 4);
  hits.innerHTML = list.length ? list.map(frame).join('') : `<p>Nothing for “${esc(lq.value)}”. Try “moon” or “1903”.</p>`;
}
lq.oninput = find; find();
$('.find form').onsubmit = e => { e.preventDefault(); location.href = `${A}#/browse${lq.value.trim() ? '?q=' + encodeURIComponent(lq.value.trim()) : ''}`; };

/* somebody who was here before sees their own place */
const c = nextClip(title.caminandes), at = resumeAt(c);
if (at) { $('.stop img').src = A + c.still; $('.stop .bar-t i').style.width = `${at / c.secs * 100}%`; $('[data-go]').textContent = `Continue at ${mmss(at)}`; $('[data-go]').href = `${A}#/play/${c.id}`; }
