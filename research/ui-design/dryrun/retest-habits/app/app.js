import * as c from './core.js';
import * as ui from './ui.js';
import { move, arrive, leave } from './motion.js';
import { demo } from './demo.js';

const $ = (s) => document.querySelector(s);
const isDemo = new URLSearchParams(location.search).has('demo');
const wide = matchMedia('(min-width: 1100px)');
const KEY = 'redletter';
let data = c.empty(), now, shown = {}, pick = {}, ordering = false, trouble = '', past = [];
const get = (id) => data.habits.find((h) => h.id === id);
const live = () => data.habits.filter((h) => !h.archived);
const clock = () => c.today(new Date(), data.prefs.dayEnd);

// ---- keeping it ----
const store = () => (isDemo ? sessionStorage : localStorage); // throws where storage is blocked
function load() {
  let raw = null;
  try { raw = store().getItem(KEY); } catch { trouble = 'save'; return c.empty(); }
  if (raw === null) return isDemo ? demo(c.today(new Date(), 3)) : c.empty();
  try { return c.read(raw); } catch {
    // never overwrite what cannot be read: it is set aside first
    try { store().setItem(`${KEY}-unread`, raw); trouble = 'read'; } catch { trouble = 'save'; }
    return c.empty();
  }
}
function save() {
  try { store().setItem(KEY, JSON.stringify(data)); if (trouble === 'save') trouble = ''; } catch { trouble = 'save'; }
  bar();
}
/** Draws, and shows the way there: rows, what lies in the pane, and every line of text that says something new. */
const moved = (how) => ui.rolls(document.querySelector('main'), arrive, () => move($('#frame'), () => move($('#pane'), how)));
/** Every change goes through here: remember, change, save, draw with motion. */
function change(how, { text, quiet } = {}) {
  past.push(JSON.stringify(data));
  if (past.length > 40) past.shift();
  how();
  save();
  moved(draw);
  if (text) toast(text, true); else if (!quiet) hush();
}
function undo() {
  const last = past.pop();
  if (!last) return;
  data = c.read(last);
  save(); hush();
  moved(draw);
  if (document.activeElement === document.body) (view().name === 'settings' ? $('#settings h1') : $('#rows .now'))?.focus();
}
addEventListener('storage', (e) => {
  if (isDemo || (e.key !== KEY && e.key !== null)) return;
  data = load(); past = []; // an undo from before would destroy what the other tab did
  moved(draw);
});

// ---- messages ----
let timer;
function hush() { clearTimeout(timer); const t = $('#toast'); if (t.firstChild) leave(t.firstChild, () => t.replaceChildren()); }
function toast(text, canUndo) {
  const t = $('#toast');
  hush();
  t.innerHTML = `<div class="toast"><span>${ui.esc(text)}</span>${canUndo ? '<button class="btn" data-do="undo">Undo</button>' : ''}</div>`;
  arrive(t.firstChild, 0, 1);
  const wait = () => { clearTimeout(timer); timer = setTimeout(hush, 8000); };
  for (const e of ['pointerenter', 'focusin']) t.firstChild.addEventListener(e, () => clearTimeout(timer));
  for (const e of ['pointerleave', 'focusout']) t.firstChild.addEventListener(e, wait);
  wait();
}
function bar() {
  const t = trouble === 'save' ? 'Your ticks are not being saved: this browser blocks storage or has no space left. <button class="btn" data-do="backup">Save a copy as a file</button>'
    : trouble === 'read' ? 'What was stored here could not be read. It has been set aside, not deleted. <button class="btn" data-do="unread">Save it as a file</button> <button class="btn" data-do="import">Load a copy</button>'
      : isDemo ? 'Sample data, gone when you close this tab. <a class="btn" href="./">Start your own</a>' : '';
  $('#bar').className = trouble ? 'loud' : '';
  const was = $('#bar').textContent;
  ui.patch($('#bar'), t && `<p>${t}</p>`);
  if (t && $('#bar').textContent !== was) arrive($('#bar'));
}

