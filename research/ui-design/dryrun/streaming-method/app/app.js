import { TITLES, FLOORS, byId, clock, spoken } from '../shared/catalog.js';
import * as store from '../shared/store.js';
import { windowHTML, hangAll, fonts, esc, face, PLAY, kindOf, applyLight, onSystemLight, lightNow } from '../shared/window.js';
import { mount } from './player.js';

const main = document.querySelector('main'), live = document.querySelector('#live'), toast = document.querySelector('#toast');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), scrolls = {};
let unmount = null, here = '', inApp = false, byLink = false, viaKey = false, from = null;

const st = t => store.next(t), watch = (t, ep) => `#/watch/${t.id}/${ep.n}`, room = t => `#/title/${t.id}`;
const listBtn = t => `<button class="btn" data-list="${t.id}" aria-pressed="${store.inList(t.id)}">${store.inList(t.id) ? 'On my list' : 'Add to my list'}</button>`;
const where = x => `${x.t.kind === 'series' ? `${x.ep.n}. ${esc(x.ep.name)}. ` : ''}${x.time > 3 ? `Left at ${clock(x.time)}, ${spoken(x.ep.dur - x.time)} to go.` : `Up next, ${spoken(x.ep.dur)}.`}`;

/* ---------- screens ---------- */
function home() {
  const on = store.lit(), first = on[0], t = first ?? TITLES[Math.floor(Date.now() / 864e5) % TITLES.length], s = st(t);
  const bay = `<section class="bay" aria-labelledby="bay-h">
      ${windowHTML(t, { href: first ? watch(t, s.ep) : room(t), st: s, shape: 'triple', name: false, cls: `bay-win ${first ? '' : 'tonight'}` }).replace('<a ', `<a aria-label="${esc(first ? `Resume ${t.name}` : t.name)}" `)}
      <div class="bay-text"><p class="over">${first ? 'Continue watching' : `Tonight at ${t.flat}`}</p><h1 id="bay-h" style="${face(t)}">${esc(t.name)}</h1>
      <p>${first ? where({ t, ep: s.ep, time: s.t }) : `${esc(t.story)} ${kindOf(t)}.`}</p>
      <div class="acts"><a class="btn go" href="${watch(t, s.ep)}">${PLAY}<span class="num">${first ? (s.t > 3 ? `Resume ${clock(s.t)}` : `Play ${s.ep.n}`) : 'Play'}</span>${first ? '<kbd aria-hidden="true">Enter</kbd>' : ''}</a>${first ? `<a class="btn" href="${room(t)}">About it</a><button class="btn bare" data-off="${t.id}">Turn this light off</button>` : listBtn(t)}</div></div></section>`;
  const also = on.length > 1 ? `<section class="also" aria-labelledby="also-h"><h2 id="also-h">Also still on</h2><div class="row small">${on.slice(1).map(t => `<div class="slot">${windowHTML(t, { href: watch(t, st(t).ep), st: st(t) })}<button class="btn bare" data-off="${t.id}" aria-label="Turn off ${esc(t.name)}">Turn off</button></div>`).join('')}</div></section>` : '';
  const floors = [3, 2, 1].map(f => `<section class="floor" aria-labelledby="f${f}"><h2 id="f${f}"><b aria-hidden="true">${f}</b> ${FLOORS[f]}</h2><div class="row">${TITLES.filter(t => t.floor === f).map(t => windowHTML(t, { href: room(t), st: st(t) })).join('')}</div></section>`).join('');
  return { title: 'Lamp Street', html: bay + also + floors + door() };
}
function door() {
  const p = store.state.prefs, sw = (k, text) => `<label class="switch"><input type="checkbox" data-pref="${k}" ${p[k] ? 'checked' : ''}><span>${text}</span></label>`;
  return `<section class="door" aria-labelledby="door-h"><div class="door-leaf" aria-hidden="true"><b>12</b><i></i></div><div class="bells"><h2 id="door-h">At the front door</h2>
    <fieldset><legend>Light on the house</legend><div class="chips">${[['auto', 'Like my device'], ['day', 'Day'], ['night', 'Night']].map(([v, n]) => `<label class="chip"><input type="radio" name="light" value="${v}" ${p.light === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
    ${sw('captions', 'Captions')}${sw('playNext', 'Play the next episode by itself')}${sw('keys', 'Letter keys in the player')}
    <p class="small-print">What you watch and list stays on this device. Every show, name and picture here is invented and drawn by code. <a href="../">About Lamp Street</a></p>
    <button class="btn bare danger" data-forget>Forget what I watched and my list</button></div></section>`;
}
const hay = t => [t.name, t.kind, t.kind === 'film' ? 'movie' : 'show', ...t.mood, FLOORS[t.floor], t.flat, t.story, ...t.people, ...t.eps.flatMap(e => [e.name, e.story ?? ''])].join(' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function find({ q, kind, short }) { const words = q.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/\s+/).filter(Boolean); return TITLES.filter(t => (!kind || t.kind === kind) && (!short || t.eps[0].dur < 120) && words.every(w => hay(t).includes(w))).sort((a, b) => words.length ? b.name.toLowerCase().includes(words[0]) - a.name.toLowerCase().includes(words[0]) : 0); }
function search(q) {
  const f = { q: q.get('q') ?? '', kind: ['film', 'series'].includes(q.get('kind')) ? q.get('kind') : '', short: q.get('short') === '1' };
  return { title: 'Search', keep: 'search', html: `<h1 class="page-h">Search</h1><form class="find" role="search"><input type="search" name="q" value="${esc(f.q)}" placeholder="A name, a person, a mood" aria-label="Search the house" autocomplete="off" enterkeyhint="search" maxlength="120">
    <div class="chips" role="group" aria-label="Filter">${[['', 'Everything'], ['film', 'Films'], ['series', 'Series']].map(([v, n]) => `<label class="chip"><input type="radio" name="kind" value="${v}" ${f.kind === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}<label class="chip"><input type="checkbox" name="short" value="1" ${f.short ? 'checked' : ''}><span>Under 2 minutes</span></label></div></form><div class="found"></div>`, after: () => results(f) };
}
function results(f) {
  const r = find(f), box = main.querySelector('.found'), filt = f.kind || f.short;
  box.innerHTML = r.length ? `<p class="count" role="status">${r.length === 12 ? 'All 12 windows' : `${r.length} ${r.length === 1 ? 'window' : 'windows'}`}</p><div class="row grid">${r.map(t => windowHTML(t, { href: room(t), st: st(t) })).join('')}</div>`
    : `<div class="none"><h2>Nobody by that name lives here.</h2><p role="status">Nothing in the house matches <q></q>${filt ? ' with these filters' : ''}. Try a mood: sea, funny, rain, trains.</p><div class="acts">${filt ? '<button class="btn" data-clear>Clear filters</button>' : ''}<a class="btn" href="#/">See the whole house</a></div></div>`;
  const quote = box.querySelector('q'); if (quote) quote.textContent = f.q || 'this'; hangAll(box, byId);
}
function list() {
  const l = store.listed();
  return { title: 'My list', html: `<h1 class="page-h">My list</h1>${l.length ? `<div class="row grid">${l.map(t => `<div class="slot">${windowHTML(t, { href: room(t), st: st(t) })}<button class="btn bare" data-list="${t.id}" data-drop aria-label="Take ${esc(t.name)} off my list">Take off</button></div>`).join('')}</div>` : '<div class="none"><h2>No names on your list yet.</h2><p>Open a window and press “Add to my list”. It waits here until you have an evening for it.</p><div class="acts"><a class="btn go" href="#/">See the whole house</a></div></div>'}` };
}
function titlePage(t) {
  const s = st(t), lit = s.state === 'lit', label = lit ? (s.t > 3 ? `Resume ${clock(s.t)}` : `Play ${s.ep.n}`) : s.state === 'done' ? 'Watch again' : 'Play';
  const eps = t.kind === 'series' ? `<section class="eps" aria-labelledby="eps-h"><h2 id="eps-h">Episodes</h2><ol>${t.eps.map(e => { const p = store.progress(e.key), on = p && !p.done && p.t > 3; return `<li><a href="${watch(t, e)}"><span class="ep-pic">${windowHTML({ ...t, still: t.still + 6 * e.n }, { shape: 'wide', name: false, tag: 'span', st: { state: p?.done ? 'done' : on ? 'lit' : 'new', ep: e, t: p?.t ?? 0 } })}</span><span class="ep-text"><b class="sign">${e.n}. ${esc(e.name)}</b><span>${esc(e.story)}</span><small class="num">${p?.done ? 'Watched' : on ? `${clock(e.dur - p.t)} left` : clock(e.dur)}</small></span></a></li>`; }).join('')}</ol></section>` : '';
  return { title: t.name, inside: t.hue, html: `<article class="flat" data-shape="${t.shape}">
    ${windowHTML(t, { tag: 'div', name: false, st: s, cls: 'flat-win' })}
    <div class="flat-text"><p class="over">Flat ${t.flat}, ${FLOORS[t.floor].toLowerCase()}</p><h1 style="${face(t)}">${esc(t.name)}</h1><p class="story">${esc(t.story)}</p>${lit ? `<p class="left">${where({ t, ep: s.ep, time: s.t })}</p>` : ''}
      <div class="acts"><a class="btn go" href="${watch(t, s.ep)}">${PLAY}<span class="num">${label}</span></a>${listBtn(t)}${lit && s.t > 3 ? `<button class="btn bare" data-restart="${s.ep.key}">Start from the beginning</button>` : ''}</div>
      <dl class="facts"><div><dt>Length</dt><dd>${kindOf(t)}</dd></div><div><dt>Written by</dt><dd>${esc(t.people[0])}</dd></div><div><dt>Voices</dt><dd>${esc(t.people.slice(1).join(', '))}</dd></div><div><dt>Good for</dt><dd>${t.mood.map(m => `<a href="#/search?q=${m}">${m}</a>`).join(', ')}</dd></div></dl></div>${eps}</article>` };
}
const lost = () => ({ title: 'No such flat', html: '<div class="none"><h1>No such flat.</h1><p>This address does not lead anywhere in the house. The bell may have been renamed.</p><div class="acts"><a class="btn go" href="#/">See the whole house</a></div></div>' });

/* ---------- moving about ---------- */
function route() {
  const [path, query] = (location.hash.slice(1) || '/').split('?'), p = path.split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return x; } }), t = byId(p[1]);
  if (!p.length) return home(); if (p[0] === 'search') return search(new URLSearchParams(query)); if (p[0] === 'list') return list(); if (p[0] === 'title' && t) return titlePage(t);
  if (p[0] === 'watch' && t) { const ep = t.eps[(+p[2] || 1) - 1]; if (ep) return { title: `${t.name}${t.kind === 'series' ? `, ${ep.n}` : ''}`, player: [t, ep] }; } return lost();
}
const pane = id => main.querySelector(id ? `.win[data-id="${id}"] .win-frame` : '.flat-win .win-frame');
function render() {
  const v = route(), old = here; scrolls[old] = scrollY; here = location.hash || '#/'; const id = here.split(/[/?]/)[2] ?? old.split(/[/?]/)[2], going = byLink, first = !old;
  if (v.keep === 'search' && old.startsWith('#/search') && main.querySelector('.find')) { document.title = 'Search: Lamp Street'; return; } // the field keeps its cursor while typing
  const swap = () => {
    const back = unmount && old.split('/')[2]; unmount?.(); unmount = null; document.title = v.title === 'Lamp Street' ? v.title : `${v.title}: Lamp Street`; document.body.classList.toggle('is-player', !!v.player); document.body.classList.toggle('is-inside', v.inside != null); if (v.inside != null) document.body.style.setProperty('--hue', v.inside);
    document.querySelectorAll('.nav a').forEach(a => (a.getAttribute('href') === here.split('?')[0] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    if (v.player) { const [t, ep] = v.player; from = old && !old.startsWith('#/watch') ? old : from; unmount = mount(main, t, ep, { auto: going || navigator.userActivation?.isActive, leave, go: e => { inApp = true; location.replace(watch(t, e)); } }); scrollTo(0, 0); return; }
    main.innerHTML = v.html; v.after?.(); hangAll(main, byId); scrollTo(0, going ? 0 : scrolls[here] ?? 0);
    if (first) return; const target = !going && (main.querySelector(`a[data-id="${back || id}"]`)); if (target) target.focus({ preventScroll: true }); else { const h = main.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
    if (v.keep === 'search' && going && matchMedia('(hover: hover)').matches) main.querySelector('input').focus();
  };
  // going in through the window: only for the pointer, only when both sides show the same pane
  const a = (unmount ? main.querySelector('.p-screen') : pane(id)) ?? pane(), move = id && a && !first && !viaKey && !calm.matches && document.startViewTransition && !document.hidden; byLink = false; viaKey = false; if (!move) return swap();
  a.style.viewTransitionName = 'pane'; const tr = document.startViewTransition(() => { a.style.viewTransitionName = ''; swap(); const b = v.player ? main.querySelector('.p-screen') : v.inside != null ? pane() : pane(id); if (b) { b.style.viewTransitionName = 'pane'; tr.finished.finally(() => { b.style.viewTransitionName = ''; }); } }); tr.ready.catch(() => {});
  const stop = () => tr.skipTransition(); addEventListener('pointerdown', stop, { once: true }); addEventListener('keydown', stop, { once: true }); tr.finished.finally(() => { removeEventListener('pointerdown', stop); removeEventListener('keydown', stop); }); // the browser eats taps during the move, so the first one ends it
}
function leave() { if (inApp && from) history.back(); else location.hash = '#/'; }
const again = () => { const y = scrollY, f = document.activeElement, sel = f?.dataset.pref ? `[data-pref=${f.dataset.pref}]` : f?.name === 'light' ? `[name=light][value=${f.value}]` : f?.dataset.list && !('drop' in f.dataset) ? `[data-list="${f.dataset.list}"]` : null; const v = route(); if (v.player) return; main.innerHTML = v.html; v.after?.(); hangAll(main, byId); scrollTo(0, y); if (sel) main.querySelector(sel)?.focus({ preventScroll: true }); };

let toastT; function say(text, undo) { live.textContent = text; clearTimeout(toastT); toast.innerHTML = `<span></span>${undo ? '<button class="btn bare">Undo</button>' : ''}`; toast.firstChild.textContent = text; toast.classList.add('show'); const hide = () => toast.classList.remove('show'); if (undo) toast.querySelector('button').onclick = () => { undo(); hide(); again(); (main.querySelector('.go') ?? main.querySelector('a'))?.focus({ preventScroll: true }); live.textContent = 'Undone'; }; const wait = () => { toastT = setTimeout(() => (toast.matches(':hover, :focus-within') ? wait() : hide()), 8000); }; wait(); }

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.button) { if (a.classList.contains('skip')) { e.preventDefault(); main.focus(); return; } byLink = true; viaKey = e.detail === 0; inApp = true; if (a.getAttribute('href') === (location.hash || '#/')) byLink = false; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.list) { const t = byId(d.list), was = store.state.list[t.id], on = !store.inList(t.id), next = b.closest('.slot')?.nextElementSibling; store.setList(t.id, on); if ('drop' in d) { again(); (next ? main.querySelector(`a[data-id="${next.querySelector('.win').dataset.id}"]`) : main.querySelector('.slot a, .go'))?.focus({ preventScroll: true }); say(`${t.name} is off your list.`, () => store.setList(t.id, true, was.at)); } else { b.setAttribute('aria-pressed', on); b.textContent = on ? 'On my list' : 'Add to my list'; live.textContent = on ? 'Added' : 'Taken off'; } }
  if (d.off) { const t = byId(d.off); store.setOff(t, true); again(); main.querySelector('.bay .go')?.focus({ preventScroll: true }); say(`${t.name} is dark. Its place is kept.`, () => store.setOff(t, false)); }
  if (d.restart) { store.saveAt(d.restart, 0); byLink = true; inApp = true; location.hash = `#/watch/${d.restart}`; }
  if ('forget' in d) { const old = structuredClone(store.state); store.forget(); again(); say('Forgotten. The whole house is dark.', () => store.restore(old)); }
  if ('clear' in d) { const f = main.querySelector('.find'); f.querySelector('[name=kind][value=""]').checked = true; f.short.checked = false; typed(f); f.q.focus(); }
  if (b.id === 'switch') { const to = lightNow(store.state.prefs.light) === 'day' ? 'night' : 'day'; store.setPref('light', to); light(); const r = main.querySelector(`[name=light][value=${to}]`); if (r) r.checked = true; }
});
const typed = f => { const q = new URLSearchParams(); if (f.q.value.trim()) q.set('q', f.q.value.trim()); if (f.kind.value) q.set('kind', f.kind.value); if (f.short.checked) q.set('short', '1'); const u = `#/search${q.size ? `?${q}` : ''}`; history.replaceState(null, '', u); here = u; results({ q: f.q.value, kind: f.kind.value, short: f.short.checked }); };
main.addEventListener('input', e => { const f = e.target.closest('.find'); if (f) typed(f); });
main.addEventListener('submit', e => { if (e.target.matches('.find')) { e.preventDefault(); main.querySelector('.found a')?.focus(); } });
main.addEventListener('change', e => { const i = e.target; if (i.dataset.pref) store.setPref(i.dataset.pref, i.checked); if (i.name === 'light') { store.setPref('light', i.value); light(); } });

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('is-player')) return;
  if (e.key === '/' && store.state.prefs.keys && !e.target.matches('input')) { e.preventDefault(); byLink = true; viaKey = true; inApp = true; if (location.hash.startsWith('#/search')) main.querySelector('input').focus(); else location.hash = '#/search'; }
  // opening the app and pressing Enter goes on where you stopped
  if (e.key === 'Enter' && [document.body, main, main.querySelector('h1')].includes(document.activeElement) && store.lit().length && (location.hash || '#/') === '#/') { e.preventDefault(); main.querySelector('.bay .go').click(); return; }
  // arrows walk from window to window, as on a television
  const w = e.target.closest?.('a.win'), dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!w || !dir) return;
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(w); let best, score = Infinity;
  for (const o of main.querySelectorAll('a.win')) { if (o === w) continue; const [a, b] = mid(o), along = (a - x) * dir[0] + (b - y) * dir[1], off = Math.abs((a - x) * dir[1]) + Math.abs((b - y) * dir[0]); if (along < 20 || (dir[0] && off > 170)) continue; const s = along + off * 2; if (s < score) { score = s; best = o; } }
  if (best) { e.preventDefault(); best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }
});

const light = () => { const l = applyLight(store.state.prefs.light); document.querySelector('#switch').setAttribute('aria-checked', l === 'night'); };
onSystemLight(light);
// another tab may write every second while it plays: catch up when the person comes back, not under their hands
let stale = false; const catchUp = () => { if (stale && document.visibilityState === 'visible') { stale = false; again(); } };
addEventListener('focus', catchUp); document.addEventListener('visibilitychange', catchUp);
store.onChange(why => { if (why === 'storage') document.querySelector('#no-memory').hidden = store.remembers; else { light(); stale = true; } });
history.scrollRestoration = 'manual'; addEventListener('hashchange', render); light(); document.querySelector('#no-memory').hidden = store.remembers;
fonts.then(render);
