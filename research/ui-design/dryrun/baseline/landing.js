(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const names = { plain: 'White', butter: 'Butter', peach: 'Peach', pink: 'Pink', lilac: 'Lilac', sky: 'Sky', mint: 'Mint', stone: 'Stone' };

  /* ---- the live note: saved in the same place the app reads from ---- */
  const live = $('live'), text = $('livetext'), say = $('livesay'), send = live.querySelector('[type=submit]');
  const opened = Dogear.open();
  const hint = say.textContent;
  let kept = false;
  const setColor = c => { live.dataset.color = c; $('papers').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); };
  Dogear.COLORS.forEach(c => { const b = el('button'), i = el('i', 'sheet'); b.type = 'button'; b.dataset.c = c; b.ariaLabel = b.title = names[c]; i.dataset.color = c; b.append(i); b.onclick = () => setColor(c); $('papers').append(b); });
  setColor('plain');
  $('livecorner').onclick = () => { const on = live.toggleAttribute('data-folded'); $('livecorner').setAttribute('aria-pressed', on); };
  text.addEventListener('input', () => { send.disabled = !text.value.trim(); if (kept) { kept = false; send.textContent = 'Keep this note'; say.textContent = hint; } });
  live.addEventListener('submit', async e => {
    e.preventDefault();
    if (kept) { location.href = 'app/index.html'; return; }
    if (!text.value.trim()) return;
    send.disabled = true;
    const r = await opened;
    try {
      if (!r.ok) throw new Error(r.why);
      await Dogear.insert([{ ...Dogear.parseQuick(text.value), color: live.dataset.color, folded: live.hasAttribute('data-folded') }]);
      kept = true; say.textContent = 'Kept on this device.'; send.textContent = 'See it in the app';
    } catch (err) { console.error(err); say.textContent = 'This browser will not let pages save. A private window can cause that.'; }
    send.disabled = false;
  });

  /* ---- the shelf: fold a corner and the note moves to the front ---- */
  const shelf = $('shelf');
  const demo = [['butter', 'Parcel', 'Behind the blue bins.\nCode 0471.'], ['sky', 'Song', 'The one from the petrol station. Woman singing, trumpet at the end.'], ['pink', 'Clinic', 'Bring the old x-ray.\nSecond door, not the first.'], ['mint', 'Tomatoes', 'Water at the root.\nPinch the side shoots.'], ['plain', 'Spare key', 'Mrs Nowak, second floor. She is home after four.']]
    .map(([c, t, p], n) => { const a = el('article', 'sheet demo'), b = el('button', 'corner'); a.dataset.color = c; b.type = 'button'; a.append(el('h3', '', t), el('p', '', p), b); const o = { a, b, n, on: false, t }; b.onclick = () => { o.on = !o.on; place(true); b.focus({ preventScroll: true }); }; return o; });
  function place(move) {
    const was = new Map(demo.map(o => [o, o.a.getBoundingClientRect()]));
    demo.forEach(o => { o.a.toggleAttribute('data-folded', o.on); o.b.setAttribute('aria-pressed', o.on); o.b.ariaLabel = `${o.on ? 'Unfold' : 'Fold'} the corner of ${o.t}`; });
    shelf.append(...[...demo].sort((x, y) => y.on - x.on || x.n - y.n).map(o => o.a));
    if (move && !calm.matches) demo.forEach(o => { const a = was.get(o), b = o.a.getBoundingClientRect(); if (a.x !== b.x || a.y !== b.y) o.a.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  }
  demo[2].on = true; place();

  /* ---- a note drawn the way the app draws it ---- */
  function sheet(n, color, onTick) {
    const a = el('article', 'sheet result'); a.dataset.color = color;
    if (n.title) a.append(el('h3', '', n.title));
    if (n.text) a.append(el('p', '', n.text));
    if (n.items.length) { const u = el('ul'); [...n.items].sort((x, y) => x.done - y.done).forEach(i => { const li = el('li'), l = el('label'), c = el('input', 'tick'); c.type = 'checkbox'; c.checked = i.done; c.dataset.i = i.id; c.onchange = () => { i.done = c.checked; onTick(i.id); }; l.append(c, el('span', '', i.text)); li.append(l); u.append(li); }); a.append(u); }
    if (n.labels.length) a.append(el('p', 'tags', n.labels.map(l => '#' + l).join('  ')));
    a.append(el('i', 'bk'));
    return a;
  }
  function board(box, n, color) {
    const draw = id => { const ys = new Map([...box.querySelectorAll('.tick')].map(c => [c.dataset.i, c.getBoundingClientRect().top])); box.replaceChildren(sheet(n, color, i => setTimeout(() => draw(i), 220))); if (!calm.matches) box.querySelectorAll('.tick').forEach(c => { const d = ys.get(c.dataset.i) - c.getBoundingClientRect().top; if (d) c.closest('li').animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); if (id) box.querySelector(`[data-i="${id}"]`)?.focus({ preventScroll: true }); };
    draw();
  }
  const quick = () => { const n = Dogear.parseQuick($('quick').value); if (Dogear.isBlank({ ...n, images: [] })) n.text = 'An empty note is not kept.'; board($('quickout'), n, 'plain'); };
  $('quick').addEventListener('input', quick); quick();
  board($('tickout'), { title: 'Before we leave', text: '', labels: ['trips'], items: [['Water the plants', true], ['Windows, all of them'], ['Bin bag down'], ['Passports, both']].map(([t, d]) => ({ id: Dogear.uid(), text: t, done: !!d })) }, 'mint');

  const lines = ['Spare key: Mrs Nowak, second floor', 'Keyboard for Jan, the quiet kind', 'Turkey soup, the one with lemon', 'Bike lock 2208', 'Ask Ola about the monkey puzzle tree', 'Parcel code 0471, behind the bins', 'Second door at the clinic'];
  function find() {
    const q = $('find').value.trim().toLowerCase(), out = $('findout'), hits = lines.filter(l => l.toLowerCase().includes(q)).slice(0, 4);
    out.replaceChildren(...hits.map(l => { const li = el('li'), at = l.toLowerCase().indexOf(q); if (q) li.append(l.slice(0, at), el('mark', '', l.slice(at, at + q.length)), l.slice(at + q.length)); else li.textContent = l; return li; }), ...(hits.length ? [] : [el('li', '', 'Nothing here says that. Try door, lock or 0471.')]));
  }
  $('find').addEventListener('input', find); find();
})();
