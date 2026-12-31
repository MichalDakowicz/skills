import { clips, clip, titles, title, fullName, icon, esc, toast, plural } from './parts.js';
import { KINDS } from './films.js';
import { mmss, spoken, search } from './util.js';
import { store, applyTheme, isDark } from './store.js';
import { EASE, flip, enter, travel, stopTravel, mark, pictures, pop, recolour, byKeys } from './motion.js';
import { openPlayer, resumeAt, nextClip } from './player.js';

const main = document.getElementById('main'), stage = document.getElementById('stage'), q = document.getElementById('q');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LEN = { short: ['Under 2 minutes', t => t.clips.some(c => c.secs < 120)], mid: ['2 to 4 minutes', t => t.clips.some(c => c.secs >= 120 && c.secs <= 240)], long: ['Over 4 minutes', t => t.clips.some(c => c.secs > 240)] };
const SORT = { pick: 'Our order', short: 'Shortest first', long: 'Longest first', old: 'Oldest first', new: 'Newest first', az: 'A to Z' };
let last = null, closePlayer = null, here = 0;
const scrolls = new Map();

/* ---------- pieces ---------- */
const inList = id => store.get().list.includes(id);
const seenAll = t => t.clips.every(c => store.get().seen[c.id]);
const listButton = (t, wide) => { const on = inList(t.id); return `<button class="${wide ? 'btn second' : 'round'}" ${wide ? 'data-k="b-list"' : ''} data-list="${t.id}" aria-pressed="${on}" ${wide ? '' : `aria-label="${on ? 'In my list' : 'Add to my list'}: ${esc(t.name)}" title="${on ? 'In my list' : 'Add to my list'}"`}>${icon(on ? 'check' : 'plus')}${wide ? (on ? 'In my list' : 'My list') : ''}</button>`; };

// data-k: the same film in the same group keeps its identity when the page is drawn again
let group = '';
function card(x) {
  const t = x.clips ? x : title[x.title], c = x.clips ? null : x, one = c || nextClip(t);
  const seen = c ? store.get().seen[c.id] : seenAll(t);
  const meta = c || !t.eps ? `<span class="len">${mmss((c || t).secs)}</span>` : `<span class="len">${plural(t.eps.length, 'film')}, ${mmss(t.secs)}</span>`;
  return `<article class="card" data-k="${group}${(c || t).id}" ${c?.no ? `data-clip="${c.id}"` : ''} data-title="${t.id}">
    <a href="#/film/${t.id}${c?.no ? `?ep=${c.id}` : ''}">
      <span class="frame" data-preview="${one.id}"><img src="${(c || t).still}" alt="" width="640" height="480" loading="lazy" style="object-position:${t.focus}"></span>
      <b>${esc((c || t).name)}</b>
    </a>
    <p class="meta">${meta}<span>${(c || t).year}</span>${seen ? `<span class="seen">${icon('check')}Seen</span>` : ''}</p>
    ${c?.no ? '' : listButton(t)}
  </article>`;
}
function openCard(c) {
  const at = resumeAt(c);
  return `<article class="card open" data-k="open-${c.id}" data-clip="${c.id}">
    <a href="#/play/${c.id}" aria-label="Continue ${esc(fullName(c))}, ${spoken(c.secs - at)} left">
      <span class="frame"><img src="${c.still}" alt="" width="640" height="480" style="object-position:${c.focus}"><span class="go-on">${icon('play')}</span></span>
      <span class="bar-t"><i style="width:${at / c.secs * 100}%"></i></span>
      <b>${esc(c.name)}</b>
    </a>
    <p class="meta"><span class="len">${mmss(c.secs - at)} left</span>${c.no ? `<span>${esc(title[c.title].name)}</span>` : ''}</p>
    <button class="round" data-forget="${c.id}" aria-label="Remove ${esc(c.name)} from this row" title="Remove from this row">${icon('x')}</button>
  </article>`;
}
const row = (name, items, make = card, id = '') => (group = name + '-', !items.length) ? '' : `<section class="row" data-k="row-${name}" ${id ? `id="${id}"` : ''}>
  <div class="row-head"><h2>${esc(name)}</h2><span class="arrows"><button class="round" data-by="-1" aria-label="Back in ${esc(name)}">${icon('left')}</button><button class="round" data-by="1" aria-label="On in ${esc(name)}">${icon('right')}</button></span></div>
  <div class="rail">${items.map(make).join('')}</div></section>`;
const openClips = () => { const s = store.get(); return Object.keys(s.pos).map(i => clip[i]).filter(c => c && resumeAt(c)).sort((a, b) => s.pos[b.id].at - s.pos[a.id].at); };

