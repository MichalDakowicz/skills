// Invented notes for the demo. Nothing here is a real person.
import { store, clean, uid } from './store.js';

export function samples() {
  const day = 864e5, now = Date.now(), at = (d, h) => { const x = new Date(now + d * day); x.setHours(h, 0, 0, 0); return +x; };
  const name = (id, name) => store.names.set(id, { id, name }), label = (id, name) => store.labels.set(id, { id, name });
  name('mum', 'Mum'); name('ewa', 'Ewa'); name('dentist', 'Dentist'); name('shop', 'Hardware shop'); name('plumber', 'Plumber'); name('library', 'Library');
  label('home', 'Home'); label('trip', 'Tatra trip'); label('recipes', 'Recipes'); label('work', 'Work');
  let k = 0;
  const add = n => { k++; const id = n.id || 's' + k; store.notes.set(id, clean({ ...n, id, created: now - k * .37 * day, edited: now - k * .31 * day })); };
  const list = (...t) => t.map(x => ({ id: uid(), text: x.replace(/^x /, ''), done: x.startsWith('x ') }));
  add({ text: 'Mum: return the ladder' });
  add({ title: 'Shopping', kind: 'list', pinned: true, color: 'lime', items: list('Rye bread', 'Eggs', 'Oat milk, 2', 'Lemons', 'Something for Ewa’s lunchbox', 'x Butter', 'x Coffee') });
  add({ title: 'Wi-Fi for guests', pinned: true, color: 'sky', text: 'Network: balkon-2\nPassword: three-lazy-geese' });
  add({ title: 'Hardware shop', kind: 'list', labels: ['home'], items: list('Wood screws 4 × 40', 'Wall plugs, 8 mm', 'Sandpaper 120', 'Ask if they cut shelves to size', 'x Masking tape') });
  add({ title: 'Saturday, Tatra trip', labels: ['trip'], color: 'mint', text: 'Train 6:52, platform 3. Back 19:10.\n\nEwa: can you bring the small stove?\nEwa: who has the hut booking number?\nMum: water the tomatoes until Sunday\n\nSandwiches, thermos, second pair of socks' });
  add({ text: 'Dentist: the left one hurts when I drink something cold' });
  add({ title: 'Bread that works', pics: [{ id: 'bread', url: 'img/bread.jpg', w: 640, h: 460, alt: 'A round loaf on a cooling rack' }], labels: ['recipes'], color: 'amber', text: '500 g flour, 350 g water, 10 g salt, 3 g dry yeast\n\n1. Mix, wait 30 min\n2. Fold four times, every half hour\n3. Fridge overnight\n4. 240° with a lid 25 min, without 20 min\n\nLess water when the flour is new.' });
  add({ title: 'Book club', labels: [], remind: { at: at(2, 18), repeat: 'month' }, text: 'Next: the short one, about the lighthouse.\nLibrary: is the second copy back?' });
  add({ title: 'Flat, still to do', kind: 'list', labels: ['home'], items: list('Bathroom light flickers', 'Plumber: tap in the kitchen drips again', 'Plumber: how old is the boiler?', 'Hang the coat hooks', 'Balcony door sticks', 'Repaint the skirting board', 'Descale the kettle', 'Number for the chimney sweep', 'Oil the bike chain', 'x Change the smoke alarm battery') });
  add({ text: 'Idea: put the winter coats in the suitcase, not on top of it' });
  add({ text: 'Mum: how did grandma make the plum dumplings?\nMum: photos from the lake, on the stick', color: 'violet' });
  add({ title: 'Meter readings', color: 'grey', labels: ['home'], remind: { at: at(3, 9), repeat: 'month' }, text: 'Electricity 48 213\nGas 7 904\nWater 312' });
  add({ title: 'Dentist', kind: 'list', items: list('Is the night guard still all right?', 'How long until the filling settles?') });
  add({ text: 'Bike lock code is the year of the first flat, backwards' });
  add({ title: 'Lentil soup', labels: ['recipes'], kind: 'list', color: 'clay', items: list('Red lentils, 250 g', 'Onion, 2 carrots', 'Tin of tomatoes', 'Cumin, a lot', 'Lemon at the end') });
  add({ title: 'Films people told me about', kind: 'list', items: list('The one with the ferry', 'The quiet Icelandic one', 'x The heist on the train') });
  add({ title: 'Presentation, Tuesday', labels: ['work'], text: '• One picture per slide\n• Start with the question from the last meeting\n• Leave ten minutes at the end\n• Water!' });
  add({ text: 'Ewa: your umbrella is at my place' });
  add({ title: 'Sizes', color: 'sand', text: 'Shelf in the hall: 84 × 22 cm\nWindow by the desk: 118 cm\nBike frame: 54' });
  add({ text: 'Library: renew the atlas before the 12th' });
  add({ title: 'Packing, always forgotten', pics: [{ id: 'tatra', url: 'img/tatra.jpg', w: 640, h: 420, alt: 'Mountains' }], labels: ['trip'], kind: 'list', items: list('Charger', 'Earplugs', 'Swimsuit, just in case', 'Bag for wet things') });
  add({ title: 'Balcony', color: 'lime', labels: ['home'], text: 'Tomatoes: tie up again in the first week of June.\nBasil hates the wind. Put it behind the box.' });
  add({ archived: true, title: 'Moving van', text: 'Booked for the 3rd, 8:00. Deposit back after the return.' });
  add({ archived: true, text: '✓ Mum: happy name day!' });
}
