import { TITLES, PARTS, byId, clock, lasts, runtime, partName, label, pickOfDay, fitWatch, findLines } from '../shared/catalogue.js';
import { drawFilm, drawHero, drawPoster, mount, still, fontsReady } from '../shared/film.js';
import { icon, esc, wordmark, mark, letters, fitLetters, paint } from '../shared/ui.js';
import * as store from '../shared/store.js';
import * as player from './player.js';

const main = document.getElementById('main'), top = document.getElementById('top'), toastEl = document.getElementById('toast'), keysEl = document.getElementById('keys');
let mounts = [], shown = '', depth = 0, mins = 6, seed = 0;
const kids = (t) => (t.kind === 'series' ? `${t.parts.length} parts` : 'Film');
const goodFrame = (p) => p.shots[Math.min(1, p.shots.length - 1)][0] + 5;
const bar = (k) => `<span class="bar"><i style="width:${Math.min(100, k * 100)}%"></i></span>`;
const watchBtn = (t, cls = 'main') => { const p = store.resumeOf(t), s = store.prog(p.id), on = store.started(p); return `<a class="btn ${cls}" href="#/watch/${p.id}">${icon('play')}${on ? `Carry on from ${clock(s.t)}` : store.seen(t) ? 'Watch again' : t.kind === 'series' && p.n > 1 ? `Play part ${p.n}` : 'Play'}</a>`; };
const listBtn = (t) => { const on = store.inList(t.id); return `<button class="btn" data-a="list" data-id="${t.id}" aria-pressed="${on}">${icon(on ? 'check' : 'plus')}My list</button>`; };

/* pieces */
function posterNote(t) { const s = store.resumeOf(t); if (store.started(s)) return `${t.kind === 'series' ? `Part ${s.n}, ` : ''}${clock(s.dur - store.prog(s.id).t)} left`; return `${kids(t)}, ${lasts(runtime(t))}`; }
export function posters(list, tonight) {
  return list.map((t) => { const s = store.resumeOf(t), on = store.started(s), seen = store.seen(t); return `<a class="poster" href="#/title/${t.id}" data-card aria-label="${esc(t.name)}. ${posterNote(t)}${seen ? '. Seen' : ''}${tonight === t ? '. Tonight’s pick' : ''}"><span class="pic"><canvas data-poster="${t.id}" aria-hidden="true"></canvas>${seen && !on ? `<span class="tag">${icon('check')}</span>` : ''}${on ? bar(store.prog(s.id).t / s.dur) : ''}</span><span class="note">${tonight === t ? '<strong>Tonight’s pick</strong>' : ''}${posterNote(t)}</span></a>`; }).join('');
}
const stillHTML = (p, t, extra = '') => `<span class="still"><canvas data-still="${p.id}" data-t="${t}" aria-hidden="true"></canvas>${extra}</span>`;
function mountPosters(root) {
  root.querySelectorAll('canvas[data-poster]:not([data-on])').forEach((c) => {
    c.dataset.on = 1; const t = byId[c.dataset.poster], base = t.poster[2], m = mount(c, (x, w, h, s) => drawPoster(x, w, h, t, base + s), { maxW: 620 }), a = c.closest('a'); mounts.push(m);
    const go = () => !still.matches && m.play(), rest = () => { if (!a.matches(':hover, :focus-visible')) m.rest(); }; a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && go()); a.addEventListener('pointerleave', rest); a.addEventListener('focus', () => a.matches(':focus-visible') && go()); a.addEventListener('blur', rest);
  });
}
function mountAll() {
  mountPosters(main);
  main.querySelectorAll('canvas[data-still]:not([data-on])').forEach((c) => { c.dataset.on = 1; const p = PARTS[c.dataset.still], t = +c.dataset.t; mounts.push(mount(c, (x, w, h) => drawFilm(x, w, h, p, t), { maxW: 760 })); });
  main.querySelectorAll('canvas[data-hero]').forEach((c) => { const t = byId[c.dataset.hero]; mounts.push(mount(c, (x, w, h, s) => drawHero(x, w, h, t, s + 3), { live: true, dpr: 1.5 })); });
  main.querySelectorAll('canvas[data-frame]').forEach((c) => { const p = PARTS[c.dataset.frame], t = store.prog(p.id).t; mounts.push(mount(c, (x, w, h) => drawFilm(x, w, h, p, t), { dpr: 1.5 })); });
  fitLetters(main);
}

