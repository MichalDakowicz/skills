// The one parser: which lines of a note wait for which name.
// Three shapes: "Mum: ladder", "Mum:" alone followed by lines, and a note titled "Mum".

const LINE = /^(\s*(?:[-*•]\s+|\d+[.)]\s+)?)(✓\s*)?(.*)$/u;
const LEAD = /^(\p{L}[^:\n]{0,39}?)\s*:(?=\s|$)/u;

export const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l').replace(/\s+/g, ' ').trim();

const lookup = names => new Map(names.map(n => [norm(n.name), n]));
const rows = note => note.kind === 'list'
  ? note.items.map(i => ({ raw: i.text, done: i.done }))
  : (note.text || '').split('\n').map(raw => ({ raw, done: false }));

/** Every line that waits for one of the names: { row, who, text, said } */
export function waitingLines(note, names) {
  if (!names.length) return [];
  const known = lookup(names);
  const titled = known.get(norm((note.title || '').replace(/:\s*$/, '')));
  const out = [];
  let block = null;
  rows(note).forEach(({ raw, done }, row) => {
    const [, , tick, body] = raw.match(LINE) || [, '', '', raw];
    const lead = body.match(LEAD);
    const own = lead && known.get(norm(lead[1]));
    const rest = own ? body.slice(lead[0].length).trim() : body.trim();
    if (own && !rest) { block = own; return; }
    if (!rest) { block = null; return; }
    const who = own || block || titled;
    if (own) block = null;
    if (who) out.push({ row, who: who.id, text: rest, said: done || !!tick });
  });
  return out;
}

/** The same note with one line marked as said, or not. */
export function setSaid(note, row, said) {
  if (note.kind === 'list') return { ...note, items: note.items.map((it, i) => i === row ? { ...it, done: said } : it) };
  const text = note.text.split('\n').map((raw, i) => {
    if (i !== row) return raw;
    const [, lead, , body] = raw.match(LINE);
    return lead + (said ? '✓ ' : '') + body;
  }).join('\n');
  return { ...note, text };
}

/** Where the name stands in a line, to paint it: { from, to, known, name } or null */
export function leadOf(raw, names) {
  const m = raw.match(LINE), lead = m && m[3].match(LEAD);
  if (!lead) return null;
  const from = (m[1] + (m[2] || '')).length, name = lead[1].trim();
  const known = lookup(names).get(norm(name));
  return { from, to: from + lead[0].length, name, known: known || null, rest: m[3].slice(lead[0].length).trim() };
}

/** A word before a colon that could become a name. Offered, never taken. */
export function newName(raw, names) {
  const l = leadOf(raw, names);
  if (!l || l.known || !l.rest || l.name.split(' ').length > 3 || l.name.length > 30) return null;
  return l.name;
}

/** After renaming, the lines keep waiting. */
export function renameLead(note, from, to) {
  const swap = raw => {
    const l = leadOf(raw, [{ id: 1, name: from }]);
    return l?.known ? raw.slice(0, l.from) + to + ':' + raw.slice(l.to) : raw;
  };
  const title = norm((note.title || '').replace(/:\s*$/, '')) === norm(from) ? to : note.title;
  return { ...note, title, text: (note.text || '').split('\n').map(swap).join('\n'), items: note.items.map(i => ({ ...i, text: swap(i.text) })) };
}

export const plain = note => [note.title, note.kind === 'list'
  ? note.items.map(i => (i.done ? '[x] ' : '[ ] ') + i.text).join('\n') : note.text].filter(Boolean).join('\n\n');
export const firstWords = note => (note.title || (note.kind === 'list' ? note.items.map(i => i.text).filter(Boolean).join(', ') : note.text) || (note.pics?.length ? 'Picture' : 'Empty note')).trim().split('\n')[0].slice(0, 80);

/** One missing, wrong, extra or swapped letter is forgiven. 0 exact, 1 near, -1 no. */
export function near(query, word) {
  const [q, w] = [norm(query), norm(word)];
  if (w.includes(q)) return 0;
  if (q.length < 4) return -1;
  let i = 0;
  while (i < q.length && q[i] === w[i]) i++;
  const [a, b] = [q.slice(i), w.slice(i)];
  return b.startsWith(a.slice(1)) || b.slice(1).startsWith(a.slice(1)) || b.slice(1).startsWith(a) ||
    (a[0] === b[1] && a[1] === b[0] && b.slice(2).startsWith(a.slice(2))) ? 1 : -1;
}
/** -1 not found, otherwise lower is better */
export function match(query, haystack) {
  const text = norm(haystack), words = text.split(/[^\p{L}\p{N}]+/u);
  let score = 0;
  for (const q of norm(query).split(' ').filter(Boolean)) {
    if (text.includes(q)) continue;
    if (!words.some(w => near(q, w) >= 0)) return -1;
    score++;
  }
  return score;
}
