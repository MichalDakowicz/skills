// What the app and the page draw in the same way: icons, faces, one row of the list.
// Icons with a name in LUCIDE: Lucide, ISC licence, see licences.html. States and priorities are drawn here.
import { esc, dueText, daysTo, dayText, ago } from './text.js';
import { STATES, PRIOS, isOpen, blockers } from './store.js';

const LUCIDE = {
  plus: 'M5 12h14M12 5v14',
  x: 'M18 6 6 18M0 0m6 6 12 12',
  search: 'M0 0m21 21-4.34-4.34M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',
  check: 'M20 6 9 17l-5-5',
  down: 'M0 0m6 9 6 6 6-6',
  up: 'M0 0m18 15-6-6-6 6',
  right: 'M0 0m9 18 6-6-6-6',
  left: 'M0 0m15 18-6-6 6-6',
  menu: 'M4 5h16M4 12h16M4 19h16',
  dots: 'M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
  filter: 'M2 5h20M6 12h12M9 19h6',
  sliders: 'M10 5H3M12 19H3M14 3v4M16 17v4M21 12h-9M21 19h-5M21 5h-7M8 10v4M8 12H3',
  list: 'M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13',
  board: 'M5 3v14M12 3v8M19 3v18',
  sun: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M12 2v2M12 20v2M0 0m4.93 4.93 1.41 1.41M0 0m17.66 17.66 1.41 1.41M2 12h2M20 12h2M0 0m6.34 17.66-1.41 1.41M0 0m19.07 4.93-1.41 1.41',
  moon: 'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401',
  half: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M12 18a6 6 0 0 0 0-12z',
  user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
  stack: 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83zM2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
  zap: 'M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z',
  archive: 'M3 3h18a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-18a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1zM4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4',
  box: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM0 0m3.3 7 8.7 5 8.7-5M12 22V12',
  gear: 'M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  tag: 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0',
  calendar: 'M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18',
  link: 'M0 0m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13M0 0m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11M0 0m9 15 6-6',
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM7 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M0 0m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21',
  branch: 'M15 6a9 9 0 0 0-9 9V3M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  copy: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2zM4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
  trash: 'M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11',
  keys: 'M10 8h.01M12 12h.01M14 8h.01M16 12h.01M18 8h.01M6 8h.01M7 16h10M8 12h.01M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z',
  hash: 'M4 9L20 9M4 15L20 15M10 3L8 21M16 3L14 21',
  stop: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M4.929 4.929 19.07 19.071',
  tree: 'M8 5h13M13 12h8M13 19h8M3 10a2 2 0 0 0 2 2h3M3 5v12a2 2 0 0 0 2 2h3',
  save: 'M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z',
  edit: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM0 0m15 5 4 4',
  inbox: 'M10.1 2.182a10 10 0 0 1 3.8 0M13.9 21.818a10 10 0 0 1-3.8 0M17.609 3.721a10 10 0 0 1 2.69 2.7M2.182 13.9a10 10 0 0 1 0-3.8M20.279 17.609a10 10 0 0 1-2.7 2.69M21.818 10.1a10 10 0 0 1 0 3.8M3.721 6.391a10 10 0 0 1 2.7-2.69M6.391 20.279a10 10 0 0 1-2.69-2.7',
};
export const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${LUCIDE[n]}"/></svg>`;

const svg = (cls, inner) => `<svg class="${cls}" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">${inner}</svg>`;
const ring = '<circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5"/>';
// the ring fills as the work goes on: the shape says the state, not a colour
const STATE = {
  backlog: '<circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2.19" stroke-dashoffset="1"/>',
  todo: ring,
  doing: `${ring}<path d="M8 4.6a3.4 3.4 0 0 1 0 6.8z" fill="currentColor"/>`,
  review: `${ring}<path d="M8 4.6a3.4 3.4 0 1 1-3.4 3.4H8z" fill="currentColor"/>`,
  done: '<circle cx="8" cy="8" r="6.75" fill="currentColor"/><path d="m5.2 8.2 2 2 3.7-4.2" stroke="var(--ground)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  canceled: `${ring}<path d="m6 6 4 4m0-4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
};
export const stateIcon = (s) => svg(`st-${s}`, STATE[s]);
export const prioIcon = (p) => svg(`pr-${p}`, p === 1
  ? '<rect x="1.5" y="1.5" width="13" height="13" rx="4" fill="currentColor"/><path d="M8 4.7v4M8 11.3v.01" stroke="var(--ground)" stroke-width="1.8" stroke-linecap="round"/>'
  : p === 0 ? '<path d="M3 8h2M7 8h2M11 8h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
    : [0, 1, 2].map((k) => `<rect x="${2 + k * 4.5}" y="${10 - k * 3.5}" width="3" height="${4 + k * 3.5}" rx="1" fill="currentColor" opacity="${k < 5 - p ? 1 : 0.28}"/>`).join(''));

