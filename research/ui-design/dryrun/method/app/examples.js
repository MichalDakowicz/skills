import { newNote, fromText } from '../store.js';
// One invented story: a party in a village hall on Saturday, and the oven has just died.
const DAY = 864e5;
export const examples = () => [
  ['Oven is broken', 'orange', .02],
  ['Shopping for Saturday\n[ ] 24 eggs\n[ ] Icing sugar\n[ ] Lemons, six\n[ ] Butter, the salted one\n[ ] Paper plates\n[x] Candles\n[x] Oat milk\n[x] Bin bags', 'pink', .1, true],
  ['Hall wifi\nkestrel-teapot-19', 'canary', 2, true],
  ['Nan likes lemon, not chocolate', 'pink', .3],
  ['Ring Dot about the trestle tables', 'pink', .6],
  ['Bins out', 'plain', 1],
  ['Speech\nKeep it under three minutes. Start with the caravan story, skip the part about the goat. Thank Dot for the tables and Karim for lending us his oven. End on the photo of her at the fair in 1961.', 'sky', 1.4],
  ['Who brings what\n[ ] Karim: oven, and himself\n[ ] Dot: tables, urn\n[x] Me: cake for forty\n[ ] Ask Iris about chairs', 'green', 1.8],
  ['Keys are under the blue pot', 'lilac', 2.5],
  ['Lemon cake, forty slices. Four tins at 170, about 35 minutes, swap shelves halfway. Syrup goes on while it is hot. Ice it at the hall, not before, it will not survive the car.', 'plain', 3],
  ['80!', 'canary', 3.4],
  ['Borrow a ladder', 'pink', 4],
].map(([text, colour, ago, pinned]) => { const at = Date.now() - ago * DAY; return newNote(fromText(text), { colour, pinned, sample: true, created: at, edited: at, pos: at }); });