function arrows() {
  for (const r of main.querySelectorAll('.row')) {
    const rail = r.querySelector('.rail'), a = r.querySelector('.arrows');
    const upd = () => { const max = rail.scrollWidth - rail.clientWidth; a.hidden = max < 4; a.children[0].disabled = rail.scrollLeft < 4; a.children[1].disabled = rail.scrollLeft > max - 4; };
    rail.onscroll = upd; upd();
  }
}

/* ---------- views ---------- */
const views = {
  home() {
    main.innerHTML = `<section class="feature" aria-label="Featured"></section>
      ${row('Continue watching', openClips(), openCard, 'go-on')}
      ${row('Drawn and animated', titles.filter(t => t.kind === 'drawn'))}
      ${row('Tricks from before 1910', titles.filter(t => t.kind === 'trick'))}
      ${row('Under two minutes', clips.filter(c => c.secs < 110 && c.title !== 'lumiere'))}
      ${row('The real world, up close', [title.moon, title.fly, title.serp, ...title.lumiere.clips])}
      <p class="end"><a href="#/browse">See all ${titles.length} titles</a></p>`;
    feature(main.querySelector('.feature'));
    return 'Bobine';
  },
  browse(_, p) {
    const kind = KINDS[p.get('kind')] ? p.get('kind') : '', len = LEN[p.get('len')] ? p.get('len') : '', sort = SORT[p.get('sort')] ? p.get('sort') : 'pick', query = p.get('q') || '';
    let list = search(titles, query);
    if (kind) list = list.filter(t => t.kind === kind);
    if (len) list = list.filter(LEN[len][1]);
    const by = { short: (a, b) => a.secs - b.secs, long: (a, b) => b.secs - a.secs, old: (a, b) => a.year - b.year, new: (a, b) => b.year - a.year, az: (a, b) => a.name.localeCompare(b.name) }[sort];
    if (by) list = [...list].sort(by);
    const to = o => { const n = new URLSearchParams(p); for (const k in o) o[k] ? n.set(k, o[k]) : n.delete(k); const s = n.toString(); return '#/browse' + (s ? '?' + s : ''); };
    const chip = (k, v, label, on) => `<a class="chip" href="${to({ [k]: on ? '' : v })}" ${on ? 'aria-current="true"' : ''} data-chip="${k}-${v}">${label}</a>`;
    if (document.activeElement !== q) q.value = query;
    group = 'all-';
    const html = `<h1 tabindex="-1">${query ? `Films for “${esc(query)}”` : 'All films'}</h1>
      <div class="filters">
        <div class="chips" role="group" aria-label="Kind">${Object.entries(KINDS).map(([k, n]) => chip('kind', k, n, k === kind)).join('')}</div>
        <div class="chips" role="group" aria-label="Length">${Object.entries(LEN).map(([k, [n]]) => chip('len', k, n, k === len)).join('')}</div>
        <label class="sort">Sort <select>${Object.entries(SORT).map(([k, n]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      <p class="count" role="status">${plural(list.length, 'title')}${kind || len || query ? ` of ${titles.length}. <a href="#/browse">Clear everything</a>` : ''}</p>
      ${list.length ? `<div class="wall">${list.map(card).join('')}</div>` : `<div class="none"><h2>Nothing here for that.</h2>
        <p>${[query && `Search: “${esc(query)}”`, kind && KINDS[kind], len && LEN[len][0]].filter(Boolean).join(' · ')}</p>
        ${query && (kind || len) && search(titles, query).length ? `<a class="btn main" href="${to({ kind: '', len: '' })}">Search in all films</a>` : `<a class="btn main" href="#/browse">Show all films</a>`}</div>`}`;
    if (main.querySelector('.filters')) {
      // already here: only change what changed, so that the markers and the films can travel
      const next = document.createRange().createContextualFragment(html), old = [...main.querySelectorAll('.chip')];
      next.querySelectorAll('.chip').forEach((n, i) => { old[i].href = n.getAttribute('href'); old[i].toggleAttribute('aria-current', n.hasAttribute('aria-current')); });
      const swap = () => { for (const s of ['h1', '.count']) main.querySelector(s).replaceWith(next.querySelector(s)); main.querySelector('.wall, .none').replaceWith(next.querySelector('.wall, .none')); };
      if (document.activeElement === q) swap(); else flip(main, swap);
      main.querySelector('select').value = sort;
    } else main.innerHTML = html;
    main.querySelector('select').onchange = e => { nav(to({ sort: e.target.value === 'pick' ? '' : e.target.value }), true); main.querySelector('select').focus(); };
    return query ? `${query} · Bobine` : 'All films · Bobine';
  },
  film(id, p) {
    const t = title[id];
    if (!t) return views.lost();
    const c = clip[p.get('ep')]?.title === id ? clip[p.get('ep')] : nextClip(t), at = resumeAt(c), seen = store.get().seen;
    const like = titles.filter(x => x !== t && x.kind === t.kind).concat(titles.filter(x => x !== t && x.kind !== t.kind && Math.abs(x.secs - t.secs) < 60)).slice(0, 8);
    main.innerHTML = `<article class="film" style="--h:${t.hue}">
      <a class="poster" href="#/play/${c.id}" tabindex="-1" aria-hidden="true"><img src="${(t.eps ? c : t).still}" alt="" style="object-position:${t.focus}"></a>
      <div class="about">
        <h1 tabindex="-1" style="--long:${t.long};--k:${t.name.length < 8 ? 1.6 : 1}">${esc(t.name)}</h1>
        <p class="meta"><span class="len">${t.eps ? `${plural(t.eps.length, 'film')}, ${mmss(t.secs)}` : mmss(t.secs)}</span><span>${t.eps && t.clips.at(-1).year !== t.year ? `${t.year} to ${t.clips.at(-1).year}` : t.year}</span><span>${esc(t.by)}</span>${seenAll(t) ? `<span class="seen">${icon('check')}Seen</span>` : ''}</p>
        <p class="lead">${esc(t.text)}</p>
        <div class="acts">
          <a class="btn main" data-k="b-play" href="#/play/${c.id}">${icon('play')}${at ? `Continue at ${mmss(at)}` : 'Play'}${t.eps ? ` “${esc(c.name)}”` : ''}</a>
          ${at ? `<a class="btn second" data-k="b-start" href="#/play/${c.id}?from=0">From the start</a>` : ''}
          ${listButton(t, true)}
          ${t.eps ? '' : `<button class="btn second" data-k="b-seen" data-seen="${c.id}" aria-pressed="${!!seen[c.id]}">${seen[c.id] ? `${icon('check')}Seen` : 'Mark as seen'}</button>`}
          <button class="btn second" data-k="b-copy" data-copy>${icon('link')}Copy link</button>
        </div>
        <dl><dt>Sound</dt><dd>${esc(t.sound)}</dd>${t.note ? `<dt>Good to know</dt><dd>${esc(t.note)}</dd>` : ''}${t.land ? `<dt>Made in</dt><dd>${esc(t.land)}</dd>` : ''}
          <dt>Credit</dt><dd>${esc(t.credit)}. <a href="${t.licence[1]}">${esc(t.licence[0])}</a>, <a href="${t.source}">source</a></dd></dl>
      </div></article>
      ${t.eps ? `<section class="eps"><h2>${t.id === 'lumiere' ? 'The films' : 'Episodes'}</h2><ol>${t.clips.map(e => { const a = resumeAt(e); return `<li ${e === c ? 'aria-current="true"' : ''}>
          <a href="#/play/${e.id}"><span class="frame"><img src="${e.still}" alt="" loading="lazy" width="640" height="480" style="object-position:${e.focus}"></span>
          <span class="ep"><b>${e.no}. ${esc(e.name)}</b><span class="meta"><span class="len">${a ? `${mmss(e.secs - a)} left` : mmss(e.secs)}</span><span>${e.year}</span>${seen[e.id] ? '<span class="seen">Seen</span>' : ''}</span><span>${esc(e.text)}</span>${a ? `<span class="bar-t"><i style="width:${a / e.secs * 100}%"></i></span>` : ''}</span></a>
          <button class="round" data-seen="${e.id}" aria-pressed="${!!seen[e.id]}" aria-label="${seen[e.id] ? 'Seen' : 'Mark as seen'}: ${esc(e.name)}" title="${seen[e.id] ? 'Seen' : 'Mark as seen'}">${icon('check')}</button></li>`; }).join('')}</ol></section>` : ''}
      ${row('More like this', like)}`;
    main.querySelector('[data-copy]').onclick = async e => {
      const url = location.href.split('?')[0];
      try { await navigator.clipboard.writeText(url); toast('Link copied.'); } catch { toast(`Copy this: ${url}`); }
    };
    return `${t.name} · Bobine`;
  },
  list() {
    const s = store.get(), mine = s.list.map(i => title[i]).filter(Boolean), seen = Object.keys(s.seen).map(i => clip[i]).filter(Boolean).sort((a, b) => s.seen[b.id] - s.seen[a.id]);
    group = 'mine-';
    main.innerHTML = `<h1 tabindex="-1">My list</h1>
      ${mine.length ? `<div class="wall">${mine.map(card).join('')}</div>` : `<div class="none"><h2>Nothing kept yet.</h2><p>Press ${icon('plus')} on any film and it waits here.</p><a class="btn main" href="#/browse">Look at all films</a></div>`}
      ${row('Continue watching', openClips(), openCard, 'go-on')}
      ${seen.length ? `<section><h2>Seen, ${plural(seen.length, 'film')}, ${mmss(seen.reduce((n, c) => n + c.secs, 0))} in all</h2><div class="wall">${(group = 'seen-', seen).map(c => card(c.no ? c : title[c.title])).join('')}</div></section>` : ''}`;
    return 'My list · Bobine';
  },
  settings() {
    const p = store.get().prefs;
    const pick = (k, name, options) => `<fieldset><legend>${name}</legend><div class="chips">${options.map(([v, n]) => `<label class="chip"><input type="radio" name="${k}" value="${v}" ${String(p[k]) === v ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>`;
    main.innerHTML = `<div class="narrow"><h1 tabindex="-1">Settings</h1>
      ${pick('theme', 'Light or dark', [['system', 'Like this device'], ['light', 'Light'], ['dark', 'Dark']])}
      ${pick('next', 'After an episode', [['true', 'Play the next one after 5 seconds'], ['false', 'Wait for me']])}
      ${pick('previews', 'Previews', [['true', 'Moving, without sound'], ['false', 'Keep the pictures still']])}
      ${pick('capSize', 'Size of captions', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']])}
      <section><h2>Without a connection</h2><p id="off-text">Keep all films on this device, for a train, a plane or a bad signal.</p><div class="acts"><button class="btn second" id="off"></button></div></section>
      <section><h2>What is remembered</h2><p>Your list, what you have seen and where you stopped. Only in this browser. Nothing is sent anywhere, and nobody can bring it back if you clear the browser.</p>
        <div class="acts"><button class="btn second" id="clear">Forget what I watched</button></div></section>
      <section><h2>Keys</h2><p>Press <kbd>?</kbd> anywhere. <button class="btn quiet" data-help>Show the keys</button></p></section>
      <p><a href="#/credits">Films, licences and fonts</a> · <a href="../">About Bobine</a></p></div>`;
    main.onchange = e => { const i = e.target; if (i.type !== 'radio') return; mark(i.closest('.chips')); store.change(s => { s.prefs[i.name] = i.value === 'true' ? true : i.value === 'false' ? false : i.value; }); if (i.name === 'theme') { recolour(applyTheme); themeButton(); } };
    main.querySelector('#clear').onclick = () => {
      const { pos, seen } = structuredClone(store.get());
      if (!Object.keys(pos).length && !Object.keys(seen).length) return toast('There is nothing to forget.');
      store.change(s => { s.pos = {}; s.seen = {}; });
      toast('Forgotten. Your list is still there.', () => store.change(s => { s.pos = { ...pos, ...s.pos }; s.seen = { ...seen, ...s.seen }; }));
    };
    offline();
    return 'Settings · Bobine';
  },
  credits() {
    main.innerHTML = `<div class="narrow"><h1 tabindex="-1">Films, licences and fonts</h1>
      <p>Every film is complete. All were made smaller for this demo, at most 640 pixels wide. The oldest had noise removed and dark borders cut. Fantasmagorie starts after a modern title card. Tour of the Moon is shown without its sound.</p>
      <ul class="credits">${titles.map(t => `<li><b>${esc(t.name)}</b> (${t.year}), ${esc(t.by)}.<br>${esc(t.credit)}. <a href="${t.licence[1]}">${esc(t.licence[0])}</a>.
        ${t.eps ? t.clips.map(c => `<a href="${c.source}">${esc(c.name)}</a>`).join(', ') : `<a href="${t.source}">Source</a>`}</li>`).join('')}</ul>
      <p>The makers did not take part in this and do not endorse it.</p>
      <h2>Fonts</h2><p>Chonburi by Cadson Demak and Hanken Grotesk by the Hanken Grotesk Project Authors, both under the SIL Open Font License.</p></div>`;
    return 'Credits · Bobine';
  },
  lost() {
    main.innerHTML = `<div class="none"><h1 tabindex="-1">No film at this address.</h1><p>The link may be old, or one letter is wrong.</p><a class="btn main" href="#/">To the films</a></div>`;
    return 'Not found · Bobine';
  },
};

/* ---------- the feature ---------- */
const FEATURED = ['beetle', 'spring', 'coffee', 'caminandes', 'swallow', 'hero'];
let shown = FEATURED[Math.floor(Date.now() / 864e5) % FEATURED.length];   // another one every day
function feature(box, side) {
  const t = title[shown], c = nextClip(t), at = resumeAt(c), on = store.get().prefs.previews && !calm.matches;
  const old = box.querySelector('.screen .frame');
  box.style.setProperty('--h', t.hue);
  if (!old) box.innerHTML = `<a class="screen" tabindex="-1" aria-hidden="true"></a><div class="about"></div>
    <div class="picks"><div role="group" aria-label="Featured films">${FEATURED.map(i => `<button data-feature="${i}" aria-label="${esc(title[i].name)}" title="${esc(title[i].name)}"><img src="${title[i].still}" alt="" style="object-position:${title[i].focus}"></button>`).join('')}</div>${calm.matches ? '' : '<button class="round" data-still></button>'}</div>`;
  const screen = box.querySelector('.screen'), about = box.querySelector('.about'), still = box.querySelector('[data-still]');
  screen.href = `#/film/${t.id}`;
  // the old picture lies on top and gives way
  while (screen.children.length > 1) screen.lastChild.remove();
  screen.insertAdjacentHTML('afterbegin', `<span class="frame" data-preview="${c.id}"><img src="${(at ? c : t).still}" alt="" style="object-position:${t.focus}"></span>`);
  if (old) old.animate(calm.matches ? { opacity: [1, 0] } : { opacity: [1, 0], translate: ['0 0', `${side * -3}% 0`] }, { duration: 280, easing: EASE, fill: 'forwards' }).finished.then(() => old.remove(), () => {});
  about.innerHTML = `<h1 tabindex="-1" style="--long:${t.long};--k:${t.name.length < 8 ? 1.6 : 1}">${esc(t.name)}</h1>
      <p class="meta"><span class="len">${t.eps ? `${plural(t.eps.length, 'film')}, ` : ''}${mmss(t.secs)}</span><span>${t.year}</span><span>${esc(t.by)}</span></p>
      <p class="lead">${esc(t.text)}</p>
      <div class="acts"><a class="btn main" href="#/play/${c.id}">${icon('play')}${at ? `Continue at ${mmss(at)}` : 'Play'}</a><a class="btn second" href="#/film/${t.id}">Details</a>${listButton(t)}</div>`;
  if (old) for (const x of [...about.children].slice(0, 3)) enter(x, side);
  for (const b of box.querySelectorAll('[data-feature]')) b.setAttribute('aria-pressed', b.dataset.feature === shown);
  mark(box.querySelector('.picks > div'));
  if (still) { const name = on ? 'Stop moving pictures' : 'Show moving pictures'; if (still.title !== name) { still.innerHTML = icon(on ? 'pause' : 'play'); still.ariaLabel = still.title = name; if (old) pop(still); } }
  startPreview(screen.querySelector('[data-preview]'), 1400);
}

/* ---------- keep films on the device ---------- */
async function offline() {
  const b = document.getElementById('off'), text = document.getElementById('off-text');
  if (!('serviceWorker' in navigator) || !('caches' in window)) { b.hidden = true; text.textContent = 'This browser, or this address, does not allow it. It needs https or localhost.'; return; }
  const files = clips.flatMap(c => [c.media, c.still]).concat('media/moon.vtt').map(f => new URL(f, location.href).href);
  const cache = await caches.open('bobine-films'), have = (await cache.keys()).length;
  const ready = have >= files.length;
  b.textContent = ready ? 'Remove them again' : have ? `Continue, ${have} of ${files.length} files are here` : 'Keep all films, 25 MB';
  if (ready) text.textContent = 'All films are on this device. They play without a connection.';
  b.onclick = async () => {
    if (ready) { await caches.delete('bobine-films'); toast('Removed. The films play from the network again.'); return b.isConnected && views.settings(); }
    b.disabled = true;
    try {
      await navigator.serviceWorker.register('sw.js');
      let n = 0;
      for (const f of files) {
        if (!await cache.match(f)) { const r = await fetch(f, { cache: 'reload' }); if (r.status !== 200) throw r; await cache.put(f, r); }
        b.textContent = `${++n} of ${files.length} files`;
      }
      toast('All films are on this device now.');
    } catch { toast('It stopped before the end. What arrived is kept, press again to continue.'); }
    if (b.isConnected) views.settings();
  };
}

/* ---------- going places ---------- */
const AREAS = ['home', 'browse', 'list', 'settings'];
let pressed = null;   // the frame that was pressed, so that its picture can travel
main.addEventListener('click', e => { pressed = e.target.closest('a')?.closest('.card, .feature')?.querySelector('.frame') || null; }, true);
const parse = (hash = location.hash) => { const [path, query] = hash.slice(1).split('?'); const [, view, id] = path.split('/'); return { view: view || 'home', id, p: new URLSearchParams(query) }; };
function nav(hash, replace) {
  if (replace) { history.replaceState({ n: here }, '', hash); route(true); } else location.hash = hash;
}
function route(quiet) {
  const { view, id, p } = parse(), known = history.state?.n;
  if (!quiet) scrolls.set(here, [scrollY, ...[...main.querySelectorAll('.rail')].map(r => r.scrollLeft)]);
  const back = known !== undefined && known < here;
  if (known === undefined) { history.replaceState({ n: ++route.n }, ''); here = route.n; } else here = known;
  const from = last; last = location.hash || '#/';
  stopPreview(); stopTravel();
  const stay = view === 'browse' && !back && !!from && parse(from).view === 'browse' && !closePlayer;   // a filter: focus and scroll stay
  const leaving = !quiet && main.querySelector('.poster, .screen .frame:first-child')?.getBoundingClientRect();
  const card = !quiet && pressed && document.contains(pressed) ? pressed.getBoundingClientRect() : null; pressed = null;
  if (view === 'play') return play(id, p);
  const watched = !!closePlayer;
  if (closePlayer) { closePlayer(); closePlayer = null; behind(false); }
  main.onchange = null;
  document.title = (views[Object.hasOwn(views, view) ? view : 'lost'])(id, p);
  for (const a of document.querySelectorAll('[data-nav]')) a.toggleAttribute('aria-current', a.dataset.nav === view);
  mark(document.querySelector('.head nav')); for (const g of main.querySelectorAll('.chips')) mark(g);
  pictures(main);
  if (view !== 'browse') q.value = '';
  arrows();
  if (stay && document.activeElement === document.body) main.querySelector('h1').focus({ preventScroll: true });   // what was pressed is gone
  if (quiet || stay) return;
  const was = scrolls.get(here);
  if (was && (back || known !== undefined)) { scrollTo(0, was[0]); [...main.querySelectorAll('.rail')].forEach((r, i) => { r.scrollLeft = was[i + 1] || 0; }); }
  else scrollTo(0, 0);
  if (from && !watched && document.activeElement !== q) {
    // a film: its picture travels. An area: it comes from its side. With keys: at once.
    const was = parse(from), t = title[view === 'film' ? id : was.id];
    if (byKeys()) { /* no wait */ }
    else if (view === 'film' && card && t) { enter(main.querySelector('.about')); travel(clip[main.querySelector('.poster').hash.slice(7)]?.still || t.still, t.focus, card, main.querySelector('.poster')); }
    else if (was.view === 'film' && t && leaving && main.querySelector(`[data-title="${t.id}"] .frame`)) { enter(main); travel(t.still, t.focus, leaving, main.querySelector(`[data-title="${t.id}"] .frame`)); }
    else enter(main, AREAS.includes(view) && AREAS.includes(was.view) ? Math.sign(AREAS.indexOf(view) - AREAS.indexOf(was.view)) : 0);
  }
  if (!from || document.activeElement === q) return;
  const film = /#\/(?:film|play)\/(\w+)/.exec(from)?.[1];
  const opener = back && film && main.querySelector(`[data-clip="${film}"] a, [data-title="${film}"] a, .film .btn.main`);
  (opener || main.querySelector('h1') || main.querySelector('.feature .btn.main') || main).focus({ preventScroll: true });
}
route.n = history.state?.n || 0;
history.scrollRestoration = 'manual';

/** While a film plays, nothing behind it can be reached. */
function behind(on) {
  document.body.classList.toggle('watching', on);
  for (const el of document.querySelectorAll('.skip, .head, #warn, #main')) el.inert = on;
}
function play(id, p) {
  if (!clip[id]) return nav('#/browse', true);
  if (closePlayer) closePlayer();
  behind(true);
  const box = stage.appendChild(document.createElement('div'));
  closePlayer = openPlayer(box, {
    id, fromStart: p.get('from') === '0',
    moved: c => { if (parse().id !== c.id || p.get('from')) { history.replaceState(history.state, '', `#/play/${c.id}`); last = location.hash; } },
    exit: c => { if (here > 1 && route.n) history.back(); else nav(`#/film/${c.title}`, true); },
  });
}
addEventListener('hashchange', () => route());

/* ---------- silent previews ---------- */
let pv = null, pvTimer;
function stopPreview() { clearTimeout(pvTimer); if (pv) { pv.pause(); pv.removeAttribute('src'); pv.load(); pv.remove(); pv = null; } }
function startPreview(frame, wait = 600) {
  stopPreview();
  if (!store.get().prefs.previews || calm.matches || navigator.connection?.saveData) return;
  pvTimer = setTimeout(() => {
    const c = clip[frame.dataset.preview];
    pv = document.createElement('video');
    Object.assign(pv, { muted: true, playsInline: true, loop: true, src: `${c.media}#t=${c.from}` });
    pv.ontimeupdate = e => { if (e.target.currentTime > c.from + 12) e.target.currentTime = c.from; };
    pv.tabIndex = -1; pv.onplaying = e => { e.target.dataset.on = ''; };
    frame.append(pv); pv.play().catch(() => {});
  }, wait);
}
main.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const f = e.target.closest('.card')?.querySelector('[data-preview]'); if (f && f !== startPreview.on) { startPreview.on = f; startPreview(f); } else if (!f && startPreview.on) { startPreview.on = null; stopPreview(); } });
main.addEventListener('pointerleave', () => { startPreview.on = null; stopPreview(); });
main.addEventListener('focusin', e => { const f = e.target.closest('.card')?.querySelector('[data-preview]'); if (f && e.target.matches(':focus-visible')) startPreview(f); else if (!startPreview.on) stopPreview(); });

/* ---------- buttons on films ---------- */
function redraw(focus) {
  const rails = [...main.querySelectorAll('.rail')].map(r => r.scrollLeft), y = scrollY;
  flip(main, () => { route(true); scrollTo(0, y); });
  [...main.querySelectorAll('.rail')].forEach((r, i) => { r.scrollLeft = rails[i] || 0; });
  (focus && main.querySelector(focus))?.focus({ preventScroll: true });
}
main.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.by) { const r = b.closest('.row').querySelector('.rail'); r.scrollBy({ left: b.dataset.by * r.clientWidth * .9, behavior: calm.matches ? 'auto' : 'smooth' }); }
  if (b.dataset.feature && b.dataset.feature !== shown) { const side = Math.sign(FEATURED.indexOf(b.dataset.feature) - FEATURED.indexOf(shown)); shown = b.dataset.feature; feature(main.querySelector('.feature'), side); }
  if ('still' in b.dataset) {
    const on = store.change(s => { s.prefs.previews = !s.prefs.previews; }).prefs.previews;
    b.innerHTML = icon(on ? 'pause' : 'play'); b.ariaLabel = b.title = on ? 'Stop moving pictures' : 'Show moving pictures'; pop(b);
    if (on) startPreview(main.querySelector('.screen [data-preview]'), 0); else stopPreview();
  }
  if (b.dataset.list) {
    const id = b.dataset.list, was = [...store.get().list], on = was.includes(id);
    store.change(s => { s.list = on ? s.list.filter(x => x !== id) : [id, ...s.list.filter(x => x !== id)]; });
    if (on && parse().view === 'list') {
      const next = was[was.indexOf(id) + 1] || was[was.indexOf(id) - 1];
      redraw(next ? `[data-list="${next}"]` : '.none .btn');
      return toast(`“${title[id].name}” is off your list.`, () => { store.change(s => { s.list = was; }); redraw(`[data-list="${id}"]`); });
    }
    for (const x of main.querySelectorAll(`[data-list="${id}"]`)) {
      const n = document.createRange().createContextualFragment(listButton(title[id], x.classList.contains('btn'))).firstChild;
      x.setAttribute('aria-pressed', !on); if (n.title) x.ariaLabel = n.ariaLabel, x.title = n.title;
      if (x.dataset.k) flip(x.parentNode, () => { x.innerHTML = n.innerHTML; }); else x.innerHTML = n.innerHTML;
      pop(x);
    }
  }
  if (b.dataset.forget) {
    const id = b.dataset.forget, was = store.get().pos[id], row = [...main.querySelectorAll('[data-forget]')].map(x => x.dataset.forget), next = row[row.indexOf(id) + 1] || row[row.indexOf(id) - 1];
    store.change(s => { delete s.pos[id]; });
    redraw(next ? `[data-forget="${next}"]` : '.feature .btn.main, h1');
    toast(`“${clip[id].name}” starts from the beginning next time.`, () => { store.change(s => { s.pos[id] = was; }); redraw(`[data-forget="${id}"]`); });
  }
  if (b.dataset.seen) {
    const id = b.dataset.seen;
    store.change(s => { if (s.seen[id]) delete s.seen[id]; else { s.seen[id] = Date.now(); delete s.pos[id]; } });
    redraw(`[data-seen="${id}"]`);
  }
  if ('help' in b.dataset) help();
});