// ---- addresses ----
function view() {
  const [name, id, month] = location.hash.slice(2).split('/');
  if (name === 'settings') return { name };
  if (name === 'habit') return { name, id, month };
  return { name: 'today' };
}
const scrolls = {};
let own = 0; // how many entries of the history are ours
addEventListener('hashchange', () => {
  own++;
  const was = shown.name;
  scrolls[was] = shown.scroll || 0;
  const v = view();
  draw();
  arrive($('#gear'));
  if (wide.matches && v.name !== 'settings' && was !== 'settings') {
    if (v.name === 'habit') arrive($('#pane'), 1);
    return;
  }
  const order = ['today', 'habit', 'settings'], side = Math.sign(order.indexOf(v.name) - order.indexOf(was));
  const el = v.name === 'settings' ? $('#settings') : v.name === 'habit' && !wide.matches ? $('#pane') : $('#today');
  arrive(el, side || 1);
  scrollTo({ top: v.name === 'today' ? scrolls.today || 0 : 0, behavior: 'instant' });
  if (v.name === 'today') ($(`.row[data-id="${CSS.escape(shown.from || '')}"] a`) || $('#gear')).focus({ preventScroll: true });
  else el.querySelector('h1, h2')?.focus({ preventScroll: true });
  shown.from = v.id;
});
addEventListener('scroll', () => { shown.scroll = scrollY; }, { passive: true });

