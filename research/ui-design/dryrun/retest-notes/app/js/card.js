// A note on the wall, and the list of what waits for one name. The landing page uses both.
import { h, icon, iconButton, painted } from './dom.js';
import { store } from './store.js';
import { firstWords, waitingLines, norm } from './lines.js';
import { byName, when } from './panels.js';
import { pictureUrl } from './editor.js';

const MAX = 8;
export function card(n, { act, inList = '' } = {}) {
  const names = byName('names'), titled = n.title && names.some(x => norm(x.name) === norm(n.title.replace(/:\s*$/, '')));
  const open = n.items.filter(i => !i.done && i.text), done = n.items.length - n.items.filter(i => !i.done).length;
  const labels = n.labels.map(id => store.labels.get(id)?.name).filter(Boolean);
  const late = n.remind && n.remind.at <= Date.now();
  const el = h('article.card', { 'data-id': n.id, 'data-color': n.color },
    n.pics[0] && h('div.card-pic', null, h('img', { src: pictureUrl(n.pics[0]), alt: n.pics[0].alt || '', width: n.pics[0].w, height: n.pics[0].h, loading: 'lazy' }), n.pics.length > 1 ? h('span.more-pics', null, `+${n.pics.length - 1}`) : null),
    n.title && h('h3', null, titled ? h('mark', null, n.title) : n.title),
    n.kind === 'list'
      ? h('ul.ticks', null, open.slice(0, MAX).map(i => h('li', null, h('label', null, h('input', { type: 'checkbox', 'aria-label': i.text, onchange: () => act?.tick(n.id, i.id) }), h('span', null, painted(i.text, names)))))) 
      : n.text && h('p.card-text', null, painted(n.text, names)),
    n.kind === 'list' && (open.length > MAX || done) ? h('p.card-more', null, [open.length > MAX && `${open.length - MAX} more`, done && `${done} ticked`].filter(Boolean).join(', ')) : null,
    labels.length || n.remind || inList ? h('div.chips', null, inList && h('span.chip', null, inList), n.remind && h('span.chip' + (late ? '.late' : ''), null, icon('bell'), when(n.remind.at)), labels.map(l => h('span.chip', null, l))) : null,
  );
  el.prepend(h('a.open', { href: `#/note/${encodeURIComponent(n.id)}`, 'aria-label': firstWords(n) + (n.pinned ? ', pinned' : '') }));
  if (act) el.append(...act.tools(n, el));
  return el;
}

/** "Mum," with everything that waits for her. The comma turns into a full stop when nothing is left. */
export function nameList(name, lines, { tick, add, link = true, big = 'h1' }) {
  const left = lines.filter(l => !l.said).length;
  const input = h('input', { type: 'text', placeholder: `Something else for ${name.name}`, 'aria-label': `Something else for ${name.name}`, enterKeyHint: 'send', maxLength: 500 });
  return h('div.names-page', null,
    h('p.kicker', null, left ? (left === 1 ? 'One thing for' : `${left} things for`) : lines.some(l => l.said) ? 'That was everything for' : 'Nothing waiting for'),
    h(big + '.name', { tabindex: -1 }, h('b', null, name.name), h('span', { 'aria-hidden': 'true' }, left ? ',' : '.')),
    h('ul.say', null, lines.map(l => h('li' + (l.said ? '.said' : ''), { 'data-key': l.key }, h('label', null, h('input', { type: 'checkbox', checked: l.said, onchange: e => tick(l, e.target.checked) }), h('span', null, l.text)),
      link && l.from ? h('a', { href: `#/note/${encodeURIComponent(l.note)}` }, `in ${l.from}`) : null))),
    add && h('form.add', { onsubmit: e => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ''; add(v); } } }, icon('plus'), input, h('button.btn', null, 'Add')),
  );
}

export function linesFor(id, notes) {
  const names = [...store.names.values()];
  return notes.flatMap(n => waitingLines(n, names).filter(l => l.who === id).map(l => {
    const alone = n.kind === 'text' ? n.text.trim().split('\n').length === 1 && !n.title : n.items.length === 1 && !n.title;
    return { ...l, note: n.id, key: `${n.id}/${l.row}`, alone, archived: n.archived, created: n.created,
      from: alone || norm(n.title.replace(/:$/, '')) === norm(store.names.get(id)?.name) ? '' : n.title ? `“${n.title}”` : 'a longer note' };
  }));
}
/** Names with something waiting, the newest first. */
export function waitingNames(notes) {
  const names = [...store.names.values()], count = new Map();
  for (const n of notes) for (const l of waitingLines(n, names)) if (!l.said) { const c = count.get(l.who) || { n: 0, at: 0 }; count.set(l.who, { n: c.n + 1, at: Math.max(c.at, n.created) }); }
  return [...count].map(([id, c]) => ({ ...store.names.get(id), count: c.n, at: c.at })).sort((a, b) => b.at - a.at);
}
export { iconButton };