/* pages */
function home() {
  const go = store.carryOn(), pick = pickOfDay(), h = go[0], T = h ? h.part.title : pick, rest = go.slice(1), list = store.listed(), all = [pick, ...TITLES.filter((t) => t !== pick)]; paint(T);
  const hero = h ? `<h2 class="sr">Carry on</h2><p>${h.t ? `${T.kind === 'series' ? `Part ${h.part.n}, ${esc(h.part.name)}. ` : ''}You stopped at ${clock(h.t)}, with ${clock(h.part.dur - h.t)} to go.` : `Next is part ${h.part.n}, ${esc(h.part.name)}.`}</p>${h.t ? bar(h.t / h.part.dur) : ''}` : `<p>${esc(T.blurb)}</p><div class="facts"><span>${kids(T)}</span><span>${lasts(runtime(T))}</span><span>${T.moods.join(', ')}</span></div>`;
  return `<section class="hero"><div class="say">${letters(T)}${hero}<div class="acts">${h && !h.t ? `<a class="btn main" href="#/watch/${h.part.id}">${icon('play')}Play part ${h.part.n}</a>` : watchBtn(T)}<a class="btn" href="#/title/${T.id}">${T.kind === 'series' ? 'All parts' : 'About it'}</a></div></div>
  <a class="art" href="#/watch/${h ? h.part.id : store.resumeOf(T).id}" tabindex="-1" aria-hidden="true"><canvas ${h?.t ? `data-frame="${h.part.id}"` : `data-hero="${T.id}"`}></canvas></a></section>
  ${rest.length ? `<section class="band wrap"><header><h2>Also waiting</h2></header><ul class="cards side">${rest.map(({ part: p, t }) => `<li class="card"><a href="#/watch/${p.id}" data-card>${stillHTML(p, t || goodFrame(p), `<span class="go">${icon('play')}</span>${t ? bar(t / p.dur) : ''}`)}<b>${esc(p.title.name)}</b><small>${p.title.kind === 'series' ? `Part ${p.n}, ` : ''}${t ? `${clock(p.dur - t)} left` : `next, ${lasts(p.dur)}`}</small></a><button class="x" data-a="dismiss" data-id="${p.id}" aria-label="Remove ${esc(partName(p))} from this row" title="Remove">${icon('close')}</button></li>`).join('')}</ul></section>` : ''}
  <section class="band fit" aria-labelledby="fit-h"><div class="ask"><h2 id="fit-h">How long have you got?</h2><div class="seg" role="group" aria-label="Minutes">${[3, 6, 10, 20].map((m) => `<button data-a="mins" data-v="${m}" aria-pressed="${m === mins}">${m} min</button>`).join('')}</div></div><div id="reel" aria-live="polite">${reel()}</div></section>
  ${list.length ? `<section class="band wrap"><header><h2>My list</h2></header><div class="posters">${posters(list.slice(0, 6))}</div></section>` : ''}
  <section class="band wrap"><header><h2>All twelve</h2><p>That is everything. It takes ${Math.round(TITLES.reduce((s, t) => s + runtime(t), 0) / 60)} minutes.</p></header><div class="posters">${posters(all, pick)}</div></section>`;
}
let set = [];
function reel() {
  set = fitWatch(mins, seed, store.isDone); const sum = set.reduce((s, p) => s + p.dur, 0), left = mins * 60 - sum;
  return `<ol class="reel">${set.map((p) => `<li style="--d:${p.dur}"><a href="#/title/${p.title.id}" data-card><canvas data-still="${p.id}" data-t="${goodFrame(p)}" aria-hidden="true"></canvas><b>${esc(p.title.name)}</b><small>${p.title.kind === 'series' ? `Part ${p.n}, ` : ''}${lasts(p.dur)}</small></a></li>`).join('')}${left > 25 ? `<li class="left" style="--d:${left}">${lasts(left)} spare</li>` : ''}</ol>
  <div class="acts"><button class="btn main" data-a="start">${icon('play')}Start, ${lasts(sum)}</button><button class="btn" data-a="shuffle">${icon('dice')}Something else</button></div>`;
}
function title(id) {
  const t = byId[id]; if (!t) return lost(); paint(t); const who = Object.keys(t.voices).map((w) => t.labels?.[w] || w), kin = TITLES.filter((x) => x !== t).sort((a, b) => b.moods.filter((m) => t.moods.includes(m)).length - a.moods.filter((m) => t.moods.includes(m)).length).slice(0, 6), seen = store.seen(t), touched = t.parts.some((p) => store.isDone(p.id) || store.started(p));
  return `<div class="marquee"><canvas data-hero="${t.id}" aria-hidden="true"></canvas></div>
  <div class="wrap about"><div>${letters(t)}<dl><dt>Length</dt><dd>${t.kind === 'series' ? `${t.parts.length} parts, ` : ''}${lasts(runtime(t))}${t.kind === 'series' ? ' in all' : ''}</dd><dt>Mood</dt><dd>${t.moods.join(', ')}</dd><dt>By</dt><dd>${esc(t.by)}</dd><dt>Mumbled by</dt><dd>${esc(new Intl.ListFormat('en-GB').format(who))}</dd></dl></div><div><p class="lead">${esc(t.about)}</p><div class="acts">${watchBtn(t)}${listBtn(t)}<button class="btn" data-a="seen" data-id="${t.id}">${seen ? 'Mark as not seen' : 'Mark as seen'}</button></div></div></div>
  ${t.kind === 'series' ? `<section class="band wrap"><header><h2>Parts</h2></header><ol class="cards">${t.parts.map((p) => { const s = store.prog(p.id), on = store.started(p); return `<li class="card"><a href="#/watch/${p.id}" data-card>${stillHTML(p, on ? s.t : goodFrame(p), `<span class="go">${icon('play')}</span>${on ? bar(s.t / p.dur) : ''}`)}<b>${p.n}. ${esc(p.name)}</b><small>${esc(p.blurb)}</small><small>${on ? `${clock(p.dur - s.t)} left` : s.done ? `Seen, ${lasts(p.dur)}` : lasts(p.dur)}</small></a></li>`; }).join('')}</ol></section>` : ''}
  <section class="band wrap text"><details><summary>Read every line</summary>${t.parts.map((p) => `${t.kind === 'series' ? `<h3>${p.n}. ${esc(p.name)}</h3>` : ''}<ol>${p.lines.map((l) => `<li><button data-a="jump" data-id="${p.id}" data-t="${l.at}"><time>${clock(l.at)}</time><span>${l.who === '~' ? `<em>(${esc(l.text)})</em>` : `${who.length > 1 ? `<b>${esc(label(p, l.who))}:</b> ` : ''}${esc(l.text)}`}</span></button></li>`).join('')}</ol>`).join('')}</details></section>
  <section class="band wrap"><header><h2>In a similar mood</h2></header><div class="posters">${posters(kin)}</div></section>`;
}
const F = { q: '', kind: '', mood: '', unseen: false };
function find(qs) {
  paint(null); F.q = qs.get('q') || ''; F.kind = qs.get('kind') || ''; F.mood = qs.get('mood') || ''; F.unseen = qs.has('new');
  const chip = (k, v, l) => `<button data-a="chip" data-k="${k}" data-v="${v}" aria-pressed="${F[k] === v}">${l}</button>`;
  return `<div class="wrap page"><h1>Find something</h1><div class="findbox">${icon('find')}<input id="q" type="search" value="${esc(F.q)}" placeholder="A title, a person, or a line you remember" aria-label="Search titles, people and lines" autocomplete="off" spellcheck="false" enterkeyhint="search"><button data-a="clearq" aria-label="Clear search" ${F.q ? '' : 'hidden'}>${icon('close')}</button></div>
  <div class="filters"><div class="chips" role="group" aria-label="Kind">${chip('kind', 'series', 'Series')}${chip('kind', 'film', 'Films')}</div><div class="chips" role="group" aria-label="Mood">${['Funny', 'Warm', 'Quiet', 'Strange'].map((m) => chip('mood', m, m)).join('')}</div><label><input type="checkbox" id="new" ${F.unseen ? 'checked' : ''}>Not seen yet</label></div><div id="hits">${hits()}</div></div>`;
}
function hits() {
  const q = F.q.trim().toLowerCase().replace(/[’']/g, ''), words = q.split(/\s+/).filter(Boolean), list = TITLES.filter((t) => { const hay = [t.name, t.by, t.blurb, ...t.moods, t.kind, ...t.parts.map((p) => p.name || ''), ...Object.keys(t.voices).map((w) => t.labels?.[w] || w)].join(' ').toLowerCase().replace(/[’']/g, ''); return words.every((w) => hay.includes(w)) && (!F.kind || t.kind === F.kind) && (!F.mood || t.moods.includes(F.mood)) && (!F.unseen || !store.seen(t)); });
  const L = findLines(q).filter(({ part: p }) => (!F.kind || p.title.kind === F.kind) && (!F.mood || p.title.moods.includes(F.mood)) && (!F.unseen || !store.isDone(p.id))), hl = (s) => { let o = esc(s); for (const w of words) if (/^[a-z]{2,}$/.test(w)) o = o.replace(new RegExp(`(?<![&#\\w])(${w})(?![^<]*>)`, 'ig'), '<mark>$1</mark>'); return o; };
  if (!list.length && !L.length) return `<div class="empty">${mark}<div><p>${F.q ? `Nothing here matches “${esc(F.q)}”${F.kind || F.mood || F.unseen ? ' with those filters' : ''}. There are only twelve titles, so it is not hiding.` : 'You have seen everything that fits those filters.'}</p><div class="acts"><button class="btn main" data-a="reset">Show all twelve</button></div></div></div>`;
  return `${list.length ? `<p class="sr" role="status">${list.length} titles</p><div class="posters">${posters(list)}</div>` : ''}${L.length ? `<section class="${list.length ? 'band' : ''}"><header style="margin-bottom:18px"><h2>Somebody says it</h2></header><ul class="linehits">${L.slice(0, 12).map(({ part: p, line: l }) => `<li><a href="#/watch/${p.id}?t=${l.at}" data-card>${stillHTML(p, l.at + 1)}<span><q>${hl(l.text)}</q><small>${esc(p.title.name)}${p.title.kind === 'series' ? `, part ${p.n}` : ''}, at ${clock(l.at)}</small></span></a></li>`).join('')}</ul></section>` : ''}`;
}
function list() {
  paint(null); const L = store.listed(); return `<div class="wrap page"><h1>My list</h1>${L.length ? `<div class="posters">${posters(L)}</div>` : `<div class="empty">${mark}<div><p>Nothing on it yet. Put something aside for later and it waits here, on this device.</p><div class="acts"><a class="btn main" href="#/find">Find something</a></div></div></div>`}</div>`;
}
function settings() {
  paint(null); const p = store.get().prefs, seg = (k, o) => `<div class="seg" role="group">${o.map(([a, b]) => `<button data-a="pref" data-k="${k}" data-v="${a}" aria-pressed="${p[k] === a}">${b}</button>`).join('')}</div>`, n = Object.values(store.get().parts).filter((x) => x.done).length;
  return `<div class="wrap page set"><h1>Settings</h1><section><h2>Captions</h2><p>Nobody in these films speaks a real language. The captions are what they mean.</p><div class="row"><span>Show</span>${seg('cc', [['off', 'Off'], ['words', 'Words'], ['sounds', 'Words and sounds']])}</div><div class="row"><span>Size</span>${seg('ccSize', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']])}</div><div class="sample" style="--cs:${{ s: .8, m: 1, l: 1.36 }[p.ccSize]}">${p.cc === 'off' ? '<span>&nbsp;Captions are off&nbsp;</span>' : '<span><i>Heron:</i> It is where we left it.</span>'}</div></section>
  <section><h2>When a part ends</h2><label class="row"><span>Play the next part by itself</span><input type="checkbox" id="auto" ${p.auto ? 'checked' : ''}></label><p>It stops at the end of a series or of the watch you picked. Nothing else starts on its own.</p></section>
  <section><h2>What you have watched</h2><p>${n ? `${n} of ${Object.keys(PARTS).length} parts seen.` : 'Nothing seen yet.'} It is saved in this browser only. There is no account, so another device will not know.</p><div class="acts"><button class="btn" data-a="forget">Forget everything I watched</button></div></section>
  <section><h2>Keyboard</h2><p>Everything works without a mouse.</p><div class="acts"><button class="btn" data-a="keys">${icon('keys')}Show the keys</button></div></section><section><p>Dogwatch is a demonstration. The titles and the people in it are invented. <a href="../">About Dogwatch</a></p></section></div>`;
}
const lost = () => { paint(null); return `<div class="wrap page"><h1>Not here</h1><div class="empty">${mark}<div><p>There is no page at this address.</p><div class="acts"><a class="btn main" href="#/">Back to Tonight</a></div></div></div></div>`; };

