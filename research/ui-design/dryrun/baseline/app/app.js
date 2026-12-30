(() => {
const D = window.Dogear, IO = window.DogearIO;
const $ = id => document.getElementById(id);
const icon = n => { const t = document.createElement('template'); t.innerHTML = `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`; return t.content.firstChild; };
/* Builds elements. Text always goes in as text, so nothing in a note can run as HTML. */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false && k !== ''));
  return e;
}
const ls = { get: k => { try { return localStorage.getItem('dogear:' + k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('dogear:' + k) : localStorage.setItem('dogear:' + k, v); } catch { /* private mode: the choice lasts until the tab closes */ } } };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const small = matchMedia('(max-width:860px)'), mouse = matchMedia('(hover:hover) and (pointer:fine)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const COLOR_NAMES = { plain: 'White', butter: 'Butter', peach: 'Peach', pink: 'Pink', lilac: 'Lilac', sky: 'Sky', mint: 'Mint', stone: 'Stone' };

/* ================= state ================= */
const notes = new Map();
const S = { view: 'notes', label: null, q: '', color: null, sel: new Set(), rows: ls.get('rows') === '1', order: ls.get('order') || 'mine', limit: 90, settled: false };
const live = () => [...notes.values()].filter(n => n.status === 'live' && !D.isBlank(n));
const labelsOf = list => { const m = new Map(); for (const n of list) for (const l of n.labels) m.set(l, (m.get(l) || 0) + 1); return [...m].sort((a, b) => a[0].localeCompare(b[0])); };

/* ---- dates ---- */
const hourCycle = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle;
const clock = t => new Date(t).toLocaleTimeString('en-GB', { hour: hourCycle?.startsWith('h1') ? 'numeric' : '2-digit', minute: '2-digit', hourCycle });
const dayStart = (t = Date.now(), add = 0) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + add); return d.getTime(); };
function day(t) {
  const n = Math.round((dayStart(t) - dayStart()) / 864e5);
  if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
  const y = new Date(t).getFullYear() !== new Date().getFullYear() && Math.abs(n) > 90 ? { year: 'numeric' } : {};
  return new Date(t).toLocaleDateString('en-GB', n > 1 && n < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'short', ...y });
}
const dueText = t => `${day(t)} ${clock(t)}`;
const isDue = n => n.due && n.due < dayStart(Date.now(), 1);

/* ================= saving ================= */
function fail(err) {
  console.error(err);
  const full = err?.name === 'QuotaExceededError';
  $('alert').replaceChildren(h('div', { class: 'notice' },
    h('p', {}, h('strong', {}, 'That change was not saved. '), full ? 'This browser has no room left for Dogear. Save a backup, then empty the bin or remove some pictures.' : 'The browser would not write to its storage. Save a backup now, then reload this page.'),
    h('button', { class: 'btn quiet', style: 'color:inherit', onclick: saveBackup }, 'Save a backup')));
}
const absorb = list => list.forEach(n => notes.set(n.id, n));
const pickKeys = (n, keys) => Object.fromEntries(keys.map(k => [k, n[k]]));

/* Every change outside the editor's text goes through here. Undo puts back only the fields that changed. */
async function patch(ids, change, msg) {
  const prev = new Map(), fn = typeof change === 'function' ? change : () => change;
  let out;
  try { out = await D.update(ids, n => { const c = fn(n); if (c) prev.set(n.id, pickKeys(n, Object.keys(c))); return c; }); } catch (e) { fail(e); return false; }
  absorb(out); if (ed) refreshEditor(); render();
  if (msg && out.length) toast(msg, () => patch([...prev.keys()], n => prev.get(n.id)));
  return true;
}
async function add(note, files) {
  try { const out = await D.insert([note], files); absorb(out); navigator.storage?.persist?.().catch(() => { }); return out[0]; } catch (e) { fail(e); return null; }
}
const actions = {
  fold: ids => { const on = !ids.every(i => notes.get(i)?.folded); patch(ids, { folded: on }, ids.length > 1 ? `${plural(ids.length, 'note')} ${on ? 'folded' : 'unfolded'}` : null); },
  archive: ids => patch(ids, { status: 'archived', due: null }, ids.length > 1 ? `${plural(ids.length, 'note')} archived` : 'Archived'),
  unarchive: ids => patch(ids, { status: 'live' }, ids.length > 1 ? `${plural(ids.length, 'note')} back on the wall` : 'Back on the wall'),
  bin: ids => patch(ids, { status: 'binned', binnedAt: Date.now() }, ids.length > 1 ? `${plural(ids.length, 'note')} in the bin` : 'In the bin'),
  restore: ids => patch(ids, { status: 'live', binnedAt: null }, 'Restored'),
  async erase(ids) {
    if (!await ask(ids.length > 1 ? `Delete ${plural(ids.length, 'note')} for good?` : 'Delete this note for good?', 'This cannot be undone.', 'Delete for good')) return false;
    try { await D.erase(ids); } catch (e) { fail(e); return false; }
    ids.forEach(i => { notes.delete(i); S.sel.delete(i); }); render(); return true;
  },
};

/* ================= the wall ================= */
function visible() {
  const words = S.q.toLowerCase().split(/\s+/).filter(Boolean);
  let list = [...notes.values()].filter(n => !D.isBlank(n));
  if (S.view === 'archive') list = list.filter(n => n.status === 'archived');
  else if (S.view === 'bin') list = list.filter(n => n.status === 'binned');
  else if (S.view === 'due') list = list.filter(n => n.status === 'live' && n.due);
  else if (S.view === 'label') list = list.filter(n => n.status === 'live' && n.labels.includes(S.label));
  else list = list.filter(n => n.status === 'live' || (words.length && n.status === 'archived'));
  if (S.color) list = list.filter(n => n.color === S.color);
  if (words.length) list = list.filter(n => {
    const hay = `${n.title}\n${n.text}\n${n.items.map(i => i.text).join('\n')}\n${n.labels.map(l => '#' + l).join(' ')}`.toLowerCase();
    return words.every(w => hay.includes(w));
  });
  const by = S.view === 'due' ? (a, b) => a.due - b.due : S.view === 'bin' ? (a, b) => b.binnedAt - a.binnedAt : S.order === 'edited' || S.view === 'archive' ? (a, b) => b.edited - a.edited : (a, b) => b.pos - a.pos;
  return list.sort(by);
}
function groups(list) {
  const split = tests => { const left = new Set(list); return tests.map(([name, f]) => { const g = [...left].filter(f); g.forEach(n => left.delete(n)); return [name, g]; }).filter(g => g[1].length); };
  if (S.view === 'due') return split([['Earlier', n => n.due < dayStart()], ['Today', isDue], ['Tomorrow', n => n.due < dayStart(Date.now(), 2)], ['Later', () => true]]);
  if (S.q || S.color) return list.length ? [[`${plural(list.length, 'note')} found`, list]] : [];
  if (S.view === 'notes' || S.view === 'label') { const g = split([['On top', n => isDue(n) || n.folded], ['Everything else', () => true]]); if (g[0]?.[0] === 'On top') g[0][1].sort((a, b) => !!isDue(b) - !!isDue(a)); return g.length === 1 && g[0][0] === 'Everything else' ? [['', g[0][1]]] : g; }
  return list.length ? [['', list]] : [];
}

/* Marks search hits, and turns web addresses into links. */
function rich(text) {
  const words = S.q.split(/\s+/).filter(Boolean).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const mark = s => words.length ? s.split(new RegExp(`(${words.join('|')})`, 'gi')).map((p, i) => i % 2 ? h('mark', {}, p) : p) : [s];
  return text.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]])/g).flatMap((p, i) => i % 2 ? h('a', { href: p, target: '_blank', rel: 'noopener noreferrer', class: 'link', style: 'position:relative;z-index:2' }, mark(p.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48))) : mark(p));
}
const urls = new Map();
async function show(img, id) {
  try {
    if (!urls.has(id)) { const b = await D.file(id); if (!b) throw 0; urls.set(id, URL.createObjectURL(b)); }
    img.src = urls.get(id);
  } catch { img.alt = 'This picture is missing'; }
}
const nameOf = n => (n.title || n.text || n.items[0]?.text || 'Picture').trim().split('\n')[0].slice(0, 80);
const btn = (name, label, act, extra) => h('button', { type: 'button', class: 'ib', 'aria-label': label, title: label, 'data-act': act, ...extra }, icon(name));

