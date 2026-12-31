const KEYS = new Set("let const var if else for while do function return true false null undefined new of in break continue class typeof switch case default throw try catch finally async await import export this".split(" "));

// Splits code into [kind, text] pieces. Also used to explain syntax errors, so it notes strings that never close.
export function tokens(code) {
  const out = [];
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(`(?:\\[\s\S]|[^`\\])*`?)|(\d[\d._]*)|([\p{L}_$][\p{L}\p{N}_$]*)|(\s+)|([\s\S])/gu;
  for (const m of code.matchAll(re)) {
    const [s, note, str, tpl, num, word] = m;
    if (note) out.push(["note", s]);
    else if (str) out.push([s.length > 1 && s.at(-1) === s[0] ? "str" : "open", s]);
    else if (tpl) {
      if (s.length < 2 || s.at(-1) !== "`") { out.push(["open", s]); continue; }
      for (const part of s.split(/(\$\{[^}]*\})/)) if (part) out.push([part.startsWith("${") && part.endsWith("}") ? "gap" : "str", part]);
    } else if (num) out.push(["num", s]);
    else if (word) out.push([KEYS.has(s) ? "key" : /^\s*\(/.test(code.slice(m.index + s.length)) ? "call" : "word", s]);
    else out.push(["", s]);
  }
  return out;
}

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const CLASS = { note: "note", str: "str", open: "str", num: "num", key: "key", call: "call" };
export function paint(code) {
  return tokens(code).map(([kind, s]) => {
    if (kind === "gap") return `<span class="t-key">\${</span>${paint(s.slice(2, -1))}<span class="t-key">}</span>`;
    return CLASS[kind] ? `<span class="t-${CLASS[kind]}">${esc(s)}</span>` : esc(s);
  }).join("");
}

export class Editor {
  constructor(host, { label, describedby, onChange = () => {}, onRun = () => {} }) {
    host.classList.add("ed");
    host.innerHTML = `<div class="ed-nums" aria-hidden="true"></div><div class="ed-scroll"><div class="ed-in"><pre class="ed-paint" aria-hidden="true"></pre><textarea rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div></div>`;
    this.nums = host.querySelector(".ed-nums");
    this.pre = host.querySelector("pre");
    this.area = host.querySelector("textarea");
    this.area.setAttribute("aria-label", label);
    if (describedby) this.area.setAttribute("aria-describedby", describedby);
    this.bad = 0;
    this.free = false; // after Esc, Tab moves on instead of indenting
    host.addEventListener("click", (e) => { if (e.target !== this.area) this.area.focus(); });
    this.area.addEventListener("blur", () => { this.free = false; });
    this.area.addEventListener("input", () => {
      // phones like to turn straight quotes into curly ones, which JavaScript cannot read
      if (/[“”„‘’]/.test(this.area.value)) {
        const at = this.area.selectionStart;
        this.area.value = this.area.value.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'");
        this.area.setSelectionRange(at, at);
      }
      this.bad = 0;
      this.render();
      onChange(this.area.value);
    });
    this.area.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun(); return; }
      if (e.key === "Escape") { this.free = true; return; }
      if (e.key === "Tab" && !this.free && !e.ctrlKey && !e.altKey) { e.preventDefault(); this.indent(e.shiftKey); return; }
      if (!["Tab", "Shift"].includes(e.key)) this.free = false;
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); this.newline(); }
      if (e.key === "}") {
        const { value, selectionStart: s, selectionEnd: end } = this.area;
        const from = value.lastIndexOf("\n", s - 1) + 1;
        if (s === end && s - from >= 2 && !value.slice(from, s).trim()) { e.preventDefault(); this.area.setSelectionRange(s - 2, s); this.insert("}"); }
      }
    });
  }
  get value() { return this.area.value; }
  set value(v) { this.area.value = v; this.bad = 0; this.render(); }
  // execCommand keeps the browser's own undo working
  insert(text) {
    this.area.focus();
    if (!(text ? document.execCommand("insertText", false, text) : document.execCommand("delete"))) {
      this.area.setRangeText(text, this.area.selectionStart, this.area.selectionEnd, "end");
      this.area.dispatchEvent(new Event("input"));
    }
  }
  newline() {
    const { value, selectionStart: s } = this.area;
    const before = value.slice(value.lastIndexOf("\n", s - 1) + 1, s);
    const pad = before.match(/^ */)[0];
    if (!before.trimEnd().endsWith("{")) return this.insert("\n" + pad);
    const closes = value[s] === "}";
    this.insert("\n" + pad + "  " + (closes ? "\n" + pad : ""));
    if (closes) { const at = s + 1 + pad.length + 2; this.area.setSelectionRange(at, at); }
  }
  indent(back) {
    const { value, selectionStart: s, selectionEnd: e } = this.area;
    if (s === e && !back) return this.insert("  ");
    const from = value.lastIndexOf("\n", s - 1) + 1;
    const block = value.slice(from, e);
    const next = back ? block.replace(/^ {1,2}/gm, "") : block.replace(/^/gm, "  ");
    if (next === block) return;
    this.area.setSelectionRange(from, e);
    this.insert(next);
    if (s === e) { const at = Math.max(from, s - (block.length - next.length)); this.area.setSelectionRange(at, at); }
    else this.area.setSelectionRange(from, from + next.length);
  }
  mark(line) { this.bad = line; this.render(); }
  render() {
    const v = this.area.value;
    this.pre.innerHTML = paint(v) + "\n";
    this.nums.innerHTML = v.split("\n").map((_, i) => (i + 1 === this.bad ? `<span class="bad">${i + 1}</span>` : i + 1)).join("\n");
  }
}
