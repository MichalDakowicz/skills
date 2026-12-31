// node test.mjs
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { mmss, spoken, search } from './app/js/util.js';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.addEventListener = () => {};
const { titles, clips } = await import('./app/js/films.js');
const find = q => search(titles, q).map(t => t.id);

// catches: a renamed or missing file, which would be a black player
for (const c of clips) for (const f of [c.media, c.still]) assert.ok(existsSync(new URL('app/' + f, import.meta.url)) && statSync(new URL('app/' + f, import.meta.url)).size > 2000, f);
// catches: an id without a measured length, which would break seeking and "go on"
for (const c of clips) assert.ok(c.secs > 10, c.id);
// catches: search that only knows exact titles, or that finds everything
assert.equal(find('serpantine')[0], 'serp');        // wrong letter
assert.equal(find('melies').length, 4);             // person, without accents
assert.equal(find('blacksmths')[0], 'lumiere');     // episode, missing letter
assert.equal(find('coffee run')[0], 'coffee');
assert.deepEqual(find('zzzz'), []);
// catches: 59.6 s shown as 0:60, and "1 minutes" read aloud
assert.equal(mmss(59.6), '1:00'); assert.equal(spoken(61), '1 minute 1 second');
console.log('ok');
