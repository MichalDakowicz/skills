// node app/js/check.mjs : the parts where a mistake loses or misplaces a note.
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { waitingLines, setSaid, newName, renameLead, match } from './lines.js';
import { readKeep } from './keep.js';
import { clean } from './store.js';

const names = [{ id: 'm', name: 'Mum' }, { id: 'h', name: 'Hardware shop' }, { id: 'l', name: 'Łukasz' }];
const got = (n, k = names) => waitingLines(clean(n), k).map(l => `${l.who}|${l.text}|${l.said}`);

assert.deepEqual(got({ text: 'milk\n- mum: ladder\n✓ Mum: photos' }), ['m|ladder|false', 'm|photos|true']);
assert.deepEqual(got({ text: 'Hardware shop:\nscrews 4x40\n\nbread' }), ['h|screws 4x40|false'], 'a block ends at the empty line');
assert.deepEqual(got({ title: 'lukasz', kind: 'list', items: [{ text: 'keys', done: true }, { text: 'Mum: cake', done: false }] }), ['l|keys|true', 'm|cake|false'], 'a title gives the lines to its name, an own name wins');
assert.deepEqual(got({ text: 'Meet at 10:30\nhttp://mum:8080\nMumbai: visa' }), [], 'times, addresses and longer words are not names');

const n = clean({ text: 'a\n- Mum: ladder\nb' }), said = setSaid(n, 1, true);
assert.equal(said.text, 'a\n- ✓ Mum: ladder\nb');
assert.equal(setSaid(said, 1, false).text, n.text, 'taking it back leaves the text as it was');
assert.equal(renameLead(clean({ title: 'Mum', text: '✓ mum: ladder\nask mum: no' }), 'Mum', 'Mama').text, '✓ Mama: ladder\nask mum: no');
assert.equal(newName('Dentist: night guard', names), 'Dentist');
assert.equal(newName('Mum: ladder', names), null);
assert.equal(match('hardwear', 'Hardware shop'), 1, 'one wrong letter still finds it');
assert.equal(match('boiler', 'Hardware shop'), -1);

// a Takeout zip made by hand: one packed list with a picture, one plain note, one broken file
const files = {
  'Takeout/Keep/list.json': JSON.stringify({ title: 'Łódź', listContent: [{ text: 'tickets', isChecked: true }], color: 'TEAL', isPinned: true, labels: [{ name: 'Travel' }], attachments: [{ filePath: 'p1.jpeg', mimetype: 'image/jpeg' }], createdTimestampUsec: 1700000000000000, userEditedTimestampUsec: 1700000001000000 }),
  'Takeout/Keep/text.json': JSON.stringify({ title: '', textContent: 'hello', isTrashed: true, color: 'DEFAULT' }),
  'Takeout/Keep/broken.json': '{"title":', 'Takeout/Keep/p1.jpg': 'xx', 'Takeout/Keep/list.html': '<p>',
};
const parts = [], dir = []; let at = 0;
for (const [name, body] of Object.entries(files)) {
  const nm = Buffer.from(name), raw = Buffer.from(body), z = deflateRawSync(raw), h = Buffer.alloc(30), c = Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50); h.writeUInt16LE(8, 8); h.writeUInt16LE(nm.length, 26);
  c.writeUInt32LE(0x02014b50); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(at, 42);
  parts.push(h, nm, z); dir.push(c, nm); at += 30 + nm.length + z.length;
}
const d = Buffer.concat(dir), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50); end.writeUInt16LE(5, 8); end.writeUInt16LE(5, 10); end.writeUInt32LE(d.length, 12); end.writeUInt32LE(at, 16);
export const zip = Buffer.concat([...parts, d, end]);
const r = await readKeep([new File([zip], 'takeout.zip')]);
assert.equal(r.notes.length, 2);
assert.equal(r.skipped, 1, 'the broken file is counted, not hidden');
const [a, b] = r.notes;
assert.deepEqual([a.title, a.items[0].done, a.color, a.pinned, a.labelNames[0], a.pics.length, a.created], ['Łódź', true, 'mint', true, 'Travel', 1, 1700000000000]);
assert.ok(b.trashed && b.text === 'hello');
await assert.rejects(readKeep([new File(['nope'], 'x.zip')]), /not a zip/);
console.log('all checks passed');
