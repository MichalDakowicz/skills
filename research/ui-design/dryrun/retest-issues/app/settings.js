// Team, people, labels, projects, look, and where the data is.
import { $, S, KEY, all, ui, saveUi, store, local, demo, people, toast, confirmed, numOf } from './core.js';
import { clean, empty, COLORS, uid, isOpen, PRIOS } from './store.js';
import { icon, face, set, nameOf, stateName } from './parts.js';
import { esc, csv, day } from './text.js';
import { menu } from './menu.js';
import { load, store as put } from './files.js';
import { move } from './motion.js';

const main = $('list');
export const theme = () => document.documentElement.dataset.theme || 'system';
export function setTheme(t) {
  if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  try { if (t === 'system') local?.removeItem('snag-theme'); else local?.setItem('snag-theme', t); } catch { /* lasts until the page closes */ }
}
const count = (k, id) => all().filter((i) => isOpen(i) && (k === 'labels' ? i.labels.includes(id) : i[k === 'people' ? 'who' : 'project'] === id)).length;
const NAMES = { people: ['People', 'person'], labels: ['Labels', 'label'], projects: ['Projects', 'project'] };

export function drawSettings(anew) {
  const s = S(), t = s.meta.team;
  if (anew || !main.querySelector('.settings')) {
    main.shown = null;
    main.innerHTML = `<div class="settings">
      <section><h2>Team</h2><div class="fieldset">
        <label>Name <input id="s-name" maxlength="60" autocomplete="off"></label>
        <label>Letters in front of the numbers <input id="s-key" class="mono" maxlength="6" autocomplete="off" spellcheck="false" aria-describedby="s-keyerr"><span class="hint" id="s-keyerr"></span></label>
        <label>You are <button class="b line" id="s-me" aria-haspopup="listbox"></button></label></div></section>
      ${Object.entries(NAMES).map(([k, [n, one]]) => `<section><h2>${n}</h2><div class="fieldset"><ul class="edit" id="s-${k}"></ul><form data-add="${k}"><input aria-label="New ${one}" placeholder="Add a ${one}" maxlength="${k === 'labels' ? 40 : 60}" autocomplete="off"><button class="b line">Add</button></form></div></section>`).join('')}
      <section><h2>Look and keys</h2><div class="fieldset"><div class="line"><span id="s-look">Colours</span><div class="seg" id="s-theme" role="group" aria-labelledby="s-look"></div></div>
        <label class="line">Single letters as shortcuts <input class="switch" type="checkbox" role="switch" id="s-keys"></label></div></section>
      <section><h2>Your data</h2><div class="fieldset"><p id="s-where"></p>
        <div class="line"><span>Everything in one file, pictures included. A colleague can open it in their browser.</span><button class="b line" data-s="export">Export file</button></div>
        <div class="line"><span>The issues as a table for a spreadsheet.</span><button class="b line" data-s="csv">Export CSV</button></div>
        <div class="line"><span>Open such a file here. It takes the place of what is here now.</span><button class="b line" data-s="import">Import file</button></div>
        <div class="line" id="s-before"><span>What was here before the last import or new start.</span><button class="b line" data-s="before">Bring it back</button></div>
        <div class="line"><span>${demo ? 'The sample as it was at the start.' : 'An empty list. The old one can be brought back once.'}</span><button class="b line danger" data-s="fresh">${demo ? 'Reset the sample' : 'Start with nothing'}</button></div></div></section></div>`;
    $('s-name').value = t.name; $('s-key').value = t.key; $('s-keys').checked = ui.keys;
    $('s-keyerr').textContent = 'One to six letters, as in SNG-12.';
  }
  set($('s-me'), `${face(s, t.me)}${esc(nameOf(s, t.me))}`);
  for (const k of Object.keys(NAMES)) {
    set($(`s-${k}`), Object.entries(s[k]).filter(([, x]) => !x.gone).map(([id, x]) => {
      const n = count(k, id);
      return `<li data-move="${k}${id}" data-id="${id}">${k === 'people' ? face(s, id) : k === 'labels' ? `<button class="ib" data-color aria-label="Colour of ${esc(x.name)}" aria-haspopup="listbox"><span class="dot ${x.color}"></span></button>` : icon('box')}<input value="${esc(x.name)}" aria-label="Name" maxlength="60"><span class="n">${n ? `${n} open` : ''}</span>${id === t.me && k === 'people' ? '<span class="n you">you</span>' : `<button class="b icon" data-drop aria-label="Remove ${esc(x.name)}" title="Remove">${icon('x')}</button>`}</li>`;
    }).join('') || `<li class="none">No ${NAMES[k][0].toLowerCase()} yet</li>`);
  }
  const now = theme();
  if (!$('s-theme').childElementCount) $('s-theme').innerHTML = ['system', 'light', 'dark'].map((x) => `<button data-theme-to="${x}" aria-pressed="${x === now}">${x[0].toUpperCase()}${x.slice(1)}${x === now ? '<i data-move="theme"></i>' : ''}</button>`).join('');
  $('s-before').hidden = !store.before;
  $('s-where').innerHTML = `${demo ? 'This is the sample. It lives in this tab and is gone when you close it; your own issues are elsewhere.' : `<b>${all().length} ${all().length === 1 ? 'issue' : 'issues'}</b> in this browser, on this device, nowhere else. There is no account and no server. Clearing the data of the browser deletes them, so export a file now and then.`}`;
}
export function markTheme() {
  const g = $('s-theme'); if (!g) return;
  move(g, () => g.querySelectorAll('button').forEach((b) => { const on = b.dataset.themeTo === theme(); b.setAttribute('aria-pressed', on); if (on) b.append(g.querySelector('i')); }));
}
const listed = (k, fn) => move($(`s-${k}`).closest('.settings'), fn);