function card(n) {
  const open = n.items.filter(i => !i.done), done = n.items.filter(i => i.done);
  const shown = [...open, ...done].slice(0, 8), hidden = n.items.length - shown.length;
  const late = n.due && n.due < Date.now();
  const text = n.text.length > 900 ? n.text.slice(0, 900) + '…' : n.text;
  const pic = n.images[0] && h('img', { alt: '', width: n.images[0].w, height: n.images[0].h });
  if (pic) show(pic, n.images[0].id);
  const isShort = !n.title && !n.items.length && n.text.length < 110;
  const acts = n.status === 'binned' ? [btn('restore', 'Restore', 'restore'), btn('bin', 'Delete for good', 'erase')]
    : [btn('color', 'Colour', 'color', { 'aria-haspopup': 'true' }), btn('label', 'Labels', 'label', { 'aria-haspopup': 'true' }), btn('due', 'Reminder', 'due', { 'aria-haspopup': 'true' }),
      n.status === 'archived' ? btn('unarchive', 'Back to the wall', 'unarchive') : btn('archive', 'Archive', 'archive'), btn('bin', 'Move to bin', 'bin')];
  return h('article', { class: `card sheet${isShort ? ' short' : ''}`, 'data-id': n.id, 'data-color': n.color, 'data-folded': n.folded && n.status !== 'binned', 'data-sel': S.sel.has(n.id), draggable: mouse.matches && canDrag() ? 'true' : null },
    h('a', { class: 'open', href: `#/note/${encodeURIComponent(n.id)}`, draggable: 'false', 'aria-label': nameOf(n) }),
    pic,
    h('div', { class: `body${pic ? ' under' : ''}` },
      n.title && h('h3', {}, rich(n.title)),
      text && h('p', { class: 'txt' }, rich(text)),
      shown.length > 0 && h('ul', {}, shown.map(i => h('li', {}, h('label', {}, h('input', { type: 'checkbox', class: 'tick', checked: i.done, 'data-item': i.id, disabled: n.status === 'binned' }), h('span', {}, rich(i.text) || ' '))))),
      hidden > 0 && h('p', { class: 'rest' }, `${hidden} more`),
      n.images.length > 1 && h('p', { class: 'rest', style: 'padding-left:0' }, plural(n.images.length, 'picture'))),
    h('div', { class: 'foot' },
      n.due && h('span', { class: `duechip${late ? ' late' : ''}` }, icon('due'), dueText(n.due)),
      n.labels.map(l => h('span', { class: 'tag' }, l)),
      n.status === 'archived' && S.view !== 'archive' && h('span', {}, 'Archived'),
      n.due && isDue(n) && n.status === 'live' ? h('button', { type: 'button', class: 'duedone', 'data-act': 'duedone' }, 'Done') : !n.due && !n.labels.length && h('time', { class: 'when' }, n.status === 'binned' && n.binnedAt ? `Goes in ${plural(Math.max(1, Math.ceil((n.binnedAt + 30 * 864e5 - Date.now()) / 864e5)), 'day')}` : day(n.edited))),
    h('div', { class: 'acts' }, acts),
    n.status !== 'binned' && h('button', { type: 'button', class: 'corner', 'data-act': 'fold', 'aria-pressed': String(n.folded), 'aria-label': n.folded ? 'Unfold the corner' : 'Fold the corner: keep at the top', title: n.folded ? 'Unfold' : 'Keep at the top' }),
    h('button', { type: 'button', class: 'pick', 'data-act': 'pick', 'aria-label': 'Select', 'aria-pressed': String(S.sel.has(n.id)) }, icon('check')));
}

const cards = new Map();
const canDrag = () => (S.view === 'notes' || S.view === 'label') && !S.q && !S.color && S.order === 'mine';
function render() {
  if (!S.settled) return;
  renderNav();
  const list = visible(), hold = document.activeElement?.closest?.('.card');
  const back = hold && { id: hold.dataset.id, act: document.activeElement.dataset.act, item: document.activeElement.dataset.item, at: [...document.querySelectorAll('.card')].indexOf(hold) };
  const from = new Map(); if (!calm.matches) for (const [id, c] of cards) if (c.el.isConnected) { const r = c.el.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) from.set(id, r); }
  const look = `${S.q}|${S.view}|${canDrag()}|${dayStart()}`;
  let left = S.limit, any = false;
  const out = groups(list).map(([name, g]) => {
    const some = g.slice(0, left); left -= some.length; if (!some.length) return null; any = true;
    return h('section', { class: 'group' }, name && h('h2', {}, name),
      h('div', { class: `wall${S.rows ? ' rows' : ''}` }, some.map(n => {
        const key = `${n.rev}|${look}|${n.due && n.due < Date.now()}`;
        let c = cards.get(n.id);
        if (!c || c.key !== key) cards.set(n.id, c = { key, el: card(n) });
        c.el.toggleAttribute('data-sel', S.sel.has(n.id));
        return c.el;
      })));
  }).filter(Boolean);
  $('list').className = S.sel.size ? 'selecting' : '';
  $('list').replaceChildren(...head(list), ...(any ? out : [empty()]));
  for (const id of cards.keys()) if (!notes.has(id)) cards.delete(id);
  measure();
  if (from.size) for (const [id, c] of cards) {
    if (!c.el.isConnected) continue;
    const a = from.get(id), b = c.el.getBoundingClientRect();
    if (a && (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1)) c.el.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    else if (!a && b.top < innerHeight) c.el.animate([{ opacity: 0, scale: .97 }, { opacity: 1, scale: 1 }], { duration: 180 });
  }
  if (back && !document.querySelector('dialog[open]') && !document.querySelector('.pop')) {
    const el = cards.get(back.id)?.el;
    const same = el?.isConnected && (back.item ? el.querySelector(`[data-item="${CSS.escape(back.item)}"]`) : back.act ? el.querySelector(`[data-act="${back.act}"]`) : el.querySelector('.open'));
    const next = document.querySelectorAll('.card')[back.at] || [...document.querySelectorAll('.card')].at(-1);
    (same || next?.querySelector('.open'))?.focus({ preventScroll: !!same });
  }
  $('more').textContent = left <= 0 && list.length > S.limit ? 'Loading more notes' : '';
  renderBars(list); renderStrip();
  const n = live().filter(isDue).length;
  document.title = (n ? `(${n}) ` : '') + 'Dogear';
}
/* The wall is a grid of 4px rows; each card spans as many as it is tall, so the columns pack like bricks. */
function measure() {
  const els = [...$('list').querySelectorAll('.card')], gap = small.matches ? 10 : 14;
  const hs = els.map(e => e.offsetHeight);
  els.forEach((e, i) => { e.style.gridRowEnd = `span ${Math.ceil((hs[i] + gap) / 4)}`; });
}
function head(list) {
  const mk = (t, p, b) => [h('div', { class: 'viewhead' }, h('h1', {}, t), p && h('p', {}, p), b)];
  if (S.view === 'due') return mk('Reminders', 'They ring while Dogear is open. When it is closed, you see them here the next time you open it.');
  if (S.view === 'archive') return mk('Archive', 'Out of the way, still in search.');
  if (S.view === 'bin') return mk('Bin', 'Notes here are deleted after 30 days.', list.length ? h('button', { class: 'btn quiet', onclick: () => actions.erase([...notes.values()].filter(n => n.status === 'binned').map(n => n.id)) }, 'Empty the bin') : null);
  if (S.view === 'label') return mk(S.label);
  return [];
}
function empty() {
  const [t, p, b] = S.q || S.color ? ['Nothing matches that', S.view === 'notes' ? 'Try fewer words. Search looks in titles, text, lists and labels, and in the archive too.' : 'This search looks only in the place you are in.', S.view === 'notes' ? ['Clear search', clearSearch] : ['Search all notes', () => { location.hash = '#/'; }]]
    : S.view === 'due' ? ['No reminders', 'Open a note and press the clock to set a day and time.']
      : S.view === 'archive' ? ['The archive is empty', 'Archive a note when you are done with it but might want it back.']
        : S.view === 'bin' ? ['The bin is empty', '']
          : S.view === 'label' ? [`Nothing labelled ${S.label} yet`, 'Notes you write here get the label by themselves.']
            : ['Nothing here yet', 'Write the first thing you must not forget. Or bring your notes over from Google Keep.', ['Bring notes in', () => openSettings()]];
  return h('div', { class: 'empty' }, h('h2', {}, t), p && h('p', {}, p), b && h('button', { class: 'btn', onclick: b[1] }, b[0]));
}
function renderNav() {
  const all = live(), due = all.filter(isDue).length, dues = all.filter(n => n.due).length;
  const item = (href, ic, text, count, on) => h('a', { class: `navitem${on ? ' sheet' : ''}`, href, 'aria-current': on ? 'page' : null }, icon(ic), h('span', {}, text), count > 0 && h('b', {}, count));
  const labels = labelsOf(all);
  if (S.view === 'label' && !labels.some(l => l[0] === S.label)) labels.push([S.label, 0]);
  const held = document.activeElement?.closest?.('#nav') && document.activeElement.getAttribute('href');
  $('nav').replaceChildren(
    item('#/', 'notes', 'All notes', all.length, S.view === 'notes'),
    item('#/due', 'due', 'Reminders', due || dues, S.view === 'due'),
    ...(labels.length ? [h('p', { class: 'navhead' }, 'Labels')] : []),
    ...labels.map(([l, c]) => h('div', { class: 'navrow' }, item('#/label/' + encodeURIComponent(l), 'label', l, c, S.view === 'label' && S.label === l),
      c > 0 && h('button', { class: 'ib', 'aria-label': `Change label ${l}`, 'aria-haspopup': 'true', onclick: e => labelMenu(e.currentTarget, l) }, icon('more')))),
    h('p', { class: 'navhead' }, 'Put away'),
    item('#/archive', 'archive', 'Archive', 0, S.view === 'archive'), item('#/bin', 'bin', 'Bin', 0, S.view === 'bin'));
  if (held) $('nav').querySelector(`[href="${CSS.escape(held)}"]`)?.focus();
  const last = +ls.get('backup');
  $('lastbackup').textContent = last ? `Last backup: ${day(last).toLowerCase().replace(/^(\d+ )(\w)/, (_, a, b) => a + b.toUpperCase())}` : 'No backup yet';
}
function renderBars(list) {
  const on = S.sel.size > 0;
  $('bar').hidden = on; $('selbar').hidden = !on;
  if (on) {
    const ids = () => [...S.sel], end = f => () => { const i = ids(); S.sel.clear(); f(i); };
    const bin = S.view === 'bin';
    $('selbar').replaceChildren(btn('x', 'Stop selecting', null, { onclick: () => { S.sel.clear(); render(); } }), h('strong', { 'aria-live': 'polite' }, `${S.sel.size} selected`),
      ...(bin ? [btn('restore', 'Restore', null, { onclick: end(actions.restore) }), btn('bin', 'Delete for good', null, { onclick: () => actions.erase(ids()) })]
        : [btn('fold', 'Fold or unfold', null, { onclick: end(actions.fold) }), btn('color', 'Colour', null, { onclick: e => colorMenu(e.currentTarget, ids()) }), btn('label', 'Labels', null, { onclick: e => labelPicker(e.currentTarget, ids()) }),
          S.view === 'archive' ? btn('unarchive', 'Back to the wall', null, { onclick: end(actions.unarchive) }) : btn('archive', 'Archive', null, { onclick: end(actions.archive) }), btn('bin', 'Move to bin', null, { onclick: end(actions.bin) })]),
      h('button', { class: 'btn quiet', style: 'margin-left:auto', onclick: () => { list.forEach(n => S.sel.add(n.id)); render(); } }, 'Select all'));
  }
  const cap = (S.view === 'notes' || S.view === 'label') && !S.q && !on;
  $('capture').hidden = !cap; document.body.classList.toggle('no-capture', !cap);
  $('cap').placeholder = S.view === 'label' ? `Write in ${S.label}` : 'Write it down';
  $('clearq').hidden = !S.q && !S.color;
  $('filters').hidden = !(S.q || S.color || document.activeElement === $('q')) || on;
  if (!$('filters').hidden) $('filters').replaceChildren(...D.COLORS.map(c => h('button', { type: 'button', class: 'swatch', 'aria-pressed': String(S.color === c), 'aria-label': COLOR_NAMES[c], title: COLOR_NAMES[c], onmousedown: e => e.preventDefault(), onclick: () => { S.color = S.color === c ? null : c; render(); } }, h('i', { class: 'sheet', 'data-color': c }))));
}
function renderStrip() {
  const samples = [...notes.values()].filter(n => n.sample);
  $('strip').replaceChildren(...(samples.length && S.view === 'notes' && !S.q && !S.color ? [h('div', { class: 'strip' }, h('span', {}, 'These are sample notes, so you can try things out.'),
    h('button', { class: 'link', onclick: async () => {
      const ids = samples.map(n => n.id);
      try { await D.erase(ids); } catch (e) { return fail(e); }
      ids.forEach(i => notes.delete(i)); render();
      toast(`${plural(ids.length, 'sample note')} removed`, async () => { try { absorb(await D.insert(samples)); render(); } catch (e) { fail(e); } });
    } }, 'Remove them'))] : []));
}

