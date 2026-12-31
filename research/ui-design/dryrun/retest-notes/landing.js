// The page uses the app's own parts: the same field, the same parser, the same list.
import { h, icon, field } from './app/js/dom.js';
import { waitingLines, setSaid, newName } from './app/js/lines.js';
import { nameList, card } from './app/js/card.js';
import { store, clean } from './app/js/store.js';
import { samples } from './app/js/samples.js';

// ---- try it ----
{
  const names = [{ id: 'mum', name: 'Mum' }, { id: 'ewa', name: 'Ewa' }];
  let on = 'mum';
  const f = field({ names: () => names, value: 'Stamps, light bulbs\nMum: return the ladder\nMum: how long do dumplings boil?\nEwa: your umbrella is at my place\n', 'aria-label': 'A note to change', placeholder: 'Mum: return the ladder', spellcheck: false, oninput: draw, onclick: offers, onkeyup: offers });
  const offer = h('div'), who = h('div.who');
  const note = () => clean({ id: 'n', text: f.area.value });
  function offers() {
    const a = f.area, v = a.value, at = v.lastIndexOf('\n', a.selectionStart - 1) + 1, end = v.indexOf('\n', at), name = newName(v.slice(at, end < 0 ? undefined : end), names);
    if (offer.dataset.for === (name || '')) return; offer.dataset.for = name || '';
    offer.replaceChildren(...(name ? [h('button.offer', { type: 'button', onclick: () => { const n = { id: name.toLowerCase(), name }; names.push(n); on = n.id; offer.dataset.for = ''; offer.replaceChildren(); f.paint(); draw(); f.area.focus(); } }, icon('plus'), h('span', null, 'Keep this line for ', h('b', null, name)))] : []));
  }
  function draw() {
    const all = waitingLines(note(), names).map(l => ({ ...l, key: String(l.row) })), left = id => all.filter(l => l.who === id && !l.said).length;
    const used = names.filter(n => all.some(l => l.who === n.id)); if (!used.some(n => n.id === on)) on = used[0]?.id || on;
    const n = names.find(x => x.id === on), mine = all.filter(l => l.who === on);
    who.replaceChildren(h('p.label', null, 'Who are you with?'), h('div.tabs', null, used.map(x => h('button', { type: 'button', 'aria-pressed': String(x.id === on), 'aria-label': `${x.name}, ${left(x.id)}`, onclick: () => { on = x.id; draw(); who.querySelector('[aria-pressed="true"]')?.focus(); } }, x.name, h('sup', null, left(x.id))))),
      nameList(n, mine, { link: false, big: 'h2', tick: (l, said) => { f.set(setSaid(note(), l.row, said).text); draw(); who.querySelector(`[data-key="${l.key}"] input`)?.focus(); } }));
    offers();
  }
  document.querySelector('#try').replaceChildren(h('div.paper', null, h('p.label', null, 'Your note. Type in it.'), f, offer), who);
  draw();
}

// ---- the app itself, or its cards on a small screen ----
{
  const box = document.querySelector('#window'), wide = matchMedia('(min-width: 900px)');
  samples();
  const show = () => box.replaceChildren(wide.matches
    ? h('iframe', { src: 'app/?demo', title: 'The app with sample notes', loading: 'lazy' })
    : h('div.cut', { inert: true }, h('div.wall', null, [...store.notes.values()].filter(n => !n.archived).slice(0, 12).map(n => card(clean({ ...n, pics: n.pics.map(p => ({ ...p, id: 'l' + p.id, url: 'app/' + p.url })) }))))));
  wide.addEventListener('change', show); show();
}

// ---- three ways ----
{
  const names = [{ id: 'm', name: 'Mum' }, { id: 'h', name: 'Hardware shop' }, { id: 'd', name: 'Dentist' }], get = () => names;
  const way = (head, text, title) => {
    const result = h('p.result', { role: 'status' });
    const t = title && field({ names: get, title: true, value: title, 'aria-label': 'Title', placeholder: 'Title', oninput: draw }), f = field({ names: get, value: text, 'aria-label': head, placeholder: 'Mum: …', oninput: draw });
    t?.classList.add('ed-title');
    function draw() {
      const by = waitingLines(clean({ id: 'x', title: t?.area.value, text: f.area.value }), names).reduce((m, l) => m.set(l.who, [...(m.get(l.who) || []), l]), new Map());
      result.replaceChildren(...(by.size ? [...by].flatMap(([id, l], i) => [i ? ', ' : '', `${l.length === 1 ? 'One thing' : l.length + ' things'} for `, h('b', null, names.find(n => n.id === id).name)]) : ['An ordinary note.']));
    }
    draw();
    return h('div.way', null, h('h3', null, head), h('div.slip', null, t, f), result);
  };
  document.querySelector('#ways').append(way('One line', 'Mum: return the ladder'), way('A few lines under a name', 'Hardware shop:\nscrews 4 × 40\nsandpaper'), way('The whole note', 'The left one hurts when I drink something cold\nIs the night guard still all right?', 'Dentist'));
}
