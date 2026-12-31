import * as c from './core.js';
/** One believable person over fourteen months. The same every time: no real random numbers. */
export function demo(now) {
  const make = (name, since, chance, more = {}, note = {}) => {
    const h = c.habit(name, c.shift(now, -since), { ...more });
    h.id = name.toLowerCase().replace(/\W+/g, '-');
    let seed = [...h.id].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7);
    const dice = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
    for (let back = since; back > 0; back--) {
      const day = c.shift(now, -back), ill = back > 96 && back < 104;
      if (!c.planned(h, day)) continue;
      const better = chance * (0.72 + 0.28 * (1 - back / since));
      if (ill) { if (dice() < .7) h.off[day] = 1; continue; }
      if (dice() < better) h.log[day] = h.goal; else if (h.goal > 1) h.log[day] = 1 + Math.floor(dice() * (h.goal - 1));
    }
    for (const [back, text] of Object.entries(note)) h.notes[c.shift(now, -back)] = text;
    return h;
  };
  const list = [
    make('Floss', 420, .93),
    make('Read ten pages', 388, .86, { at: '22:15', tint: 2 }, { 2: 'Finished the lighthouse book. Next one is on the shelf by the door.', 9: 'Two pages, then asleep.' }),
    make('Water', 150, .74, { goal: 6, unit: 'glasses' }),
    make('Walk before lunch', 233, .7, { every: 'days', days: [1, 2, 3, 4, 5] }),
    make('Practise the cello', 301, .78, { tint: 1 }, { 1: 'Bars 40 to 56, slowly.' }),
    make('Phone sleeps in the kitchen', 64, .8, { at: '22:30' }),
    make('Swim', 260, .34, { every: 'week', times: 2 }),
    make('Call Mum', 410, .88, { every: 'days', days: [(c.weekday(now) + 3) % 7] }),
  ];
  const by = (id) => list.find((h) => h.id === id);
  // where the evening finds them: some done, some not
  for (const id of ['floss', 'walk-before-lunch']) by(id).log[now] = 1;
  if (!c.planned(by('walk-before-lunch'), now)) delete by('walk-before-lunch').log[now];
  by('water').log[now] = 4;
  delete by('read-ten-pages').log[c.shift(now, -1)];
  delete by('phone-sleeps-in-the-kitchen').log[c.shift(now, -1)];
  const old = make('No sugar in coffee', 390, .95); old.archived = true;
  for (const d of Object.keys(old.log)) if (c.gap(d, now) < 60) delete old.log[d];
  return { ...c.empty(), habits: [...list, old] };
}
