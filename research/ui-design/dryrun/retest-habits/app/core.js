// Dates, rules and stored data. No interface in here. Days are local 'YYYY-MM-DD' strings.
const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const date = (day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const shift = (day, n) => { const d = date(day); d.setDate(d.getDate() + n); return iso(d); };
export const weekday = (day) => date(day).getDay();
export const gap = (from, to) => Math.round((date(to) - date(from)) / 864e5);
export const isDay = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(date(s)) === s;

/** The day on the sheet. Until `dayEnd` o'clock it is still yesterday. */
export function today(now, dayEnd = 0) {
  const day = iso(now);
  return now.getHours() < dayEnd ? shift(day, -1) : day;
}
export const weekOf = (day, weekStart) => {
  const first = shift(day, -((weekday(day) - weekStart + 7) % 7));
  return Array.from({ length: 7 }, (_, i) => shift(first, i));
};

// ---- one habit ----
export const start = (h) => Object.keys(h.log).reduce((a, b) => (b < a ? b : a), h.created);
export const pausedOn = (h, day) => h.pauses.some((p) => p.from <= day && (!p.to || day < p.to));
export const isPaused = (h) => h.pauses.some((p) => !p.to);
export const isDone = (h, day) => (h.log[day] || 0) >= h.goal;
/** Could it have been done on this day, before looking at whether it was? */
const free = (h, day) => day >= start(h) && !pausedOn(h, day) && !h.off[day];
export const planned = (h, day) => free(h, day) && (h.every !== 'days' || h.days.includes(weekday(day)));
/** done | part | off | rest | open */
export function state(h, day) {
  if (isDone(h, day)) return 'done';
  if (h.log[day]) return 'part';
  if (h.off[day]) return 'off';
  return planned(h, day) ? 'open' : 'rest';
}
export function week(h, day, weekStart) {
  const days = weekOf(day, weekStart);
  return { done: days.filter((d) => isDone(h, d)).length, of: Math.min(h.times, days.filter((d) => free(h, d) || isDone(h, d)).length) };
}
/** Current and longest run, in days, or in weeks for "n times a week". What is still open now breaks nothing. */
export function runs(h, now, weekStart) {
  let run = 0, best = 0;
  const first = start(h);
  if (h.every === 'week') {
    for (let day = weekOf(first, weekStart)[0]; day <= now; day = shift(day, 7)) {
      const { done, of } = week(h, day, weekStart);
      if (!of) continue;
      if (done >= of) best = Math.max(best, ++run);
      else if (gap(day, now) > 6) run = 0;
    }
  } else for (let day = first; day <= now; day = shift(day, 1)) {
    const s = state(h, day);
    if (s === 'done') best = Math.max(best, ++run);
    else if ((s === 'open' || s === 'part') && day !== now && planned(h, day)) run = 0;
  }
  return { run, best };
}
/** Done and planned between two days. Today counts only once it is done. */
export function count(h, from, to, now) {
  let done = 0, of = 0;
  for (let day = from; day <= to && day <= now; day = shift(day, 1)) {
    const d = isDone(h, day);
    done += d;
    of += d || (planned(h, day) && day !== now);
  }
  return { done, of };
}

// ---- changes ----
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const habit = (name, day, more = {}) => ({
  id: id(), name, created: day, every: 'daily', days: [1, 2, 3, 4, 5], times: 3, goal: 1, unit: '', at: '', tint: 0,
  log: {}, off: {}, notes: {}, pauses: [], archived: false, ...more,
});
/** One press on a day: one more, and from full back to nothing. */
export function press(h, day) {
  const n = h.log[day] || 0;
  setCount(h, day, n >= h.goal ? 0 : n + 1);
}
export function setCount(h, day, n) {
  if (n > 0) { h.log[day] = n; delete h.off[day]; } else delete h.log[day];
}
export function setOff(h, day, on) {
  if (on) { h.off[day] = 1; delete h.log[day]; } else delete h.off[day];
}
export function pause(h, day) { h.pauses.push({ from: day }); }
export function resume(h, day) {
  h.pauses = h.pauses.map((p) => (p.to ? p : { ...p, to: day })).filter((p) => p.from < p.to);
}

// ---- stored data ----
export const PREFS = { theme: 'system', weekStart: 1, dayEnd: 3 };
export const empty = () => ({ v: 1, habits: [], prefs: { ...PREFS } });
const int = (x, lo, hi, or) => (Number.isInteger(x) && x >= lo && x <= hi ? x : or);
const text = (x, max) => (typeof x === 'string' ? x.slice(0, max) : '');
const perDay = (o, ok, make) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([d, v]) => isDay(d) && ok(v)).map(([d, v]) => [d, make(v)]));
/** Reads stored or imported data. Throws if it is not ours, repairs what is missing. */
export function read(json) {
  const raw = JSON.parse(json);
  if (!raw || raw.v !== 1 || !Array.isArray(raw.habits)) throw new Error('Not a Redletter copy');
  const p = raw.prefs || {}, seen = new Set();
  return {
    v: 1,
    prefs: {
      theme: ['system', 'light', 'dark'].includes(p.theme) ? p.theme : 'system',
      weekStart: int(p.weekStart, 0, 1, 1), dayEnd: int(p.dayEnd, 0, 6, 3),
    },
    habits: raw.habits.filter((h) => h && text(h.name, 120).trim()).map((h) => {
      let key = /^[\w-]{1,40}$/.test(h.id) ? h.id : id();
      if (seen.has(key)) key = id();
      seen.add(key);
      const days = [...new Set(Array.isArray(h.days) ? h.days.filter((d) => int(d, 0, 6, -1) >= 0) : [])];
      return {
        id: key, name: text(h.name, 120).trim(), created: isDay(h.created) ? h.created : iso(new Date()),
        every: ['daily', 'days', 'week'].includes(h.every) && (h.every !== 'days' || days.length) ? h.every : 'daily',
        days, times: int(h.times, 1, 7, 3), goal: int(h.goal, 1, 99, 1), unit: text(h.unit, 20),
        at: /^([01]\d|2[0-3]):[0-5]\d$/.test(h.at) ? h.at : '', tint: int(h.tint, 0, 6, 0),
        log: perDay(h.log, (n) => int(n, 1, 999, 0), (n) => n), off: perDay(h.off, Boolean, () => 1),
        notes: perDay(h.notes, (s) => text(s, 1), (s) => text(s, 2000)),
        pauses: (Array.isArray(h.pauses) ? h.pauses : []).filter((x) => x && isDay(x.from) && (!x.to || isDay(x.to))).map(({ from, to }) => (to ? { from, to } : { from })),
        archived: h.archived === true,
      };
    }),
  };
}

