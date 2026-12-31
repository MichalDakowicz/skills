// One issue: everything about it, changed where it stands. The panel stays, only what is different is drawn.
import { $, S, all, ui, saveUi, store, numOf, issue, notesOf, kidsOf, route, openIssue, closeIssue, isLate, toast, copy, passes, inBase, go, show, shut } from './core.js';
import { PRIOS, isOpen, blockers } from './store.js';
import { icon, stateIcon, prioIcon, face, nameOf, stateName, set } from './parts.js';
import { esc, format as md, toggleTask, dueText, dayText, ago } from './text.js';
import { field, menu } from './menu.js';
import { editor, toolbar, format, addPictures, fit } from './editor.js';
import { compose } from './compose.js';
import { url } from './files.js';
import { arrive, move } from './motion.js';

const el = $('detail');
let id = null, editing = false, timer, editNote = null;
const titleOf = (n) => issue(n)?.title || '';
const key = () => S().meta.team.key;

export function drawPanel(why) {
  const i = issue(route.issue);
  if (route.issue !== id || (!i && !el.querySelector('.gone'))) {
    flush();
    const first = id === null || !i;
    id = route.issue; editing = false; editNote = null;
    el.shown = null;
    if (!id) return drawOverview(why);
    if (!i) { set(el, `<div class="gone"><h2>${esc(numOf(id))} is not here</h2><p>It was deleted, or the link comes from another browser. Every browser has its own issues.</p><button class="b line" data-p="close">Back to the list</button></div>`); return; }
    build(i);
    if (!first && why !== 'keys') arrive(el.querySelector('.in'));
    el.querySelector('.in').scrollTop = 0;
  } else if (!id) return drawOverview(why);
  if (i) update(i, why);
}

function build(i) {
  el.innerHTML = `<header><button class="b num" data-p="num" title="Copy the number"></button><span class="sp"></span><button class="b icon" data-p="up" aria-label="Previous issue" title="Previous (K)">${icon('up')}</button><button class="b icon" data-p="down" aria-label="Next issue" title="Next (J)">${icon('down')}</button><button class="b icon" data-p="menu" aria-label="More" title="More" aria-haspopup="listbox">${icon('dots')}</button><button class="b icon" data-p="close" aria-label="Close" title="Close (Esc)">${icon('x')}</button></header>
  <div class="in" tabindex="-1">
    <p class="up" id="d-up"></p>
    <textarea class="title" id="d-title" rows="1" maxlength="300" aria-label="Title" spellcheck="true"></textarea>
    <p class="stop" id="d-stop" hidden></p>
    <dl class="fields" id="d-fields"></dl>
    <section id="d-text" class="text" aria-label="Description"></section>
    <div class="pics" id="d-pics"></div>
    <section class="kids"><h3>Sub-issues <span id="d-count"></span><button class="b icon" data-p="kid" aria-label="Add a sub-issue" title="Add a sub-issue">${icon('plus')}</button></h3><ul id="d-kids"></ul></section>
    <section class="log"><h3>Comments and changes</h3><ol id="d-log"></ol>
      <form id="d-form"><textarea rows="1" aria-label="Comment" placeholder="Write a comment"></textarea><div class="foot">${toolbar(false)}<button class="b main">Comment <kbd>Ctrl Enter</kbd></button></div></form></section>
  </div>`;
  const t = $('d-title');
  t.value = i.title;
  const later = (f) => { clearTimeout(timer); timer = setTimeout(f, 700); };
  t.oninput = () => { if (/\n/.test(t.value)) t.value = t.value.replace(/\s*\n\s*/g, ' '); fit(t); later(saveTitle); };
  t.onblur = () => { saveTitle(); t.value = issue(id)?.title ?? t.value; };
  t.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); t.blur(); el.querySelector('.in').focus(); } };
  const c = $('d-form').querySelector('textarea');
  c.value = ui.comments[id] || '';
  editor(c);
  c.oninput = () => { if (c.value.trim()) ui.comments[id] = c.value; else delete ui.comments[id]; saveUi(); };
  c.onkeydown = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('d-form').requestSubmit(); } };
  $('d-form').onsubmit = (e) => { e.preventDefault(); if (!c.value.trim()) { c.focus(); return; } const v = c.value; c.value = ''; delete ui.comments[id]; saveUi(); store.comment(id, v); c.focus(); };
}
function saveTitle() { const t = $('d-title'), v = t?.value.trim(); if (id && v && issue(id) && v !== issue(id).title) store.update(id, { title: v }, 'Title changed'); }
function saveText() { const t = $('d-area'); if (id && t && issue(id) && t.value !== issue(id).text) store.update(id, { text: t.value }, 'Description changed'); }
/** Before the panel turns to something else, or the page goes away. */
export function flush() { clearTimeout(timer); if (id && $('d-title')) { saveTitle(); saveText(); } }
addEventListener('pagehide', flush);
addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

