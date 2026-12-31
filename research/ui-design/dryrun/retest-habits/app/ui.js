// The visible parts, as strings of HTML. The app and the landing page both use these.
import * as c from './core.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (x) => `&#${x.charCodeAt(0)};`);
const say = (options) => { const f = new Intl.DateTimeFormat('en-GB', options); return (day) => f.format(c.date(day)); };
export const longDay = say({ weekday: 'long', day: 'numeric', month: 'long' });
export const shortDay = say({ day: 'numeric', month: 'short', year: 'numeric' });
export const monthName = say({ month: 'long', year: 'numeric' });
export const weekdayName = say({ weekday: 'long' });
const WORDS = ['Nothing', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const nth = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.6 4.8L19 7"/></svg>';

/** Changes el so that it looks like html, and keeps every element that is still there: focus and transitions live on. */
export function patch(el, html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  children(el, t.content);
}
function children(old, now) {
  const named = new Map([...old.children].filter((x) => x.dataset.key).map((x) => [x.dataset.key, x]));
  let at = old.firstChild;
  for (const n of [...now.childNodes]) {
    const key = n.dataset?.key;
    const o = key ? named.get(key) : at;
    if (!o || o.nodeName !== n.nodeName || o.dataset?.key !== key) { old.insertBefore(n, at); continue; }
    if (o === at) at = at.nextSibling; else old.insertBefore(o, at);
    if (o.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; continue; }
    for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
    for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
    children(o, n);
  }
  while (at) { const next = at.nextSibling; at.remove(); at = next; }
}

/** Text that says something new after change() comes in from below, or from above if its number fell. */
export function rolls(box, arrive, change) {
  const all = () => new Map([...box.querySelectorAll('[data-roll]:not([inert] *)')].map((el) => [`${el.closest('[data-key]')?.dataset.key} ${el.dataset.roll}`, el]));
  const was = new Map([...all()].map(([key, el]) => [key, el.textContent]));
  change();
  for (const [key, el] of all()) if (was.has(key) && was.get(key) !== el.textContent) arrive(el, 0, parseInt(el.textContent, 10) < parseInt(was.get(key), 10) ? -.5 : .5, '--short');
}

export function often(h) {
  if (h.every === 'week') return h.times === 1 ? 'Once a week' : `${h.times} times a week`;
  if (h.every === 'daily' || h.days.length === 7) return 'Every day';
  const days = [...h.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  if (days.join() === '1,2,3,4,5') return 'Monday to Friday';
  if (days.join() === '6,0') return 'Weekends';
  return days.length === 1 ? weekdayName(c.shift('2026-02-01', days[0])) + 's' : days.map((d) => NAMES[d]).join(', ');
}
const STATE = { done: 'done', part: 'started', off: 'day off', rest: 'not planned', open: 'not done' };
export const told = (h, day) => `${longDay(day)}: ${STATE[c.state(h, day)]}${h.goal > 1 ? `, ${h.log[day] || 0} of ${h.goal}${h.unit ? ' ' + h.unit : ''}` : ''}${h.notes[day] ? ', with a note' : ''}`;

/** One day of one habit. Press: one more, from full back to nothing. */
function tile(h, day, now) {
  const s = c.state(h, day), n = h.log[day] || 0, back = c.gap(day, now), label = told(h, day);
  const inside = s === 'off' ? '–' : s === 'rest' && back ? '·' : back || (h.goal === 1) ? +day.slice(8) : `${n}<small>/${h.goal}</small>`;
  return `<button class="day${back ? '' : ' now'}" data-day="${day}" data-back="${back}" data-state="${s}"${h.notes[day] ? ' data-note' : ''}
    aria-pressed="${s === 'done'}" aria-label="${esc(h.name)}, ${esc(label)}" title="${esc(label)}" tabindex="${back ? -1 : 0}"
    style="--part:${Math.min(1, n / h.goal)}"><span>${inside}</span>${TICK}</button>`;
}
export const groupOf = (h, now) => (c.isPaused(h) ? 'Paused' : h.every === 'week' ? 'This week' : c.planned(h, now) || h.off[now] || h.log[now] ? 'Today' : 'Not today');
const GROUPS = ['Today', 'This week', 'Not today', 'Paused'];

function row(h, now, { chosen, weekStart, days, link }) {
  const w = h.every === 'week' && c.week(h, now, weekStart), last = c.count(h, c.shift(now, -29), now, now);
  const sub = w ? `${w.done} of ${h.times} this week` : often(h) + (h.at ? `, ${h.at}` : '');
  const name = `${h.tint ? `<i class="dot" data-tint="${h.tint}"></i>` : ''}<b>${esc(h.name)}</b><small data-roll="sub">${esc(sub)}</small>`;
  return `<li class="row" data-key="${h.id}" data-move="${h.id}" data-id="${h.id}"${chosen === h.id ? ' data-chosen' : ''}>
    ${link ? `<a class="name" href="#/habit/${h.id}">${name}</a>` : `<span class="name">${name}</span>`}
    <span class="rate" data-roll="rate" title="Done in the last 30 days">${w || !last.of ? '' : `${last.done}<small> of ${last.of}</small>`}</span>
    <div class="days" role="group" aria-label="${esc(h.name)}">${Array.from({ length: days }, (_, i) => tile(h, c.shift(now, i + 1 - days), now)).join('')}</div>
    <div class="shift"><button data-shift="-1" aria-label="Move ${esc(h.name)} up">↑</button><button data-shift="1" aria-label="Move ${esc(h.name)} down">↓</button></div></li>`;
}
export function rows(habits, now, options = {}) {
  const o = { weekStart: 1, days: 28, link: true, heads: true, ...options };
  const groups = GROUPS.map((g) => [g, habits.filter((h) => groupOf(h, now) === g)]).filter(([, l]) => l.length);
  const heads = o.heads ? `<div class="heads" data-key="heads" aria-hidden="true"><span class="rate">30 days</span><div class="days">${Array.from({ length: o.days }, (_, i) => {
    const day = c.shift(now, i + 1 - o.days), back = o.days - 1 - i;
    return `<span class="${back ? '' : 'now'}" data-back="${back}">${back ? NAMES[c.weekday(day)][0] : 'Today'}</span>`;
  }).join('')}</div></div>` : '';
  return heads + groups.map(([g, list]) => `<section data-key="${g}">${groups.length > 1 || g !== 'Today' ? `<h2 data-move="head-${g}">${g}</h2>` : ''}<ul>${list.map((h) => row(h, now, o)).join('')}</ul></section>`).join('');
}

/** Arrow keys between days and habits. Each row is one stop for Tab. */
export function arrows(box) {
  box.addEventListener('keydown', (e) => {
    const t = e.target, r = t.closest('.row'), [down, right] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key] || [];
    if (!r || down === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
    const all = [...box.querySelectorAll('.row')], day = t.dataset.day;
    const to = down ? all[all.indexOf(r) + down]?.querySelector(day ? `[data-day="${day}"]` : 'a') : day && r.querySelector(`[data-back="${t.dataset.back - right}"]`);
    if (to?.checkVisibility()) { e.preventDefault(); to.focus(); }
  });
}

/** What the sheet says about today. */
export function left(habits, now) {
  const live = habits.filter((h) => !c.isPaused(h)), open = live.filter((h) => h.every !== 'week' && c.planned(h, now) && !c.isDone(h, now)).length;
  const done = live.filter((h) => c.isDone(h, now)).length;
  return { all: !open && done > 0, line: open ? `${WORDS[open] || open} left.` : done ? 'Nothing left. A\u00a0red-letter day.' : 'Nothing planned today.' };
}
/** The day sheet: the one place where the app looks like a calendar. */
export function sheet(habits, now, { line, late } = {}) {
  const l = left(habits, now), n = +now.slice(8);
  return `<div class="sheet"${l.all ? ' data-all' : ''}><p class="wd">${weekdayName(now)}</p>
    <div class="num" aria-hidden="true"><span>${n}</span><span>${n}</span></div>
    <p class="mo">${monthName(now)}</p><p class="left" data-roll="left" role="status">${line || l.line}</p>${late ? `<p class="late">Still ${weekdayName(now)} until ${late}:00.</p>` : ''}</div>`;
}

export function month(h, first, now, { weekStart = 1, day } = {}) {
  const days = [];
  for (let d = c.weekOf(first, weekStart)[0]; d.slice(0, 7) <= first.slice(0, 7); d = c.shift(d, 1)) days.push(d);
  const heads = c.weekOf(first, weekStart).map((d) => `<span aria-hidden="true">${NAMES[c.weekday(d)].slice(0, 2)}</span>`).join('');
  return `<div class="month" role="group" aria-label="${monthName(first)}">${heads}${days.map((d) => (d.slice(0, 7) < first.slice(0, 7) ? '<i></i>'
    : `<button data-pick="${d}" data-state="${c.state(h, d)}"${d === now ? ' class="now"' : ''}${h.notes[d] ? ' data-note' : ''}${d > now ? ' disabled' : ''} aria-pressed="${d === day}" tabindex="${d === day ? 0 : -1}" aria-label="${esc(told(h, d))}" style="--part:${Math.min(1, (h.log[d] || 0) / h.goal)}"><span>${+d.slice(8)}</span></button>`)).join('')}</div>`;
}

/** 53 weeks, one square a day. */
export function year(h, now, weekStart = 1) {
  const from = c.shift(c.weekOf(now, weekStart)[0], -52 * 7), n = c.count(h, c.shift(now, -364), now, now);
  let marks = '', names = '', last = '';
  for (let i = 0, d = from; d <= now; i++, d = c.shift(d, 1)) {
    const x = Math.floor(i / 7) * 10, y = (i % 7) * 10 + 12, m = d.slice(0, 7);
    if (i % 7 === 0 && m !== last) { if (last && x < 510) names += `<text x="${x}" y="7">${monthName(d).slice(0, 3)}</text>`; last = m; }
    marks += `<rect x="${x}" y="${y}" width="8" height="8" rx="1" class="${d === now && c.isDone(h, d) ? 'now' : c.state(h, d)}"/>`;
  }
  return `<svg class="year" viewBox="0 0 528 82" role="img" aria-label="The last twelve months: done on ${nth(n.done, 'day')}">${names}${marks}</svg>`;
}

/** Segmented choice. The marker travels when it is drawn inside move(). */
export const choice = (name, options, value, label) => `<div class="seg" role="group" aria-label="${label}">${options.map(([v, t]) =>
  `<button type="button" data-${name}="${v}" aria-pressed="${v === value}"><span>${t}</span>${v === value ? `<i data-move="seg-${name}"></i>` : ''}</button>`).join('')}</div>`;
