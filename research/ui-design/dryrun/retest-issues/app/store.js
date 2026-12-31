// The data: one object in the browser's storage. No interface in here, so it can be tested in Node.
export const STATES = [['backlog', 'Backlog'], ['todo', 'Todo'], ['doing', 'In progress'], ['review', 'In review'], ['done', 'Done'], ['canceled', 'Canceled']];
export const PRIOS = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
export const COLORS = ['grey', 'brick', 'ochre', 'moss', 'teal', 'slate', 'plum'];
export const VERSION = 1;
export const isOpen = (i) => i.state !== 'done' && i.state !== 'canceled';
export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('') + Date.now().toString(36);

const map = (o) => Object.assign(Object.create(null), o); // no prototype: a file may name a person "constructor"
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const time = (v) => (Number.isFinite(v) ? v : Date.now());
const isId = (v) => /^[a-z0-9]{1,32}$/i.test(v);
export const isDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;

export function empty() {
  return clean({ v: VERSION, people: { me: { name: 'You' } }, labels: { bug: { name: 'Bug', color: 'brick' }, feature: { name: 'Feature', color: 'slate' }, chore: { name: 'Chore', color: 'grey' } }, meta: { team: { name: 'My team', key: 'SNG', next: 1, me: 'me' } } });
}

/** Everything that comes from storage or from a file goes through here. Unknown fields go, wrong references go. Throws if it is not ours at all. */
export function clean(o) {
  if (!o || typeof o !== 'object' || !o.meta?.team || typeof (o.issues ?? {}) !== 'object') throw new Error('This is not a Snag file.');
  if (o.v > VERSION) throw Object.assign(new Error('This was written by a newer version of Snag.'), { newer: true });
  const s = { v: VERSION };
  const each = (kind, make) => {
    s[kind] = map();
    for (const [id, x] of Object.entries(o[kind] || {})) if (isId(id) && x && typeof x === 'object') { const y = make(x, id); if (y) s[kind][id] = y; }
  };
  each('people', (x) => ({ name: text(x.name, 60) || 'No name', gone: !!x.gone }));
  each('labels', (x) => ({ name: text(x.name, 40) || 'No name', color: COLORS.includes(x.color) ? x.color : 'grey' }));
  each('projects', (x) => ({ name: text(x.name, 60) || 'No name' }));
  each('views', (x) => ({ name: text(x.name, 60) || 'No name', base: text(x.base, 80), query: text(x.query, 500) }));
  const ref = (kind, id) => (typeof id === 'string' && s[kind][id] ? id : null);
  each('issues', (x, id) => (/^[1-9]\d{0,8}$/.test(id) ? {
    id: +id, title: text(x.title, 300) || 'No title', text: text(x.text, 50000),
    state: STATES.some(([k]) => k === x.state) ? x.state : 'todo', prio: PRIOS[x.prio] ? +x.prio : 0,
    who: ref('people', x.who), by: ref('people', x.by), project: ref('projects', x.project),
    labels: [...new Set(Array.isArray(x.labels) ? x.labels.filter((l) => ref('labels', l)) : [])],
    due: isDay(x.due) ? x.due : null, parent: +x.parent || null, blocked: Array.isArray(x.blocked) ? x.blocked.map(Number) : [],
    order: Number.isFinite(x.order) ? x.order : +id, created: time(x.created), updated: time(x.updated),
    closed: Number.isFinite(x.closed) ? x.closed : null, archived: !!x.archived,
    files: Array.isArray(x.files) ? x.files.filter((f) => f && isId(f.id)).map((f) => ({ id: f.id, name: text(f.name, 200), w: +f.w || 1, h: +f.h || 1 })) : [],
  } : null));
  for (const i of Object.values(s.issues)) {
    i.blocked = [...new Set(i.blocked)].filter((b) => s.issues[b] && b !== i.id);
    if (!s.issues[i.parent] || family(s, i.id).has(i.parent)) i.parent = null;
  }
  each('notes', (x) => (s.issues[x.issue] ? { issue: +x.issue, t: time(x.t), by: ref('people', x.by), text: text(x.text, 20000), field: text(x.field, 20) || undefined, from: x.from ?? null, to: x.to ?? null, edited: !!x.edited } : null));
  const t = o.meta.team;
  s.meta = map({ team: { name: text(t.name, 60) || 'My team', key: /^[A-Z][A-Z0-9]{0,5}$/.test(t.key) ? t.key : 'SNG', me: ref('people', t.me) } });
  if (!s.meta.team.me) s.meta.team.me = Object.keys(s.people)[0] || (s.people.me = { name: 'You', gone: false }, 'me');
  s.meta.team.next = Math.max(1, Number.isFinite(t.next) ? Math.floor(t.next) : 1, ...Object.keys(s.issues).map((n) => +n + 1));
  return s;
}