function update(i, why) {
  const s = S(), quiet = why === 'open' || why === 'keys' || why === 'view';
  el.querySelector('[data-p=num]').textContent = numOf(id);
  if (document.activeElement !== $('d-title')) { $('d-title').value = i.title; fit($('d-title')); }
  const list = order(), at = list.indexOf(id);
  for (const [k, off] of [['up', at <= 0], ['down', at < 0 || at === list.length - 1]]) el.querySelector(`[data-p=${k}]`).setAttribute('aria-disabled', off);
  set($('d-up'), i.parent ? `<a href="?" data-open="${i.parent}">${stateIcon(issue(i.parent).state)}${numOf(i.parent)} <span>${esc(titleOf(i.parent))}</span></a>` : '');
  const stops = isOpen(i) ? blockers(s, i) : [], blocks = all().filter((x) => x.blocked.includes(id) && isOpen(x));
  $('d-stop').hidden = !stops.length && !(blocks.length && isOpen(i));
  set($('d-stop'), (stops.length ? `<span class="sig">Blocked by</span> ${stops.map((b) => ref(b)).join(', ')}` : '') + (stops.length && blocks.length ? '<br>' : '') + (blocks.length && isOpen(i) ? `Holds up ${blocks.map((b) => ref(b)).join(', ')}` : ''));
  const tags = i.labels.map((l) => s.labels[l]);
  const f = (k, name, mark, v, off, hint) => `<dt>${name}</dt><dd><button class="b${off ? ' off' : ''}" data-f="${k}" aria-haspopup="listbox" aria-expanded="false" aria-label="${name}: ${esc(v.replace(/<[^>]+>/g, ''))}"${hint ? ` title="Change (${hint})"` : ''}>${mark}<span>${v}</span></button></dd>`;
  const focused = document.activeElement?.dataset?.f;
  set($('d-fields'), f('state', 'State', stateIcon(i.state), stateName(i.state), 0, 'S') + f('prio', 'Priority', prioIcon(i.prio), PRIOS[i.prio], !i.prio, 'P') + f('who', 'Person', face(s, i.who), esc(nameOf(s, i.who)), !i.who, 'A')
    + f('due', 'Due', icon('calendar'), i.due ? (isLate(i) ? `<span><span class="sig">${dueText(i.due)}</span>, was ${dayText(i.due)}</span>` : isOpen(i) ? dueText(i.due) : dayText(i.due)) : 'No date', !i.due, 'D') + f('project', 'Project', icon('box'), i.project ? esc(s.projects[i.project].name) : 'No project', !i.project)
    + f('labels', 'Labels', tags.length ? '' : icon('tag'), tags.map((l) => `<span class="dot ${l.color}">${esc(l.name)}</span>`).join(' ') || 'No labels', !tags.length, 'L') + f('parent', 'Parent', icon('tree'), i.parent ? numOf(i.parent) : 'None', !i.parent) + f('blocked', 'Blocked by', icon('stop'), i.blocked.map(numOf).join(', ') || 'Nothing', !i.blocked.length));
  if (focused && document.activeElement === document.body) el.querySelector(`[data-f=${focused}]`)?.focus({ preventScroll: true });
  if (!editing) set($('d-text'), i.text.trim() ? `<div class="md" data-p="edit">${md(i.text, key(), titleOf)}</div><button class="b edit" data-p="edit">${icon('edit')}Edit description</button>` : `<button class="b empty" data-p="edit">Add a description</button>`);
  set($('d-pics'), i.files.map((x) => `<figure data-pic="${x.id}" data-move="p${x.id}" style="aspect-ratio:${x.w}/${x.h}"><button class="view" data-view="${x.id}" aria-label="Open ${esc(x.name)}"></button><button class="b icon" data-unpic="${x.id}" aria-label="Remove ${esc(x.name)}" title="Remove">${icon('x')}</button></figure>`).join(''));
  $('d-pics').querySelectorAll('figure').forEach(async (g) => { const u = await url(g.dataset.pic); const b = g.querySelector('.view'); if (b.firstChild) return; if (u) { const m = new Image(); m.alt = ''; m.src = u; b.append(m); arrive(m); } else b.innerHTML = '<span>This picture is not in this browser</span>'; });
  const kids = kidsOf(id);
  $('d-count').textContent = kids.length ? `${kids.filter((k) => !isOpen(k)).length} of ${kids.length}` : '';
  const rows = () => {
    set($('d-kids'), kids.map((k) => `<li data-move="k${k.id}"><button class="ib" data-kid="${k.id}" aria-label="State of ${numOf(k.id)}: ${stateName(k.state)}">${stateIcon(k.state)}</button><a href="?" data-open="${k.id}"><span class="num">${numOf(k.id)}</span><span class="t${isOpen(k) ? '' : ' quiet'}">${esc(k.title)}</span></a>${face(s, k.who)}</li>`).join(''));
    set($('d-log'), `<li class="ch" data-move="n0"><span>${esc(nameOf(s, i.by))} created it</span><time title="${new Date(i.created).toLocaleString('en-GB')}">${ago(i.created)}</time></li>` + notesOf(id).map(([n, x]) => entry(s, n, x)).join(''));
  };
  if (quiet || editNote) rows(); else move(el.querySelector('.in'), rows);
  const area = $('n-area');
  if (area && !area.wired) { area.wired = true; editor(area); area.focus(); area.setSelectionRange(area.value.length, area.value.length); area.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); noteDone(false); } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) noteDone(true); }); }
}
const ref = (b) => `<a class="ref" href="?" data-open="${b.id}">${numOf(b.id)} ${esc(b.title)}</a>`;
const FIELD = { state: ['State', stateName], prio: ['Priority', (v) => PRIOS[v] || '?'], who: ['Person', (v) => nameOf(S(), v)], due: ['Due', (v) => (v ? dayText(v) : 'no date')], project: ['Project', (v) => S().projects[v]?.name || 'no project'] };
function entry(s, n, x) {
  const time = `<time title="${new Date(x.t).toLocaleString('en-GB')}">${ago(x.t)}${x.edited ? ', edited' : ''}</time>`, name = esc(nameOf(s, x.by));
  if (x.field) { const [label, say] = FIELD[x.field] || [x.field, String]; return `<li class="ch" data-move="n${n}"><span>${name}: ${label} from ${esc(say(x.from))} to <b>${esc(say(x.to))}</b></span>${time}</li>`; }
  return `<li class="co" data-move="n${n}">${face(s, x.by)}<div><header><b>${name}</b>${time}<button class="b icon" data-note="${n}" aria-label="More about this comment" aria-haspopup="listbox">${icon('dots')}</button></header>${editNote === n ? `<textarea id="n-area" aria-label="Edit comment">${esc(x.text)}</textarea><div class="foot"><button class="b" data-p="noteno">Keep the old one</button><button class="b line" data-p="noteyes">Save comment</button></div>` : `<div class="md">${md(x.text, key(), titleOf)}</div>`}</div></li>`;
}
function noteDone(save) {
  const n = editNote, v = $('n-area').value.trim();
  editNote = null;
  if (save && v && v !== S().notes[n].text) store.change('Comment changed', ({ put }) => put('notes', n, { text: v, edited: true })); else update(issue(id), 'data');
  el.querySelector(`[data-note="${n}"]`)?.focus();
}

