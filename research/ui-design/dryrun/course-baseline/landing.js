import { Sign } from "./shared/sign.js";
import { Editor } from "./shared/editor.js";
import { run, LIMIT } from "./shared/runner.js";
import { explain } from "./shared/explain.js";
import { LESSONS, LINES } from "./app/lessons.js";
import * as store from "./app/store.js";

const $ = (id) => document.getElementById(id);
const sign = new Sign($("sign"));
const editor = new Editor($("editor"), { label: "Code for the bus sign", onRun: go });
editor.value = 'let you = "friend";\n\nsign.show("Hello " + you);\nsign.show("Get on");';

async function go() {
  editor.mark(0);
  const r = await run(editor.value);
  if (!r) return;
  sign.play(r.signs.length ? r.signs : [""]);
  if (r.error) {
    const e = explain(r.error, editor.value, LIMIT);
    editor.mark(e.line);
    $("said").textContent = `${e.title}. ${e.say}`;
  } else $("said").textContent = r.signs.length ? "That was you. The sign did what the code says." : "It ran, but nothing was put on the sign.";
}
$("run").onclick = go;
// what the code above says, once, without waiting for the visitor
sign.play(["Hello friend", "Get on"]);

const done = store.done();
if (done.size) {
  const next = store.resume(), label = next === "end" ? "Back to line 1" : `Carry on at stop ${next.split(".")[0]}`;
  $("start").textContent = $("start2").textContent = label;
}
LESSONS.forEach((l, i) => {
  const ok = l.steps.every((_, j) => done.has(`${i + 1}.${j + 1}`));
  const a = Object.assign(document.createElement("a"), { href: `app/#${i + 1}.1`, textContent: l.title, className: ok ? "done" : "" });
  if (ok) a.setAttribute("aria-label", `${l.title}, finished`);
  const li = document.createElement("li");
  li.append(a);
  $("route").append(li);
});
for (const l of LINES.filter((x) => !x.open)) {
  const li = document.createElement("li"), b = document.createElement("b");
  b.textContent = `Line ${l.n}: ${l.name}`;
  li.append(b, l.about);
  $("later").append(li);
}

const big = new Sign($("big"));
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); big.play(["Any time", "Get on"]); } }, { threshold: 0.4 }).observe($("big"));