const initials = (n) => { const w = n.trim().split(/\s+/); return ((w[0]?.[0] || '?') + (w.length > 1 ? w.at(-1)[0] : w[0]?.[1] || '')).toUpperCase(); };
export const face = (s, id) => (id && s.people[id] ? `<span class="face${id === s.meta.team.me ? ' me' : ''}" aria-hidden="true">${esc(initials(s.people[id].name))}</span>` : `<span class="face none" aria-hidden="true">${icon('user').replace('class="i"', 'class="i" style="width:12px;height:12px"')}</span>`);
export const nameOf = (s, id) => s.people[id]?.name || 'Nobody';
export const stateName = (k) => STATES.find(([x]) => x === k)?.[1] || k;

/** Change what is there only if it is different: then hover, focus and transitions stay. */
export function set(el, html) { if (el.shown !== html) { el.innerHTML = html; el.shown = html; } }
const attr = (el, k, v) => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };

export function makeRow(tag = 'li') {
  const row = document.createElement(tag);
  row.innerHTML = `<input class="pick" type="checkbox" data-act="pick"><span class="num"></span><button class="prio ib" data-act="prio"></button><button class="state ib" data-act="state"></button><a class="title"></a><span class="sub"></span><span class="block"></span><span class="proj"></span><span class="labels"></span><span class="when"></span><button class="due" data-act="due"></button><button class="who ib" data-act="who"></button>`;
  [row.pick, row.num, row.prio, row.state, row.link, row.sub, row.block, row.proj, row.tags, row.when, row.due, row.who] = row.children;
  return row;
}
export function drawRow(row, s, i, { href = '#', kids = [0, 0], project = false } = {}) {
  const key = `${s.meta.team.key}-${i.id}`, stops = isOpen(i) ? blockers(s, i) : [], late = i.due && isOpen(i) && daysTo(i.due) < 0;
  row.dataset.id = i.id;
  row.dataset.move = `i${i.id}`;
  row.classList.toggle('done', !isOpen(i));
  set(row.num, key);
  if (row.link.textContent !== i.title) { row.link.textContent = i.title; row.link.title = i.title; }
  attr(row.link, 'href', href);
  attr(row.pick, 'aria-label', `Select ${key}`);
  const say = (el, html, what) => { set(el, html); attr(el, 'aria-label', what); attr(el, 'title', what); };
  say(row.prio, prioIcon(i.prio), `Priority: ${PRIOS[i.prio]}`);
  say(row.state, stateIcon(i.state), `State: ${stateName(i.state)}`);
  say(row.who, face(s, i.who), i.who ? nameOf(s, i.who) : 'Unassigned');
  set(row.sub, kids[1] ? `${icon('tree').replace('class="i"', 'class="i" style="width:13px;height:13px"')}<span aria-label="${kids[0]} of ${kids[1]} sub-issues done">${kids[0]}/${kids[1]}</span>` : '');
  const tags = i.labels.map((l) => s.labels[l]).filter(Boolean);
  set(row.proj, project && i.project ? esc(s.projects[i.project].name) : '');
  set(row.when, ago(i.updated)); // only where there is room
  set(row.tags, tags.slice(0, 2).map((l) => `<span class="dot ${l.color}">${esc(l.name)}</span>`).join('') + (tags.length > 2 ? `<span title="${esc(tags.slice(2).map((l) => l.name).join(', '))}">+${tags.length - 2}</span>` : ''));
  set(row.block, stops.length ? `Blocked by ${stops.map((b) => b.id).join(', ')}` : '');
  say(row.due, i.due ? (isOpen(i) ? dueText(i.due) : dayText(i.due)) : '', i.due ? `Due ${dayText(i.due)}` : 'Due date');
  row.due.classList.toggle('late', !!late);
}