main.addEventListener('submit', (e) => {
  const k = e.target.dataset.add; if (!k) return;
  e.preventDefault();
  const i = e.target.querySelector('input'), name = i.value.trim(); if (!name) { i.focus(); return; }
  listed(k, () => store.change(`Added ${name}`, ({ put: p }) => p(k, uid(), { name, ...(k === 'labels' && { color: COLORS[Object.keys(S().labels).length % COLORS.length] }) })));
  i.value = ''; i.focus();
});
main.addEventListener('change', async (e) => {
  const t = e.target, v = t.value?.trim();
  if (t.id === 's-keys') { ui.keys = t.checked; saveUi(); return; }
  if (t.id === 's-name') { if (v) store.change('Team renamed', ({ s, put: p }) => p('meta', 'team', { ...s.meta.team, name: v })); else t.value = S().meta.team.name; return; }
  if (t.id === 's-key') {
    const key = v.toUpperCase(), ok = /^[A-Z][A-Z0-9]{0,5}$/.test(key);
    t.setAttribute('aria-invalid', !ok);
    $('s-keyerr').classList.toggle('sig', !ok);
    $('s-keyerr').textContent = ok ? `The next issue is ${key}-${S().meta.team.next}.` : 'One to six letters or digits, a letter first. The old ones stay until then.';
    if (ok) { t.value = key; store.change('Letters changed', ({ put: p }) => p('meta', 'team', { key })); }
    return;
  }
  const li = t.closest('ul.edit li'); if (!li) return;
  const k = li.parentNode.id.slice(2);
  if (v) store.change('Renamed', ({ put: p }) => p(k, li.dataset.id, { name: v })); else t.value = S()[k][li.dataset.id].name;
});
main.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !main.querySelector('.settings')) return;
  if (b.dataset.themeTo) { setTheme(b.dataset.themeTo); markTheme(); document.dispatchEvent(new Event('themed')); return; }
  if (b.id === 's-me') { menu(b, { label: 'You are', items: () => people().map(([id, p]) => ({ label: p.name, mark: face(S(), id), on: id === S().meta.team.me, run: () => { store.change('You are somebody else', ({ put: p2 }) => p2('meta', 'team', { me: id })); } })) }); return; }
  const li = b.closest('ul.edit li');
  if (li) {
    const k = li.parentNode.id.slice(2), id = li.dataset.id, x = S()[k][id];
    if (b.dataset.color !== undefined) menu(b, { label: 'Colour', back: b, items: () => COLORS.map((c) => ({ label: c[0].toUpperCase() + c.slice(1), mark: `<span class="dot ${c}"></span>`, on: S().labels[id].color === c, run: () => store.change('Colour changed', ({ put: p }) => p('labels', id, { color: c })) })) });
    if (b.dataset.drop !== undefined) { const n = count(k, id), next = li.nextElementSibling || li.previousElementSibling; const to = next?.dataset.id; listed(k, () => store.forget(k, id)); (to && $(`s-${k}`).querySelector(`[data-id="${to}"] input`) || $(`s-${k}`).parentNode.querySelector('form input')).focus(); toast(`${x.name} removed${n ? `, ${n} open ${n === 1 ? 'issue has' : 'issues have'} ${k === 'people' ? 'nobody' : `no such ${NAMES[k][1]}`} now` : ''}`, { act: 'Take back', run: () => store.undo() }); }
    return;
  }
  ({ export: exportAll, csv: exportCsv, import: importAll, before: bringBack, fresh })[b.dataset.s]?.();
});