// ---- drawing ----
function draw() {
  now = clock();
  const v = view(), all = live(), { weekStart, dayEnd, theme } = data.prefs;
  let h = v.name === 'habit' ? get(v.id) : null;
  if (v.name === 'today' && wide.matches) h = all.find((x) => ui.groupOf(x, now) === 'Today') || all[0];
  document.body.dataset.view = v.name;
  document.body.dataset.empty = !all.length;
  if (theme === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = theme;
  shown = { ...shown, name: v.name, day: now, id: h?.id };
  if (v.name === 'habit') shown.from = v.id;

  const late = new Date().getHours() < dayEnd && dayEnd;
  ui.patch($('#sheet'), ui.sheet(all, now, { late, line: all.length ? '' : 'Nothing on the sheet yet.' }));
  ui.patch($('#rows'), all.length ? ui.rows(all, now, { chosen: wide.matches || v.name === 'habit' ? h?.id : '', weekStart }) : '');
  if ($('#frame').hidden && all.length) arrive($('#today'));
  $('#frame').hidden = !all.length;
  $('#none').hidden = $('#ideas').hidden = !!all.length;
  if (!all.length && !$('#none').firstChild) {
    $('#none').innerHTML = '<h1>What do you want to do every day?</h1><p>One thing is enough. You can change how often later.</p>';
    $('#ideas').innerHTML = 'For example ' + ['Read ten pages', 'Stretch', 'Floss', 'Walk before lunch'].map((x) => `<button class="btn quiet" data-idea="${x}">${x}</button>`).join(' ');
  }
  if (all.length < 2) ordering = false;
  $('#order').hidden = all.length < 2;
  $('#order').textContent = ordering ? 'Done' : 'Change order';
  $('#order').setAttribute('aria-pressed', ordering);
  $('#today').toggleAttribute('data-ordering', ordering);

  $('#settings').hidden = v.name !== 'settings';
  if (v.name === 'settings') settings();
  else if (h) detail(h, v);
  else ui.patch($('#pane'), v.name === 'habit' ? '<a class="btn quiet back" href="#/" data-do="back">← Today</a><h2 tabindex="-1">This habit is not here any more</h2><p>It was deleted, or the address is from another browser.</p>' : '');
  $('#gear').toggleAttribute('data-here', v.name === 'settings');
  ui.patch($('#gear'), v.name === 'settings' ? 'Close' : 'Settings');
  $('#gear').href = v.name === 'settings' ? '#/' : '#/settings';
  document.title = `${v.name === 'settings' ? 'Settings' : v.name === 'habit' ? h?.name || 'Not found' : ui.left(all, now).line.replace(/\.$/, '').replace(/\..*/, '')} - Redletter`;
}

function detail(h, v) {
  if (pick.id !== h.id || pick.now !== now) pick = { id: h.id, day: now, month: now.slice(0, 7), now };
  if (/^\d{4}-(0\d|1[0-2])$/.test(v.month) && v.month <= now.slice(0, 7) && v.month !== pick.month) { pick.month = v.month; pick.day = `${v.month}-01`; }
  const { weekStart } = data.prefs, first = `${pick.month}-01`, last = c.shift(`${step(pick.month, 1)}-01`, -1);
  const m = c.count(h, first, last, now), r = c.runs(h, now, weekStart), unit = h.every === 'week' ? 'week' : 'day';
  const s = c.state(h, pick.day), n = h.log[pick.day] || 0, value = s === 'done' ? 'done' : s === 'off' ? 'off' : 'open', paused = c.isPaused(h);
  ui.patch($('#pane'), `
    <div class="bar-top"><a class="btn quiet back" href="#/" data-do="back">← Today</a>
      ${h.archived ? '<button class="btn" data-do="restore">Restore</button>' : '<button class="btn" data-do="edit">Edit</button>'}
      <button class="btn quiet" popovertarget="menu" aria-label="More for ${ui.esc(h.name)}">More</button>
      <div class="pop" id="menu" popover>
        ${h.archived ? '' : `<button data-do="${paused ? 'resume' : 'pause'}">${paused ? 'Carry on' : 'Pause'}</button>`}
        ${h.at ? '<button data-do="ics">Save calendar reminder</button>' : ''}
        ${h.archived ? '' : '<button data-do="archive">Archive</button>'}
        <hr><button data-do="delete">Delete habit</button>
      </div></div>
    <h2 tabindex="-1">${h.tint ? `<i class="dot" data-tint="${h.tint}"></i>` : ''}${ui.esc(h.name)}</h2>
    <p class="about">${ui.often(h)}${h.goal > 1 ? `, ${h.goal}${h.unit ? ' ' + ui.esc(h.unit) : ' times'} a day` : ''}${h.at ? `, at ${h.at}` : ''}. Since ${ui.shortDay(c.start(h))}.</p>
    ${h.archived ? '<p class="note">In the archive. Its days are kept.</p>' : ''}
    ${paused ? `<p class="note" data-move="p-note">Paused since ${ui.shortDay(h.pauses.find((p) => !p.to).from)}. These days do not count. <button class="btn" data-do="resume">Carry on</button></p>` : ''}
    <div class="month-top" data-move="p-month"><h3 id="month-name">${ui.monthName(first)}</h3>
      <button class="btn quiet" data-month="-1" aria-label="Month before">←</button><button class="btn quiet" data-month="1" aria-label="Month after"${pick.month === now.slice(0, 7) ? ' disabled' : ''}>→</button></div>
    <div id="month" data-move="p-days">${ui.month(h, first, now, { weekStart, day: pick.day })}</div>
    <div class="chosen" data-move="p-chosen"><h3 data-roll="day">${ui.longDay(pick.day)}</h3>
      ${ui.choice('state', [['done', 'Done'], ['open', 'Not done'], ['off', 'Day off']], value, 'This day')}
      ${h.goal > 1 ? `<div class="count"><button class="btn" data-count="-1" aria-label="One less"${n ? '' : ' disabled'}>−</button><b data-roll="n">${n}<small> of ${h.goal} ${ui.esc(h.unit)}</small></b><button class="btn" data-count="1" aria-label="One more">+</button></div>` : ''}
      <label for="note">Note</label></div>
    <div data-move="p-text"><textarea id="note" rows="2" maxlength="2000" placeholder="How it went, what to do next"></textarea></div>
    <dl data-move="p-facts"><div><dt>${ui.monthName(first).split(' ')[0]}</dt><dd data-roll="m">${m.done}<small>${h.every === 'week' ? (m.done === 1 ? ' time' : ' times') : ` of ${m.of}`}</small></dd></div>
      <div><dt>In a row now</dt><dd data-roll="run">${r.run}<small> ${r.run === 1 ? unit : unit + 's'}</small></dd></div>
      <div><dt>Longest</dt><dd data-roll="best">${r.best}<small> ${r.best === 1 ? unit : unit + 's'}</small></dd></div></dl>
    <div data-move="p-year"><h3>Twelve months</h3>${ui.year(h, now, weekStart)}</div>`);
  const note = $('#note'), key = `${h.id} ${pick.day}`;
  if (shown.note !== key || document.activeElement !== note) note.value = h.notes[pick.day] || ''; // never under the typing hand
  shown.note = key;
}
const step = (month, n) => { const [y, m] = month.split('-').map(Number); return c.iso(new Date(y, m - 1 + n, 1, 12)).slice(0, 7); };

function settings() {
  const p = data.prefs, old = data.habits.filter((h) => h.archived);
  const line = (t, hint, control) => `<div class="set"><div><b>${t}</b>${hint ? `<small>${hint}</small>` : ''}</div>${control}</div>`;
  ui.patch($('#settings'), `<h1 tabindex="-1">Settings</h1>
    ${line('Light or dark', '', ui.choice('theme', [['system', 'As the device'], ['light', 'Light'], ['dark', 'Dark']], p.theme, 'Light or dark'))}
    ${line('The week starts on', '', ui.choice('weekstart', [['1', 'Monday'], ['0', 'Sunday']], String(p.weekStart), 'The week starts on'))}
    ${line('The day ends at', 'Whatever you tick before this time still counts for the evening before.', ui.choice('dayend', [['0', 'Midnight'], ['3', '3:00']], String(p.dayEnd), 'The day ends at'))}
    <h2>Archive</h2>
    ${old.length ? `<ul>${old.map((h) => `<li data-key="${h.id}" data-move="old-${h.id}" class="set"><a href="#/habit/${h.id}"><b>${ui.esc(h.name)}</b><small>${ui.nth(Object.keys(h.log).filter((d) => c.isDone(h, d)).length, 'day')} done</small></a><button class="btn" data-restore="${h.id}" aria-label="Restore ${ui.esc(h.name)}">Restore</button></li>`).join('')}</ul>` : '<p class="hint">Habits you archive wait here with all their days.</p>'}
    <h2>Your data</h2>
    <p class="hint">Everything is stored in this browser, on this device, and nowhere else. If you clear the browser, it is gone. Save a copy now and then.</p>
    <p class="buttons"><button class="btn" data-do="backup">Save a copy</button><button class="btn" data-do="import">Load a copy</button><button class="btn" data-do="csv">Save as spreadsheet</button></p>
    <p class="buttons"><button class="btn quiet" data-do="wipe"${data.habits.length ? '' : ' disabled'}>Delete everything</button></p>
    <h2>Keys</h2>
    <dl class="keys"><dt>↓ ↑</dt><dd>habit</dd><dt>← →</dt><dd>day</dd><dt>Space</dt><dd>tick</dd><dt>A</dt><dd>add a habit</dd><dt>Ctrl Z</dt><dd>undo</dd><dt>Esc</dt><dd>back</dd></dl>
    <p class="hint"><a href="../">About Redletter</a></p>`);
}

// ---- adding and editing ----
function add(name, more) {
  const h = c.habit(name.trim(), now, more);
  change(() => data.habits.push(h), { quiet: true });
  return h;
}
$('#add').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = $('#new');
  if (!f.value.trim()) return f.focus();
  add(f.value);
  f.value = '';
  f.focus();
});
$('#more').addEventListener('click', () => edit(null, $('#new').value));

