// node --test check.test.mjs. What would lose data or lie to people if it broke.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, clean, empty, family } from './app/store.js';
import { format, toggleTask, matches, similar, dueText, dayText, branch, csv } from './app/text.js';

const memory = (limit = Infinity) => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem(k, v) { if (v.length > limit) throw new Error('quota'); m.set(k, v); } }; };
const open = (storage) => createStore({ storage, key: 'k' });

test('two tabs: neither a change nor an undo wipes what the other tab wrote, and no number is given twice', () => {
  const disk = memory(), a = open(disk), b = open(disk);
  const one = a.add({ title: 'one' }), two = b.add({ title: 'two' });
  assert.notEqual(one, two);
  a.update(one, { prio: 1 });
  b.update(one, { title: 'one, better' });
  b.comment(one, 'from b');
  a.undo();
  const s = open(disk).state;
  assert.deepEqual([s.issues[one].prio, s.issues[one].title, s.issues[two].title], [0, 'one, better', 'two']);
  assert.ok(Object.values(s.notes).some((n) => n.text === 'from b'));
  a.undo(); // takes back "one" itself
  assert.equal(a.add({ title: 'three' }), 3);
});
test('undo and redo give back a deleted issue with comments and with the links others had to it', () => {
  const a = open(memory());
  const x = a.add({ title: 'x' }), y = a.add({ title: 'y', parent: x, blocked: [x] });
  a.comment(x, 'keep me');
  const before = JSON.stringify(a.state);
  a.remove([x]);
  assert.deepEqual([a.state.issues[y].parent, a.state.issues[y].blocked, Object.keys(a.state.notes).length], [null, [], 0]);
  a.undo();
  assert.deepEqual(JSON.parse(JSON.stringify(a.state)), JSON.parse(before));
  a.redo();
  assert.equal(a.state.issues[x], undefined);
});
test('full storage says so, keeps the change on the screen, and saves it once there is room', () => {
  const disk = memory(), a = open(disk);
  a.add({ title: 'fits' });
  const real = disk.setItem;
  disk.setItem = () => { throw new Error('quota'); };
  const id = a.add({ title: 'does not fit' });
  assert.equal(a.problem, 'full');
  assert.equal(a.state.issues[id].title, 'does not fit');
  disk.setItem = real;
  a.update(id, { prio: 2 });
  assert.equal(a.problem, null);
  assert.equal(open(disk).state.issues[id].prio, 2);
});
test('data that cannot be read, or is newer, is never overwritten', () => {
  for (const bad of ['{"v":1,"iss', '[]', JSON.stringify({ ...empty(), v: 99 })]) {
    const disk = memory(); disk.m.set('k', bad);
    const a = open(disk);
    assert.ok(['broken', 'newer'].includes(a.problem));
    a.add({ title: 'x' });
    assert.equal(disk.m.get('k'), bad);
  }
});
test('import: hostile and damaged files are cleaned, the old content stays beside it, too little room changes nothing', () => {
  const file = JSON.parse('{"v":1,"meta":{"team":{"key":"<b>","me":"nobody"}},"people":{"__proto__":{"name":"x"},"a":{"name":"A"}},"issues":{"1":{"title":"t","who":"constructor","parent":2,"blocked":[1,7],"due":"2026-02-31","state":"zz","files":[{"id":"../x"}]},"2":{"title":"u","parent":1},"x":{}}}');
  const s = clean(file), i = s.issues[1];
  assert.deepEqual([s.meta.team.key, i.who, i.blocked, i.due, i.state, i.files, Object.keys(s.issues).length, s.meta.team.next], ['SNG', null, [], null, 'todo', [], 2, 3]);
  assert.ok(family(s, 1).size <= 2 && !(s.issues[1].parent && s.issues[2].parent), 'a circle of parents is cut');
  const disk = memory(), a = open(disk);
  a.add({ title: 'mine' });
  assert.equal(a.replace(s), true);
  assert.equal(JSON.parse(a.before).issues[1].title, 'mine');
  disk.setItem = () => { throw new Error('quota'); };
  assert.equal(a.replace(empty()), false);
  assert.equal(a.state.issues[1].title, 't');
});
test('own order survives a hundred moves into the same gap', () => {
  const a = open(memory());
  const [c, b, top] = [a.add({ title: 'c' }), a.add({ title: 'b' }), a.add({ title: 'a' })];
  const order = () => Object.values(a.state.issues).sort((x, y) => x.order - y.order).map((i) => i.id);
  let last = b;
  for (let k = 0; k < 100; k++) { const mover = last === b ? c : b; a.place([mover], top, last); assert.deepEqual(order(), [top, mover, last]); last = mover; }
});
test('formatting lets no markup and no script address through', () => {
  const h = format('<img src=x onerror=alert(1)> [a](javascript:alert(1)) `<b>` [x](https://e.org/"onclick=1) SNG-2 SNG-9', 'SNG', (n) => (n === 2 ? '"two"' : ''));
  assert.ok(!/<img|<b>|href="javascript|"onclick/.test(h), h);
  assert.ok(h.includes('data-open="2"') && !h.includes('data-open="9"'));
  assert.ok(format('**a** https://e.org/x_y*z*. ok', 'SNG').includes('href="https://e.org/x_y*z*"'));
});
test('a tick changes its own line, not one inside code', () => {
  const src = '- [ ] a\n```\n- [ ] code\n```\n[x] b\n1. c';
  assert.equal((format(src, 'S').match(/data-task/g) || []).length, 2);
  assert.equal(toggleTask(src, 1).split('\n')[4], '[ ] b');
  assert.equal(toggleTask(src, 0).split('\n')[2], '- [ ] code');
});
test('search forgives a typo and accents, and a number means the number', () => {
  const i = { id: 118, title: 'Booking shows the wrong day', text: 'Żółty przycisk' };
  for (const q of ['bokking', 'wrnog', 'zolty', '118', 'day book']) assert.ok(matches(q, i), q);
  for (const q of ['18', 'invoice', 'dya']) assert.ok(!matches(q, i), q);
  assert.deepEqual(similar('wrong day in booking list', [i, { id: 2, title: 'Export the list' }]).map((x) => x.id), [118]);
});
test('days: late, near, far, and across the change of the clocks and the year', () => {
  assert.deepEqual(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-04', '2027-01-20', '2028-01-01'].map((d) => dueText(d, '2026-12-31')), ['2 days late', '1 day late', 'Today', 'Mon 4 Jan', '20 Jan', '1 Jan 2028']);
  assert.equal(dayText('2026-03-30', '2026-03-28'), 'Mon 30 Mar');
});
test('branch names are safe to paste, CSV cells do not run as formulas', () => {
  assert.equal(branch('HBR', { id: 7, title: 'Łódź: retry $(rm -rf) "x"' }), 'hbr-7-lodz-retry-rm-rf-x');
  assert.equal(csv([['=1+1', 'a"b', null]]), '"\'=1+1","a""b",""');
});
