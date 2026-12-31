// Everything to tick on this page is the app itself: same parts, same rules, same motion.
import * as c from './app/core.js';
import * as ui from './app/ui.js';
import { move, arrive } from './app/motion.js';

const $ = (s) => document.querySelector(s);
const now = c.today(new Date(), 3), ago = (n) => c.shift(now, -n);
const weekStart = 1;
/** A habit from a line of days, today last: x done, . not, - a day off, a number for several times. */
const habit = (name, line, more) => {
  const h = c.habit(name, ago(line.length - 1), more);
  [...line].forEach((x, i) => { const d = ago(line.length - 1 - i); if (x === 'x') h.log[d] = h.goal; else if (x === '-') h.off[d] = 1; else if (x > 0) h.log[d] = +x; });
  return h;
};
function board(box, habits, draw) {
  const list = document.createElement('div');
  box.append(list);
  const show = () => ui.patch(list, draw(habits));
  show();
  ui.arrows(list);
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-day]');
    if (b) { c.press(habits.find((h) => h.id === b.closest('.row').dataset.id), b.dataset.day); ui.rolls(box, arrive, () => move(box, show)); }
  });
}
const rows = (h, heads = true) => `<div class="list">${ui.rows(h, now, { link: false, days: 7, heads })}</div>`;

board($('#try'), [
  habit('Floss', 'xxxxx.xxxxxx.xxxxxxxxxxx.xxxxx'), habit('Read ten pages', 'xx.xxxxx..xxxxxxx.xxxx.xxxx.xx'),
  habit('Water', '66.6646666.6666646666656662666', { goal: 6, unit: 'glasses' }), habit('Phone sleeps in the kitchen', '..x.xx.x.xxx.xxx.xx.xxxxx.xx..'),
], (l) => ui.sheet(l, now) + rows(l));
board($('#late'), [habit('Practise the cello', 'xxx.xxxxxx.xxxx..xxxxxxxxxxxx..')], (l) => rows(l));

const every = [
  ['Every day', habit('Stretch', 'xxxxxx.xxxxxxxx.xxxxxxxxxxxxx.')],
  ['On the days you choose', habit('Walk before lunch', 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxx.', { every: 'days', days: [1, 2, 3, 4, 5] })],
  ['So many times a week, on any day', habit('Swim', '...x...x...x..x.....x...x..x..', { every: 'week', times: 2 })],
  ['Several times a day', habit('Tea without sugar', '33233.33233333.33323333332331', { goal: 3, unit: 'cups' })],
];
for (const [t, h] of every) {
  for (const d of Object.keys(h.log)) if (h.every === 'days' && !h.days.includes(c.weekday(d))) delete h.log[d];
  const row = document.createElement('div');
  row.innerHTML = `<dt>${t}</dt><dd class="board"></dd>`;
  $('#often').append(row);
  board(row.lastChild, [h], (l) => rows(l, false));
}

// a whole month with gaps: this one if there is enough of it, otherwise the last
const m = +now.slice(8) > 20 ? now : c.shift(`${now.slice(0, 7)}-01`, -1), first = `${m.slice(0, 7)}-01`;
const missed = c.habit('Read ten pages', first), GAPS = [4, 5, 11, 17, 18, 19, 26];
for (let d = first; d <= m; d = c.shift(d, 1)) if (!GAPS.includes(+d.slice(8))) missed.log[d] = 1;
missed.off[`${m.slice(0, 7)}-12`] = 1; delete missed.log[`${m.slice(0, 7)}-12`];
let day = m;
const showMonth = () => {
  ui.patch($('#missed'), `<h3>${ui.monthName(first)}</h3>${ui.month(missed, first, now, { weekStart, day })}`);
  const n = c.count(missed, first, m, now);
  $('#missed-says').textContent = `Read ten pages: ${n.done} of ${n.of} days. Tap one to change it.`;
};
showMonth();
$('#missed').addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) { day = b.dataset.pick; c.press(missed, day); showMonth(); } });
$('#missed').addEventListener('keydown', (e) => {
  const n = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 }[e.key], to = n && e.target.dataset.pick && $(`#missed [data-pick="${c.shift(e.target.dataset.pick, n)}"]:enabled`);
  if (to) { e.preventDefault(); to.focus(); }
});

$('#date').innerHTML = `<div class="big" aria-hidden="true">${+now.slice(8)}</div>`;
$('#ask').textContent = `It’s ${ui.weekdayName(now)}. What did you do today?`;