// ---- out of the app ----
export function csv(habits) {
  const cell = (s) => `"${String(s).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = habits.flatMap((h) => [...new Set([...Object.keys(h.log), ...Object.keys(h.off), ...Object.keys(h.notes)])].sort()
    .map((d) => [cell(h.name), d, h.log[d] || 0, h.goal, state(h, d) === 'off' ? 'day off' : isDone(h, d) ? 'done' : 'not done', cell(h.notes[d] || '')].join(',')));
  return ['habit,day,count,goal,state,note', ...rows].join('\r\n');
}
const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
/** A repeating calendar entry with an alarm: the honest reminder of a page without a server. */
export function ics(h, day) {
  let first = day;
  while (h.every === 'days' && !h.days.includes(weekday(first))) first = shift(first, 1);
  const name = h.name.replace(/[\\;,]/g, '\\$&').replace(/\s+/g, ' ');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Redletter//EN', 'BEGIN:VEVENT', `UID:${h.id}@redletter`,
    `DTSTAMP:${day.replaceAll('-', '')}T000000Z`, `DTSTART:${first.replaceAll('-', '')}T${h.at.replace(':', '')}00`, 'DURATION:PT5M',
    `RRULE:FREQ=${h.every === 'days' ? 'WEEKLY;BYDAY=' + h.days.map((d) => DAYS[d]).join(',') : 'DAILY'}`, `SUMMARY:${name}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${name}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  const bytes = new TextEncoder(), fold = (line) => { // 75 bytes a line, as the format asks
    let out = '', n = 0;
    for (const c of line) { const b = bytes.encode(c).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += c; n += b; }
    return out;
  };
  return lines.map(fold).join('\r\n') + '\r\n';
}