function edit() {
  if (editing) return;
  editing = true;
  const box = $('d-text');
  box.shown = null;
  box.innerHTML = `<textarea id="d-area" aria-label="Description" placeholder="What happens, what should happen, how to repeat it"></textarea><div class="foot">${toolbar()}<button class="b line" data-p="textdone">Done <kbd>Esc</kbd></button></div>`;
  const t = $('d-area');
  t.value = issue(id).text;
  editor(t, pictures);
  t.oninput = () => { clearTimeout(timer); timer = setTimeout(saveText, 700); };
  t.onkeydown = (e) => { if ((e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) && !e.isComposing) { e.preventDefault(); e.stopPropagation(); editDone(true); } };
  t.focus({ preventScroll: true });
  t.setSelectionRange(t.value.length, t.value.length);
  arrive(box);
}
function editDone(back) {
  if (!editing) return;
  saveText(); editing = false;
  update(issue(id), 'open');
  arrive($('d-text'));
  if (back) $('d-text').querySelector('button')?.focus({ preventScroll: true });
}
async function pictures(files) {
  const mine = id, got = await addPictures(files);
  if (got.length && issue(mine)) store.update(mine, (i) => ({ files: [...i.files, ...got] }), got.length > 1 ? `${got.length} pictures added` : 'Picture added');
}
const order = () => [...document.querySelectorAll('#list .row:not([inert] *)')].map((r) => +r.dataset.id);
export function step(n, why = 'keys') { const l = order(), to = l[l.indexOf(id) + n]; if (to) openIssue(to, { replace: true, why }); }

