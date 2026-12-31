// One editor, in two places: the field on top of the page and the dialog for an open note.
import { h, icon, iconButton, field, menu, say, toast } from './dom.js';
import { store, put, draft, uid, isEmpty, clean, blobOf } from './store.js';
import { leadOf, newName, waitingLines, plain } from './lines.js';
import { colourPanel, labelPanel, remindPanel, namePanel, addNamed, byName, when, REPEATS } from './panels.js';

const BULLET = /^(\s*)([-*•]|\d+[.)])\s+(✓\s*)?(.*)$/u;
const bare = s => s.replace(/^\s*(?:[-*•]|\[[ x]?\]|☐|☑)\s+/i, '');
const shape = n => ({ title: n.title, kind: n.kind, text: n.text, items: n.items.map(i => ({ ...i })) });

export async function toPicture(blob) {
  const b = await createImageBitmap(blob), k = Math.min(1, 1800 / Math.max(b.width, b.height));
  const w = Math.round(b.width * k), ht = Math.round(b.height * k);
  if (k === 1 && blob.size < 1.5e6) return stored(blob, w, ht);
  const c = Object.assign(document.createElement('canvas'), { width: w, height: ht });
  c.getContext('2d').drawImage(b, 0, 0, w, ht);
  const small = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85));
  return stored(small || blob, w, ht);
}
// bytes, not a Blob: Safari cannot keep a Blob in a private window
const stored = async (blob, w, h) => ({ id: uid(), buf: await blob.arrayBuffer(), type: blob.type, w, h });
const urls = new Map();
export const pictureUrl = p => { if (!urls.has(p.id)) urls.set(p.id, p.url || URL.createObjectURL(blobOf(p))); return urls.get(p.id); };