function save(name, type, parts) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(parts, { type })), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const slug = () => S().meta.team.key.toLowerCase();
const b64 = (bytes) => new Promise((yes) => { const r = new FileReader(); r.onload = () => yes(r.result.slice(r.result.indexOf(',') + 1)); r.readAsDataURL(new Blob([bytes])); });
export async function exportAll() {
  const files = {};
  let missing = 0;
  for (const i of all()) for (const f of i.files) { const x = await load(f.id).catch(() => null); if (x) files[f.id] = { type: x.type, data: await b64(x.bytes) }; else missing++; }
  save(`snag-${slug()}-${day()}.json`, 'application/json', [JSON.stringify({ app: 'snag', ...S(), files })]);
  toast(`Exported ${all().length} issues${missing ? `. ${missing} pictures were not in this browser` : ''}`);
}
export function exportCsv() {
  const s = S();
  save(`snag-${slug()}-${day()}.csv`, 'text/csv', ['\ufeff', csv([['Number', 'Title', 'State', 'Priority', 'Person', 'Project', 'Labels', 'Due', 'Parent', 'Blocked by', 'Created', 'Closed', 'Description'], ...all().map((i) => [numOf(i.id), i.title, stateName(i.state), i.prio ? PRIOS[i.prio] : '', i.who ? nameOf(s, i.who) : '', i.project ? s.projects[i.project].name : '', i.labels.map((l) => s.labels[l].name).join(', '), i.due, i.parent ? numOf(i.parent) : '', i.blocked.map(numOf).join(', '), day(new Date(i.created)), i.closed ? day(new Date(i.closed)) : '', i.text])])]);
}
export function importAll() {
  const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
  i.onchange = async () => {
    let next, raw;
    try { raw = JSON.parse(await i.files[0].text()); next = clean(raw); } catch (e) { toast(e instanceof SyntaxError ? 'This file cannot be read. Nothing was changed.' : `${e.message} Nothing was changed.`, { loud: true }); return; }
    const n = Object.keys(next.issues).length;
    if (all().length && !await confirmed(`Open the file with ${n} ${n === 1 ? 'issue' : 'issues'}?`, `It takes the place of the ${all().length} that are here now. Those are kept, and "Bring it back" in the settings returns them.`, 'Open the file', 'Keep what is here')) return;
    let lost = 0;
    for (const [id, f] of Object.entries(raw.files || {})) if (/^[a-z0-9]{1,32}$/i.test(id) && /^image\/(png|jpeg|webp|gif|avif)$/.test(f?.type)) try { await put(id, f.type, Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0)).buffer); } catch { lost++; }
    if (!store.replace(next)) toast('There is no room to keep the old issues beside the new ones. Nothing was changed. Export a file first, then start with nothing.', { loud: true });
    else { drawSettings(true); toast(`${n} issues opened${lost ? `, ${lost} pictures did not fit` : ''}`); }
  };
  i.click();
}
export async function bringBack() {
  try { if (!store.replace(clean(JSON.parse(store.before)))) throw new Error(); drawSettings(true); toast(`${all().length} issues are back`); } catch { toast('The older version cannot be read.', { loud: true }); }
}
export async function fresh() {
  if (demo) { sessionStorage.removeItem(KEY); sessionStorage.removeItem(`${KEY}-ui`); location.reload(); return; }
  if (!await confirmed(`Start with nothing?`, `The ${all().length} issues here leave the list. The settings can bring them back once, until the next import or new start.`, 'Start with nothing', 'Keep them')) return;
  if (store.replace(empty())) { drawSettings(true); toast('Empty now'); } else toast('There is no room to keep the old issues aside. Export a file first.', { loud: true });
}