/* ================= menus ================= */
let pop = null;
function menu(anchor, label, ...kids) {
  pop?.hidePopover();
  const p = pop = h('div', { class: 'pop', popover: 'auto', role: 'dialog', 'aria-label': label }, ...kids);
  (anchor.closest('dialog') || document.body).append(p);
  anchor.setAttribute('aria-expanded', 'true');
  const id = anchor.closest('.card')?.dataset.id, act = anchor.dataset.act, r = anchor.getBoundingClientRect();
  p.showPopover();
  const w = p.offsetWidth, ht = p.offsetHeight;
  p.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  p.style.top = Math.max(8, r.bottom + 6 + ht > innerHeight - 8 && r.top - ht - 6 > 8 ? r.top - ht - 6 : Math.min(r.bottom + 6, innerHeight - ht - 8)) + 'px';
  p.addEventListener('toggle', e => {
    if (e.newState !== 'closed') return;
    const inside = p.contains(document.activeElement) || document.activeElement === document.body;
    p.remove(); if (pop === p) pop = null;
    anchor.setAttribute('aria-expanded', 'false');
    if (inside) (anchor.isConnected ? anchor : id && cards.get(id)?.el.querySelector(`[data-act="${act}"]`))?.focus?.();
  });
  p.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = [...p.querySelectorAll('button,input')], i = all.indexOf(document.activeElement);
    e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus();
  });
  p.querySelector('[data-first],button,input')?.focus({ preventScroll: true });
  return p;
}
const closeMenu = () => pop?.hidePopover();
const mi = (ic, text, fn, props = {}) => h('button', { type: 'button', ...props, onclick: () => { closeMenu(); fn(); } }, ic && icon(ic), text, props.hint && h('small', {}, props.hint));

function colorMenu(anchor, ids) {
  const cur = ids.length === 1 && notes.get(ids[0])?.color;
  menu(anchor, 'Colour', h('div', { class: 'swatches', role: 'radiogroup' }, D.COLORS.map(c => h('button', { type: 'button', class: 'swatch', role: 'radio', 'aria-checked': String(c === cur), 'data-first': c === cur, 'aria-label': COLOR_NAMES[c], title: COLOR_NAMES[c], onclick: () => { closeMenu(); patch(ids, { color: c }, ids.length > 1 ? 'Colour changed' : null); } }, h('i', { class: 'sheet', 'data-color': c })))));
}
function labelPicker(anchor, ids) {
  const input = h('input', { class: 'field', placeholder: 'Find or add a label', 'aria-label': 'Find or add a label', maxlength: 60, 'data-first': true });
  const box = h('div', { class: 'poplist' });
  const has = l => ids.every(i => notes.get(i)?.labels.includes(l));
  const toggle = async l => { const on = !has(l); await patch(ids, n => ({ labels: on ? [...new Set([...n.labels, l])] : n.labels.filter(x => x !== l) })); draw(); };
  const draw = () => {
    const q = input.value.trim(), known = labelsOf([...notes.values()].filter(n => n.status !== 'binned')).map(l => l[0]);
    const exact = known.find(l => l.toLowerCase() === q.toLowerCase());
    box.replaceChildren(...known.filter(l => l.toLowerCase().includes(q.toLowerCase())).map(l => h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(has(l)), onclick: () => toggle(l).then(() => box.querySelector(`[data-l="${CSS.escape(l)}"]`)?.focus()), 'data-l': l }, h('span', {}, l))),
      ...(q && !exact ? [h('button', { type: 'button', onclick: () => { input.value = ''; toggle(q).then(() => input.focus()); } }, icon('plus'), `Add ${q}`)] : []),
      ...(!known.length && !q ? [h('p', {}, 'No labels yet. Type one.')] : []));
  };
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); const first = box.querySelector('button'); if (first) { first.click(); input.value = ''; } } });
  draw(); menu(anchor, 'Labels', h('div', { class: 'row' }, input), box);
}
function labelMenu(anchor, l) {
  const ids = () => [...notes.values()].filter(n => n.labels.includes(l)).map(n => n.id);
  const input = h('input', { class: 'field', value: l, 'aria-label': 'Label name', maxlength: 60, 'data-first': true });
  const rename = async () => {
    const to = input.value.trim(); closeMenu(); if (!to || to === l) return;
    await patch(ids(), n => ({ labels: [...new Set(n.labels.map(x => x === l ? to : x))] }), 'Label renamed');
    if (S.view === 'label' && S.label === l) location.hash = '#/label/' + encodeURIComponent(to);
  };
  input.addEventListener('keydown', e => e.key === 'Enter' && rename());
  menu(anchor, `Label ${l}`, h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'btn', style: 'width:auto', onclick: rename }, 'Rename')), h('hr'),
    mi('x', 'Remove this label', async () => { await patch(ids(), n => ({ labels: n.labels.filter(x => x !== l) }), 'Label removed, notes kept'); if (S.view === 'label' && S.label === l) location.hash = '#/'; }, { class: 'red' }));
}
const pad = n => String(n).padStart(2, '0');
const localInput = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
function duePicker(anchor, id) {
  const n = notes.get(id); if (!n) return;
  const at = (add, hr) => { const d = new Date(dayStart(Date.now(), add)); d.setHours(hr); return d.getTime(); };
  const now = new Date(), monday = (8 - now.getDay()) % 7 || 7;
  const quick = [now.getHours() < 17 ? ['This evening', at(0, 18)] : ['In two hours', Math.ceil((Date.now() + 72e5) / 9e5) * 9e5], ['Tomorrow morning', at(1, 9)], ...(monday > 1 ? [['Monday morning', at(monday, 9)]] : []), ['In a week', at(7, 9)]];
  const input = h('input', { class: 'field', type: 'datetime-local', value: localInput(n.due || at(1, 9)), 'aria-label': 'Day and time' });
  const set = t => { closeMenu(); patch([id], { due: t }, `Reminder: ${dueText(t)}`); };
  const canRing = 'Notification' in window;
  menu(anchor, 'Reminder', ...quick.map(([t, v]) => h('button', { type: 'button', onclick: () => set(v) }, t, h('small', {}, clock(v)))), h('hr'),
    h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'btn', style: 'width:auto', onclick: () => { const t = new Date(input.value).getTime(); if (Number.isFinite(t)) set(t); else input.focus(); } }, 'Set')),
    n.due && mi('x', 'Remove the reminder', () => patch([id], { due: null }, 'Reminder removed')),
    canRing && Notification.permission === 'default' ? h('button', { type: 'button', onclick: e => { const b = e.currentTarget; Notification.requestPermission().then(p => { b.replaceWith(h('p', {}, p === 'granted' ? 'It will ring while Dogear is open.' : 'Notifications are off. The note still moves to the top when it is due.')); }); } }, icon('due'), 'Allow a notification')
      : h('p', {}, canRing && Notification.permission === 'granted' ? 'Rings while Dogear is open.' : 'Moves to the top when it is due. Notifications are off in this browser.'));
}