let editing;
function edit(h, name = '') {
  editing = { h, tint: h?.tint || 0 };
  const x = h || c.habit(name, now);
  const radio = (n, v, t, on, extra = '') => `<label${extra}><input type="radio" name="${n}" value="${v}"${on ? ' checked' : ''}><span>${t}</span></label>`;
  $('#edit').innerHTML = `<form method="dialog" novalidate autocomplete="off">
    <h2 id="edit-title">${h ? 'Edit habit' : 'New habit'}</h2>
    <label for="e-name">Name</label><input id="e-name" name="name" maxlength="120" value="${ui.esc(x.name)}" placeholder="Read ten pages" enterkeyhint="done">
    <p class="error" id="e-error" role="alert"></p>
    <fieldset><legend>How often</legend><div class="radios">${radio('every', 'daily', 'Every day', x.every === 'daily')}${radio('every', 'days', 'Certain days', x.every === 'days')}${radio('every', 'week', 'Times a week', x.every === 'week')}</div>
      <div class="fold" data-for="days"><div><div class="week" role="group" aria-label="Days">${c.weekOf(now, data.prefs.weekStart).map((d) => `<label><input type="checkbox" name="days" value="${c.weekday(d)}"${x.days.includes(c.weekday(d)) ? ' checked' : ''}><span><span aria-hidden="true">${ui.weekdayName(d).slice(0, 2)}</span><span class="sr">${ui.weekdayName(d)}</span></span></label>`).join('')}</div></div></div>
      <div class="fold" data-for="week"><div>${stepper('times', x.times, 1, 7, 'days in each week, any days')}</div></div></fieldset>
    <fieldset><legend>How many times a day</legend><div class="two">${stepper('goal', x.goal, 1, 99, '')}<label class="unit"><span class="sr">Unit</span><input name="unit" maxlength="20" value="${ui.esc(x.unit)}" placeholder="glasses"></label></div></fieldset>
    <fieldset><legend>Time</legend><div class="two"><label><span class="sr">Time of day</span><input type="time" name="at" value="${x.at}"></label></div>
      <p class="hint">Shown beside the name. A web page cannot wake your phone, but your calendar can: More, then Save calendar reminder.</p></fieldset>
    <fieldset><legend>Colour</legend><div class="tints">${['None', 'Blue', 'Green', 'Ochre', 'Plum', 'Teal', 'Stone'].map((t, i) => radio('tint', i, `<span class="sr">${t}</span>`, x.tint === i, ` data-tint="${i}" title="${t}"`)).join('')}</div></fieldset>
    <div class="buttons end"><button class="btn" type="button" data-do="cancel">Cancel</button><button class="btn main">${h ? 'Save' : 'Add habit'}</button></div></form>`;
  folds();
  $('#edit').showModal();
  const f = $('#e-name');
  f.focus(); if (!h) f.setSelectionRange(f.value.length, f.value.length);
}
const stepper = (name, value, lo, hi, after) => `<div class="stepper"><button type="button" class="btn" data-step="-1" aria-label="Less">−</button><input name="${name}" type="number" inputmode="numeric" min="${lo}" max="${hi}" value="${value}" aria-label="${name === 'goal' ? 'Times a day' : 'Times a week'}"><button type="button" class="btn" data-step="1" aria-label="More">+</button>${after ? `<span>${after}</span>` : ''}</div>`;
function folds() {
  const every = $('#edit [name=every]:checked').value;
  for (const f of document.querySelectorAll('#edit .fold')) f.toggleAttribute('data-open', f.dataset.for === every);
}
let closed = -1e3;
const shut = (d) => { closed = performance.now(); leave(d, () => d.close()); };
// the second half of a double click on "Save" would hit whatever lies under the dialog
for (const e of ['mousedown', 'click']) document.addEventListener(e, (x) => { if (x.detail > 1 && performance.now() - closed < 500) { x.preventDefault(); x.stopPropagation(); } }, true);
for (const d of document.querySelectorAll('dialog')) d.addEventListener('cancel', (e) => { e.preventDefault(); shut(d); });
$('#edit').addEventListener('input', (e) => { folds(); if (e.target.name === 'name' || e.target.name === 'days') $('#e-error').textContent = ''; });
$('#edit').addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (!b) return;
  const i = b.parentElement.querySelector('input'), n = Math.min(+i.max, Math.max(+i.min, (parseInt(i.value, 10) || 0) + +b.dataset.step));
  if (n !== +i.value) { i.value = n; arrive(i, 0, .5 * b.dataset.step, '--short'); }
});
$('#edit').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!$('#edit').open) return; // a second press while it closes
  const f = new FormData(e.target), name = f.get('name').trim(), days = f.getAll('days').map(Number), every = f.get('every');
  const wrong = !name ? 'Give it a name.' : every === 'days' && !days.length ? 'Choose at least one day.' : '';
  if (wrong) { $('#e-error').textContent = wrong; arrive($('#e-error'), 0, -.5); (name ? $('#edit [name=days]') : $('#e-name')).focus(); return; }
  const num = (k) => { const i = e.target.elements[k]; return Math.min(+i.max, Math.max(+i.min, parseInt(i.value, 10) || 1)); };
  const more = { every, days: days.length ? days : [1, 2, 3, 4, 5], times: num('times'), goal: num('goal'), unit: f.get('unit').trim(), at: f.get('at') || '', tint: +f.get('tint') };
  const h = editing.h && get(editing.h.id);
  shut($('#edit'));
  if (h) change(() => {
    // a day that was done stays done when the number changes
    if (more.goal !== h.goal) for (const d of Object.keys(h.log)) if (d !== now && c.isDone(h, d)) h.log[d] = Math.max(more.goal, 1);
    Object.assign(h, { name, ...more });
  }); else { const made = add(name, more); $('#new').value = ''; $(`.row[data-id="${made.id}"] a`)?.focus(); }
});

