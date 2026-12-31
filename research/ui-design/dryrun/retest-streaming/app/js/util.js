// Pure helpers: times and search. No DOM, tested in test.mjs.
export const mmss = s => {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};
export const spoken = s => {
  s = Math.max(0, Math.round(s));
  const m = Math.floor(s / 60), r = s % 60;
  return [m && `${m} minute${m === 1 ? '' : 's'}`, (r || !m) && `${r} second${r === 1 ? '' : 's'}`].filter(Boolean).join(' ');
};

/** Forgives one wrong, missing, extra or swapped letter. */
export const plain = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export function near(q, w) {
  if (w.includes(q)) return 2;
  if (q.length < 4) return 0;
  let i = 0;
  while (i < q.length && q[i] === w[i]) i++;
  const a = q.slice(i), b = w.slice(i);
  return b.startsWith(a.slice(1)) || b.slice(1).startsWith(a.slice(1)) || b.slice(1).startsWith(a) ||
    (a[0] === b[1] && a[1] === b[0] && b.slice(2).startsWith(a.slice(2))) ? 1 : 0;
}
export function search(titles, query) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return titles;
  return titles.map(t => {
    const name = plain(t.name).split(/[^\p{L}\d]+/u), all = plain(t.words).split(/[^\p{L}\d]+/u);
    let score = 0;
    for (const q of words) {
      const s = Math.max(...name.map(w => near(q, w) * 3), ...all.map(w => near(q, w)));
      if (s <= 0) return [0, t];
      score += s;
    }
    return [score, t];
  }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