el.addEventListener('mousedown', (e) => { if (e.target.closest('.fmt')) e.preventDefault(); }); // the field keeps its focus
el.addEventListener('focusout', (e) => { if (e.target.id === 'd-area' && e.relatedTarget && !$('d-text').contains(e.relatedTarget)) editDone(); });
el.addEventListener('click', async (e) => {
  const x = e.target.closest('a, button, input, [data-p]');
  if (!x || !el.contains(x)) return;
  const i = issue(id);
  if (x.dataset.open) { e.preventDefault(); openIssue(+x.dataset.open); return; }
  if (x.matches('a')) return;
  if (x.dataset.task !== undefined) { if (x.closest('#d-text')) store.update(id, { text: toggleTask(i.text, +x.dataset.task) }, 'Ticked'); else { const n = x.closest('li.co').querySelector('[data-note]').dataset.note; store.change('Ticked', ({ s, put }) => put('notes', n, { text: toggleTask(s.notes[n].text, +x.dataset.task) })); } return; }
  if (x.dataset.f) { field(x, x.dataset.f, () => issue(id), (p) => { store.update(id, p); el.querySelector(`[data-f=${x.dataset.f}]`)?.focus({ preventScroll: true }); }, { ids: [id] }); return; }
  if (x.dataset.kid) { field(x, 'state', () => issue(+x.dataset.kid), (p) => store.update(+x.dataset.kid, p)); return; }
  if (x.dataset.fmt) { const a = x.closest('#d-text, #d-form').querySelector('textarea'); format(a, x.dataset.fmt, pictures); return; }
  if (x.dataset.unpic) { store.update(id, { files: i.files.filter((q) => q.id !== x.dataset.unpic) }, 'Picture removed'); toast('Picture removed', { act: 'Take back', run: () => store.undo() }); return; }
  if (x.dataset.view) { const v = $('viewer'), u = await url(x.dataset.view); if (!u) return; v.innerHTML = `<button class="b icon" aria-label="Close">${icon('x')}</button><img alt="${esc(i.files.find((q) => q.id === x.dataset.view).name)}" src="${u}">`; v.onclick = () => shut(v); show(v); return; }
  if (x.dataset.note) {
    const n = x.dataset.note;
    menu(x, { label: 'Comment', items: () => [{ label: 'Edit', mark: icon('edit'), run: () => { editNote = n; update(issue(id), 'open'); } }, { label: 'Copy as text', mark: icon('copy'), run: () => copy(S().notes[n].text, 'Comment') }, { label: 'Delete', mark: icon('trash'), danger: true, group: '', run: () => { store.change('Comment deleted', ({ drop }) => drop('notes', n)); toast('Comment deleted', { act: 'Take back', run: () => store.undo() }); } }] });
    return;
  }
  switch (x.dataset.p) {
    case 'close': closeIssue(); break;
    case 'num': copy(numOf(id), 'Number'); break;
    case 'up': if (x.ariaDisabled !== 'true') step(-1, 'open'); break;
    case 'down': if (x.ariaDisabled !== 'true') step(1, 'open'); break;
    case 'menu': document.dispatchEvent(new CustomEvent('issue-menu', { detail: { anchor: x, ids: [id] } })); break;
    case 'edit': if (!getSelection().toString()) edit(); break;
    case 'textdone': editDone(true); break;
    case 'kid': compose({ parent: id, project: i.project }); break;
    case 'noteyes': noteDone(true); break;
    case 'noteno': noteDone(false); break;
    default:
  }
});
el.addEventListener('dragover', (e) => { if (id && e.dataTransfer.types.includes('Files')) e.preventDefault(); });
el.addEventListener('drop', (e) => { if (id && e.dataTransfer.files.length) { e.preventDefault(); pictures([...e.dataTransfer.files]); } });