/* ================= toast, confirm ================= */
let toastTimer, toastUndo = null;
function toast(text, undo) {
  const t = $('toast'); clearTimeout(toastTimer);
  toastUndo = undo || null;
  t.replaceChildren(h('span', {}, text), ...(undo ? [h('button', { type: 'button', onclick: runUndo }, 'Undo')] : []));
  placeToast();
  toastTimer = setTimeout(() => { if (t.matches(':hover,:focus-within')) toastTimer = setTimeout(hideToast, 4000); else hideToast(); }, undo ? 7000 : 3500);
}
/* A dialog makes everything outside it unreachable, so the message moves inside the open one. */
function placeToast() { const t = $('toast'), home = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body; if (t.matches(':popover-open')) t.hidePopover(); if (t.parentNode !== home) home.append(t); t.showPopover(); }
function hideToast() { clearTimeout(toastTimer); const t = $('toast'); if (t.matches(':popover-open')) t.hidePopover(); }
function runUndo() { const f = toastUndo; toastUndo = null; hideToast(); f?.(); }
document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => { const t = $('toast'); if (d.contains(t)) { const on = t.matches(':popover-open'); document.body.append(t); if (on || toastUndo) t.showPopover(); } }));

function ask(title, text, yes) {
  const d = $('ask');
  return new Promise(ok => {
    let v = false;
    d.replaceChildren(h('h2', { id: 'asktitle' }, title), h('p', {}, text), h('div', { class: 'btns' }, h('button', { class: 'btn quiet', onclick: () => d.close() }, 'Cancel'), h('button', { class: 'btn danger', onclick: () => { v = true; d.close(); } }, yes)));
    d.addEventListener('close', () => ok(v), { once: true });
    d.showModal();
  });
}

/* ================= the editor ================= */
let ed = null;
const grow = t => { if (!CSS.supports('field-sizing', 'content')) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } };
const area = (cls, value, label, props = {}) => { const t = h('textarea', { class: cls, rows: 1, 'aria-label': label, value, ...props }); requestAnimationFrame(() => grow(t)); return t; };

function openEditor(id, focus) {
  const n = notes.get(id);
  if (!n) { go('#/', true); if (S.settled) toast('That note is no longer here'); return; }
  ed = { id, draft: structuredClone(pickKeys(n, ['title', 'text', 'items'])), base: n.crev, dirty: false, timer: 0, queue: Promise.resolve(), showDone: false };
  drawEditor();
  const d = $('editor'); if (!d.open) d.showModal();
  d.querySelectorAll('textarea').forEach(grow);
  if (focus === 'item') addItem(); else if (focus === 'text' || (focus !== 'none' && D.isBlank(n))) d.querySelector('.edtext')?.focus(); else d.querySelector('.sheet').focus();
}
function drawEditor() {
  const n = notes.get(ed.id), bin = n.status === 'binned', e = ed.draft;
  const sheet = h('div', { class: 'sheet', tabindex: -1, style: 'outline:0', 'data-color': n.color, 'data-folded': n.folded && !bin });
  const title = area('edtitle', e.title, 'Title', { placeholder: 'Title', readonly: bin, enterkeyhint: 'next' });
  title.addEventListener('input', () => { e.title = title.value.replace(/\n/g, ' '); touch(); });
  title.addEventListener('keydown', k => { if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); sheet.querySelector('.edtext').focus(); } });
  const text = area('edtext', e.text, 'Text', { placeholder: e.items.length ? 'Text' : 'Write here', readonly: bin });
  text.addEventListener('input', () => { e.text = text.value; grow(text); touch(); });
  const tools = bin ? [] : [
    btn('list', 'Add tick boxes', null, { onclick: () => addItem() }), btn('photo', 'Add a picture', null, { onclick: () => pickPhotos(ed.id) }),
    btn('due', 'Reminder', null, { onclick: k => duePicker(k.currentTarget, ed.id) }), btn('label', 'Labels', null, { onclick: k => labelPicker(k.currentTarget, [ed.id]) }), btn('color', 'Colour', null, { onclick: k => colorMenu(k.currentTarget, [ed.id]) }),
    btn('more', 'More', null, { onclick: k => moreMenu(k.currentTarget) })];
  sheet.append(
    h('div', { class: 'edscroll' },
      bin && h('div', { class: 'binned' }, h('span', {}, 'This note is in the bin.'), h('button', { class: 'btn', onclick: () => actions.restore([ed.id]) }, 'Restore'), h('button', { class: 'btn quiet', onclick: async () => { const id = ed.id; if (await actions.erase([id])) closeEditor(); } }, 'Delete for good')),
      h('div', { class: 'edpics' }), title, text, h('div', { class: 'edlist' }), h('div', { class: 'edmeta' })),
    h('div', { class: 'edbar' }, tools, h('span', { class: 'edstate', role: 'status' }), h('button', { class: 'btn', onclick: closeEditor }, 'Done')),
    !bin && h('button', { class: 'corner', 'aria-pressed': String(n.folded), 'aria-label': n.folded ? 'Unfold the corner' : 'Fold the corner: keep at the top', title: n.folded ? 'Unfold' : 'Keep at the top', onclick: () => actions.fold([ed.id]) }));
  const keep = $('toast'); if ($('editor').contains(keep)) document.body.append(keep);
  $('editor').replaceChildren(sheet);
  drawItems(); drawPics(); drawMeta(); state();
}
/* Colour, corner, labels, reminder and pictures can change under the editor. The text being typed is left alone. */
function refreshEditor() {
  const n = ed && notes.get(ed.id); if (!ed) return;
  if (!n) { ed.dirty = false; closeEditor(); return toast('This note was deleted in another tab'); }
  const s = $('editor').querySelector('.sheet'); if (!s) return;
  if ((n.status === 'binned') !== !!s.querySelector('.binned')) return drawEditor();
  s.dataset.color = n.color; s.toggleAttribute('data-folded', n.folded && n.status !== 'binned');
  const c = s.querySelector('.corner'); if (c) { c.setAttribute('aria-pressed', n.folded); c.title = n.folded ? 'Unfold' : 'Keep at the top'; c.setAttribute('aria-label', n.folded ? 'Unfold the corner' : 'Fold the corner: keep at the top'); }
  if (!ed.dirty && !ed.saving && n.crev > ed.base) { ed.base = n.crev; Object.assign(ed.draft, structuredClone(pickKeys(n, ['title', 'text', 'items']))); /* same object: the fields write into it */ const t = s.querySelector('.edtitle'), x = s.querySelector('.edtext'); if (t.value !== n.title) t.value = n.title; if (x.value !== n.text) x.value = n.text; grow(t); grow(x); drawItems(); }
  drawPics(); drawMeta(); state();
}
function state(bad) {
  const el = $('editor').querySelector('.edstate'), n = ed && notes.get(ed.id); if (!el || !n) return;
  el.classList.toggle('bad', !!bad);
  el.textContent = bad ? 'Not saved' : ed.dirty ? 'Saving' : D.isBlank(n) ? '' : `Edited ${day(n.edited).toLowerCase() === 'today' ? clock(n.edited) : day(n.edited)}`;
}
const touch = () => { if (!ed) return; ed.dirty = true; clearTimeout(ed.timer); ed.timer = setTimeout(commit, 300); state(); };
function commit() {
  const me = ed; if (!me) return Promise.resolve();
  clearTimeout(me.timer);
  return me.queue = me.queue.then(async () => {
    if (!me.dirty) return;
    me.dirty = false; me.saving = true;
    const base = me.base; /* fixed here: news from another tab may move me.base while this is written */
    const c = structuredClone(me.draft); c.items = c.items.filter(i => i.text.trim());
    let clash = null;
    try {
      const out = await D.update([me.id], cur => { if (cur.crev !== base) clash = cur; return { ...c, edited: Date.now(), sample: false }; });
      if (!out.length) return;
      me.base = out[0].crev; absorb(out); ls.set('rescue', null);
      if (clash && D.toText(clash) !== D.toText({ ...clash, ...c })) {
        /* The same note was typed in somewhere else meanwhile. Keep both. */
        const copy = await D.insert([{ ...clash, id: D.uid(), title: `${clash.title || 'Note'} (from the other tab)`, folded: false, pos: Date.now() }]);
        absorb(copy); toast('This note was also changed in another tab. Both versions are kept.');
      }
      if (ed === me) state();
      render();
    } catch (e) { me.dirty = true; fail(e); if (ed === me) state(true); } finally { me.saving = false; }
  });
}
async function closeEditor() {
  if (!ed) return;
  if (S.pushed) { S.pushed = false; history.back(); } else go(viewHash(), true);
}
/* Runs when the address leaves the note, so the phone's back button closes the note too. */
async function leaveEditor() {
  const me = ed; if (!me) return;
  await commit(); if (ed !== me) return;
  if (me.dirty) { history.pushState(null, '', '#/note/' + encodeURIComponent(me.id)); S.pushed = true; toast('This note could not be saved yet, so it stays open'); return; }
  ed = null; closeMenu(); $('editor').close();
  const n = notes.get(me.id);
  if (n && D.isBlank(n)) { try { await D.erase([n.id]); notes.delete(n.id); } catch { /* tidied on the next start */ } }
  render();
  const c = cards.get(me.id)?.el; if (c?.isConnected) c.querySelector('.open').focus({ preventScroll: true });
}

