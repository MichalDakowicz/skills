import { UNITS, LESSONS } from './course.js';
import { moth, mothIds } from './moths.js';
import { GUIDE } from './errors.js';
import { paint } from './lex.js';
import { judge } from './judge.js';
import { warm } from './runner.js';
import { editor } from './editor.js';
import { arrive } from './fly.js';
import * as store from './store.js';

const $ = (s, el = document) => el.querySelector(s);
const main = $('#main'), root = document.documentElement;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const words = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); // `x` in our own sentences becomes code
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), KEY = mac ? '⌘ Enter' : 'Ctrl Enter';
const mouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const live = t => { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = t.replace(/<[^>]+>|`/g, ''); }, 30); };
const TICK = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5 8.5 15 16.5 5"/></svg>';

let state = store.load(), view = 0, onKeyRun = null, sync = null, first = true;
const STEPS = LESSONS.flatMap(l => l.steps.map((s, i) => ({ ...s, lesson: l, n: i + 1 })));
const byId = Object.fromEntries(STEPS.map(s => [s.id, s]));
const link = s => `#/l/${s.lesson.id}/${s.n}`;
const doneIn = l => l.steps.filter(s => state.done[s.id]).length;
const resume = () => {
  const at = byId[state.last];
  if (!at) return STEPS.find(s => !state.done[s.id]) || STEPS[0];
  if (!state.done[at.id]) return at;
  const i = STEPS.indexOf(at);
  return STEPS.slice(i + 1).find(s => !state.done[s.id]) || STEPS.find(s => !state.done[s.id]) || at;
};

/* ---------- the working screen: lessons and the blank sheet share it ---------- */
function bench(step, left) {
  const free = step.k === 'free', write = step.k === 'write', guess = step.k === 'guess';
  const start = step.code || '', id = step.id, mine = guess ? null : store.getCode(id);
  main.innerHTML = `<div class="bench ${free ? 'is-free' : ''}">
    <section class="brief">${left}
      ${guess ? `<fieldset class="opts"><legend>${step.q}</legend>${step.opts.map((o, i) => `<label><input type="radio" name="guess" value="${i}"><span>${esc(o)}</span></label>`).join('')}<p class="pick" role="alert"></p></fieldset>` : ''}
      ${write ? `<h2 class="small">${'What should be true in the end'}</h2><ul class="goals">${step.goals.map(g => `<li><span class="box">${TICK}</span><span><span class="g">${esc(g.say)}</span><span class="note"></span></span></li>`).join('')}</ul>` : ''}
      <div class="hints" tabindex="-1"></div>
    </section>
    <section class="hung" aria-label="${guess ? 'The code' : 'Your code'}">
      <div class="sheet paper"><div class="edhost"></div><div class="result" tabindex="0" role="region" aria-label="Result"></div></div>
      <div class="bar paper"><div class="keys" hidden>${['(', ')', '{', '}', '[', ']', '"', '`', ';', '=', '<', '>', '+', '*', '$'].map(k => `<button type="button" tabindex="-1" aria-label="Type ${esc(k)}">${esc(k)}</button>`).join('')}</div>
        <button class="btn run" type="button"></button>
        ${write ? '<button class="quiet hint" type="button"></button>' : ''}
        ${guess ? '' : '<button class="quiet again" type="button">Start again</button>'}
        ${free ? '' : `<a class="quiet skip-step" href="${after(step)}">${write || guess ? 'Skip' : 'Go on'}</a>`}
        <span class="keysay">${KEY}</span></div>
    </section></div>`;
  if (!guess) queueMicrotask(() => $('.edhost', main)?.insertAdjacentHTML('beforeend', '<span class="leave">Esc, then Tab leaves the code</span>'));
  const me = view, runB = $('.run', main), res = $('.result', main), again = $('.again', main);
  let done = false, busy = false, ran = false, lost = null;
  const ed = editor($('.edhost', main), { code: mine ?? start, readonly: guess, label: `Code editor. Escape, then Tab to leave. ${mac ? 'Command' : 'Control'} Enter runs the code.`, describe: free ? null : 'task', tabMoves: () => state.tab,
    onInput: v => { store.putCode(id, v); lost = null; if (again) again.textContent = 'Start again'; if (ran) stale(); } });
  const label = () => { runB.textContent = done ? (step.n === step.lesson?.steps.length ? 'Finish the lesson' : 'Next step') : guess ? 'Run it and see' : 'Run'; const skip = $('.skip-step', main); if (skip) skip.hidden = done; };
  const stale = () => { if (res.classList.contains('old')) return; res.classList.add('old'); done = false; label(); };
  const idle = () => { res.className = 'result'; res.innerHTML = `<p class="hush">${guess ? 'What do you think it prints?' : 'What it prints will appear here.'}</p>`; };
  label(); idle();

  const lines = out => `<pre class="out">${out.map(l => `<span>${l === '' ? ' ' : esc(l)}</span>`).join('')}</pre>`;
  const printed = (out, head) => out.length ? `<h2 class="small">${head}</h2>${lines(out)}` : '';
  const meet = (id, line) => { const known = !!state.moths[id]; state = store.save(s => { s.moths[id] = { line: (ed.code.split('\n')[line - 1] || '').trim(), step: byId[step.id] ? step.id : null }; }); return !known; };

  async function go() {
    if (busy || me !== view) return;
    if (done) { location.hash = after(step); return; }
    let pick = null;
    if (guess) { pick = $('input:checked', main); if (!pick) { $('.pick', main).textContent = 'Pick one first. A guess is enough.'; $('.opts input', main).focus(); return; } $('.pick', main).textContent = ''; }
    busy = true; runB.setAttribute('aria-busy', 'true'); res.classList.add('wait');
    const slow = setTimeout(() => { runB.textContent = 'Running'; }, 150), code = ed.code;
    const r = await judge(step, code);
    clearTimeout(slow);
    if (me !== view) return;
    busy = false; runB.removeAttribute('aria-busy'); ran = true; res.className = 'result'; res.scrollTop = 0;
    const changed = ed.code !== code; // typed while it ran: the answer below is already old
    if (r.status === 'dead') { label(); res.innerHTML = '<p>The part of this page that runs code did not start. Your code is safe. Reload the page and try again.</p>'; live('The code could not be run. Reload the page.'); return; }
    [...main.querySelectorAll('.goals li')].forEach((li, i) => {
      const g = r.goals[i]; li.className = g.ok ? 'ok' : g.note ? 'no' : '';
      $('.note', li).textContent = g.ok ? '' : g.note || ''; $('.g', li).setAttribute('data-say', g.ok ? 'Done: ' : 'Open: ');
    });
    const m = r.moth;
    if (r.status !== 'ok') {
      const fresh = meet(m.id, m.line), g = GUIDE[m.id];
      ed.land(m.id, m.line, fresh);
      res.innerHTML = `<div class="landed"><a class="plate" href="#/moths/${m.id}" aria-label="More about ${g.n}">${moth(m.id)}</a><div><h2 class="who">${g.n}${m.line ? ` <span>on line ${m.line}</span>` : ''}</h2><p>${words(m.what)}</p><p>${words(m.look)}</p>${m.raw ? `<p class="raw">Your browser says: <code>${esc(m.raw)}</code></p>` : ''}</div></div>${printed(r.out.slice(0, 40), r.out.length > 40 ? 'Printed before I stopped it, first 40 lines' : 'Printed before it stopped')}`;
      if (fresh && !m.line) arrive($('.plate .moth', res));
      live(`${g.n}${m.line ? ` on line ${m.line}` : ''}. ${m.what} ${m.look}`);
    } else {
      const left = ed.release();
      done = guess || (r.ok && (write || (!free && !!code.trim())));
      if (free) done = false;
      let say = '';
      if (guess) { const right = +pick.value === step.a; say = `<div class="yes"><p><strong>${right ? 'As you said.' : 'Not what you guessed, and that is the useful kind.'}</strong> ${step.after}</p></div>`; }
      else if (done) say = `<div class="yes">${TICK}<p>${left ? '<strong>It has left.</strong> ' : write ? '<strong>That does it.</strong> ' : ''}${step.after}</p></div>`;
      else if (m) { const fresh = meet(m.id, 0), g = GUIDE[m.id], open = r.goals.find(x => !x.ok); say = `<div class="landed"><a class="plate" href="#/moths/${m.id}" aria-label="More about ${g.n}">${moth(m.id)}</a><div><h2 class="who">${g.n}</h2><p>The code runs. ${m.id === 'mixed' ? 'Somewhere text and number met in one sum.' : 'It does something other than asked.'}</p><p>${esc(open?.note || '')}</p></div></div>`; if (fresh) setTimeout(() => { const p = $('.plate .moth', res); if (p) arrive(p); }); }
      else if (write) say = `<p class="hush">The code runs. Nothing to see yet.</p>`;
      res.innerHTML = m ? say + printed(r.out, 'Printed') : (printed(r.out, 'Printed') || (write || !code.trim() ? '' : '<p class="hush">It ran and printed nothing.</p>')) + say;
      if (free && !code.trim()) res.innerHTML = '<p class="hush">The sheet is empty. Write a line first.</p>';
      live(done ? `Done. ${r.out.length ? 'Printed: ' + r.out.slice(0, 5).join(', ') + '. ' : ''}${step.after}` : m ? `${GUIDE[m.id].n}. ${r.goals.find(x => !x.ok)?.note || ''}` : r.out.length ? 'Printed: ' + r.out.slice(0, 5).join(', ') : r.goals.find(x => !x.ok)?.note || 'It ran and printed nothing.');
      if (done) { state = store.save(s => { s.done[id] = 1; }); $(`.steps a[aria-current]`, main)?.parentElement.classList.add('ok'); }
    }
    label(); if (changed) stale();
    if (res.getBoundingClientRect().bottom > innerHeight - 70 || res.getBoundingClientRect().top < 0) res.scrollIntoView({ block: innerWidth < 1000 ? 'center' : 'nearest', behavior: 'auto' });
  }
  runB.onclick = () => { if (!mouse()) ed.el?.blur(); go(); };
  onKeyRun = go;

  if (again) again.onclick = () => {
    if (lost !== null) { ed.set(lost, true); store.putCode(id, lost); lost = null; again.textContent = 'Start again'; return; }
    const old = ed.code; if (old === start) return;
    ed.set(start, true); store.putCode(id, start); ed.release(); idle(); done = false; ran = false; label();
    lost = old; again.textContent = 'Undo, bring mine back'; live('Back to the start. The same button brings your code back.');
    main.querySelectorAll('.goals li').forEach(li => { li.className = ''; $('.note', li).textContent = ''; });
  };
  const hintB = $('.hint', main);
  if (hintB) {
    const box = $('.hints', main); let shown = 0; const all = step.hints;
    const name = () => { hintB.textContent = shown < all.length ? `Hint ${shown + 1} of ${all.length}` : 'Show a solution'; hintB.hidden = shown > all.length; };
    name();
    hintB.onclick = () => {
      if (shown < all.length) box.insertAdjacentHTML('beforeend', `<p class="tip">${all[shown]}</p>`);
      else {
        box.insertAdjacentHTML('beforeend', `<div class="tip"><p>One way to do it. Reading a solution and understanding it is learning too.</p><pre class="sol paper">${paint(step.sol)}</pre><button class="quiet" type="button">Put it in the editor</button></div>`);
        $('.tip:last-child button', box).onclick = () => { ed.set(step.sol, true); store.putCode(id, step.sol); if (ran) stale(); live('The solution is in the editor.'); };
      }
      shown++; name();
      const t = box.lastElementChild; t.tabIndex = -1; t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' });
    };
  }
  const keys = $('.keys', main);
  if (ed.el) {
    const coarse = () => matchMedia('(pointer: coarse)').matches || innerWidth < 700;
    ed.el.addEventListener('focus', () => { keys.hidden = !coarse(); });
    ed.el.addEventListener('blur', () => { keys.hidden = true; });
    keys.addEventListener('pointerdown', e => e.preventDefault());
    keys.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') ed.type(e.target.textContent); });
  }
  sync = () => { const c = store.getCode(id); if (!guess && c !== null && c !== ed.code) { ed.set(c); if (ran) stale(); } };
  return ed;
}
const after = s => s.n < s.lesson?.steps.length ? `#/l/${s.lesson.id}/${s.n + 1}` : `#/l/${s.lesson?.id}/end`;

/* ---------- screens ---------- */
function stepScreen(s) {
  const l = s.lesson;
  state = store.save(x => { x.last = s.id; });
  document.title = `${s.h} · Mothlight`;
  const ed = bench(s, `<p class="where"><a href="#/course">${esc(l.t)}</a></p>
    <nav aria-label="Steps of this lesson"><ol class="steps">${l.steps.map((x, i) => `<li class="${state.done[x.id] ? 'ok' : ''}"><a href="#/l/${l.id}/${i + 1}"${x.id === s.id ? ' aria-current="step"' : ''} aria-label="Step ${i + 1}, ${esc(x.h)}${state.done[x.id] ? ', done' : ''}">${i + 1}</a></li>`).join('')}</ol></nav>
    <h1 tabindex="-1">${esc(s.h)}</h1><div class="task" id="task">${s.t}</div>`);
  if (s.k === 'write' && mouse()) { ed.focus(); const n = ed.code === s.code ? caret(s.code) : ed.code.length; ed.el.setSelectionRange(n, n); return true; }
}
const caret = code => { const gap = code.search(/\n\n/); return gap >= 0 && !/^\n*$/.test(code.slice(gap)) ? gap + 1 : code.length; };

function sheetScreen() {
  document.title = 'Blank sheet · Mothlight';
  const ref = [['Print', 'console.log("Hi");'], ['Name a value', 'let score = 0;\nconst city = "Lublin";'], ['Text with gaps', '`${score} points`'], ['Choose', 'if (score > 10) {\n  console.log("Nice");\n} else {\n  console.log("Go on");\n}'], ['Repeat', 'for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}'], ['A list', 'const bag = ["pen", "book"];\nfor (const item of bag) {\n  console.log(item);\n}'], ['An instruction of your own', 'function double(n) {\n  return n * 2;\n}']];
  const ed = bench({ id: 'sheet', k: 'free' }, `<h1 tabindex="-1">Blank sheet</h1><div class="task" id="task"><p>Nothing to solve here. Try something, break it, see what lands. It is kept until you clear it.</p></div>
    <h2 class="small">In case you forgot how it goes</h2><div class="ref">${ref.map(([t, c]) => `<details><summary>${t}</summary><pre class="sol paper">${paint(c)}</pre></details>`).join('')}</div>`);
  $('.again', main).textContent = 'Clear the sheet';
  if (mouse()) { ed.focus(); ed.el.setSelectionRange(ed.code.length, ed.code.length); return true; }
}

function endScreen(l) {
  const i = LESSONS.indexOf(l), next = LESSONS[i + 1], here = mothIds.filter(m => l.steps.some(s => s.id === state.moths[m]?.step)), open = l.steps.filter(s => !state.done[s.id]);
  state = store.save(s => { s.last = l.steps[l.steps.length - 1].id; });
  document.title = `End of ${l.t} · Mothlight`;
  main.innerHTML = `<div class="end"><div class="end-l"><p class="where"><a href="#/course">${esc(l.t)}</a></p><h1 tabindex="-1">${next ? 'This is a good place to stop.' : 'That was all of it, for now.'}</h1>
    <p>${esc(l.can)}</p>${next ? `<p>Or go on with <strong>${esc(next.t)}</strong>. ${esc(next.g)}</p>` : '<p>The next units are not written yet. The blank sheet is yours, and it has room for anything you can think of.</p>'}
    ${open.length ? `<p class="open">You skipped ${open.length === 1 ? 'one step' : open.length + ' steps'}: ${open.map(s => `<a href="#/l/${l.id}/${l.steps.indexOf(s) + 1}">${esc(s.h)}</a>`).join(', ')}. You can do ${open.length === 1 ? 'it' : 'them'} another day or not at all.</p>` : ''}
    <div class="two"><a class="btn" href="#/rest">Done for today</a><a class="btn" href="${next ? `#/l/${next.id}/1` : '#/sheet'}">${next ? 'Next lesson' : 'Blank sheet'}</a></div></div>
    <div class="hung"><span class="star">${moth(l.m)}</span><div class="sheet paper"><h2>When to use it</h2><p>${esc(l.when)}</p>${here.length ? `<h2>What landed</h2><ul class="perch">${here.map(m => `<li><a href="#/moths/${m}">${moth(m)}<span>${GUIDE[m].n}</span></a></li>`).join('')}</ul>` : ''}</div></div></div>`;
}

function restScreen() {
  document.title = 'Lamp out · Mothlight';
  root.dataset.light = 'dark';
  const n = resume(), met = mothIds.filter(m => state.moths[m]);
  const spots = [[8, 10, -14], [70, 6, 10], [12, 72, 12], [80, 66, -8], [40, 4, -16], [48, 82, -12], [86, 34, 16], [28, 84, 6], [2, 40, 18], [66, 84, 8], [24, 20, -20], [58, 14, 14]];
  main.innerHTML = `<div class="rest"><div class="roost" aria-hidden="true">${met.map((m, i) => `<span style="left:${spots[i % 12][0]}%;top:${spots[i % 12][1]}%;rotate:${spots[i % 12][2]}deg">${moth(m)}</span>`).join('')}</div>
    <h1 tabindex="-1">Lamp out.</h1><p>Your code is kept. Next time you start at <strong>${esc(n.h)}</strong>, whenever that is.</p><a class="btn" href="#/">Light the lamp</a></div>`;
}

function courseScreen() {
  document.title = 'Course · Mothlight';
  const at = resume();
  main.innerHTML = `<div class="page"><h1 tabindex="-1">${UNITS[0].t}</h1><p class="lead">Unit 1. Eight lessons with five or six short steps each. Go in order or jump around, everything stays open.</p>
    <ol class="lessons">${LESSONS.map(l => { const d = doneIn(l), n = l.steps.length, here = at.lesson === l, to = here ? at.n : Math.max(1, l.steps.findIndex(s => !state.done[s.id]) + 1);
      return `<li class="${here ? 'here' : ''} ${d === n ? 'all' : ''}"><a href="#/l/${l.id}/${to}"><span class="lm ${state.moths[l.m] ? '' : 'unmet'}">${moth(l.m)}</span><span class="lt"><strong>${esc(l.t)}</strong><span>${esc(l.g)}</span></span><span class="ld"><span class="dots" aria-hidden="true">${l.steps.map(s => `<i class="${state.done[s.id] ? 'on' : ''}"></i>`).join('')}</span><span>${here ? 'You are here. ' : ''}${d === n ? 'Done' : d ? `${d} of ${n} steps` : `${n} steps`}</span></span></a></li>`; }).join('')}</ol>
    <h2>Not written yet</h2><p class="lead">This is the plan for the rest. There is nothing behind these names so far.</p>
    <div class="later">${UNITS.slice(1).map((u, i) => `<section><h3>Unit ${i + 2}. ${esc(u.t)}</h3><ul>${u.soon.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
}

function mothsScreen() {
  document.title = 'Moths · Mothlight';
  const met = mothIds.filter(m => state.moths[m]).length;
  main.innerHTML = `<div class="page wide"><h1 tabindex="-1">What can land on your code</h1><p class="lead">Twelve kinds of mistake that everybody makes, beginners and experts. ${met ? `${met === 12 ? 'All of them have' : met === 1 ? 'One has' : met + ' have'} landed on your code so far. The others are here to read about.` : 'None has landed on your code so far. You can read about them all the same.'}</p>
    <ul class="guide paper">${mothIds.map(m => `<li class="${state.moths[m] ? '' : 'unmet'}"><a href="#/moths/${m}">${moth(m)}<strong>${GUIDE[m].n}</strong><span>${esc(short(m))}</span></a></li>`).join('')}</ul></div>`;
}
const short = m => ({ name: 'a name that does not exist', bracket: 'a bracket left open', quote: 'a quote left open', token: 'a sign in the wrong place', undef: 'asking nothing for something', nofn: 'calling what cannot be called', const: 'changing a const', twice: 'one name made twice', loop: 'a loop without an end', early: 'used before it is made', mixed: 'text and number in one sum', quiet: 'runs, but the answer is off' })[m];

function mothScreen(id) {
  const g = GUIDE[id], mine = state.moths[id], from = byId[mine?.step];
  document.title = `${g.n} · Mothlight`;
  main.innerHTML = `<div class="page one"><p class="where"><a href="#/moths">Moths</a></p>
    <div class="hung"><div class="sheet paper big">${moth(id)}<p>On its wings: ${g.wing}.</p></div></div>
    <div class="about"><h1 tabindex="-1">${g.n}</h1><p class="raw"><code>${esc(g.real)}</code></p>
      <h2 class="small">What happened</h2><p>${esc(g.what)}</p><h2 class="small">Where to look</h2><p>${esc(g.look)}</p>
      <div class="pair"><div><h2 class="small">Lands here</h2><pre class="sol paper">${paint(g.bad)}</pre></div><div><h2 class="small">Leaves again</h2><pre class="sol paper">${paint(g.good)}</pre></div></div>
      ${mine ? `<h2 class="small">Last time on your code</h2><p>${mine.line ? `<code>${esc(mine.line)}</code>` : 'It had no line of its own.'}${from ? ` in <a href="${link(from)}">${esc(from.h)}</a>` : ''}</p>` : ''}</div></div>`;
}

/* ---------- moving between screens ---------- */
function show() {
  view++; onKeyRun = null; sync = null;
  state = store.load();
  root.dataset.light = state.light;
  const [, a, b, c] = location.hash.split('/');
  let focused = false;
  const l = a === 'l' && LESSONS.find(x => x.id === b);
  if (l && c === 'end') endScreen(l);
  else if (l && byId[l.steps[c - 1]?.id]) focused = stepScreen(byId[l.steps[c - 1].id]);
  else if (a === 'course') courseScreen();
  else if (a === 'moths' && GUIDE[b]) mothScreen(b);
  else if (a === 'moths') mothsScreen();
  else if (a === 'sheet') focused = sheetScreen();
  else if (a === 'rest') restScreen();
  else { location.replace(link(resume())); return; }
  const at = a === 'l' ? null : a;
  document.querySelectorAll('.top nav a').forEach(x => x.hash.split('/')[1] === at ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  scrollTo(0, places.get(location.hash) && back ? places.get(location.hash) : 0);
  if (!focused && !first) $('h1', main)?.focus({ preventScroll: true });
  first = back = false; lampSay();
}
// Back returns to the same scroll position; a new screen starts at the top.
const places = new Map(); let back = false;
addEventListener('popstate', () => { back = true; });
addEventListener('click', e => { if (e.target.closest?.('a[href^="#/"]')) { places.set(location.hash, scrollY); setTimeout(() => { back = false; }); } }, true);
addEventListener('hashchange', show);
addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.altKey && onKeyRun && !$('#settings').open) { e.preventDefault(); if (!e.repeat) onKeyRun(); } });
$('.skip').onclick = e => { e.preventDefault(); $('h1', main)?.focus(); };
addEventListener('storage', e => { if (e.key?.startsWith('mothlight:code:')) sync?.(); if (e.key === 'mothlight:v1') { state = store.load(); if (!location.hash.startsWith('#/rest')) root.dataset.light = state.light; lampSay(); } });
store.whenItCannotSave(() => { $('#trouble').hidden = false; });

/* ---------- light and settings ---------- */
const NAMES = { lamp: 'lamp on', dark: 'lamp off', day: 'daylight' }, TURN = { lamp: 'dark', dark: 'day', day: 'lamp' };
function lampSay() { $('#lamp-say').textContent = `Light: ${NAMES[root.dataset.light]}. Change to ${NAMES[TURN[root.dataset.light]]}`; $('#lamp').title = `Light: ${NAMES[root.dataset.light]}`; }
function light(v) { state = store.save(s => { s.light = v; }); root.dataset.light = v; lampSay(); }
$('#lamp').onclick = () => light(TURN[root.dataset.light]);
const set = $('#settings'), says = $('#set-say');
$('#open-settings').onclick = () => { says.textContent = ''; $('#wipe-ask').hidden = true; set.querySelector(`[value=${state.light}]`).checked = true; set.querySelector('[name=tab]').checked = state.tab; set.showModal(); };
set.addEventListener('change', e => { if (e.target.name === 'light') light(e.target.value); if (e.target.name === 'tab') state = store.save(s => { s.tab = e.target.checked; }); });
$('#copy-out').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.pack()], { type: 'application/json' })); a.download = 'mothlight-copy.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); says.textContent = 'Saved as mothlight-copy.json.'; };
$('#copy-in').onclick = () => $('#file').click();
$('#file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { if (f.size > 3e6) throw new Error('This file is too big to be a Mothlight copy.'); const r = store.unpack(await f.text()); show(); says.textContent = `Loaded. ${r.added} ${r.added === 1 ? 'piece' : 'pieces'} of code added.${r.kept ? ` In ${r.kept} ${r.kept === 1 ? 'step' : 'steps'} the code here was different, so I kept what is here.` : ''}`; } catch (x) { says.textContent = x.message; } };
$('#wipe').onclick = () => { $('#wipe-ask').hidden = false; $('#wipe-no').focus(); };
$('#wipe-no').onclick = () => { $('#wipe-ask').hidden = true; $('#wipe').focus(); };
$('#wipe-yes').onclick = () => { store.erase(); set.close(); location.hash = '#/'; show(); live('Everything is erased.'); };

// iOS keeps fixed bars behind the keyboard, so lift ours by the keyboard's height.
visualViewport?.addEventListener('resize', () => root.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'));
$('.pin').innerHTML = moth('bracket');
show(); warm();