/* moving around */
const parse = () => { const [path, qs = ''] = location.hash.replace(/^#/, '').split('?'); return { path: path || '/', qs: new URLSearchParams(qs) }; };
const go = { to: (h, replace) => { if (replace) { history.replaceState(history.state, '', h); route(); } else location.hash = h; }, back: () => { if (depth > 0) history.back(); else { const id = player.state()?.id; go.to(id ? `#/title/${PARTS[id].title.id}` : '#/', true); } }, posters, mountPosters, keys };
const scrolls = {};
function bars(path) {
  const it = [['/', 'tonight', 'Tonight'], ['/find', 'find', 'Find'], ['/list', 'list', 'My list'], ['/settings', 'dials', 'Settings']];
  top.innerHTML = `<a class="brand" href="../" aria-label="Dogwatch, front page">${wordmark}</a><nav aria-label="Main">${it.map(([p, i, l]) => `<a href="#${p}" ${p === '/settings' ? 'class="push"' : ''} ${path === p ? 'aria-current="page"' : ''}>${icon(i)}${l}</a>`).join('')}</nav>`;
}
function render() { const { path, qs } = parse(), [, a, b] = path.split('/'); mounts.forEach((m) => m.stop()); mounts = []; bars(path); main.innerHTML = (store.volatile ? '<p class="warn">This browser does not let the page save anything, so your place will be lost when you close it.</p>' : '') + (!a ? home() : a === 'title' ? title(b) : a === 'find' ? find(qs) : a === 'list' ? list() : a === 'settings' ? settings() : lost()); mountAll(); }
function route() {
  const { path, qs } = parse(), [, a, b] = path.split('/');
  if (a === 'watch' && PARTS[b]) { if (!shown) { shown = `/title/${PARTS[b].title.id}`; } const at = qs.has('t') && Number.isFinite(+qs.get('t')) ? +qs.get('t') : null; if (at != null) history.replaceState(history.state, '', `#/watch/${b}`); return player.open(b, { at, q: qs.has('q'), go }); }
  const was = player.state()?.id; player.close(); scrolls[shown] = was ? scrolls[shown] : scrollYNow; const same = shown === path; shown = path; const paintIt = () => { render(); scrollTo(0, scrolls[path] && (popped || was) ? scrolls[path] : same && !was ? scrollY : 0); popped = false; };
  const name = { '/': 'Tonight', '/find': 'Find', '/list': 'My list', '/settings': 'Settings' }[path] || byId[b]?.name; document.title = name ? `${name} · Dogwatch` : 'Dogwatch';
  paintIt(); if (path === '/find' && !was) { if (matchMedia('(hover: hover)').matches) document.getElementById('q').focus(); } else if (was) main.querySelector(`a[href="#/watch/${was}"]`)?.focus({ preventScroll: true }) ?? main.focus({ preventScroll: true }); else if (booted) main.focus({ preventScroll: true });
}
let popped = false, booted = false, scrollYNow = 0; addEventListener('scroll', () => { if (!player.isOpen()) scrollYNow = scrollY; }, { passive: true }); history.scrollRestoration = 'manual';
addEventListener('popstate', () => { popped = true; });
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) { depth++; setTimeout(() => { popped = false; }); } });
addEventListener('hashchange', () => { if (popped && !clicked) depth = Math.max(0, depth - 1); clicked = false; route(); });
let clicked = false; document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) clicked = true; }, true);