function drawItems(focusId, caret) {
  const box = $('editor').querySelector('.edlist'), n = notes.get(ed.id), e = ed.draft, bin = n.status === 'binned';
  const kept = box.querySelector('details')?.open ?? ed.showDone;
  $('editor').querySelector('.sheet').classList.toggle('has-items', e.items.length > 0);
  const open = e.items.filter(i => !i.done), done = e.items.filter(i => i.done);
  const row = i => {
    const t = area('', i.text, 'List item', { readonly: bin, enterkeyhint: 'enter' });
    const li = h('li', { class: i.done ? 'done' : null, 'data-i': i.id },
      h('button', { class: 'grip', type: 'button', 'aria-label': 'Move: drag, or hold Alt and press an arrow', tabindex: -1, onpointerdown: k => dragItem(k, li, i) }, icon('grip')),
      h('input', { class: 'tick', type: 'checkbox', checked: i.done, disabled: bin, 'aria-label': i.text || 'Item', onchange: k => { i.done = k.target.checked; touch(); setTimeout(() => ed?.draft === e && drawItems(), 180); } }),
      t, !bin && h('button', { class: 'ib', type: 'button', 'aria-label': `Remove ${i.text || 'item'}`, onclick: () => removeItems([i]) }, icon('x')));
    t.addEventListener('input', () => { if (t.value.includes('\n')) return splitItem(i, t); i.text = t.value; grow(t); touch(); });
    t.addEventListener('keydown', k => itemKey(k, i, t));
    return li;
  };
  box.replaceChildren(...(e.items.length ? [
    h('ul', { class: 'editems' }, open.map(row)), !bin && h('button', { class: 'additem', type: 'button', onclick: () => addItem() }, icon('plus'), 'Add an item'),
    done.length && h('details', { class: 'ticked', open: kept }, h('summary', {}, plural(done.length, 'done', 'done'), !bin && h('button', { class: 'link', type: 'button', onclick: k => { k.preventDefault(); removeItems(done); } }, 'Clear these')), h('ul', { class: 'editems' }, done.map(row)))].filter(Boolean) : []));
  if (focusId) { const t = box.querySelector(`[data-i="${CSS.escape(focusId)}"] textarea`); if (t) { t.focus(); const c = caret ?? t.value.length; t.setSelectionRange(c, c); t.scrollIntoView({ block: 'nearest' }); } }
}
function addItem(after) {
  const e = ed.draft, last = e.items.filter(i => !i.done).at(-1);
  if (!after && last && !last.text.trim()) return drawItems(last.id);
  const i = { id: D.uid(), text: '', done: false };
  e.items.splice(after ? e.items.indexOf(after) + 1 : e.items.length, 0, i); drawItems(i.id); touch();
}
/* Enter splits an item in two. A pasted list becomes one item per line. */
function splitItem(i, t) {
  const e = ed.draft, end = t.value.length - t.selectionEnd, parts = t.value.split('\n').map(s => s.replace(/^\s*(?:[-*•]\s+)?(?:\[[ xX]?\]\s*)?/, ''));
  const lines = parts.length > 2 ? parts.filter(s => s.trim()) : parts;
  i.text = lines[0] || '';
  const more = lines.slice(1).map(s => ({ id: D.uid(), text: s, done: i.done }));
  e.items.splice(e.items.indexOf(i) + 1, 0, ...more);
  const f = more.at(-1) || i; drawItems(f.id, Math.max(0, f.text.length - end)); touch();
}
function removeItems(list) {
  const e = ed.draft, before = [...e.items], me = ed;
  e.items = e.items.filter(i => !list.includes(i)); drawItems(); touch();
  toast(list.length > 1 ? `${list.length} items removed` : 'Item removed', () => { if (ed === me) { ed.draft.items = before; drawItems(); touch(); } else patch([me.id], { items: before }); });
}
function itemKey(k, i, t) {
  if (k.isComposing) return;
  const e = ed.draft, peers = e.items.filter(x => x.done === i.done), at = peers.indexOf(i);
  const swap = o => { const a = e.items.indexOf(i), b = e.items.indexOf(o); [e.items[a], e.items[b]] = [e.items[b], e.items[a]]; drawItems(i.id, t.selectionStart); touch(); };
  if (k.altKey && k.key === 'ArrowUp' && at > 0) { k.preventDefault(); swap(peers[at - 1]); }
  else if (k.altKey && k.key === 'ArrowDown' && peers[at + 1]) { k.preventDefault(); swap(peers[at + 1]); }
  else if ((k.ctrlKey || k.metaKey) && k.key === 'Enter') { k.preventDefault(); i.done = !i.done; touch(); drawItems(peers[at + 1]?.id || peers[at - 1]?.id); }
  else if (k.key === 'ArrowUp' && !k.altKey && t.selectionStart === 0 && at > 0) { k.preventDefault(); drawFocus(peers[at - 1].id); }
  else if (k.key === 'ArrowDown' && !k.altKey && t.selectionEnd === t.value.length && peers[at + 1]) { k.preventDefault(); drawFocus(peers[at + 1].id); }
  else if (k.key === 'Backspace' && t.selectionStart === 0 && t.selectionEnd === 0) {
    k.preventDefault(); const p = peers[at - 1];
    if (!p && i.text) return;
    const c = p?.text.length; if (p) p.text += i.text;
    e.items.splice(e.items.indexOf(i), 1); drawItems(p?.id, c); if (!p) $('editor').querySelector('.edtext').focus(); touch();
  }
}
const drawFocus = id => { const t = $('editor').querySelector(`[data-i="${CSS.escape(id)}"] textarea`); t?.focus(); t?.setSelectionRange(t.value.length, t.value.length); };
function dragItem(k, li, i) {
  if (k.button) return; k.preventDefault(); li.classList.add('moving');
  const ul = li.parentNode, e = ed.draft;
  const move = m => { const o = [...ul.children].find(x => { const r = x.getBoundingClientRect(); return x !== li && m.clientY > r.top && m.clientY < r.bottom; }); if (!o) return; const r = o.getBoundingClientRect(); const below = m.clientY > r.top + r.height / 2; if (below ? o.nextSibling !== li : o.previousSibling !== li) ul.insertBefore(li, below ? o.nextSibling : o); };
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); li.classList.remove('moving');
    if (ed?.draft !== e) return;
    const ids = [...ul.children].map(x => x.dataset.i), mine = ids.map(x => e.items.find(y => y.id === x)).filter(Boolean);
    e.items = i.done ? [...e.items.filter(x => !x.done), ...mine] : [...mine, ...e.items.filter(x => x.done)]; touch();
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function drawPics() {
  const n = notes.get(ed.id), box = $('editor').querySelector('.edpics');
  const key = n.images.map(i => i.id).join(); if (box.dataset.key === key) return; box.dataset.key = key;
  box.hidden = !n.images.length;
  box.replaceChildren(...n.images.map(i => { const img = h('img', { alt: 'Picture in this note', width: i.w, height: i.h }); show(img, i.id); return h('figure', {}, img, n.status !== 'binned' && h('button', { class: 'ib', type: 'button', 'aria-label': 'Remove picture', onclick: () => patch([n.id], c => ({ images: c.images.filter(x => x.id !== i.id), edited: Date.now() }), 'Picture removed') }, icon('x'))); }));
}
function drawMeta() {
  const n = notes.get(ed.id), links = [...new Set(`${n.title}\n${n.text}\n${n.items.map(i => i.text).join('\n')}`.match(/https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]]/g) || [])].slice(0, 6);
  $('editor').querySelector('.edmeta').replaceChildren(...[
    n.due && h('button', { class: `chip${n.due < Date.now() ? ' late' : ''}`, type: 'button', onclick: k => duePicker(k.currentTarget, n.id) }, icon('due'), dueText(n.due)),
    ...n.labels.map(l => h('button', { class: 'chip', type: 'button', onclick: k => labelPicker(k.currentTarget, [n.id]) }, icon('label'), l)),
    ...links.map(u => h('a', { class: 'chip', href: u, target: '_blank', rel: 'noopener noreferrer' }, icon('open'), u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40)))].filter(Boolean));
}
function moreMenu(anchor) {
  const n = notes.get(ed.id), e = ed.draft, id = ed.id, items = e.items.length > 0;
  const away = f => async () => { await commit(); f([id]); closeEditor(); };
  menu(anchor, 'More',
    e.text.trim() && mi('list', 'Turn text into a list', () => { e.items.unshift(...e.text.split('\n').map(s => s.replace(/^\s*(?:[-*•]|\[[ xX]?\])\s+/, '').trim()).filter(Boolean).map(t => ({ id: D.uid(), text: t, done: false }))); e.text = ''; const x = $('editor').querySelector('.edtext'); x.value = ''; grow(x); drawItems(); touch(); }),
    items && mi('notes', 'Turn list into text', () => { e.text = [e.text, ...e.items.map(i => i.text)].filter(s => s.trim()).join('\n'); e.items = []; const x = $('editor').querySelector('.edtext'); x.value = e.text; grow(x); drawItems(); touch(); }),
    mi('open', 'Copy as text', async () => { try { await navigator.clipboard.writeText(D.toText({ ...n, ...e })); toast('Copied'); } catch { toast('The browser did not allow copying'); } }),
    mi('plus', 'Make a copy', async () => { await commit(); const c = await add({ ...structuredClone(notes.get(id)), id: D.uid(), title: n.title ? `${e.title} (copy)` : '', folded: false, sample: false, due: null, created: Date.now(), pos: Date.now() }); if (c) { render(); toast('Copy made'); } }),
    h('hr'),
    n.status === 'archived' ? mi('unarchive', 'Back to the wall', away(actions.unarchive)) : mi('archive', 'Archive', away(actions.archive)),
    mi('bin', 'Move to bin', away(actions.bin), { class: 'red' }));
}
$('editor').addEventListener('cancel', e => { e.preventDefault(); closeEditor(); });
$('editor').addEventListener('pointerdown', e => { if (e.target === $('editor')) $('editor').addEventListener('pointerup', u => u.target === $('editor') && closeEditor(), { once: true }); });

