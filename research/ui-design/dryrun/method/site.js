import * as store from './store.js';
import { isShort, prepare, drawBill, forget } from './bill.js';
import { mountEditor, h } from './editor.js';
const $ = s => document.querySelector(s);
const small = matchMedia('(max-width: 760px)');
const claim = $('#claim'), mine = $('#mine'), CLAIM = claim.textContent, NARROW = 'Write it\nshort.\nIt sets\nitself big.';

function shout() {
  const own = mine.value.trim(), text = own || (small.matches ? NARROW : CLAIM);
  if (!own || isShort(text)) drawBill(claim, text, small.matches ? .95 : .3, small.matches ? .5 : .24);
  else { claim.classList.remove('bill', 'lock'); claim.textContent = text; }   // too long to shout: it is set small, as in the app
  $('#go').textContent = mine.value.trim() ? 'Put it up' : 'Open Stop Press';
}
const FOUR = [['plain', 'Bins out'], ['orange', 'Borrow a ladder from Karim'], ['sky', 'Nan’s train gets in at ten past four, not four. Someone who can park has to go and get her.'],
  ['green', 'Lemon cake, forty slices. Four tins at 170, about 35 minutes, swap shelves halfway. Syrup goes on while it is hot. Ice it at the hall, not before, it will not survive the car. If the middle sinks, turn it over and call it upside-down cake. Nobody has ever asked.']];
function set() {
  prepare([...FOUR.map(f => f[1]).filter(isShort), CLAIM, NARROW, ...[...document.querySelectorAll('[data-bill]')].map(e => e.dataset.bill)]);
  shout();
  document.querySelectorAll('[data-bill]').forEach(e => drawBill(e, e.dataset.bill, e.closest('#end') && small.matches ? .9 : +e.dataset.tall, +(e.dataset.most ?? .5)));
  $('#four').replaceChildren(...FOUR.map(([colour, text]) => {
    const p = h('p', {}); if (isShort(text)) drawBill(p, text); else p.classList.add(text.length < 120 ? 'mid' : 'long');
    if (!p.classList.contains('bill')) p.textContent = text;
    return h('li', { 'data-colour': colour }, h('div', { className: 'fit' }, p));
  }));
}
set();
document.fonts.load('800 100px Archivo').then(() => { forget(); set(); claim.classList.add('lock'); setTimeout(() => claim.classList.remove('lock'), 600); document.documentElement.dataset.set = ''; });
small.addEventListener('change', set);
mine.addEventListener('input', () => { claim.classList.remove('lock'); shout(); });
mine.addEventListener('keydown', e => { if (e.key === 'Escape') { mine.value = ''; shout(); } });

// What was typed here goes up for real: same store, same device, nothing sent.
$('#try').addEventListener('submit', e => {
  e.preventDefault();
  const text = mine.value.trim();
  if (text) {
    store.load();
    const now = Date.now(), n = store.newNote(store.fromText(text), { created: now, edited: now, pos: Math.max(now, ...store.all().map(o => o.pos + 1)) });
    if (!store.put(n)) { $('#oops').textContent = 'This browser does not let the page store anything, so the note would be lost. It is still in the field above.'; return; }
    mine.value = '';
  }
  location.href = 'app/';
});

const demo = mountEditor($('#list'), { onInput() {}, onDone() { document.activeElement?.blur(); }, label: 'List name' });
demo.show(store.newNote([['24 eggs'], ['Icing sugar'], ['Lemons, six'], ['Butter, the salted one'], ['Paper plates'], ['Candles', true], ['Oat milk', true]].map(([t, done]) => ({ t, box: true, done: !!done }))));
