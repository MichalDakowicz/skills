// Words: formatting, search, dates, branch names, CSV. Pure functions.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/æ/g, 'ae');

// ---- formatting: # heading, - list, 1. list, - [ ] tick, > quote, ```code```, `code`, **bold**, *italic*, links, KEY-12 ----
export function format(src, key, titleOf = () => '') {
  const inline = (raw) => {
    const kept = [];
    const keep = (html) => `\u0000${kept.push(html) - 1}\u0000`;
    const link = (url, label) => keep(`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`);
    let s = esc(raw.replaceAll('\u0000', ''));
    s = s.replace(/`([^`]+)`/g, (_, c) => keep(`<code>${c}</code>`));
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => link(u, t));
    s = s.replace(/https?:\/\/[^\s<\u0000]+?(?=[.,:;!?)]*(?:\s|$|\u0000))/g, (u) => link(u, u.replace(/^https?:\/\//, '')));
    s = s.replace(new RegExp(`\\b${key}-(\\d{1,9})\\b`, 'g'), (m, n) => { const t = titleOf(+n); return t ? keep(`<a class="ref" data-open="${n}" href="?" title="${esc(t)}">${m}</a>`) : m; });
    s = s.replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*(\S(?:[^*]*?\S)?)\*(?=$|[\s).,!?:;])/g, '$1<em>$2</em>');
    // eslint-disable-next-line no-control-regex
    for (let i = 0; i < 3; i++) s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => kept[n] ?? '');
    return s;
  };
  const out = [];
  let list = null, para = [], quote = [], code = null, task = 0;
  const flush = () => {
    if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`);
    if (quote.length) out.push(`<blockquote>${quote.map(inline).join('<br>')}</blockquote>`);
    if (list) out.push(`<${list.tag}>${list.items.join('')}</${list.tag}>`);
    para = []; quote = []; list = null;
  };
  for (const line of src.replace(/\r\n?/g, '\n').split('\n')) {
    let m;
    if (/^\s*```/.test(line)) { if (code) { out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); code = null; } else { flush(); code = []; } continue; }
    if (code) { code.push(line); continue; }
    if ((m = line.match(/^\s*(?:[-*]\s+)?\[([ xX]?)\]\s+(.*)$/)) || (m = line.match(/^\s*(?:([-*])|\d+[.)])\s+(.*)$/))) {
      const tick = /\[[ xX]?\]\s/.test(line.slice(0, line.length - m[2].length));
      const tag = tick || m[1] ? 'ul' : 'ol';
      if (list?.tag !== tag) { flush(); list = { tag, items: [] }; }
      list.items.push(tick ? `<li class="task"><label><input type="checkbox" data-task="${task++}"${/x/i.test(m[1]) ? ' checked' : ''}><span>${inline(m[2])}</span></label></li>` : `<li>${inline(m[2])}</li>`);
      continue;
    }
    if (list || (quote.length && !/^>/.test(line)) || (para.length && /^>/.test(line))) flush();
    if (!line.trim()) flush();
    else if ((m = line.match(/^#{1,4}\s+(.*)$/))) { flush(); out.push(`<h4>${inline(m[1])}</h4>`); }
    else if ((m = line.match(/^>\s?(.*)$/))) quote.push(m[1]);
    else para.push(line);
  }
  if (code) out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
  flush();
  return out.join('');
}
/** The n-th tick box, counted the way format() counts them: not inside code. */
export function toggleTask(src, n) {
  let code = false, k = 0;
  return src.split('\n').map((line) => {
    if (/^\s*```/.test(line)) code = !code;
    else if (!code && /^\s*(?:[-*]\s+)?\[[ xX]?\]\s+/.test(line) && k++ === n) return line.replace(/\[([ xX]?)\]/, (_, x) => (/x/i.test(x) ? '[ ]' : '[x]'));
    return line;
  }).join('\n');
}

// ---- search ----
const words = (s) => fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** One letter wrong, missing, extra or swapped is forgiven from four letters on. */
export function near(q, w) {
  if (w.includes(q)) return true;
  if (q.length < 4) return false;
  let i = 0;
  while (i < q.length && q[i] === w[i]) i++;
  const a = q.slice(i), b = w.slice(i);
  return b.startsWith(a.slice(1)) || b.slice(1).startsWith(a.slice(1)) || b.slice(1).startsWith(a) || (a[0] === b[1] && a[1] === b[0] && b.slice(2).startsWith(a.slice(2)));
}
const cache = new WeakMap(); // a changed issue is a new object, so nothing here gets old
const own = (i) => { if (!cache.has(i)) cache.set(i, words(`${i.title} ${i.text}`)); return cache.get(i); };
export function matches(query, issue, more = '') {
  const q = words(query);
  if (!q.length) return true;
  const w = [...own(issue), ...words(more), String(issue.id)];
  return q.every((x) => (/^\d+$/.test(x) ? w.some((y) => y.startsWith(x)) : w.some((y) => near(x, y))));
}
const FILL = new Set('the a an of for in on to and or is are when with from at by not after into show shows add fix make as it that this be'.split(' '));
/** Issues that may be the same: they share the rarer words of the title. */
export function similar(title, issues, max = 3) {
  const q = words(title).filter((w) => w.length > 2 && !FILL.has(w));
  if (!q.length) return [];
  return issues.map((i) => {
    const w = words(i.title);
    return [q.filter((x) => w.some((y) => y === x || (x.length > 4 && near(x, y)))).length, i];
  }).filter(([n]) => n >= Math.max(q.length > 1 ? 2 : 1, Math.ceil(q.length * 0.4))).sort((a, b) => b[0] - a[0]).slice(0, max).map(([, i]) => i);
}

// ---- days: 'YYYY-MM-DD', in the person's own time zone ----
const pad = (n) => String(n).padStart(2, '0');
export const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (from, n) => { const d = new Date(`${from}T12:00`); d.setDate(d.getDate() + n); return day(d); };
export const daysTo = (due, today = day()) => Math.round((Date.parse(due) - Date.parse(today)) / 864e5);
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export function dayText(d, today = day()) {
  const x = new Date(`${d}T12:00`), n = daysTo(d, today);
  const date = `${x.getDate()} ${MONTHS[x.getMonth()]}${d.slice(0, 4) === today.slice(0, 4) || Math.abs(n) < 60 ? '' : ` ${d.slice(0, 4)}`}`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  return n > 1 && n < 7 ? `${'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[x.getDay()]} ${date}` : date;
}
/** A date that is near says the weekday, one that has passed says by how much. */
export const dueText = (due, today = day()) => { const n = daysTo(due, today); return n < 0 ? `${-n} ${n === -1 ? 'day' : 'days'} late` : dayText(due, today); };
export function ago(t, now = Date.now()) {
  const m = Math.floor((now - t) / 6e4);
  if (m < 1) return 'now';
  if (m < 60) return `${m} min ago`;
  if (m < 60 * 24 && day(new Date(t)) === day(new Date(now))) return `${Math.floor(m / 60)} h ago`;
  return dayText(day(new Date(t)), day(new Date(now)));
}

export const branch = (key, i) => `${key}-${i.id}-${words(i.title).join('-')}`.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60).replace(/-+$/, '');
/** A cell that starts like a formula would run in a spreadsheet, so it gets an apostrophe. */
export const csv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/^(?=[=+\-@\t\r])/, "'").replaceAll('"', '""')}"`).join(',')).join('\r\n');