/* ================= pictures ================= */
let photoFor = null;
function pickPhotos(id) { photoFor = id; $('pickphoto').value = ''; $('pickphoto').click(); }
async function addPhotos(list, id) {
  const files = new Map(), images = []; let bad = 0;
  for (const f of list) { try { const p = await IO.shrink(f), k = D.uid(); files.set(k, p.blob); images.push({ id: k, w: p.w, h: p.h }); } catch { bad++; } }
  if (bad) toast(bad === 1 ? 'One file is not a picture this browser can read' : `${bad} files are not pictures this browser can read`);
  if (!images.length) return;
  if (id) { try { absorb(await D.update([id], n => ({ images: [...n.images, ...images], edited: Date.now(), sample: false }), files)); refreshEditor(); render(); } catch (e) { fail(e); } return; }
  const n = await add({ images, labels: S.view === 'label' ? [S.label] : [] }, files); if (n) { render(); go('#/note/' + n.id); }
}
$('pickphoto').addEventListener('change', e => addPhotos([...e.target.files], photoFor));
addEventListener('paste', e => {
  const pics = [...e.clipboardData?.files || []].filter(f => f.type.startsWith('image/'));
  if (pics.length) { e.preventDefault(); addPhotos(pics, ed?.id); }
});
const hasFiles = e => [...e.dataTransfer?.types || []].includes('Files');
addEventListener('dragover', e => { if (hasFiles(e)) { e.preventDefault(); $('drop').hidden = !!document.querySelector('dialog[open]'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; });
addEventListener('drop', e => {
  if (!hasFiles(e)) return; e.preventDefault(); $('drop').hidden = true;
  const f = [...e.dataTransfer.files], docs = f.filter(x => /\.(zip|json)$/i.test(x.name));
  if (docs.length) { if (!$('settings').open) openSettings(); bringIn(f); } else addPhotos(f, ed?.id);
});

/* ================= writing a new note ================= */
const cap = $('cap');
function capState() {
  const p = D.parseQuick(cap.value), full = !D.isBlank({ ...p, images: [] });
  $('capsave').disabled = !full; ls.set('draft', cap.value || null);
  $('capture').toggleAttribute('data-busy', !!cap.value || document.activeElement === cap);
  const bits = [];
  if (p.items.length) bits.push(plural(p.items.length, 'tick box', 'tick boxes'));
  $('caphint').replaceChildren(...(full && (bits.length || p.labels.length) ? ['Becomes ', bits.join(), bits.length && p.labels.length ? ', labelled ' : p.labels.length ? 'a note labelled ' : '', ...p.labels.flatMap((l, i) => [i ? ' ' : '', h('mark', {}, l)])]
    : document.activeElement === cap && !small.matches ? ['Enter keeps it. Shift and Enter for a new line. Start a line with - for a tick box, end with #home for a label.'] : []).filter(Boolean));
  grow(cap);
}
async function saveCapture() {
  const p = D.parseQuick(cap.value); if (D.isBlank({ ...p, images: [] })) return;
  const known = labelsOf([...notes.values()]).map(l => l[0]);
  const labels = p.labels.map(l => known.find(k => k.toLowerCase() === l.toLowerCase()) || l);
  const n = await add({ ...p, labels: [...labels, ...(S.view === 'label' ? [S.label] : [])], folded: $('capture').hasAttribute('data-folded') });
  if (!n) return; /* the text stays in the box */
  cap.value = ''; foldCap(false); capState(); render(); if (mouse.matches) cap.focus();
}
const foldCap = on => { $('capture').toggleAttribute('data-folded', on); $('capcorner').setAttribute('aria-pressed', on); };
cap.addEventListener('input', capState); cap.addEventListener('focus', capState); cap.addEventListener('blur', () => setTimeout(capState, 150));
cap.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (e.key === 'Enter' && !e.shiftKey && mouse.matches) { e.preventDefault(); saveCapture(); }
  if (e.key === 'Escape') cap.blur();
});
$('capture').addEventListener('submit', e => { e.preventDefault(); saveCapture(); });
$('capcorner').addEventListener('click', () => foldCap(!$('capture').hasAttribute('data-folded')));
async function fullNote(focus) {
  const p = D.parseQuick(cap.value);
  const n = await add({ ...p, labels: [...p.labels, ...(S.view === 'label' ? [S.label] : [])], folded: $('capture').hasAttribute('data-folded') });
  if (!n) return; cap.value = ''; foldCap(false); capState(); S.focus = focus; go('#/note/' + n.id);
}
$('caplist').addEventListener('click', () => fullNote('item'));
$('capopen').addEventListener('click', () => fullNote('text'));
$('capphoto').addEventListener('click', () => pickPhotos(null));

/* ================= clicks, dragging, selecting ================= */
const toggleSel = id => { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); render(); };
$('list').addEventListener('click', e => {
  const c = e.target.closest('.card'); if (!c) return;
  const id = c.dataset.id, b = e.target.closest('[data-act]'), act = b?.dataset.act;
  if (S.skipClick) { S.skipClick = false; return e.preventDefault(); }
  if (S.sel.size || ((e.ctrlKey || e.metaKey) && e.target.closest('.open'))) { e.preventDefault(); return toggleSel(id); }
  if (act === 'pick') return toggleSel(id);
  if (act === 'color') return colorMenu(b, [id]);
  if (act === 'label') return labelPicker(b, [id]);
  if (act === 'due') return duePicker(b, id);
  if (act === 'duedone') return patch([id], { due: null }, 'Done');
  if (act) actions[act]([id]);
});
$('list').addEventListener('change', e => {
  const item = e.target.dataset.item, id = e.target.closest('.card')?.dataset.id; if (!item) return;
  const done = e.target.checked;
  D.update([id], n => ({ items: n.items.map(i => i.id === item ? { ...i, done } : i), edited: Date.now() })).then(out => { absorb(out); clearTimeout(S.tickTimer); S.tickTimer = setTimeout(render, 600); }, fail);
});
/* Press and hold on a phone starts selecting. */
let hold;
$('list').addEventListener('pointerdown', e => {
  const c = e.target.closest('.card'); if (!c || e.pointerType !== 'touch') return;
  const { clientX: x, clientY: y } = e;
  hold = setTimeout(() => { S.skipClick = true; navigator.vibrate?.(12); toggleSel(c.dataset.id); setTimeout(() => { S.skipClick = false; }, 700); }, 480);
  const off = m => { if (m.type === 'pointermove' && Math.hypot(m.clientX - x, m.clientY - y) < 10) return; clearTimeout(hold); ['pointermove', 'pointerup', 'pointercancel'].forEach(t => removeEventListener(t, off)); };
  ['pointermove', 'pointerup', 'pointercancel'].forEach(t => addEventListener(t, off));
});
$('list').addEventListener('contextmenu', e => { if (e.pointerType === 'touch') e.preventDefault(); });