/** The issue itself and everything below it. */
export function family(s, id) {
  const seen = new Set([id]);
  for (const n of seen) for (const i of Object.values(s.issues)) if (i.parent === n) seen.add(i.id); // a Set grows while it is walked
  return seen;
}
export const blockers = (s, i) => i.blocked.map((b) => s.issues[b]).filter((b) => b && isOpen(b));

export function createStore({ storage, key, seed = empty }) {
  let raw = null, state = null, problem = null;
  const past = [], future = [], ears = new Set();
  const tell = (why) => ears.forEach((f) => f(why));

  function take(value) {
    raw = value;
    try { state = value === null ? seed() : clean(JSON.parse(value)); problem = null; } catch (e) {
      state = empty();
      problem = e.newer ? 'newer' : 'broken'; // nothing is written in these two, so what lies there stays as it is
    }
  }
  const look = () => { try { return storage.getItem(key); } catch { return null; } };
  take(look());
  if (!storage) problem = 'blocked';

  // two tabs: read what is there right before every change, then change only the fields in question
  function refresh() {
    if (problem) return;
    const now = look();
    if (now !== raw && now !== null) take(now);
  }
  function write() {
    const value = JSON.stringify(state);
    try { storage.setItem(key, value); raw = value; problem = null; } catch { problem = storage ? 'full' : 'blocked'; }
  }
  const locked = () => problem === 'broken' || problem === 'newer';

  function change(label, fn) {
    refresh();
    if (locked()) return null;
    const tx = [];
    const put = (kind, id, patch) => {
      const old = state[kind][id];
      tx.push({ kind, id, before: old ? Object.fromEntries(Object.keys(patch).map((k) => [k, old[k]])) : null, after: patch });
      state[kind][id] = { ...old, ...patch };
    };
    const drop = (kind, id) => {
      if (!state[kind][id]) return;
      tx.push({ kind, id, before: state[kind][id], after: null });
      delete state[kind][id];
    };
    const result = fn({ s: state, put, drop });
    if (!tx.length) return result;
    past.push({ label, tx });
    if (past.length > 100) past.shift();
    future.length = 0;
    write();
    tell(label);
    return result;
  }
  function replay(from, to, back) {
    refresh();
    const step = from.pop();
    if (!step || locked()) return null;
    for (const { kind, id, before, after } of back ? [...step.tx].reverse() : step.tx) {
      const [was, now] = back ? [after, before] : [before, after];
      if (now === null) delete state[kind][id];
      else if (was === null) state[kind][id] = { ...now };
      else if (state[kind][id]) state[kind][id] = { ...state[kind][id], ...now }; // gone in another tab: stays gone
    }
    to.push(step);
    write();
    tell('undo');
    return step;
  }

  const api = {
    get state() { return state; },
    get problem() { return problem; },
    get raw() { return raw; },
    get locked() { return locked(); },
    get canUndo() { return past.at(-1)?.label; },
    listen: (f) => ears.add(f),
    change,
    undo: () => replay(past, future, true),
    redo: () => replay(future, past, false),
    /** Another tab has written. */
    reload() { const now = look(); if (now !== raw && !(problem === 'full')) { take(now); tell('other tab'); } },
    /** Import, start new, bring back. The old content is kept beside it first; if that does not fit, nothing happens. */
    replace(next) {
      if (raw !== null) try { storage.setItem(key + ':before', raw); } catch { return false; }
      state = next; past.length = future.length = 0; problem = null;
      write(); tell('replaced');
      return !problem;
    },
    get before() { try { return storage.getItem(key + ':before'); } catch { return null; } },

    // ---- issues ----
    add(patch) {
      return change('Issue created', ({ s, put }) => {
        const team = s.meta.team;
        const id = Math.max(team.next, 1);
        team.next = id + 1; // outside the undo: a number is never given twice
        const now = Date.now();
        const top = Math.min(0, ...Object.values(s.issues).map((i) => i.order));
        put('issues', id, { text: '', state: 'todo', prio: 0, who: null, labels: [], project: null, due: null, parent: null, blocked: [], files: [], archived: false, closed: null, order: top - 1, by: team.me, created: now, updated: now, ...patch, id, title: patch.title.trim().slice(0, 300) });
        return id;
      });
    },
    /** patch: an object, or a function of the issue. */
    update(ids, patch, label = 'Changed') {
      return change(label, ({ s, put }) => {
        for (const id of [].concat(ids)) {
          const old = s.issues[id];
          if (!old) continue;
          const p = { ...(typeof patch === 'function' ? patch(old) : patch) };
          for (const k of Object.keys(p)) if (JSON.stringify(p[k]) === JSON.stringify(old[k])) delete p[k];
          if (!Object.keys(p).length) continue;
          if ('state' in p) p.closed = isOpen(p) ? null : isOpen(old) ? Date.now() : old.closed;
          for (const f of ['state', 'prio', 'who', 'due', 'project']) if (f in p) put('notes', uid(), { issue: old.id, t: Date.now(), by: s.meta.team.me, text: '', field: f, from: old[f], to: p[f] });
          if (Object.keys(p).some((k) => k !== 'order')) p.updated = Date.now();
          put('issues', id, p);
        }
      });
    },
    /** Between two others, in the order people made themselves. Either may be missing. */
    place(ids, above, below, patch = {}) {
      const s = state.issues, n = ids.length;
      const a = s[above]?.order, b = s[below]?.order;
      const lo = a ?? (b ?? 0) - n - 1, hi = b ?? lo + n + 1;
      const step = (hi - lo) / (n + 1);
      if (!(step > 1e-9)) { // no room left between the two: give everybody a whole number again
        change('Order', ({ put }) => Object.values(s).sort((x, y) => x.order - y.order).forEach((i, k) => put('issues', i.id, { order: k })));
        past.pop();
        if (state.issues[above]?.order < state.issues[below]?.order) return api.place(ids, above, below, patch);
        return undefined;
      }
      let k = 0;
      return api.update(ids, () => ({ ...patch, order: lo + step * ++k }), 'Moved');
    },
    remove(ids) {
      return change(ids.length > 1 ? `${ids.length} issues deleted` : 'Issue deleted', ({ s, put, drop }) => {
        const gone = new Set(ids);
        for (const i of Object.values(s.issues)) if (!gone.has(i.id)) {
          if (gone.has(i.parent)) put('issues', i.id, { parent: null });
          if (i.blocked.some((b) => gone.has(b))) put('issues', i.id, { blocked: i.blocked.filter((b) => !gone.has(b)) });
        }
        for (const [k, n] of Object.entries(s.notes)) if (gone.has(n.issue)) drop('notes', k);
        for (const id of ids) drop('issues', id);
      });
    },
    comment(issue, t) {
      return change('Comment added', ({ s, put }) => { const id = uid(); put('notes', id, { issue, t: Date.now(), by: s.meta.team.me, text: t.trim() }); put('issues', issue, { updated: Date.now() }); return id; });
    },
    /** A person stays as a name in the history, a label or project disappears from its issues. */
    forget(kind, id) {
      return change('Removed', ({ s, put, drop }) => {
        const field = { people: 'who', labels: 'labels', projects: 'project' }[kind];
        for (const i of field ? Object.values(s.issues) : []) {
          if (kind === 'labels' ? i.labels.includes(id) : i[field] === id) put('issues', i.id, { [field]: kind === 'labels' ? i.labels.filter((l) => l !== id) : null });
        }
        if (kind === 'people') put(kind, id, { gone: true }); else drop(kind, id);
      });
    },
  };
  return api;
}