// ---- nothing open and room to spare: who has what. Each line is a filter ----
const FILTER = [['who', 'People'], ['project', 'Projects'], ['label', 'Labels']];
function drawOverview(why) {
  if (matchMedia('(max-width: 1599px)').matches || route.kind === 'settings') { if (route.kind === 'settings') set(el, ''); return; }
  const s = S();
  const rows = {
    who: [...Object.entries(s.people).filter(([, p]) => !p.gone).map(([k, p]) => [k, p.name, face(s, k), (i) => i.who === k]), ['none', 'Unassigned', face(s, null), (i) => !i.who]],
    project: [...Object.entries(s.projects).map(([k, p]) => [k, p.name, icon('box'), (i) => i.project === k]), ['none', 'No project', icon('box'), (i) => !i.project]],
    label: Object.entries(s.labels).map(([k, l]) => [k, l.name, `<span class="dot ${l.color}"></span>`, (i) => i.labels.includes(k)]),
  };
  if (!el.querySelector('.over')) { el.innerHTML = `<div class="over in">${FILTER.map(([k, n]) => `<section><h3>${n}</h3><ul data-over="${k}"></ul></section>`).join('')}</div>`; el.shown = null; if (why === 'open') arrive(el.firstElementChild); }
  for (const [k] of FILTER) {
    const base = all().filter((i) => inBase(i, route.base) && passes(i, route, k));
    set(el.querySelector(`[data-over=${k}]`), rows[k].map(([v, n, mark, test]) => { const mine = base.filter(test), late = mine.filter(isLate).length; return { v, n, mark, c: mine.length, late, on: route.f[k]?.includes(v) }; }).filter((x) => x.c || x.on)
      .map((x) => `<li><button data-filter="${k}" data-v="${esc(x.v)}" aria-pressed="${!!x.on}">${x.mark}<span class="t">${esc(x.n)}</span>${x.late ? `<span class="sig">${x.late} late</span>` : ''}<span class="c">${x.c}</span></button></li>`).join('') || '<li class="none">None here</li>');
  }
}
el.addEventListener('click', (e) => { const b = e.target.closest('[data-filter]'); if (b) toggleFilter(b.dataset.filter, b.dataset.v); });
export function toggleFilter(k, v) {
  const had = route.f[k] || [], f = { ...route.f };
  if (k === 'due' || k === 'blocked') { if (f[k] === v) delete f[k]; else f[k] = v; } else { f[k] = had.includes(v) ? had.filter((x) => x !== v) : [...had, v]; if (!f[k].length) delete f[k]; }
  go({ f });
}