/* ---------- head ---------- */
function help() {
  const d = document.getElementById('keys');
  const K = [['Anywhere', [['/', 'search'], ['H', 'home'], ['B', 'all films'], ['P', 'play the film on the first page'], ['?', 'these keys']]],
    ['While a film plays', [['Space', 'play, pause'], ['← →', '5 seconds'], ['J L', '10 seconds'], ['↑ ↓', 'volume'], ['0 to 9', 'jump to that tenth'], ['M', 'sound off'], ['C', 'captions'], ['F', 'full screen'], ['N', 'next'], ['Esc', 'back']]]];
  d.innerHTML = `<form method="dialog"><h2>Keys</h2>${K.map(([h, l]) => `<h3>${h}</h3><dl>${l.map(([k, t]) => `<dt>${k.split(' ').map(x => x === 'to' ? 'to' : `<kbd>${x}</kbd>`).join(' ')}</dt><dd>${t}</dd>`).join('')}</dl>`).join('')}<button class="btn main">Close</button></form>`;
  d.showModal();
}
document.getElementById('keys').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
const ICON = { home: ['home', 'Home'], browse: ['grid', 'All films'], list: ['list', 'My list'] };
for (const a of document.querySelectorAll('[data-nav]')) a.innerHTML = `${icon(ICON[a.dataset.nav][0])}<span>${ICON[a.dataset.nav][1]}</span>`;
document.getElementById('set').innerHTML = icon('gear');
document.querySelector('.find').insertAdjacentHTML('beforeend', icon('search'));
const themeB = document.getElementById('theme');
function themeButton() { const d = isDark(); themeB.innerHTML = icon(d ? 'sun' : 'moon'); themeB.ariaLabel = themeB.title = d ? 'Light colours' : 'Dark colours'; }
themeB.onclick = () => { store.change(s => { s.prefs.theme = isDark() ? 'light' : 'dark'; }); recolour(applyTheme); themeButton(); pop(themeB); if (parse().view === 'settings') { main.querySelector(`[name=theme][value=${store.get().prefs.theme}]`).checked = true; mark(main.querySelector('.chips')); } };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeButton);

