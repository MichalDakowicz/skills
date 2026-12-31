// The demo on this page is the app's own editor, runner and explanations, not a copy.
import { moth, mothIds } from './app/moths.js';
import { GUIDE, explain } from './app/errors.js';
import { paint } from './app/lex.js';
import { run, warm } from './app/runner.js';
import { editor } from './app/editor.js';
import { arrive, leave } from './app/fly.js';
import { UNITS, LESSONS } from './app/course.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const words = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
document.querySelectorAll('[data-m]').forEach(e => { e.innerHTML = moth(e.dataset.m); });

/* hero: one broken line, really run */
const told = $('#told'), ask = $('#ask'), tip = $('#tip'), stage = $('.try');
let big = null, busy = false, at = '';
const seat = (id, fly, line) => {
  if (big && at === id) return;
  if (big && at) leave(big, 260, -300);
  if (!big || at) { big = document.createElement('span'); big.className = 'hero-moth'; stage.append(big); }
  if (line) big.style.top = `${$('#ed').offsetTop + 32 + (line - 1) * 48}px`; // its body sits on the broken line
  big.innerHTML = moth(id); at = id; if (fly) arrive(big, 380, -320);
};
const tell = (code, r) => { const m = explain(code, r); told.innerHTML = `<h3>${GUIDE[m.id].n}${m.line ? ` is on line ${m.line}` : ''}</h3><p>${words(m.what)} ${words(m.look)}</p>`; return m; };
const START = 'console.log("Hello";';
const ed = editor($('#ed'), { code: START, label: 'Code you can edit. Escape, then Tab to leave.', onInput: () => { tip.textContent = 'Now run it.'; } });
async function go() {
  if (busy) return; busy = true;
  const code = ed.code, r = await run(code); busy = false;
  if (r.status === 'dead') { told.innerHTML = '<p>Your browser did not let the code start here. The course may still work.</p>'; return; }
  if (r.status === 'ok') {
    ed.land('', 0);
    if (big && at) { leave(big, 300, -340); big = null; at = ''; }
    ask.textContent = r.out.length ? 'There it goes.' : 'It has left, and it is very quiet.';
    told.innerHTML = r.out.length ? `<pre>${esc(r.out.slice(0, 6).join('\n'))}</pre><p>That was your first repair. Lesson 1 starts just as small.</p>` : '<p>The code runs and prints nothing. Put the <code>console.log</code> line back to see it speak.</p>';
    tip.textContent = 'Break it again if you like.';
  } else { const m = tell(code, r); ed.land(m.id, m.line); seat(m.id, true, m.line); ask.textContent = 'Something landed.'; tip.textContent = 'Fix the line and run it again.'; }
}
$('#run').onclick = go;
addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target === ed.el) { e.preventDefault(); go(); } });
// First sight: the moth is already sitting there and named, nothing has to move to be understood.
seat('bracket', true, 1); ed.land('bracket', 1);
told.innerHTML = `<h3>The Open Bracket is on line 1</h3><p>${words('The `(` on this line is never closed. Add `)` where its part ends.')}</p>`;
warm();

/* the twelve */
const pick = $('#pick'), shown = $('#shown');
pick.innerHTML = mothIds.map((m, i) => `<button type="button" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-id="${m}">${moth(m)}${GUIDE[m].n}</button>`).join('');
const show = id => { const g = GUIDE[id]; shown.innerHTML = `<div><h3>${g.n}</h3><p>${esc(g.what)}</p><p>${esc(g.look)}</p></div><div><h4>Lands here</h4><pre>${paint(g.bad)}</pre></div><div><h4>Leaves again</h4><pre>${paint(g.good)}</pre></div>`; };
const choose = b => { for (const x of pick.children) { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; } show(b.dataset.id); };
pick.onclick = e => { const b = e.target.closest('button'); if (b) choose(b); };
pick.onkeydown = e => { const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return; e.preventDefault(); const l = [...pick.children], b = l[(l.indexOf(document.activeElement) + step + l.length) % l.length]; choose(b); b.focus(); };
show(mothIds[0]);

/* the three parts of a lesson, from real steps */
const step = id => LESSONS.flatMap(l => l.steps).find(s => s.id === id);
$('#l1').innerHTML = paint(step('again-for').code); $('#l2').innerHTML = paint(step('text-55').code); $('#l3').innerHTML = paint(step('choose-coat').sol);
$('#gs').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('#gs').children) x.setAttribute('aria-pressed', x === b); $('#gr').innerHTML = (b.textContent === '55' ? '<strong>As you said.</strong> ' : '<strong>It prints 55.</strong> ') + 'One side is text, so + glues instead of adding.'; };

$('#lessons').innerHTML = LESSONS.map(l => `<li><a href="app/#/l/${l.id}/1">${moth(l.m)}<span><strong>${esc(l.t)}</strong><span>${esc(l.g)}</span></span></a></li>`).join('') + `<li class="soon">Not written yet: ${UNITS.slice(1).map(u => esc(u.t)).join(', ')}.</li>`;

/* the end: they sit around the lamp */
const spots = [['quote', 8, 16, -18], ['name', 80, 10, 14], ['loop', 2, 52, 12], ['const', 88, 50, -14], ['mixed', 14, 80, -8], ['twice', 76, 78, 10], ['token', 27, 7, 20], ['bracket', 64, 22, -10]];
$('#around').innerHTML = spots.map(([m, x, y, r]) => `<span style="left:${x}%;top:${y}%;rotate:${r}deg">${moth(m)}</span>`).join('');