let drag = null;
const unmark = () => document.querySelectorAll('.into').forEach(x => x.classList.remove('into', 'after'));
$('list').addEventListener('dragstart', e => { const c = e.target.closest?.('.card[draggable]'); if (!c) return; drag = c.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', D.toText(notes.get(drag))); requestAnimationFrame(() => c.classList.add('dragging')); });
$('list').addEventListener('dragover', e => {
  const c = drag && e.target.closest('.card'); if (!c) return; e.preventDefault(); unmark(); if (c.dataset.id === drag) return;
  const r = c.getBoundingClientRect(); c.classList.add('into'); c.classList.toggle('after', S.rows ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2);
});
$('list').addEventListener('drop', e => { const c = drag && e.target.closest('.card'); if (!c || hasFiles(e)) return; e.preventDefault(); if (c.dataset.id !== drag) moveNote(drag, c.dataset.id, c.classList.contains('after')); });
$('list').addEventListener('dragend', () => { unmark(); if (drag) cards.get(drag)?.el.classList.remove('dragging'); drag = null; });
/* Dropping a note among folded ones folds it, and the other way round. */
async function moveNote(id, target, after) {
  const t = notes.get(target), n = notes.get(id); if (!t || !n) return;
  const list = visible().filter(x => x.id !== id && x.folded === t.folded), i = list.indexOf(t) + (after ? 1 : 0);
  const up = list[i - 1]?.pos ?? (list[i]?.pos ?? Date.now()) + 2000, down = list[i]?.pos ?? up - 2000, mid = (up + down) / 2;
  if (mid < up && mid > down) return patch([id], { pos: mid, folded: t.folded }, 'Moved');
  /* No room between the two: number the whole group again. */
  const order = [...list.slice(0, i), n, ...list.slice(i)], top = Math.max(...order.map(x => x.pos)), at = new Map(order.map((x, k) => [x.id, top - k * 1000]));
  patch(order.map(x => x.id), x => ({ pos: at.get(x.id), ...(x.id === id ? { folded: t.folded } : {}) }), 'Moved');
}

/* ================= search, layout, address ================= */
$('q').addEventListener('input', () => { S.q = $('q').value.trim(); S.limit = 90; clearTimeout(S.qt); S.qt = setTimeout(render, notes.size > 400 ? 90 : 0); });
$('q').addEventListener('focus', () => S.settled && renderBars([])); $('q').addEventListener('blur', () => setTimeout(() => !S.q && !S.color && S.settled && renderBars([...notes.values()]), 120));
$('q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); if (S.q || S.color) clearSearch(); else $('q').blur(); } if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); document.querySelector('.card .open')?.focus(); } });
function clearSearch() { $('q').value = ''; S.q = ''; S.color = null; render(); }
$('clearq').addEventListener('click', () => { clearSearch(); $('q').focus(); });
$('viewmenu').addEventListener('click', e => {
  const r = (text, ic, on, fn) => mi(ic, text, fn, { role: 'menuitemradio', 'aria-checked': String(on) });
  menu(e.currentTarget, 'Layout and order', r('Wall', 'grid', !S.rows, () => { S.rows = false; ls.set('rows', null); render(); }), r('One column', 'rows', S.rows, () => { S.rows = true; ls.set('rows', '1'); render(); }), h('hr'),
    r('My order', null, S.order === 'mine', () => { S.order = 'mine'; ls.set('order', null); render(); }), r('Last edited first', null, S.order === 'edited', () => { S.order = 'edited'; ls.set('order', 'edited'); render(); }));
});
const viewHash = () => S.view === 'notes' ? '#/' : S.view === 'label' ? '#/label/' + encodeURIComponent(S.label) : '#/' + S.view;
function go(hash, replace) { if (location.hash === hash) return route(); if (replace) { history.replaceState(null, '', hash); route(); } else { S.pushed = hash.startsWith('#/note/'); location.hash = hash; } }
function route() {
  let [, kind = '', arg = ''] = location.hash.split('/');
  try { arg = decodeURIComponent(arg); } catch { arg = ''; }
  if (kind === 'note') { const f = S.focus; S.focus = null; if (ed?.id === arg) return; if (ed) { commit(); ed = null; } if (!S.settled) return; return openEditor(arg, f); }
  if (ed) leaveEditor();
  const view = ['due', 'archive', 'bin'].includes(kind) ? kind : kind === 'label' && arg ? 'label' : 'notes';
  if (view !== S.view || arg !== (S.label || '')) { S.sel.clear(); S.limit = 90; scrollTo(0, 0); }
  S.view = view; S.label = view === 'label' ? arg : null;
  if ($('drawer').open) $('drawer').close();
  render();
}
$('list').addEventListener('click', e => { if (e.target.closest('.open') && !e.defaultPrevented) S.pushed = true; });
addEventListener('hashchange', route);

$('openrail').addEventListener('click', () => { $('drawer').append($('rail')); $('drawer').showModal(); });
$('drawer').addEventListener('close', () => $('railhome').append($('rail')));
$('drawer').addEventListener('click', e => { if (e.target === $('drawer') || e.target.closest('a.navitem')) $('drawer').close(); });

/* ================= backup and settings ================= */
async function saveBackup() {
  try { IO.download(await IO.backup([...notes.values()].filter(n => !D.isBlank(n))), `dogear-backup-${new Date().toISOString().slice(0, 10)}.json`); ls.set('backup', Date.now()); renderNav(); toast('Backup saved to your downloads'); } catch (e) { console.error(e); toast('The backup could not be made'); }
}
async function openSettings() {
  const d = $('settings'), all = [...notes.values()].filter(n => !D.isBlank(n));
  const est = await navigator.storage?.estimate?.().catch(() => null), safe = await navigator.storage?.persisted?.().catch(() => false);
  const mb = est?.usageDetails?.indexedDB ?? est?.usage, theme = document.documentElement.dataset.theme || '';
  const setTheme = t => { t ? document.documentElement.dataset.theme = t : delete document.documentElement.dataset.theme; ls.set('theme', t || null); d.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); };
  const key = (k, t) => h('div', {}, h('dt', {}, t), h('dd', {}, k.split(' ').map(x => h('kbd', {}, x))));
  d.replaceChildren(h('div', { class: 'panelhead' }, h('h2', { id: 'settitle' }, 'Backup and settings'), h('button', { class: 'ib', 'aria-label': 'Close', onclick: () => d.close() }, icon('x'))),
    h('div', { class: 'panelbody' },
      h('section', {}, h('h3', {}, 'Your notes are in this browser'),
        h('p', {}, `${plural(all.length, 'note')}${mb ? `, ${mb < 1e6 ? 'less than 1' : 'about ' + Math.round(mb / 1e6)} MB` : ''}. They are nowhere else: clear this browser's data and they are gone. So save a backup now and then.`),
        safe && h('p', { class: 'now' }, 'The browser has promised not to clear them by itself.'),
        h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: saveBackup }, 'Save a backup'), h('button', { class: 'btn quiet', onclick: () => IO.download(IO.asText(all.filter(n => n.status !== 'binned')), 'dogear-notes.txt') }, 'Save as plain text'))),
      h('section', {}, h('h3', {}, 'Bring notes in'),
        h('p', {}, 'From Google Keep: open takeout.google.com, choose only Keep, download the zip and pick it here. A Dogear backup works too. Notes you already have are not doubled.'),
        h('button', { class: 'btn', onclick: () => { $('pickimport').value = ''; $('pickimport').click(); } }, 'Choose a file'), h('div', { id: 'result', 'aria-live': 'polite' })),
      h('section', {}, h('h3', { style: 'margin-bottom:10px' }, 'Light or dark'), h('div', { class: 'seg' }, [['', 'Same as device'], ['light', 'Light'], ['dark', 'Dark']].map(([t, n]) => h('button', { type: 'button', 'data-t': t, 'aria-pressed': String(theme === t), onclick: () => setTheme(t) }, n)))),
      h('section', {}, h('h3', { style: 'margin-bottom:8px' }, 'Keys'), h('dl', { class: 'keys' }, key('C', 'Write a note'), key('/', 'Search'), key('← ↑ ↓ →', 'Move between notes'), key('Enter', 'Open'), key('F', 'Fold the corner'), key('E', 'Archive'), key('Delete', 'Move to bin'), key('X', 'Select'), key('Ctrl Z', 'Undo the last action'), key('Alt ↑ ↓', 'Move a list item'), key('Ctrl Enter', 'Tick a list item'), key('?', 'Show this')))));
  if ($('drawer').open) $('drawer').close();
  if (!d.open) d.showModal();
}
$('opensettings').addEventListener('click', openSettings);
$('settings').addEventListener('click', e => { if (e.target === $('settings')) $('settings').close(); });
$('pickimport').addEventListener('change', e => bringIn([...e.target.files]));
async function bringIn(list) {
  if (!list.length) return;
  const say = (bad, ...k) => $('result')?.replaceChildren(h('div', { class: `result${bad ? ' bad' : ''}` }, ...k));
  say(false, 'Reading the notes');
  try {
    const r = await IO.read(list);
    const fresh = [], newer = []; let same = 0;
    for (const n of new Map(r.notes.map(n => [n.id, n])).values()) { const have = notes.get(n.id); if (!have) fresh.push(n); else if (n.edited > have.edited) newer.push(n); else same++; }
    const before = newer.map(n => notes.get(n.id)), put = [...fresh, ...newer.map(n => ({ ...n, rev: notes.get(n.id).rev + 1, crev: notes.get(n.id).crev + 1 }))];
    if (put.length) absorb(await D.insert(put, r.files));
    navigator.storage?.persist?.().catch(() => { });
    render();
    const lines = [fresh.length && `${plural(fresh.length, 'note')} added.`, newer.length && `${plural(newer.length, 'note')} replaced by a newer version.`, same && `${plural(same, 'note')} you already had.`, r.missing && `${plural(r.missing, 'attachment')} left out (missing, or not a picture).`, ...r.problems.slice(0, 4).map(p => `${p.name} ${p.why}`), r.problems.length > 4 && `${r.problems.length - 4} more files had problems.`].filter(Boolean);
    say(!put.length && r.problems.length, h('p', {}, lines.join(' ')), put.length > 0 && h('button', { class: 'link', type: 'button', onclick: async () => {
      try { await D.erase(fresh.map(n => n.id)); if (before.length) absorb(await D.insert(before.map(n => ({ ...n, rev: n.rev + 2, crev: n.crev + 2 })))); } catch (e) { return fail(e); }
      fresh.forEach(n => notes.delete(n.id)); render(); say(false, 'Taken back out. Your notes are as they were.');
    } }, 'Undo'));
  } catch (e) {
    console.error(e);
    say(true, e?.name === 'QuotaExceededError' ? 'There is not enough room in this browser for all of it. Nothing was added.' : 'That did not work, and nothing was added. Your notes are as they were.');
  }
}