// ---- presses ----
const file = (name, type, text) => {
  const a = Object.assign(document.createElement('a'), { download: name, href: URL.createObjectURL(new Blob([text], { type })) });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
const gone = (h, how, text) => { // it leaves the list: the focus goes on to the next one
  const list = live(), i = list.indexOf(h), next = list[i + 1] || list[i - 1];
  if (view().name === 'habit') { history.replaceState(null, '', '#/'); shown.from = next?.id; }
  change(how, { text });
  if (!wide.matches) { arrive($('#today'), -1); scrollTo(0, scrolls.today || 0); }
  ($(`.row[data-id="${next?.id}"] a`) || $('#new')).focus({ preventScroll: true });
};
const does = {
  undo, backup: () => file(`redletter-${now}.json`, 'application/json', JSON.stringify(data)),
  csv: () => file(`redletter-${now}.csv`, 'text/csv', '\ufeff' + c.csv(data.habits)),
  unread: () => file('redletter-unread.json', 'application/json', store().getItem(`${KEY}-unread`)),
  import: () => $('#file').click(),
  back: (e) => { if (own > 0) { e.preventDefault(); own -= 2; history.back(); } },
  edit: () => edit(get(shown.id)),
  cancel: (e, b) => shut(b.closest('dialog')),
  pause: () => { const h = get(shown.id); change(() => c.pause(h, now), { text: `${h.name} is paused.` }); $('#pane [popovertarget]').focus(); },
  resume: () => { const h = get(shown.id); change(() => c.resume(h, now)); $('#pane [popovertarget]').focus(); },
  archive: () => { const h = get(shown.id); gone(h, () => { h.archived = true; }, `${h.name} is in the archive, under Settings.`); },
  restore: () => { const h = get(shown.id); change(() => { h.archived = false; }); $('#pane h2').focus(); },
  delete: () => { const h = get(shown.id); gone(h, () => { data.habits = data.habits.filter((x) => x !== h); }, `${h.name} is deleted.`); },
  ics: () => { const h = get(shown.id); file(`${h.name.replace(/[^\p{L}\p{N} -]/gu, '').trim() || 'habit'}.ics`, 'text/calendar', c.ics(h, now)); toast('Open the file, and your calendar will remind you.'); },
  wipe: () => {
    const ticks = data.habits.reduce((n, h) => n + Object.keys(h.log).length, 0);
    $('#wipe').innerHTML = `<h2 id="wipe-title">Delete ${ui.nth(data.habits.length, 'habit')} and ${ui.nth(ticks, 'day')}?</h2><p>A copy that you saved as a file is not touched.</p><div class="buttons end"><button class="btn main" data-do="cancel" autofocus>Keep them</button><button class="btn" data-do="wiped">Delete everything</button></div>`;
    $('#wipe').showModal();
  },
  wiped: () => { shut($('#wipe')); change(() => { data.habits = []; }, { text: 'Everything is deleted.' }); $('#settings h1').focus(); },
};
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const next = c.read(await f.text());
    trouble = trouble === 'read' ? '' : trouble;
    change(() => { data = next; }, { text: `${ui.nth(next.habits.length, 'habit')} loaded. They replace what was here.` });
  } catch { toast('This file is not a copy from Redletter. Nothing was changed.'); }
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('button, a');
  if (!b || b.disabled) return;
  if (document.activeElement === document.body) b.focus({ preventScroll: true }); // Safari does not, and the focus could not come back
  const d = b.dataset, h = get(shown.id);
  if (d.do) return does[d.do](e, b, $('#menu')?.matches(':popover-open') && $('#menu').hidePopover());
  if (d.day) { const x = get(b.closest('.row').dataset.id); return change(() => c.press(x, d.day)); }
  if (d.idea) { add(d.idea); return $('#new').focus(); }
  if (d.restore) { const x = get(d.restore), i = b.closest('li').nextElementSibling; move($('#settings'), () => change(() => { x.archived = false; }, { text: `${x.name} is back on the sheet.` })); return (i?.querySelector('button') || $('#settings h1')).focus(); }
  if (d.pick) { pick.day = d.pick; return moved(draw); }
  if (d.month) return turn(+d.month);
  if (d.state) return change(() => {
    if (d.state === 'off') c.setOff(h, pick.day, true);
    else { c.setOff(h, pick.day, false); c.setCount(h, pick.day, d.state === 'done' ? Math.max(h.goal, h.log[pick.day] || 0) : c.isDone(h, pick.day) ? 0 : h.log[pick.day] || 0); }
  });
  if (d.count) return change(() => c.setCount(h, pick.day, Math.max(0, (h.log[pick.day] || 0) + +d.count)));
  if (d.shift) return reorder(b);
  for (const [key, name] of [['theme', 'theme'], ['weekstart', 'weekStart'], ['dayend', 'dayEnd']]) {
    if (d[key]) return move($('#settings'), () => change(() => { data.prefs[name] = name === 'theme' ? d[key] : +d[key]; }));
  }
});
function turn(n, day) {
  const next = step(pick.month, n);
  if (next > now.slice(0, 7)) return false;
  pick.month = next;
  pick.day = day || (next === now.slice(0, 7) ? now : `${next}-01`);
  history.replaceState(null, '', `#/habit/${shown.id}/${next}`);
  draw();
  arrive($('#month'), n);
  arrive($('#month-name'), n);
  return true;
}
$('#order').addEventListener('click', () => { ordering = !ordering; draw(); for (const x of document.querySelectorAll(ordering ? '.shift' : '.days')) arrive(x, 1); });
function reorder(b) {
  const id = b.closest('.row').dataset.id, group = ui.groupOf(get(id), now), near = live().filter((h) => ui.groupOf(h, now) === group);
  const other = near[near.findIndex((h) => h.id === id) + +b.dataset.shift];
  if (!other) return;
  change(() => {
    const l = data.habits, from = l.findIndex((h) => h.id === id), to = l.indexOf(other);
    l.splice(to, 0, ...l.splice(from, 1));
  });
  // at the top or bottom one arrow is gone: the other one takes the focus
  for (const n of [-b.dataset.shift, b.dataset.shift]) $(`.row[data-id="${id}"] [data-shift="${n}"]`).focus();
}
$('#pane').addEventListener('input', (e) => {
  if (e.target.id !== 'note') return;
  const h = get(shown.id), t = e.target.value;
  if (t.trim()) h.notes[pick.day] = t; else delete h.notes[pick.day];
  save();
  draw();
});
document.addEventListener('beforetoggle', (e) => { if (e.target.id === 'menu' && e.newState === 'closed') leave(e.target); }, true);

