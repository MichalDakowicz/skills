// The page runs parts of the app itself, so it cannot promise what the app does not do.
import { createStore, isOpen } from './app/store.js';
import { sample } from './app/sample.js';
import { similar, esc } from './app/text.js';
import { icon, makeRow, drawRow, stateIcon, set } from './app/parts.js';
import { arrive, move } from './app/motion.js';

const $ = (id) => document.getElementById(id), root = document.documentElement;
const memory = new Map();
const store = createStore({ storage: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) }, key: 'page', seed: sample });
const key = store.state.meta.team.key;

// the app in the window: on a phone it would catch every swipe, so there it is a picture that leads to it
const wide = matchMedia('(min-width: 761px)');
const live = () => {
  if (!wide.matches || $('window').querySelector('iframe')) return;
  const f = Object.assign(document.createElement('iframe'), { src: 'app/?demo&frame#/active', title: 'Snag with a sample, ready to use' });
  $('window').append(f);
};
live(); wide.addEventListener('change', live);

// one row of the app, only to look at
function row(i) {
  const r = makeRow();
  r.className = 'row';
  drawRow(r, store.state, i, { project: true });
  r.pick.remove();
  r.querySelectorAll('button').forEach((b) => { const s = document.createElement('span'); s.className = b.className; s.innerHTML = b.innerHTML; s.setAttribute('role', 'img'); s.setAttribute('aria-label', b.getAttribute('aria-label')); b.replaceWith(s); });
  r.link.removeAttribute('href'); r.link.removeAttribute('title');
  return r;
}
$('look').append(...[118, 104, 121, 127, 126, 124, 97].map((n) => { const r = row(store.state.issues[n]); r.removeAttribute('data-move'); return r; }));
$('made').append(...[119, 113, 114, 120, 128].map((n) => row(store.state.issues[n])));

const input = $('line').querySelector('input');
function same() {
  const l = similar(input.value, Object.values(store.state.issues).filter(isOpen));
  set($('same'), l.length ? `<div><p>Maybe there already:</p>${l.map((i) => `<a href="app/?demo#/all?issue=${i.id}">${stateIcon(i.state)}<span class="num">${key}-${i.id}</span><span class="t">${esc(i.title)}</span></a>`).join('')}</div>` : '');
  $('same').classList.toggle('on', !!l.length);
}
input.addEventListener('input', same);
$('try').addEventListener('click', () => { input.value = 'wrong day in the booking'; input.focus({ preventScroll: true }); same(); });
$('line').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!input.value.trim()) { input.focus(); return; }
  const id = store.add({ title: input.value });
  input.value = ''; same();
  move($('frame'), () => { $('made').prepend(row(store.state.issues[id])); if ($('made').childElementCount > 7) $('made').lastElementChild.remove(); });
  $('made').firstElementChild.scrollIntoView({ block: 'nearest' });
});

// colours: as the system, light, dark. The app in the window hears of it through the storage
const at = () => root.dataset.theme || 'system';
function mark(moved) {
  const t = at(), b = $('theme');
  set(b, icon({ system: 'half', light: 'sun', dark: 'moon' }[t])); b.setAttribute('aria-label', `Colours: ${t}`); b.title = `Colours: ${t}`;
  if (moved) arrive(b.firstChild, 0, 0.5, '--short');
}
function turn(t) { if (t === 'system') delete root.dataset.theme; else root.dataset.theme = t; mark(true); }
$('theme').addEventListener('click', () => {
  const l = ['system', 'light', 'dark'], t = l[(l.indexOf(at()) + 1) % 3];
  turn(t);
  try { if (t === 'system') localStorage.removeItem('snag-theme'); else localStorage.setItem('snag-theme', t); } catch { /* until the page closes */ }
});
addEventListener('storage', (e) => { if (e.key === 'snag-theme') turn(e.newValue || 'system'); });
mark();
