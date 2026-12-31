import { LESSONS, LINES } from "./lessons.js";
import * as store from "./store.js";
import { Sign } from "../shared/sign.js";
import { Editor, paint } from "../shared/editor.js";
import { run, LIMIT } from "../shared/runner.js";
import { explain } from "../shared/explain.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
// `code` and *strong* inside course texts
const rich = (s) => s.split(/(`[^`]+`)/).map((p) => (/^`.+`$/.test(p) ? `<code>${esc(p.slice(1, -1))}</code>` : esc(p).replace(/\*([^*]+)\*/g, "<strong>$1</strong>"))).join("");
const paras = (list) => list.map((p) => `<p>${rich(p)}</p>`).join("");
const TICK = '<svg class="tick" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 5.2l2.4 2.4 4.6-5"/></svg>';
const YES = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" stroke="none"/><path d="M6.5 11.5l3 3 6-7" fill="none" stroke-width="2.5"/></svg>';
const NO = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8.5" stroke-width="2.5"/></svg>';

let here = null;   // { lesson, step, id, data } of the open step, or null on an end page
let tries = 0;     // failed runs on this step since it was opened
let hints = 0;
let before = null; // code to bring back after "Start over" or a solution

const sign = new Sign($("sign"));
const editor = new Editor($("editor"), {
  label: "Your code", describedby: "tab-note", onRun: go,
  onChange(v) { store.setCode(here.id, v === here.data.code ? null : v); $("undo").hidden = true; },
});
store.whenSavingFails(() => {
  $("warn").textContent = "This browser is not storing anything right now, so your code will be gone when you close the page. Private windows often do that.";
  $("warn").hidden = false;
});

/* ---------- moving around ---------- */

const total = LESSONS.length;
const stepsOf = (n) => LESSONS[n - 1].steps.map((_, i) => `${n}.${i + 1}`);
const isDone = (n, d) => stepsOf(n).every((s) => d.has(s));
const goTo = (id) => { if (location.hash === "#" + id) route(); else location.hash = id; };

function route(first) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id === "lesson") return;
  const end = /^(\d+)\.end$/.exec(id);
  if (store.isStep(id)) openStep(id);
  else if (end && LESSONS[end[1] - 1]) openEnd(+end[1]);
  else if (id === "end") openEnd(total);
  else return location.replace("#" + store.resume());
  if (first !== true) { scrollTo(0, 0); document.querySelector("#stage:not([hidden]) h1, #arrive:not([hidden]) h1").focus({ preventScroll: true }); }
}
addEventListener("hashchange", route);

function openStep(id) {
  const [n, k] = id.split(".").map(Number);
  const lesson = LESSONS[n - 1], data = lesson.steps[k - 1];
  here = { n, k, id, lesson, data };
  tries = hints = 0;
  store.setAt(id);
  run.cancel();
  document.title = `${data.title} · Stop ${n} · Omnibus`;
  $("stage").hidden = false;
  $("arrive").hidden = true;
  $("arrive").innerHTML = "";
  $("stop-name").textContent = `Line 1, stop ${n} of ${total}: ${lesson.title}`;
  $("title").textContent = data.title;
  $("text").innerHTML = paras(data.text);
  $("undo").hidden = true;

  const guess = data.kind === "guess";
  $("editor").hidden = $("keys").hidden = $("tools").hidden = guess;
  $("still").hidden = !guess;
  if (guess) $("still").innerHTML = paint(data.code);
  else editor.value = store.code(id) ?? data.code;
  sign.set(guess ? "?" : k === 1 ? `Stop ${n}` : "");
  $("out").innerHTML = guess ? "" : `<p class="idle">${data.kind === "read" ? "What your code does shows up on the sign." : "Run it as often as you like. Nothing is counted."}</p>`;

  if (data.kind === "read") $("after").innerHTML = `<div class="prose">${paras(data.after)}</div>`;
  else if (guess) {
    $("after").innerHTML = `<div class="opts" role="group" aria-label="Answers">${data.options.map(([o], i) => `<button class="opt" type="button" aria-pressed="false" data-i="${i}">${esc(o)}</button>`).join("")}</div><div class="reply" role="status"></div>`;
  } else drawHelp();
  drawNav();
}

function drawNav() {
  const d = store.done();
  $("go").hidden = false;
  const { n, k, id, data } = here;
  $("ticks").innerHTML = LESSONS[n - 1].steps.map((s, i) => {
    const sid = `${n}.${i + 1}`, ok = d.has(sid);
    return `<li><a href="#${sid}" class="${ok ? "is-done" : ""} ${i && ok && d.has(`${n}.${i}`) ? "linked" : ""}" ${sid === id ? 'aria-current="step"' : ""} title="${esc(s.title)}" aria-label="Step ${i + 1}, ${s.kind}: ${esc(s.title)}${ok ? ", done" : ""}"><i></i></a></li>`;
  }).join("");
  $("back").disabled = false;
  $("back").style.visibility = n === 1 && k === 1 ? "hidden" : "";
  const open = data.kind !== "read" && !d.has(id);
  $("next").textContent = open ? "Skip for now" : "Continue";
  $("next").className = open ? "btn quiet" : "btn";
  drawMap(d);
}

function drawMap(d = store.done()) {
  const html = `<h2 class="map-h"><span class="badge" aria-hidden="true">1</span>${esc(LINES[0].name)}</h2><ol class="stops">${LESSONS.map((l, i) => {
    const n = i + 1, ok = isDone(n, d), to = ok ? `${n}.1` : stepsOf(n).find((s) => !d.has(s));
    return `<li><a href="#${to}" class="${ok ? "is-done" : ""}" ${n === (here?.n ?? endOf) ? 'aria-current="page"' : ""}>${TICK}<span><span class="sr">Stop ${n}: </span>${esc(l.title)}${ok ? '<span class="sr">, finished</span>' : ""}</span></a></li>`;
  }).join("")}</ol><div class="later"><h3>Not running yet</h3><ul style="display:grid;gap:.75rem">${LINES.slice(1).map((l) => `<li><span class="badge" aria-hidden="true">${l.n}</span><span><span class="sr">Line ${l.n}: </span>${esc(l.name)}</span></li>`).join("")}</ul></div>`;
  $("map").innerHTML = html;
  $("map-copy").innerHTML = html;
}

$("back").onclick = () => {
  if (!here) return goTo(`${endOf}.${LESSONS[endOf - 1].steps.length}`);
  if (here.k > 1) return goTo(`${here.n}.${here.k - 1}`);
  goTo(`${here.n - 1}.end`);
};
$("next").onclick = () => {
  if (here.data.kind === "read") store.markDone(here.id);
  goTo(here.k < here.lesson.steps.length ? `${here.n}.${here.k + 1}` : `${here.n}.end`);
};

/* ---------- the end of a stop ---------- */

let endOf = 0;
let endSign;
function openEnd(n) {
  here = null;
  endOf = n;
  run.cancel();
  const lesson = LESSONS[n - 1], d = store.done(), last = n === total;
  const open = stepsOf(n).filter((s) => !d.has(s));
  const name = (s) => LESSONS[s.split(".")[0] - 1].steps[s.split(".")[1] - 1].title;
  const later = last ? null : LESSONS[n];
  // the app opens at the next open step after this stop
  if (!last) store.setAt(stepsOf(n).at(-1));
  document.title = `End of stop ${n} · Omnibus`;
  $("stage").hidden = true;
  $("arrive").hidden = false;
  $("arrive").innerHTML = `
    <div id="end-sign"></div>
    <h1 tabindex="-1">${last ? "End of line 1" : open.length ? `Stop ${n}, for now` : `Stop ${n} is done`}</h1>
    <div class="cols">
      <section><h2>${last ? "On this stop" : "What this stop was about"}</h2><ul class="can">${lesson.learned.map(([t, code]) => `<li>${esc(t)}${code ? `<code>${esc(code)}</code>` : ""}</li>`).join("")}</ul></section>
      <div class="ways">
        ${open.length ? `<section><h2>Still open</h2><p>${open.map((s) => `<a href="#${s}">${esc(name(s))}</a>`).join(", ")}. ${open.length > 1 ? "They" : "It"} can wait.</p></section>` : ""}
        ${last ? `<section><h2>Where to now?</h2><p>Lines 2 to 5 are not running yet. Until then you can open any stop again and change its code.</p><p>What you know works everywhere: open the console of your browser and use <code>console.log</code> in place of <code>sign.show</code>. A free place to read on is <a href="https://developer.mozilla.org/en-US/docs/Learn_web_development">MDN, Learn web development</a>.</p></section>`
        : `<section><h2>A good place to get off</h2><p>Everything is kept on this device. Close the page whenever you like, for a day or for a month. You carry on at the next open step.</p></section>
        <section><h2>Or stay on</h2><p>Stop ${n + 1}: ${esc(later.title)}. ${later.steps.length} short steps.</p><a class="btn" href="#${n + 1}.1">Ride to stop ${n + 1}</a></section>`}
      </div>
    </div>`;
  endSign = new Sign($("end-sign"));
  endSign.set(last ? "Last stop" : `Next: ${later.title}`);
  $("go").hidden = true;
  drawMap(d);
}

/* ---------- running code ---------- */

async function go() {
  const mine = here, code = editor.value, writing = mine.data.kind === "write";
  const wait = setTimeout(() => { $("out").innerHTML = '<p class="idle">Running...</p>'; }, 250);
  editor.mark(0);
  const r = await run(code, mine.data.checks);
  clearTimeout(wait);
  if (!r || here !== mine) return;
  sign.play(r.signs.length ? r.signs.slice(0, 200) : [""]);
  let html = "";
  if (r.error) {
    html = errorHTML(r.error, code, true);
    if (writing) tries++;
  } else if (writing) {
    const good = r.results.every((c) => c.ok);
    if (good) { store.markDone(mine.id); drawNav(); } else tries++;
    html = `<p class="verdict">${good ? "It works" : r.results.some((c) => c.ok) ? "Partly there" : "Not there yet"}</p><ul class="checks">${r.results.map((c) => `<li class="${c.ok ? "yes" : "no"}">${c.ok ? YES : NO}<span><span class="sr">${c.ok ? "Done: " : "Open: "}</span>${esc(c.say)}${!c.ok && c.why ? `<span class="why">${esc(c.why)}</span>` : ""}</span></li>`).join("")}</ul>`;
    if (good) tries = 0;
  }
  html += saidHTML(r);
  if (!html) html = `<p class="idle">It ran without an error.${r.signs.length ? "" : " Nothing was put on the sign."}</p>`;
  if (tries >= 3) html += '<p class="aside">This one takes most people a few tries. There is a hint next to it, and if you want a break, your code stays here.</p>';
  $("out").innerHTML = html;
  // on a phone, keep the sign in view
  if (matchMedia("(max-width: 860px)").matches) $("sign").parentElement.scrollIntoView({ block: "start" });
  else $("out").scrollIntoView({ block: "nearest" });
}
function errorHTML(error, code, mark) {
  const e = explain(error, code, LIMIT);
  if (mark && e.line) editor.mark(e.line);
  return `<div class="err"><p class="verdict">${esc(e.title)}</p><p>${esc(e.say)}</p>${e.raw ? `<p class="raw">The browser's own words: <code>${esc(e.raw)}</code></p>` : ""}</div>`;
}
function saidHTML({ signs, logs, cut }) {
  const list = (items, max) => items.slice(0, max).map((s) => `<li>${esc(s) || "&nbsp;"}</li>`).join("") + (items.length > max ? `<li class="more">and ${cut ? "many" : items.length - max} more</li>` : "");
  return (signs.length > 1 ? `<div class="said"><h2>On the sign, in this order</h2><ol>${list(signs, 12)}</ol></div>` : "") +
    (logs.length ? `<div class="said"><h2>Your notes, from console.log</h2><ol class="notes">${list(logs, 30)}</ol></div>` : "");
}
$("run").onclick = go;

function swap(text, said) {
  before = editor.value;
  editor.value = text;
  store.setCode(here.id, text === here.data.code ? null : text);
  $("undo-text").textContent = said;
  $("undo").hidden = before === text || !before.trim();
  $("out").innerHTML = "";
  sign.set("");
}
$("reset").onclick = () => { swap(here.data.code, "Back to the beginning."); };
$("undo-btn").onclick = () => { editor.value = before; store.setCode(here.id, before); $("undo").hidden = true; editor.area.focus(); };

/* ---------- answers and hints ---------- */

$("after").addEventListener("click", async (e) => {
  const opt = e.target.closest(".opt");
  if (opt) {
    const mine = here, i = +opt.dataset.i, right = i === mine.data.answer;
    for (const b of document.querySelectorAll(".opt")) { b.setAttribute("aria-pressed", b === opt); b.classList.toggle("right", b === opt && right); }
    document.querySelector(".reply").innerHTML = `<strong>${right ? "Yes" : "Not this one"}</strong><p>${rich(mine.data.options[i][1])}</p>${right ? "" : "<p>Try another answer if you like.</p>"}`;
    store.markDone(mine.id);
    drawNav();
    const r = await run(mine.data.code);
    if (!r || here !== mine) return;
    sign.play(r.signs.length ? r.signs : [""]);
    if (r.error) document.querySelector(".reply").insertAdjacentHTML("beforeend", errorHTML(r.error, mine.data.code));
    return;
  }
  if (e.target.closest("[data-hint]")) {
    hints++;
    drawHelp();
    const all = document.querySelectorAll(".hint");
    all[all.length - 1]?.focus();
  }
  if (e.target.closest("[data-use]")) { swap(here.data.solution, "The solution is in the editor."); $("run").focus(); }
});

function drawHelp() {
  const { hints: list, solution } = here.data;
  const shown = list.slice(0, hints).map((h, i) => `<div class="hint" tabindex="-1"><b>Hint ${i + 1}</b>${rich(h)}</div>`).join("");
  const all = hints > list.length;
  $("after").innerHTML = `<div class="help">${shown}${all ? `<div class="hint" tabindex="-1"><b>One way to do it</b><pre class="still sol" tabindex="0" aria-label="Solution">${paint(solution)}</pre><p>Yours may look different and be just as good. Reading a solution is a way of learning too.</p><button class="btn quiet" type="button" data-use>Put it in the editor</button></div>`
    : `<button class="btn quiet" type="button" data-hint>${hints < list.length ? (hints ? "Another hint" : "Give me a hint") : "Show a solution"}</button>`}</div>`;
}

/* ---------- characters that are hard to find on a phone ---------- */

$("keys").innerHTML = ['"', "(", ")", ";", "=", "{", "}", "`", "$", "<", ">", "+", "*", "/"].map((k) => `<button type="button" tabindex="-1" aria-label="Insert ${esc(k)}">${esc(k)}</button>`).join("");
$("keys").addEventListener("mousedown", (e) => e.preventDefault());
$("keys").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) editor.insert(b.textContent); });