// ---- keys ----
ui.arrows($('#rows'));
document.addEventListener('keydown', (e) => {
  const t = e.target, typing = t.matches('input, textarea') && !/radio|checkbox|file/.test(t.type), dialog = $('dialog[open]');
  if (dialog) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !typing) { e.preventDefault(); return undo(); }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && !$('#menu:popover-open')) {
    if (typing) return t.blur();
    if (view().name !== 'today') return own > 0 ? does.back(e) : (location.hash = '#/');
  }
  if (typing) return;
  if (e.key === 'a' && view().name !== 'settings') { e.preventDefault(); if (view().name === 'habit' && !wide.matches) location.hash = '#/'; return $('#new').focus(); }
  const way = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (!way) return;
  if (t.dataset.pick) {
    const day = c.shift(pick.day, way[0] * 7 + way[1]);
    if (day > now) return;
    e.preventDefault();
    if (day.slice(0, 7) !== pick.month) turn(day < pick.day ? -1 : 1, day); else { pick.day = day; draw(); }
    return $(`[data-pick="${day}"]`).focus();
  }
  if (t !== document.body) return;
  const all = [...document.querySelectorAll('.row .now')];
  const to = all.find((x) => x.dataset.state === 'open' || x.dataset.state === 'part') || all[0];
  if (to?.checkVisibility()) { e.preventDefault(); to.focus(); }
});

// ---- the day turns while the app is open ----
const tick = () => { if (clock() !== shown.day) moved(draw); };
setInterval(tick, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
wide.addEventListener('change', draw);

data = load();
draw();
bar();
if (!live().length && view().name === 'today' && matchMedia('(pointer: fine)').matches) $('#new').focus();
if (isDemo) $('.brand').href = '#/';
else if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('../sw.js').catch(() => {}); // without it the app only needs a connection to open
