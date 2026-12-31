// The function that matters most: write an issue down in one line. C, type, Enter.
import { $, S, all, ui, saveUi, store, numOf, issue, defaults, route, inBase, passes, openIssue, show, shut, toast, say } from './core.js';
import { isOpen, PRIOS } from './store.js';
import { icon, stateIcon, prioIcon, face, nameOf, stateName, set } from './parts.js';
import { esc, similar, dueText } from './text.js';
import { field } from './menu.js';
import { editor, toolbar, format, addPictures, fit } from './editor.js';
import { url } from './files.js';
import { arrive } from './motion.js';

const box = $('new');
let d = null; // the draft
const fresh = (over) => ({ title: '', text: '', state: 'todo', prio: 0, who: null, labels: [], project: null, due: null, parent: null, blocked: [], files: [], ...defaults(), ...over });
const worth = () => d && (d.title.trim() || d.text.trim() || d.files.length);
const keepDraft = () => { ui.draft = worth() ? d : null; saveUi(); };

export function compose(over) {
  if (box.open) return;
  if (store.locked) { toast('Nothing can be written down until the issues can be read again. See the line at the top.', { loud: true }); return; }
  const old = ui.draft && !over;
  d = old ? { ...fresh(), ...ui.draft } : fresh(over);
  if (d.who && !S().people[d.who]) d.who = null; // what the draft names may be gone
  if (d.project && !S().projects[d.project]) d.project = null;
  d.labels = d.labels.filter((l) => S().labels[l]);
  box.innerHTML = `<form method="dialog" novalidate>
    <header><span class="crumb">${d.parent ? `Sub-issue of ${numOf(d.parent)}` : 'New issue'}</span>${old ? '<span class="kept">Your draft from before. <button type="button" class="lnk" data-c="drop">Start empty</button></span>' : ''}<button type="button" class="b icon" data-c="close" aria-label="Close and keep the draft" title="Close, the draft is kept (Esc)">${icon('x')}</button></header>
    <textarea class="line" name="title" rows="1" maxlength="300" aria-label="Title" placeholder="What needs doing?" enterkeyhint="done" aria-describedby="newerr"></textarea>
    <p class="err" id="newerr" hidden></p>
    <div class="same" id="same"></div>
    <textarea class="more-text" name="text" rows="2" aria-label="Description" placeholder="Add a description, or paste a picture"></textarea>
    <div class="pics" id="newpics"></div>
    <div class="props" id="newprops"></div>
    <footer>${toolbar()}<label class="more"><input class="switch" type="checkbox" role="switch" id="again"${ui.more ? ' checked' : ''}> Create more</label><button class="b main">Create issue <kbd>Enter</kbd></button></footer>
  </form>`;
  const f = box.firstElementChild;
  f.title.value = d.title; f.text.value = d.text;
  editor(f.text, pictures);
  drawProps(); drawPics(); drawSame();
  show(box);
  f.title.focus();
  f.title.setSelectionRange(d.title.length, d.title.length);
  fit(f.title);
  f.title.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); create(); } });
  f.title.addEventListener('input', () => { if (/\n/.test(f.title.value)) f.title.value = f.title.value.replace(/\s*\n\s*/g, ' '); fit(f.title); d.title = f.title.value; $('newerr').hidden = true; f.title.removeAttribute('aria-invalid'); drawSame(); keepDraft(); });
  f.text.addEventListener('input', () => { d.text = f.text.value; keepDraft(); });
  f.addEventListener('submit', (e) => { e.preventDefault(); create(); });
  f.text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) { e.preventDefault(); create(); } });
}
box.quit = () => { keepDraft(); shut(box); };
box.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target === box && !worth()) return box.quit(); // outside: only if nothing would seem lost
  if (!b) return;
  if (b.dataset.c === 'close') box.quit();
  if (b.dataset.c === 'drop') { ui.draft = null; saveUi(); shut(box); compose({}); }
  if (b.dataset.fmt) format(box.querySelector('.more-text'), b.dataset.fmt, pictures);
  if (b.dataset.f) field(b, b.dataset.f, () => d, (p) => { Object.assign(d, p); drawProps(); keepDraft(); box.querySelector(`[data-f=${b.dataset.f}]`)?.focus(); }, { ids: [] });
  if (b.dataset.same) { keepDraft(); shut(box); openIssue(+b.dataset.same); }
  if (b.dataset.unpic) { d.files = d.files.filter((x) => x.id !== b.dataset.unpic); drawPics(); keepDraft(); }
});
box.addEventListener('change', (e) => { if (e.target.id === 'again') { ui.more = e.target.checked; saveUi(); } });
box.addEventListener('dragover', (e) => e.preventDefault());
box.addEventListener('drop', (e) => { e.preventDefault(); pictures([...e.dataTransfer.files]); });
async function pictures(files) { const mine = d; mine.files.push(...await addPictures(files)); if (mine === d) { drawPics(); keepDraft(); } }

