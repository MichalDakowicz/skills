/* Made-up notes for the first visit. They carry sample:true, so one click removes them all. */
window.dogearSamples = () => {
  const now = Date.now(), DAY = 864e5;
  const at = (days, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.getTime(); };
  const i = (text, done) => ({ text, done });
  return [
    { folded: true, color: 'butter', title: 'Groceries', labels: ['Home'], items: [i('Oat milk'), i('Eggs'), i('Lemons, unwaxed'), i('Red onions'), i('Dishwasher tablets'), i('Coffee beans', true), i('Rice', true)] },
    { folded: true, title: 'See the flap up there?', text: 'Every note has one. Fold it and the note stays at the top. Unfold it and the note goes back.' },
    { folded: true, color: 'pink', title: 'The flat', labels: ['Home'], text: 'Boiler: hold both buttons for five seconds.\nPaper goes out Tuesday, glass every other Friday.\nMeter reading 04417' },
    { due: at(0, 18), color: 'mint', title: 'Ring the vet about Pickle', text: 'Ask if the tooth can wait until spring.' },
    { title: 'Shelf for the hall', labels: ['Home'], text: 'Oak, 28 mm. Two brackets, not three.', shelf: true },
    { color: 'lilac', title: 'Books people mentioned', items: [i('The Summer Book'), i('Piranesi'), i('A Month in the Country'), i('The Wall', true)] },
    { text: 'Newsletter idea: ask three neighbours what our street sold before the phone shops came.', labels: ['Work'] },
    { due: at(3, 9), color: 'sky', title: 'Lisbon, four days', labels: ['Trips'], text: 'Tram early, before the queue. Eat in Graça.', items: [i('Passports'), i('Plug adapter'), i('Cancel the veg box'), i('Book the airport train', true)] },
    { color: 'peach', title: 'Pancakes', labels: ['Food'], text: '2 eggs\n250 ml milk\n125 g flour\nPinch of salt\n\nLet it rest for twenty minutes. It matters.' },
    { title: 'Without the mouse', text: 'C writes, / searches, F folds, E archives. Press ? for the rest.' },
    { color: 'stone', title: 'Bike', text: 'Tyres 700 x 32c. New chain in March.\nSaddle height 71 cm.' },
    { color: 'butter', title: 'Presents', items: [i('Mum: the blue teapot'), i('Jan: climbing chalk'), i('Ola: anything with foxes')] },
    { text: 'Things that were good this week: the soup, the long way home, nobody phoned on Thursday.' },
  ].map((n, k) => ({ ...n, id: `sample-${k + 1}`, sample: true, created: now - k * DAY / 3, edited: now - k * DAY / 3, pos: now - 1000 * (k + 1) }));
};