q.oninput = () => {
  const on = parse(), p = on.view === 'browse' ? on.p : new URLSearchParams();
  if (q.value.trim()) p.set('q', q.value.trim()); else p.delete('q');
  const s = p.toString(), h = '#/browse' + (s ? '?' + s : '');
  if (on.view === 'browse') nav(h, true); else nav(h);
};
document.querySelector('.find').onsubmit = e => { e.preventDefault(); if (parse().view !== 'browse') nav('#/browse'); main.querySelector('.wall a')?.focus(); };
q.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); main.querySelector('.wall a')?.focus(); } };

addEventListener('keydown', e => {
  if (closePlayer) { if (e.key === '?') help(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input:not([type=range]):not([type=radio]), select') || document.querySelector('dialog[open]')) return;
  const f = { '/': () => { q.focus(); q.select(); }, h: () => nav('#/'), b: () => nav('#/browse'), '?': help, p: () => { if (parse().view === 'home') main.querySelector('.feature .btn.main')?.click(); else nav('#/'); } }[e.key.toLowerCase()];
  if (f) { e.preventDefault(); f(); }
});

const warn = document.getElementById('warn');
function blocked() { warn.hidden = false; warn.textContent = 'This browser does not let Bobine store anything. Films play, but your place and your list are gone when you close the page.'; }
addEventListener('storage-blocked', blocked); if (store.blocked) blocked();
addEventListener('other-tab', () => { applyTheme(); themeButton(); if (!closePlayer && !main.contains(document.activeElement)) redraw(); });
addEventListener('resize', () => { arrows(); for (const g of document.querySelectorAll('.head nav, .chips, .picks > div')) mark(g); });
document.fonts?.ready.then(() => dispatchEvent(new Event('resize')));
if ('serviceWorker' in navigator && 'caches' in window) caches.has('bobine-films').then(h => h && navigator.serviceWorker.register('sw.js')).catch(() => {});

themeButton();
route();