/* ================= keys ================= */
addEventListener('keydown', e => {
  const typing = e.target.matches?.('input:not([type=checkbox]),textarea,select');
  if (document.querySelector('dialog[open]') || pop) return;
  if ((e.ctrlKey || e.metaKey) && !typing) { if (e.key.toLowerCase() === 'z' && !e.shiftKey && toastUndo) { e.preventDefault(); runUndo(); } if (e.key.toLowerCase() === 'a' && S.sel.size) { e.preventDefault(); visible().forEach(n => S.sel.add(n.id)); render(); } return; }
  if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
  const c = document.activeElement?.closest?.('.card'), id = c?.dataset.id, ids = S.sel.size ? [...S.sel] : id ? [id] : [];
  const k = e.key.toLowerCase(), done = () => { S.sel.clear(); };
  const map = {
    c: () => { if ($('capture').hidden) location.hash = '#/'; setTimeout(() => cap.focus()); }, '/': () => $('q').focus(), '?': openSettings,
    escape: () => { if (S.sel.size) { S.sel.clear(); render(); } else if (S.q || S.color) clearSearch(); },
    x: () => id && toggleSel(id), j: () => step(1), k: () => step(-1), arrowright: () => step(1), arrowleft: () => step(-1), arrowdown: () => step(0, 1), arrowup: () => step(0, -1),
    f: () => S.view !== 'bin' && ids.length && (done(), actions.fold(ids)),
    e: () => S.view !== 'bin' && ids.length && (done(), actions[ids.every(i => notes.get(i)?.status === 'archived') ? 'unarchive' : 'archive'](ids)),
    delete: () => ids.length && (S.view === 'bin' ? actions.erase(ids) : (done(), actions.bin(ids))),
  };
  if (!map[k]) return;
  if (k.startsWith('arrow') && !c) { if (k === 'arrowup' || k === 'arrowdown') return; }
  e.preventDefault(); map[k]();
});
function step(d, v) {
  const els = [...document.querySelectorAll('.card')], cur = document.activeElement?.closest?.('.card'); if (!els.length) return;
  let to = cur ? els[els.indexOf(cur) + d] : els[0];
  if (v && cur) { const a = cur.getBoundingClientRect(), mid = a.x + a.width / 2; to = els.map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => e !== cur && (v > 0 ? r.top > a.top + 8 && r.bottom > a.bottom : r.top < a.top - 8)).sort((x, y) => (Math.abs(x[1].x + x[1].width / 2 - mid) * 3 + Math.abs(x[1].top - a.top)) - (Math.abs(y[1].x + y[1].width / 2 - mid) * 3 + Math.abs(y[1].top - a.top)))[0]?.[0]; }
  to?.querySelector('.open').focus();
}

/* ================= reminders ================= */
async function ring() {
  const now = Date.now(), hot = live().filter(n => n.due && n.due <= now && n.due > now - 36e5);
  let rung; try { rung = JSON.parse(ls.get('rung') || '{}'); } catch { rung = {}; }
  const fresh = hot.filter(n => rung[n.id] !== n.due);
  if (!fresh.length) return;
  ls.set('rung', JSON.stringify(Object.fromEntries(hot.map(n => [n.id, n.due]))));
  render(); toast(fresh.length === 1 ? `Now: ${nameOf(fresh[0])}` : `${fresh.length} reminders are due`);
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => null);
  for (const n of fresh) { const o = { body: n.title ? n.text.slice(0, 140) : '', tag: n.id, icon: '../icon-192.png' }; try { reg ? await reg.showNotification(nameOf(n), o) : new Notification(nameOf(n), o); } catch { /* the message on screen is enough */ } }
}

/* ================= start ================= */
/* If the tab closes before a save finishes, the text is parked here and put back on the next start. */
function park() { if (ed?.dirty) { ls.set('rescue', JSON.stringify({ id: ed.id, base: ed.base, draft: ed.draft })); commit(); } }
addEventListener('pagehide', park);
document.addEventListener('visibilitychange', () => { if (document.hidden) park(); else if (S.settled) { render(); ring(); } });
async function rescue() {
  let r; try { r = JSON.parse(ls.get('rescue')); } catch { r = null; } ls.set('rescue', null);
  if (!r?.id || !r.draft) return;
  const n = notes.get(r.id); if (n && n.crev === r.base) absorb(await D.update([r.id], () => ({ ...pickKeys(D.normalize(r.draft), ['title', 'text', 'items']), edited: Date.now(), sample: false })));
}
async function seed() {
  if (await D.meta('seeded')) return;
  await D.meta('seeded', true);
  if ([...notes.values()].some(n => n.id.startsWith('keep-'))) return;
  const files = new Map(), list = window.dogearSamples();
  for (const n of list) if (n.shelf) try { const b = await (await fetch('shelf.png')).blob(); const p = await IO.shrink(b); files.set('sample-shelf', p.blob); n.images = [{ id: 'sample-shelf', w: p.w, h: p.h }]; } catch { /* opened as a file: the note works without its picture */ }
  absorb(await D.insert(list, files));
}
(async () => {
  const slow = setTimeout(() => $('list').replaceChildren(h('p', { class: 'empty' }, 'Opening your notes')), 400);
  const r = await D.open();
  try { await D.tidy(); } catch (e) { console.error(e); }
  try { absorb(await D.all()); await rescue(); await seed(); } catch (e) { fail(e); }
  clearTimeout(slow); S.settled = true;
  if (!r.ok) $('alert').replaceChildren(h('div', { class: 'notice' }, h('p', {}, h('strong', {}, 'This browser is not letting Dogear save. '), 'Notes you write now are gone when you close this tab. It often happens in a private window.')));
  cap.value = ls.get('draft') || ''; capState(); route();
  D.onChange(async ids => { try { const got = await D.get(ids); ids.forEach(i => notes.delete(i)); absorb(got); if (ed) refreshEditor(); render(); } catch (e) { console.error(e); } });
  document.fonts?.ready.then(measure);
  let w = 0; new ResizeObserver(([x]) => { if (Math.abs(x.contentRect.width - w) > 1) { w = x.contentRect.width; measure(); } }).observe($('list'));
  new IntersectionObserver(([x]) => { if (x.isIntersecting && $('more').textContent) { S.limit += 90; render(); } }, { rootMargin: '800px' }).observe($('more'));
  setInterval(ring, 20000); ring();
  if (location.protocol.startsWith('http') && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('Offline use is not available', e));
})();
})();