/* ---------- sheets ---------- */

$("open-map").onclick = () => $("map-sheet").showModal();
$("map-copy").addEventListener("click", (e) => { if (e.target.closest("a")) $("map-sheet").close(); });
$("open-settings").onclick = () => {
  document.querySelector(`[name=theme][value=${store.theme()}]`).checked = true;
  $("confirm").hidden = true;
  $("copy-note").textContent = "";
  $("settings").showModal();
};
for (const d of document.querySelectorAll("dialog")) {
  d.querySelector(".close").onclick = () => d.close();
  d.addEventListener("click", (e) => { if (e.target === d) { const b = d.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right) d.close(); } });
}
document.querySelector(".seg").addEventListener("change", (e) => { store.setTheme(e.target.value); applyTheme(); });
$("save-copy").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([store.exportCopy()], { type: "application/json" }));
  a.download = "omnibus-progress.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  $("copy-note").textContent = "Saved as omnibus-progress.json.";
};
$("load-copy").onclick = () => $("file").click();
$("file").onchange = async () => {
  const f = $("file").files[0];
  $("file").value = "";
  if (!f) return;
  const ok = f.size < 2e6 && store.importCopy(await f.text());
  $("copy-note").textContent = ok ? "Loaded. Close this to carry on." : "That is not a copy from Omnibus. Nothing was changed.";
  if (ok) goTo(store.resume());
};
$("erase").onclick = () => { $("confirm").hidden = false; $("erase-no").focus(); };
$("erase-no").onclick = () => { $("confirm").hidden = true; $("erase").focus(); };
$("erase-yes").onclick = () => { store.erase(); $("settings").close(); goTo("1.1"); };

// another tab changed something
addEventListener("storage", (e) => {
  if (e.key === "omnibus:theme") applyTheme();
  if (e.key === "omnibus:done" || e.key === null) here ? drawNav() : drawMap();
  if (here && here.data.kind !== "guess" && e.key === "omnibus:code:" + here.id) editor.value = e.newValue ?? here.data.code;
});

route(true);
