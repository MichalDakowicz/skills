// node app/core.test.mjs
import assert from 'node:assert/strict';
import * as c from './core.js';
const h = (more) => c.habit('x', '2026-12-01', more);
const log = (...days) => Object.fromEntries(days.map((d) => ['2026-12-' + String(d).padStart(2, '0'), 1]));

// Ticking at 0:40 lands on the wrong day
assert.equal(c.today(new Date(2026, 11, 31, 0, 40), 3), '2026-12-30');
assert.equal(c.today(new Date(2026, 11, 31, 3, 0), 3), '2026-12-31');
assert.equal(c.today(new Date(2027, 0, 1, 1), 3), '2026-12-31');
// A day is skipped or doubled when the clocks change (run in a zone that has it)
for (let d = '2026-01-01', n = 0; d < '2027-01-01'; n++) { const next = c.shift(d, 1); assert.equal(c.gap('2026-01-01', next), n + 1); assert.notEqual(next, d); d = next; }

// The run falls to zero in the morning, before the person had a chance to tick
assert.deepEqual(c.runs(h({ log: log(1, 2, 3) }), '2026-12-04', 1), { run: 3, best: 3 });
assert.deepEqual(c.runs(h({ log: log(1, 2, 3) }), '2026-12-05', 1), { run: 0, best: 3 });
// Weekends, days off and pauses break the run
assert.equal(c.runs(h({ every: 'days', days: [1, 2, 3, 4, 5], log: log(3, 4, 7) }), '2026-12-07', 1).run, 3);
assert.equal(c.runs(h({ log: log(1, 3), off: { '2026-12-02': 1 } }), '2026-12-03', 1).run, 2);
const p = h({ log: log(1, 2) }); c.pause(p, '2026-12-03'); c.resume(p, '2026-12-06'); c.press(p, '2026-12-06');
assert.equal(c.runs(p, '2026-12-06', 1).run, 3);
// "3 times a week" counts days instead of weeks, or a half week at the start counts as missed
assert.deepEqual(c.runs(h({ every: 'week', times: 3, log: log(1, 3, 5, 7, 9, 11, 14) }), '2026-12-15', 1), { run: 2, best: 2 });
// Pausing and resuming on the same day leaves a pause that hides the day
const q = h(); c.pause(q, '2026-12-05'); c.resume(q, '2026-12-05'); assert.equal(c.state(q, '2026-12-05'), 'open');

// Glasses: 1, 2, 3, back to nothing. A tick on a day off keeps the day off
const g = h({ goal: 2 }); c.press(g, '2026-12-02'); assert.equal(c.state(g, '2026-12-02'), 'part');
c.press(g, '2026-12-02'); assert.equal(c.state(g, '2026-12-02'), 'done'); c.press(g, '2026-12-02'); assert.equal(c.state(g, '2026-12-02'), 'open');
c.setOff(g, '2026-12-03', true); c.press(g, '2026-12-03'); assert.equal(g.off['2026-12-03'], undefined);
// Filling in a day before the habit was made does not show
const e = h({ log: { '2026-11-29': 1 } }); assert.equal(c.state(e, '2026-11-30'), 'open'); assert.equal(c.count(e, '2026-11-01', '2026-11-30', '2026-12-31').done, 1);

// A damaged or foreign file crashes the app or wipes the data
assert.throws(() => c.read('{"habits":1}')); assert.throws(() => c.read('null')); assert.throws(() => c.read('x'));
const r = c.read(JSON.stringify({ v: 1, habits: [{ name: 'a', id: '"><img>', log: { bad: 1, '2026-02-31': 1, '2026-02-03': 1 }, every: 'days', days: [9] }, null, { name: ' ' }] }));
assert.equal(r.habits.length, 1); assert.match(r.habits[0].id, /^\w+$/); assert.deepEqual(r.habits[0].log, { '2026-02-03': 1 }); assert.equal(r.habits[0].every, 'daily');
const full = { ...c.empty(), habits: [h({ notes: { '2026-12-01': 'ü' }, pauses: [{ from: '2026-12-02' }] })] };
assert.deepEqual(c.read(JSON.stringify(full)), full);

// A name with a comma breaks the calendar file, a formula runs in the spreadsheet
const cal = c.ics(h({ name: 'Read, then sleep', at: '21:30', every: 'days', days: [1, 3] }), '2026-12-31');
assert.match(cal, /SUMMARY:Read\\, then sleep\r\n/); assert.match(cal, /DTSTART:20270104T213000/); assert.match(cal, /BYDAY=MO,WE/);
assert.match(c.csv([h({ name: '=1+1', log: log(1) })]), /"'=1\+1",2026-12-01,1,1,done/);
console.log('core ok');
