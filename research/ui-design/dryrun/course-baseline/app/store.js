// Everything lives in localStorage, one key per piece of code, so two open tabs do not overwrite each other's work.
// shortcut: steps are known by their place ("3.2"); inserting a step into an existing lesson needs a move of saved keys.
import { LESSONS } from "./lessons.js";

const P = "omnibus:";
const FILE = "omnibus-progress";
const memory = new Map(); // used when the browser refuses to store
let onFail = () => {};
export const whenSavingFails = (f) => { onFail = f; };

const read = (k) => { if (memory.has(k)) return memory.get(k); try { return localStorage.getItem(P + k); } catch { return null; } };
const write = (k, v) => {
  try { v === null ? localStorage.removeItem(P + k) : localStorage.setItem(P + k, v); memory.delete(k); }
  catch { memory.set(k, v); onFail(); }
};

export const isStep = (id) => { const m = /^(\d+)\.(\d+)$/.exec(id); return !!m && !!LESSONS[m[1] - 1]?.steps[m[2] - 1]; };
export const steps = LESSONS.flatMap((l, i) => l.steps.map((_, j) => `${i + 1}.${j + 1}`));

export function done() {
  try { const list = JSON.parse(read("done")); return new Set(Array.isArray(list) ? list.filter((s) => typeof s === "string" && isStep(s)) : []); }
  catch { return new Set(); }
}
export function markDone(id) { const d = done(); if (!d.has(id)) write("done", JSON.stringify([...d.add(id)])); }
export const at = () => read("at") || "";
export const setAt = (id) => write("at", id);
export const code = (id) => read("code:" + id);
export const setCode = (id, text) => write("code:" + id, text);
export const theme = () => read("theme") || "auto";
export const setTheme = (t) => write("theme", t === "auto" ? null : t);

// Where to go when the app opens: the last step if it is still open, else the next open one after it.
export function resume() {
  const d = done(), last = at(), i = steps.indexOf(last);
  if (i >= 0 && !d.has(last)) return last;
  return [...steps.slice(i + 1), ...steps.slice(0, i + 1)].find((s) => !d.has(s)) || "end";
}

export function exportCopy() {
  const saved = Object.fromEntries(steps.map((s) => [s, code(s)]).filter(([, v]) => v !== null));
  return JSON.stringify({ kind: FILE, version: 1, done: [...done()], at: at(), code: saved }, null, 2);
}
// Adds a saved copy to what is here. Finished steps are joined; code from the file wins.
export function importCopy(text) {
  let data;
  try { data = JSON.parse(text); } catch { return false; }
  if (data?.kind !== FILE || data.version !== 1 || !Array.isArray(data.done)) return false;
  write("done", JSON.stringify([...new Set([...done(), ...data.done.filter((s) => typeof s === "string" && isStep(s))])]));
  if (typeof data.at === "string" && isStep(data.at)) setAt(data.at);
  for (const [id, v] of Object.entries(data.code && typeof data.code === "object" ? data.code : {})) if (isStep(id) && typeof v === "string" && v.length < 20000) setCode(id, v);
  return true;
}
export function erase() { for (const k of ["done", "at", ...steps.map((s) => "code:" + s)]) write(k, null); }