function drawProps() {
  const s = S(), tags = d.labels.map((l) => s.labels[l]).filter(Boolean);
  const b = (k, mark, name, off) => `<button type="button" class="b line${off ? ' off' : ''}" data-f="${k}" aria-haspopup="listbox" aria-expanded="false">${mark}<span>${name}</span></button>`;
  const at = document.activeElement?.dataset?.f;
  set($('newprops'), b('state', stateIcon(d.state), stateName(d.state)) + b('prio', prioIcon(d.prio), d.prio ? PRIOS[d.prio] : 'Priority', !d.prio) + b('who', face(s, d.who), d.who ? esc(nameOf(s, d.who)) : 'Person', !d.who)
    + b('labels', tags.length ? '' : icon('tag'), tags.map((l) => `<span class="dot ${l.color}">${esc(l.name)}</span>`).join(' ') || 'Labels', !tags.length)
    + b('project', icon('box'), d.project ? esc(s.projects[d.project].name) : 'Project', !d.project) + b('due', icon('calendar'), d.due ? dueText(d.due) : 'Due', !d.due));
  if (at) box.querySelector(`[data-f=${at}]`)?.focus();
}
function drawPics() {
  set($('newpics'), d.files.map((x) => `<figure data-pic="${x.id}" style="aspect-ratio:${x.w}/${x.h}"><button type="button" class="b icon" data-unpic="${x.id}" aria-label="Remove picture">${icon('x')}</button></figure>`).join(''));
  $('newpics').querySelectorAll('figure').forEach(async (g) => { const u = await url(g.dataset.pic); if (u && !g.querySelector('img')) { const i = new Image(); i.alt = ''; i.src = u; g.prepend(i); arrive(i); } });
}
/** Is it written down already? Answered while the title is typed, so nobody has to search first. */
function drawSame() {
  const list = similar(d.title, all().filter((i) => !i.archived && i.id !== d.parent && (isOpen(i) || Date.now() - i.closed < 14 * 864e5)));
  set($('same'), list.length ? `<div><p>Maybe there already:</p>${list.map((i) => `<button type="button" data-same="${i.id}">${stateIcon(i.state)}<span class="num">${numOf(i.id)}</span><span class="t">${esc(i.title)}</span></button>`).join('')}</div>` : '');
  $('same').classList.toggle('on', !!list.length);
}
function create() {
  const f = box.firstElementChild;
  if (!d.title.trim()) {
    $('newerr').textContent = 'Write a title first, one line is enough.'; $('newerr').hidden = false;
    f.title.setAttribute('aria-invalid', 'true'); f.title.focus();
    return;
  }
  const row = (id) => document.querySelector(`#list .row[data-id="${id}"]`);
  const id = store.add(d); // the list draws itself, see app.js
  if (!id) return;
  if (store.problem) toast(`${numOf(id)} is on the screen, but could not be saved.`, { loud: true });
  const seen = inBase(issue(id), route.base) && passes(issue(id), route) && route.kind !== 'settings';
  ui.draft = null; saveUi();
  if ($('again').checked) {
    d = { ...d, title: '', text: '', files: [], labels: [...d.labels] };
    f.title.value = f.text.value = ''; fit(f.title); f.title.focus(); drawPics(); drawSame();
    const n = f.querySelector('.crumb'); n.textContent = `${numOf(id)} created. Next one`; arrive(n, 0, 0.5); say(`${numOf(id)} created`);
  } else {
    const there = seen && row(id);
    const root = document.documentElement.style;
    if (there) root.setProperty('--long', 'var(--moment)');
    shut(box, there ? () => there.getBoundingClientRect() : undefined); // the written line becomes the row
    root.removeProperty('--long');
    if (there) { there.classList.add('fresh'); setTimeout(() => there.classList.remove('fresh'), 1200); say(`${numOf(id)} created`); } else toast(`${numOf(id)} created`, { act: 'Open', run: () => openIssue(id) });
  }
}