export function createEditor(first, { inline = false, close, more, fresh = false } = {}) {
  let n = first, isNew = fresh, timer = 0, dirty = false, lastRow = null, lastArea = null;
  const names = () => byName('names');
  const el = h('section.ed', { 'aria-label': fresh ? 'New note' : 'Note' });

  // ---- history: one for text, ticks, moves, lists ----
  let hist = [{ s: shape(n) }], pos = 0, lastAt = 0, lastWhat = '';
  const caret = () => { const a = document.activeElement; return el.contains(a) && a.tagName === 'TEXTAREA' ? { part: a.dataset.part, at: a.selectionStart } : null; };
  function record(what) {
    const now = Date.now(), join = what === lastWhat && what.startsWith('type') && now - lastAt < 700 && pos === hist.length - 1 && pos > 0;
    if (join) hist[pos] = { s: shape(n), c: caret() };
    else { hist.length = pos + 1; hist.push({ s: shape(n), c: caret() }); if (hist.length > 300) hist.shift(); pos = hist.length - 1; }
    lastAt = now; lastWhat = what;
  }
  function travel(step) {
    if (!hist[pos + step]) return;
    const from = hist[pos]; pos += step; lastWhat = '';
    const s = hist[pos].s;
    n = { ...n, ...shape(s) }; touch(); draw();
    const c = hist[pos].c || from.c, a = c && el.querySelector(`[data-part="${CSS.escape(c.part)}"]`);
    if (a) { a.focus(); a.setSelectionRange(c.at, c.at); } else focus();
  }

  // ---- saving ----
  function touch() {
    n = { ...n, edited: Date.now() };
    dirty = true; draft(n);
    clearTimeout(timer); timer = setTimeout(flush, 350);
    state();
  }
  async function flush() {
    clearTimeout(timer);
    if (!dirty) return;
    dirty = false;
    if (isNew && isEmpty(n)) return;
    isNew = false;
    await put('notes', n);
  }
  const change = (what, patch) => { n = { ...n, ...patch }; record(what); touch(); };
  const set = patch => { n = { ...n, ...patch }; touch(); bar(); meta(); };   // colour, pin, labels: not in the text history

  // ---- parts ----
  const pics = h('div.ed-pics'), body = h('div.ed-body'), offer = h('div.ed-offer'), chips = h('div.chips'), tools = h('div.ed-tools', { role: 'toolbar', 'aria-label': 'Note tools' });
  const title = field({ names, title: true, value: n.title, placeholder: 'Title', 'aria-label': 'Title', 'data-part': 'title', enterKeyHint: 'next',
    oninput: () => { title.set(title.area.value.replace(/\n/g, ' ')); change('type title', { title: title.area.value }); },
    onkeydown: e => { if ((e.key === 'Enter' && !e.isComposing) || (e.key === 'ArrowDown' && title.area.selectionEnd === title.area.value.length)) { e.preventDefault(); firstField()?.focus(); } } });
  title.classList.add('ed-title');
  const file = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: () => { addPictures([...file.files]); file.value = ''; } });
  const firstField = () => body.querySelector('textarea');

  async function addPictures(files) {
    const list = files.filter(f => f.type.startsWith('image/'));
    let bad = files.length - list.length;
    for (const f of list) try { set({ pics: [...n.pics, await toPicture(f)] }); drawPics(); } catch { bad++; }
    if (bad) toast(`${bad === 1 ? 'One file is' : bad + ' files are'} not a picture this browser can show.`);
    focus(); await flush();
  }
  function drawPics() {
    pics.replaceChildren(...n.pics.map(p => h('figure', null, h('img', { src: pictureUrl(p), alt: 'Picture in this note', width: p.w, height: p.h }),
      iconButton('x', 'Remove picture', () => { const was = n.pics; set({ pics: was.filter(x => x !== p) }); drawPics(); toast('Picture removed.', () => { set({ pics: was }); drawPics(); flush(); }); }))));
  }

  // ---- plain text ----
  function textBody() {
    const f = field({ names, value: n.text, placeholder: inline ? 'Write a note, or “Mum: return the ladder”' : 'Write a note', 'aria-label': 'Note', 'data-part': 'text',
      oninput: e => onText(e), onkeydown: textKeys, onpaste: paste, onclick: state, onkeyup: state });
    f.classList.add('ed-text');
    return f;
  }
  const lineAt = (v, at) => { const from = v.lastIndexOf('\n', at - 1) + 1, end = v.indexOf('\n', at); return { from, to: end < 0 ? v.length : end }; };
  function onText(e) {
    const a = e.target, v = a.value, at = a.selectionStart;
    change('type text', { text: v });
    if (e.inputType !== 'insertText') return;
    const { from } = lineAt(v, at), typed = v.slice(from, at);
    if (/^\[[ x]?\] $/i.test(typed)) {
      a.setRangeText('', from, at, 'end'); n = { ...n, text: a.value };
      toList(a.value.slice(0, from).split('\n').length - 1);
    } else if (typed === '- ' || typed === '* ') {
      a.setRangeText('• ', from, at, 'end'); body.firstChild.paint(); change('bullet', { text: a.value });
    }
  }
  function textKeys(e) {
    const a = e.target;
    if (e.key === 'Enter' && !e.isComposing && !e.shiftKey && !e.ctrlKey && !e.metaKey && a.selectionStart === a.selectionEnd) {
      const { from, to } = lineAt(a.value, a.selectionStart), m = a.value.slice(from, to).match(BULLET);
      if (!m || a.selectionStart < from + m[1].length + m[2].length) return;
      e.preventDefault();
      if (!m[4]) a.setRangeText('', from, to, 'end');
      else a.setRangeText(`\n${m[1]}${/\d/.test(m[2]) ? parseInt(m[2]) + 1 + m[2].slice(-1) : m[2]} `, a.selectionStart, a.selectionEnd, 'end');
      body.firstChild.paint(); change('enter', { text: a.value });
    } else if (e.key === 'Backspace' && a.selectionStart === a.selectionEnd) {
      const { from } = lineAt(a.value, a.selectionStart), before = a.value.slice(from, a.selectionStart);
      if (!/^\s*([-*•]|\d+[.)])\s$/.test(before)) return;
      e.preventDefault();
      a.setRangeText('', from, a.selectionStart, 'end'); body.firstChild.paint(); change('bullet', { text: a.value });
    } else if (e.key === 'ArrowUp' && a.selectionStart === 0) title.area.focus();
  }
  function paste(e) {
    const files = [...e.clipboardData.files];
    if (files.length) { e.preventDefault(); return addPictures(files); }
    const html = e.clipboardData.getData('text/html');
    if (!/<li[\s>]/i.test(html)) return;
    e.preventDefault();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
    doc.querySelectorAll('li').forEach(li => { const o = li.parentElement?.tagName === 'OL'; li.prepend(o ? `${[...li.parentElement.children].indexOf(li) + 1}. ` : '• '); li.append('\n'); });
    doc.querySelectorAll('p, div, h1, h2, h3, h4').forEach(p => p.append('\n'));
    const text = doc.body.textContent.replace(/[ \t]*\n\s*/g, '\n').trim(), a = e.target;
    a.setRangeText(text, a.selectionStart, a.selectionEnd, 'end');
    body.firstChild.paint(); change('paste', { text: a.value });
  }
  function bullets() {
    if (n.kind === 'list') toText('• ');
    else {
      const a = firstField(), from = lineAt(a.value, a.selectionStart).from, to = lineAt(a.value, a.selectionEnd).to, part = a.value.slice(from, to).split('\n');
      const off = part.every(l => /^\s*•\s/.test(l));
      a.setRangeText(part.map(l => off ? l.replace(/^\s*•\s/, '') : '• ' + bare(l)).join('\n'), from, to, 'end');
      a.focus(); body.firstChild.paint(); change('bullet', { text: a.value });
    }
  }

  // ---- tick list ----
  function toList(row = 0) {
    const lines = n.text.split('\n'), items = lines.map(l => { const said = /^\s*(?:[-*•]\s+)?✓\s*/u.test(l); return { id: uid(), text: bare(l).replace(/^✓\s*/u, ''), done: said }; });
    const at = items[row]?.id, kept = items.filter(i => i.text || i.id === at);
    change('list', { kind: 'list', items: kept.length ? kept : [{ id: uid(), text: '', done: false }], text: '' });
    draw(); focusRow(at || n.items[0].id, true);
  }
  function toText(mark = '') {
    change('list', { kind: 'text', text: n.items.filter(i => i.text).map(i => mark + (i.done ? '✓ ' : '') + i.text).join('\n'), items: [] });
    draw(); firstField().focus();
  }
  const focusRow = (id, end) => { const a = body.querySelector(`[data-part="${CSS.escape(id)}"]`); if (a) { a.focus(); const p = end ? a.value.length : 0; a.setSelectionRange(p, p); } };
  const setItems = (what, items) => change(what, { items });
  function rowOf(it) {
    const f = field({ names, value: it.text, placeholder: 'List item', 'aria-label': 'List item', 'data-part': it.id, enterKeyHint: 'next',
      oninput: () => setItems('type ' + it.id, n.items.map(x => x.id === it.id ? { ...x, text: f.area.value } : x)),
      onkeydown: e => rowKeys(e, it.id, f.area), onfocus: () => { lastRow = it.id; state(); }, onclick: state,
      onpaste: e => {
        const files = [...e.clipboardData.files];
        if (files.length) { e.preventDefault(); return addPictures(files); }
        const lines = e.clipboardData.getData('text/plain').split(/\r?\n/).map(bare).filter(l => l.trim());
        if (lines.length < 2) return;
        e.preventDefault();
        const i = n.items.findIndex(x => x.id === it.id), a = f.area, more = lines.slice(1).map(text => ({ id: uid(), text, done: false }));
        const head = a.value.slice(0, a.selectionStart) + lines[0], tail = a.value.slice(a.selectionEnd);
        more.at(-1).text += tail;
        setItems('paste', [...n.items.slice(0, i), { ...n.items[i], text: head }, ...more, ...n.items.slice(i + 1)]);
        draw(); focusRow(more.at(-1).id, true);
      } });
    const tick = h('input', { type: 'checkbox', checked: it.done, 'aria-label': `Tick “${it.text || 'empty item'}”`, onchange: () => {
      setItems('tick', n.items.map(x => x.id === it.id ? { ...x, done: tick.checked } : x)); draw();
      body.querySelector('.ed-row input[type=checkbox]')?.focus({ preventScroll: true });
    } });
    const grip = iconButton('grip-vertical', 'Move or remove', () => { if (!grip.moved) menu(grip, [
      { icon: 'arrow-up', name: 'Move up', key: 'Alt ↑', run: () => move(it.id, -1) }, { icon: 'arrow-down', name: 'Move down', key: 'Alt ↓', run: () => move(it.id, 1) }, '-',
      { icon: 'x', name: 'Remove item', run: () => drop(it.id) }], 'List item'); grip.moved = false; });
    grip.classList.add('grip');
    grip.addEventListener('pointerdown', e => dragRow(e, it.id, grip));
    return h('div.ed-row' + (it.done ? '.done' : ''), { 'data-row': it.id }, grip, h('label.tick', null, tick), f, iconButton('x', 'Remove item', () => drop(it.id)));
  }
  function drop(id) {
    const open = n.items.filter(i => !i.done), i = open.findIndex(x => x.id === id), next = open[i + 1] || open[i - 1];
    setItems('remove', n.items.filter(x => x.id !== id)); draw();
    next ? focusRow(next.id, true) : body.querySelector('.ed-add')?.focus();
  }
  function move(id, by) {
    const open = n.items.filter(i => !i.done), i = open.findIndex(x => x.id === id), j = i + by;
    if (i < 0 || !open[j]) return;
    [open[i], open[j]] = [open[j], open[i]];
    setItems('move', [...open, ...n.items.filter(x => x.done)]); draw(); focusRow(id, true);
    say(`Moved to ${j + 1} of ${open.length}`);
  }
  function dragRow(e, id, grip) {
    if (e.button) return;
    const row = grip.closest('.ed-row'), y0 = e.clientY; let on = false;
    grip.setPointerCapture(e.pointerId);
    const step = ev => {
      if (!on && Math.abs(ev.clientY - y0) < 5) return;
      on = true; grip.moved = true; row.classList.add('drag');
      const over = [...body.querySelectorAll('.ed-rows .ed-row')].find(r => { const b = r.getBoundingClientRect(); return r !== row && ev.clientY > b.top && ev.clientY < b.bottom; });
      if (!over) return;
      const b = over.getBoundingClientRect(), down = row.compareDocumentPosition(over) & 4;
      if (down ? ev.clientY > b.top + b.height / 2 : ev.clientY < b.top + b.height / 2) down ? row.before(over) : row.after(over);   // the held row stays in place in the document, else the pointer is lost
    };
    const end = () => {
      grip.removeEventListener('pointermove', step); row.classList.remove('drag');
      if (!on) return;
      const order = [...body.querySelectorAll('.ed-rows .ed-row')].map(r => r.dataset.row);
      setItems('move', [...order.map(k => n.items.find(i => i.id === k)), ...n.items.filter(i => i.done)]);
      setTimeout(() => { grip.moved = false; });
    };
    grip.addEventListener('pointermove', step);
    grip.addEventListener('pointerup', end, { once: true }); grip.addEventListener('pointercancel', end, { once: true });
  }
  function rowKeys(e, id, a) {
    if (e.isComposing) return;
    const all = [...body.querySelectorAll('textarea')], i = n.items.findIndex(x => x.id === id), k = all.indexOf(a);
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); move(id, e.key === 'ArrowUp' ? -1 : 1); }
    else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (!a.value.trim()) { if (n.items.length > 1) { setItems('remove', n.items.filter(x => x.id !== id)); draw(); } return tools.querySelector('.finish')?.focus(); }
      const it = { id: uid(), text: a.value.slice(a.selectionEnd), done: false };
      setItems('enter', [...n.items.slice(0, i), { ...n.items[i], text: a.value.slice(0, a.selectionStart) }, it, ...n.items.slice(i + 1)]);
      draw(); focusRow(it.id);
    } else if (e.key === 'Backspace' && a.selectionStart === 0 && a.selectionEnd === 0) {
      const prev = all[k - 1]; e.preventDefault();
      if (!prev) return n.items.length === 1 ? toText() : undefined;
      const pid = prev.dataset.part, at = prev.value.length;
      setItems('join', n.items.filter(x => x.id !== id).map(x => x.id === pid ? { ...x, text: x.text + a.value } : x)); draw(); focusRow(pid);
      const p = body.querySelector(`[data-part="${CSS.escape(pid)}"]`); p.setSelectionRange(at, at);
    } else if (e.key === 'ArrowUp' && a.selectionStart === 0) { e.preventDefault(); (all[k - 1] || title.area).focus(); }
    else if (e.key === 'ArrowDown' && a.selectionEnd === a.value.length && all[k + 1]) { e.preventDefault(); all[k + 1].focus(); }
  }
  let showDone = true;
  function listBody() {
    const open = n.items.filter(i => !i.done), done = n.items.filter(i => i.done);
    return [h('div.ed-rows', null, open.map(rowOf)),
      h('button.ed-add', { type: 'button', onclick: () => { const it = { id: uid(), text: '', done: false }; setItems('enter', [...open, it, ...done]); draw(); focusRow(it.id); } }, icon('plus'), 'Add item'),
      done.length ? h('details.ed-done', { open: showDone, ontoggle: e => { showDone = e.target.open; } }, h('summary', null, `${done.length} ticked`), done.map(rowOf)) : null].filter(Boolean);
  }

  // ---- who is this line for? ----
  function current() {
    if (n.kind === 'list') return n.items.find(i => i.id === lastRow)?.text ?? '';
    const a = firstField(); if (!a) return '';
    const { from, to } = lineAt(a.value, a.selectionStart); return a.value.slice(from, to);
  }
  function state() {
    el.classList.toggle('empty', isEmpty(n) && !n.color && !n.remind && !n.labels.length && !n.pinned);
    const who = newName(current(), names());
    if (offer.dataset.who === (who || '')) return waits();
    offer.dataset.who = who || '';
    offer.replaceChildren(...(who ? [h('button.offer', { type: 'button', onclick: async () => { await addNamed('names', who); repaint(); offer.dataset.who = ''; offer.replaceChildren(); (lastArea || firstField())?.focus(); say(`This line waits for ${who}`); } }, icon('plus'), h('span', null, 'Keep this line for ', h('b', null, who)))] : []));
    waits();
  }
  const repaint = () => { el.querySelectorAll('.hl').forEach(f => f.paint()); waits(); };
  const waiting = h('p.ed-waits');
  function waits() {
    const l = [...new Set(waitingLines(n, names()).filter(x => !x.said).map(x => x.who))].map(id => store.names.get(id)?.name).filter(Boolean);
    waiting.textContent = l.length ? `Waiting for ${l.join(', ')}` : '';
  }
  function forName(name) {
    const put1 = raw => { const m = raw.match(/^(\s*(?:[-*•]\s+|\d+[.)]\s+)?(?:✓\s*)?)(.*)$/u), l = leadOf(raw, names()); return l?.known ? raw.slice(0, l.from) + name.name + ':' + raw.slice(l.to) : `${m[1]}${name.name}: ${m[2]}`; };
    if (n.kind === 'list') {
      const id = n.items.some(i => i.id === lastRow) ? lastRow : (n.items.find(i => !i.done) || n.items[0])?.id;
      setItems('name', n.items.map(i => i.id === id ? { ...i, text: put1(i.text) } : i)); draw(); focusRow(id, true);
    } else {
      const a = firstField(), { from, to } = lineAt(a.value, a.selectionStart), line = put1(a.value.slice(from, to));
      a.setRangeText(line, from, to, 'end'); a.focus(); body.firstChild.paint(); change('name', { text: a.value });
    }
    repaint();
  }

  // ---- chips and tools ----
  function meta() {
    chips.replaceChildren(
      n.remind ? h('button.chip', { type: 'button', onclick: e => remindPanel(e.currentTarget, n.remind, r => set({ remind: r })), 'aria-label': `Reminder ${when(n.remind.at)}, change` }, icon('bell'), when(n.remind.at), n.remind.repeat ? `, ${REPEATS[n.remind.repeat].toLowerCase()}` : '') : '',
      ...n.labels.map(id => store.labels.get(id)).filter(Boolean).map(l => h('span.chip', null, l.name, h('button', { type: 'button', 'aria-label': `Remove label ${l.name}`, onclick: () => set({ labels: n.labels.filter(x => x !== l.id) }) }, icon('x')))),
    );
    el.dataset.color = n.color;
    const d = el.closest('dialog'); if (d) d.dataset.color = n.color;
  }
  const toolList = () => [
    { icon: 'list-checks', name: n.kind === 'list' ? 'Turn into plain text' : 'Tick list', on: n.kind === 'list', run: () => n.kind === 'list' ? toText() : toList(), always: true },
    { icon: 'list', name: 'Bulleted list', run: bullets },
    { icon: 'image', name: 'Add picture', run: () => file.click(), always: true },
    { icon: 'user-round', name: 'Who is this line for?', run: a => namePanel(a, current() || (n.kind === 'list' ? n.items.find(i => !i.done)?.text || '' : ''), forName), always: true },
    { icon: 'bell', name: 'Reminder', on: !!n.remind, run: a => remindPanel(a, n.remind, r => set({ remind: r, archived: false })) },
    { icon: 'tag', name: 'Labels', run: a => labelPanel(a, id => n.labels.includes(id), (id, on) => set({ labels: on ? [...new Set([...n.labels, id])] : n.labels.filter(x => x !== id) })) },
    { icon: 'palette', name: 'Colour', run: a => colourPanel(a, n.color, c => set({ color: c })) },
    { icon: 'pin', name: n.pinned ? 'Unpin' : 'Pin', on: n.pinned, run: () => set({ pinned: !n.pinned, archived: false }) },
  ];
  function bar() {
    const list = toolList();
    const ib = t => { const b = iconButton(t.icon, t.name, () => t.run(b), { 'aria-pressed': t.on === undefined ? undefined : String(!!t.on) }); if (!t.always) b.classList.add('wide'); return b; };
    const dots = iconButton('ellipsis-vertical', 'More', () => {
      const narrow = matchMedia('(max-width: 599px)').matches;
      menu(dots, [...(narrow ? [...list.filter(t => !t.always).map(t => ({ ...t, on: undefined, run: () => t.run(dots) })), { icon: 'redo-2', name: 'Redo', run: () => travel(1) }, '-'] : []), ...(isEmpty(n) ? [] : more(api))], 'More');
    });
    const kids = [...list.map(ib), iconButton('undo-2', 'Undo', () => travel(-1), { key: 'Ctrl Z' }), Object.assign(iconButton('redo-2', 'Redo', () => travel(1), { key: 'Ctrl Y' })), dots, h('button.btn.finish', { type: 'button', onclick: () => close(), title: 'Done (Esc)' }, 'Done')];
    kids[list.length + 1].classList.add('wide');
    const at = [...tools.children].indexOf(document.activeElement);
    tools.replaceChildren(...kids);
    if (at >= 0) kids[at]?.focus();
  }
  function draw() {
    title.set(n.title); drawPics();
    body.replaceChildren(...(n.kind === 'list' ? listBody() : [textBody()]));
    meta(); bar(); state();
  }
  const focus = () => { const a = n.kind === 'list' ? body.querySelector('.ed-rows textarea') : firstField(); a?.focus(); if (a) a.setSelectionRange(a.value.length, a.value.length); };

  el.append(pics, title, body, offer, waiting, chips, tools, file);
  el.addEventListener('focusin', e => { if (e.target.tagName === 'TEXTAREA') lastArea = e.target; });
  el.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && !e.altKey && (k === 'z' || k === 'y')) { e.preventDefault(); e.stopPropagation(); travel(k === 'y' || e.shiftKey ? 1 : -1); }
    else if (mod && e.key === 'Enter') { e.preventDefault(); close(true); }
  });
  el.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  el.addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); addPictures([...e.dataTransfer.files]); } });

  const api = {
    el, focus, flush, set, get note() { return n; }, get isNew() { return isNew; }, text: () => plain(n), addPictures, toList: () => toList(), pickPicture: () => file.click(),
    /** The note changed outside this editor (other tab, undo). Own unsaved typing wins. */
    refresh() {
      const now = store.notes.get(n.id);
      if (!now || dirty || now === n || JSON.stringify([now, now.pics.length]) === JSON.stringify([n, n.pics.length])) { if (!dirty) { repaint(); meta(); } return; }
      const c = caret(); n = clean(now); hist = [{ s: shape(n) }]; pos = 0; draw();
      const a = c && el.querySelector(`[data-part="${CSS.escape(c.part)}"]`); if (a) { a.focus(); a.setSelectionRange(c.at, c.at); }
    },
  };
  draw();
  return api;
}
