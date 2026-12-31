// The small panels that open from a button: colour, labels, reminder, names.
import { h, icon, pop } from './dom.js';
import { store, put, uid, COLOURS } from './store.js';
import { norm } from './lines.js';

export const COLOUR_NAMES = { '': 'No colour', clay: 'Clay', sand: 'Sand', amber: 'Amber', lime: 'Lime', mint: 'Mint', sky: 'Sky', violet: 'Violet', grey: 'Grey' };
export const byName = kind => [...store[kind].values()].sort((a, b) => a.name.localeCompare(b.name));
const find = (kind, name) => byName(kind).find(x => norm(x.name) === norm(name));

export async function addNamed(kind, name) {
  name = name.trim().replace(/\s*:$/, '').slice(0, 40);
  if (!name) return null;
  const have = find(kind, name);
  if (have) return have;
  const it = { id: uid(), name, created: Date.now() };
  await put(kind, it);
  return it;
}

export function colourPanel(anchor, now, pick) {
  const el = pop(anchor, h('div.swatches', null, COLOURS.map(c => h('button', {
    type: 'button', 'data-color': c, 'aria-label': COLOUR_NAMES[c], title: COLOUR_NAMES[c], 'aria-pressed': String(c === now), autofocus: c === now,
    onclick: () => { el.hidePopover(); pick(c); },
  }, c === now ? icon('check') : null))), { label: 'Colour' });
}

/** state(id) -> true, false or null (some of several notes) */
export function labelPanel(anchor, state, toggle) {
  const list = h('div.checks');
  const input = h('input', { type: 'text', placeholder: 'Find or add a label', 'aria-label': 'Find or add a label', maxLength: 40, autofocus: true, enterKeyHint: 'done' });
  const draw = () => {
    const q = input.value.trim(), all = byName('labels').filter(l => norm(l.name).includes(norm(q)));
    list.replaceChildren(...all.map(l => {
      const box = h('input', { type: 'checkbox', checked: state(l.id) === true, onchange: () => toggle(l.id, box.checked) });
      box.indeterminate = state(l.id) === null;
      return h('label', null, box, h('span', null, l.name));
    }), ...(q && !find('labels', q) ? [h('button.mi', { type: 'button', onclick: make }, icon('plus'), h('span', null, `Add “${q}”`))] : []));
    if (!all.length && !q) list.append(h('p.hint', null, 'No labels yet. Type a word and press Enter.'));
  };
  const make = async () => { const l = await addNamed('labels', input.value); if (l) { toggle(l.id, true); input.value = ''; draw(); input.focus(); } };
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); make(); } });
  draw();
  pop(anchor, [input, list], { label: 'Labels' });
}

export function namePanel(anchor, line, pick) {
  const what = line.trim() ? `“${line.trim().slice(0, 40)}${line.trim().length > 40 ? '…' : ''}” is for` : 'This line is for';
  const list = h('div');
  const input = h('input', { type: 'text', placeholder: 'Person or place', 'aria-label': 'Find or add a person or place', maxLength: 30, autofocus: true, enterKeyHint: 'done' });
  const choose = n => { el.hidePopover(); pick(n); };
  const draw = () => {
    const q = input.value.trim();
    list.replaceChildren(...byName('names').filter(n => norm(n.name).includes(norm(q))).map(n => h('button.mi', { type: 'button', onclick: () => choose(n) }, icon('user-round'), h('span', null, n.name))),
      ...(q && !find('names', q) ? [h('button.mi', { type: 'button', onclick: make }, icon('plus'), h('span', null, `Add “${q}”`))] : []));
  };
  const make = async () => { const n = await addNamed('names', input.value); if (n) choose(n); };
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const one = find('names', input.value); one ? choose(one) : make(); } });
  draw();
  const el = pop(anchor, [h('p.pop-title', null, what), input, list], { label: what });
}

// ---- reminders ----
const at = (days, hour) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d; };
const local = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
export function when(ts) {
  const d = new Date(ts), days = Math.round((new Date(ts).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const day = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : days === -1 ? 'Yesterday'
    : d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: Math.abs(days) < 300 ? undefined : 'numeric' });
  return `${day}, ${time}`;
}
export const REPEATS = { '': 'Does not repeat', day: 'Every day', week: 'Every week', month: 'Every month', year: 'Every year' };
export function nextTime({ at: ts, repeat }) {
  if (!repeat) return null;
  const first = new Date(ts);
  for (let i = 1; i < 5000; i++) {                       // counted from the first date, so the 31st comes back after February
    const d = new Date(first);
    if (repeat === 'day') d.setDate(d.getDate() + i);
    if (repeat === 'week') d.setDate(d.getDate() + 7 * i);
    if (repeat === 'month' || repeat === 'year') { const m = first.getMonth() + (repeat === 'month' ? i : 12 * i); d.setMonth(m); if (d.getMonth() !== m % 12) d.setDate(0); }
    if (d > new Date()) return +d;
  }
  return null;
}

export function remindPanel(anchor, now, set) {
  const pick = (d, repeat = '') => {
    el.hidePopover();
    set(d ? { at: +d, repeat } : null);
    if (d && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  };
  const monday = (8 - new Date().getDay()) % 7 || 7, hour = new Date().getHours();
  const quick = [hour < 17 && ['This evening', at(0, 18)], ['Tomorrow morning', at(1, 9)], monday > 1 && ['Monday morning', at(monday, 9)]].filter(Boolean);
  const date = h('input', { type: 'datetime-local', value: local(now ? new Date(now.at) : at(1, 9)), required: true });
  const repeat = h('select', null, Object.entries(REPEATS).map(([v, t]) => h('option', { value: v, selected: v === (now?.repeat || '') }, t)));
  const el = pop(anchor, [
    h('p.pop-title', null, 'Bring it back'),
    quick.map(([t, d]) => h('button.mi', { type: 'button', onclick: () => pick(d) }, icon('bell'), h('span', null, t), h('kbd.when-is', null, d.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })))),
    h('hr'),
    h('form.when', { onsubmit: e => { e.preventDefault(); const d = new Date(date.value); if (!isNaN(d)) pick(d, repeat.value); } },
      h('label', null, 'Date and time', date), h('label', null, 'Repeat', repeat),
      h('div.row', null, h('button.btn.main', null, now ? 'Change' : 'Set reminder'), now && h('button.btn', { type: 'button', onclick: () => pick(null) }, 'Remove'))),
    h('p.hint', null, 'You see it here, and as a notice while the app is open. For an alarm on your phone, add it to your calendar from the ⋮ menu.'),
  ], { label: 'Reminder' });
}
export function calendarFile(note, title, text) {
  const z = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, ''), esc = s => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  // folded by code point: a line may hold 75 bytes
  const fold = s => { const out = []; let line = '', n = 0; for (const c of s) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out.push(line); line = ' '; n = 1; } line += c; n += b; } return [...out, line].join('\r\n'); };
  const f = { day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY', year: 'YEARLY' }[note.remind.repeat];
  return new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Oh and//notes//EN', 'BEGIN:VEVENT', `UID:${note.id}@oh-and`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(note.remind.at)}`, 'DURATION:PT15M',
    f && `RRULE:FREQ=${f}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(text)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${esc(title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar' });
}