/* actions */
let toastT, undo; function toast(msg, back) { undo = back; toastEl.innerHTML = `<span>${msg}</span>${back ? '<button data-a="undo">Undo</button>' : ''}`; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), back ? 8000 : 3500); }
function keys() {
  const R = [['Play or pause', 'Space'], ['Back or forward 5 seconds', '←', '→'], ['Louder or quieter', '↑', '↓'], ['Sound off', 'M'], ['Captions', 'C'], ['Full screen', 'F'], ['Next part', 'N'], ['All parts', 'E'], ['Jump to a tenth of the film', '0', '9'], ['Leave the film', 'Esc'], ['Find something', '/'], ['Move between posters', '← ↑ ↓ →']];
  player.isOpen() && player.pause(); keysEl.innerHTML = `<h2 id="keys-h">Keys</h2><dl>${R.map(([a, ...k]) => `<dt>${a}</dt><dd>${k.map((x) => `<kbd>${x}</kbd>`).join('')}</dd>`).join('')}</dl><form method="dialog"><button class="btn">Close</button></form>`; keysEl.showModal();
}
const refresh = (sel) => { const y = scrollY; render(); scrollTo(0, y); if (sel) main.querySelector(sel)?.focus({ preventScroll: true }); };
const setQ = () => { const q = new URLSearchParams(); if (F.q.trim()) q.set('q', F.q.trim()); if (F.kind) q.set('kind', F.kind); if (F.mood) q.set('mood', F.mood); if (F.unseen) q.set('new', '1'); history.replaceState(history.state, '', `#/find${q.size ? '?' + q : ''}`); const el = document.getElementById('hits'); el.innerHTML = hits(); document.querySelector('[data-a=clearq]').hidden = !F.q; mountAll(); };
const A = {
  list({ id }) { const was = store.snapshot(), on = store.inList(id); store.change((s) => { if (on) delete s.list[id]; else s.list[id] = Date.now(); }, true); refresh(`[data-a=list][data-id="${id}"]`); toast(on ? 'Taken off your list' : 'On your list', on ? () => store.restore(was) : null); },
  dismiss({ id }) { const was = store.snapshot(); store.dismiss(id); refresh('.card a'); toast(`${esc(partName(PARTS[id]))} removed`, () => store.restore(was)); },
  seen({ id }) { const was = store.snapshot(), t = byId[id], all = store.seen(t); store.change((s) => { for (const p of t.parts) if (all) delete s.parts[p.id]; else s.parts[p.id] = { t: 0, done: true, at: Date.now(), quiet: true }; }, true); refresh('[data-a=seen]'); toast(all ? 'Marked as not seen' : 'Marked as seen', () => store.restore(was)); },
  forget() { const was = store.snapshot(); store.change((s) => { s.parts = {}; s.queue = null; }, true); refresh('[data-a=forget]'); toast('Forgotten. Your list is still there', () => store.restore(was)); },
  undo() { const f = undo; undo = null; toastEl.classList.remove('on'); f?.(); },
  mins({ v }) { mins = +v; main.querySelectorAll('[data-a=mins]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); document.getElementById('reel').innerHTML = reel(); mountAll(); },
  shuffle() { seed++; document.getElementById('reel').innerHTML = reel(); mountAll(); main.querySelector('[data-a=shuffle]').focus({ preventScroll: true }); },
  start() { store.change((s) => { s.queue = { ids: set.map((p) => p.id) }; }, true); depth++; clicked = true; go.to(`#/watch/${set[0].id}?q=1`); },
  jump({ id, t }) { depth++; clicked = true; go.to(`#/watch/${id}?t=${t}`); },
  chip({ k, v }) { F[k] = F[k] === v ? '' : v; main.querySelectorAll(`[data-a=chip][data-k=${k}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === F[k])); setQ(); },
  clearq() { F.q = ''; const q = document.getElementById('q'); q.value = ''; q.focus(); setQ(); }, reset() { go.to('#/find', true); document.getElementById('q').focus(); },
  pref({ k, v }) { store.change((s) => { s.prefs[k] = v; }, true); refresh(`[data-a=pref][data-k=${k}][data-v=${v}]`); }, keys,
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset); });
main.addEventListener('input', (e) => { if (e.target.id === 'q') { F.q = e.target.value; setQ(); } });
main.addEventListener('change', (e) => { if (e.target.id === 'new') { F.unseen = e.target.checked; setQ(); } if (e.target.id === 'auto') store.change((s) => { s.prefs.auto = e.target.checked; }, true); });
keysEl.addEventListener('click', (e) => e.target === keysEl && keysEl.close());
store.onChange(() => { if (!player.isOpen()) refresh(); });

addEventListener('keydown', (e) => {
  if (keysEl.open) return; const typing = e.target.matches?.('input[type=search]');
  if (e.key === '?' && !typing) { e.preventDefault(); return keys(); } if (player.isOpen()) { if (player.key(e)) e.preventDefault(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/' && !typing) { e.preventDefault(); if (parse().path === '/find') document.getElementById('q').focus(); else { depth++; clicked = true; go.to('#/find'); } return; }
  if (typing) { if (e.key === 'Escape' && F.q) { e.preventDefault(); A.clearq(); } if (e.key === 'ArrowDown') { const c = main.querySelector('#hits [data-card]'); if (c) { e.preventDefault(); c.focus(); } } return; }
  if (e.key.startsWith('Arrow') && document.activeElement?.matches('[data-card]')) { // posters behave like a remote control would expect
    const cs = [...main.querySelectorAll('[data-card]')], r = document.activeElement.getBoundingClientRect(), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; let best, bd = 1e9;
    for (const c of cs) { const q = c.getBoundingClientRect(), dx = q.left + q.width / 2 - r.left - r.width / 2, dy = q.top + q.height / 2 - r.top - r.height / 2, f = dx * v[0] + dy * v[1], side = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (f < 12 || (v[0] && side > r.height * .6)) continue; const d = f + side * 2; if (d < bd) { bd = d; best = c; } }
    if (best) { e.preventDefault(); best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still.matches ? 'auto' : 'smooth' }); }
  }
});
addEventListener('pageshow', (e) => e.persisted && !player.isOpen() && refresh());
await Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]); route(); booted = true;
