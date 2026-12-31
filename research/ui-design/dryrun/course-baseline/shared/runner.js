// Runs the learner's code away from the page: a sandboxed frame without same-origin starts a Worker,
// the Worker runs the code, and the frame ends it after LIMIT ms. No network, no access to this page or its storage.
export const LIMIT = 2000;

// Everything inside `worker` is turned into text and runs in the Worker.
function worker() {
  const MAX = 200;
  const post = self.postMessage.bind(self);
  const signs = [], logs = [];
  const text = (v) => {
    if (typeof v === "string") return v;
    if (typeof v === "function") return `[function ${v.name || "without a name"}]`;
    if (v && typeof v === "object" && !(v instanceof Error)) { try { return JSON.stringify(v); } catch { /* circular */ } }
    return String(v);
  };
  const out = (kind, list) => (...args) => {
    const line = args.map(text).join(" ").slice(0, 300);
    if (list.length < MAX) { list.push(line); post({ type: "out", kind, line }); }
    else if (list.length === MAX) { list.push(line); post({ type: "cut" }); }
  };
  self.sign = { show: out("sign", signs) };
  const log = out("log", logs);
  self.console = { log, info: log, warn: log, error: log, table: log };

  self.onmessage = ({ data: { url, code, checks } }) => {
    post({ type: "start" });
    importScripts(url); // an error here reaches worker.onerror with its line
    const bare = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
    const quote = (s) => `"${s}"`;
    const compare = (got, want) => {
      if (got === want) return true;
      if (got.toLowerCase() === want.toLowerCase()) return `It says ${quote(got)}. Look at the capital letters: ${quote(want)}.`;
      if (got.replace(/\s/g, "") === want.replace(/\s/g, "")) return `It says ${quote(got)}. Look at the spaces: ${quote(want)}.`;
      return `It says ${quote(got)}, not ${quote(want)}.`;
    };
    const list = (got, want) => {
      want = want.map(String);
      if (!got.length) return "The sign is still empty.";
      const n = want.findIndex((w, i) => got[i] !== w);
      if (n === -1) return got.length === want.length || `There is more on the sign after ${quote(want.at(-1))}: ${quote(got[want.length])}.`;
      if (got[n] === undefined) return `The sign stops after ${quote(got.at(-1))}. Next should come ${quote(want[n])}.`;
      const said = compare(got[n], want[n]);
      return want.length > 1 ? `Text ${n + 1}: ${said}` : said;
    };
    const t = {
      code: bare, signs, logs,
      shows: (...want) => list(signs, want),
      value: (name) => (0, eval)(`typeof ${name} === "undefined" ? undefined : ${name}`),
      // Runs the code again with other starting values, to see that it does not only fit one case.
      withValues(values, ...want) {
        let changed = bare;
        for (const [name, v] of Object.entries(values)) {
          const start = new RegExp(`\\b(let|const|var)\\s+${name}\\s*=\\s*[^;\\n]+`);
          if (!start.test(changed)) return `I cannot find the line that makes ${quote(name)}.`;
          changed = changed.replace(start, () => `let ${name} = ${JSON.stringify(v)}`);
        }
        const got = [];
        new Function("sign", "console", `"use strict";${changed}`)({ show: (...a) => got.push(a.map(text).join(" ")) }, { log() {} });
        const said = list(got, want);
        const given = Object.entries(values).map(([n, v]) => `${n} is ${JSON.stringify(v)}`).join(" and ");
        return said === true || `When ${given}: ${said[0].toLowerCase()}${said.slice(1)}`;
      },
      returns(name, args, want) {
        const f = t.value(name);
        if (typeof f !== "function") return `There is no function called ${quote(name)} yet.`;
        const got = f(...args);
        const call = `${name}(${args.map((a) => JSON.stringify(a)).join(", ")})`;
        if (got === undefined) return `${call} gives nothing back. Is there a return?`;
        const said = typeof got === typeof want ? compare(text(got), text(want)) : `It is ${text(got)}, not ${text(want)}.`;
        return said === true || `${call}: ${said[0].toLowerCase()}${said.slice(1)}`;
      },
    };
    const results = checks.map(({ say, test }) => {
      let ok;
      try { ok = (0, eval)(`(${test})`)(t); } catch (e) { ok = `${e.name}: ${e.message}`; }
      return { say, ok: ok === true, why: typeof ok === "string" ? ok : "" };
    });
    post({ type: "done", results });
  };
}

function frame(LIMIT, source) {
  const boot = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  let current, timer, url;
  const stop = () => { current?.terminate(); current = null; clearTimeout(timer); if (url) URL.revokeObjectURL(url); url = null; };
  addEventListener("message", ({ data, source: from }) => {
    if (from !== parent) return;
    stop();
    const { id, code, checks } = data;
    const send = (m) => parent.postMessage({ id, ...m }, "*");
    const end = (m) => { stop(); send(m); };
    try {
      url = URL.createObjectURL(new Blob(['"use strict";' + code + "\n"], { type: "text/javascript" }));
      const w = (current = new Worker(boot));
      timer = setTimeout(() => end({ type: "stuck" }), 10000);
      w.onmessage = ({ data: m }) => {
        if (w !== current) return;
        if (m.type === "start") { clearTimeout(timer); timer = setTimeout(() => end({ type: "timeout" }), LIMIT); }
        else if (m.type === "done") end(m);
        else send(m);
      };
      w.onerror = (e) => {
        e.preventDefault();
        if (w !== current) return;
        end({ type: "error", message: String(e.message || "Unknown error"), line: e.lineno || 0, column: e.colno || 0 });
      };
      w.postMessage({ url, code, checks });
    } catch { end({ type: "stuck" }); }
  });
  parent.postMessage({ type: "ready" }, "*");
}

let host, ready, count = 0, active;

function boot() {
  host = document.createElement("iframe");
  host.setAttribute("sandbox", "allow-scripts");
  host.title = "Code runner";
  host.hidden = true;
  const source = `(${worker})()`;
  const safe = (s) => JSON.stringify(s).replace(/</g, "\\u003c");
  host.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">` +
    `<script>(${frame})(${LIMIT}, ${safe(source)})</` + `script>`;
  ready = new Promise((resolve) => {
    addEventListener("message", ({ data, source: from }) => {
      if (from !== host.contentWindow || !data) return;
      if (data.type === "ready") resolve(true);
      else if (active && data.id === active.id) active.take(data);
    });
    setTimeout(() => resolve(false), 8000);
  });
  document.body.append(host);
}

// Resolves with { signs, logs, lines, results, error }. `error.type` is error, timeout or stuck. A newer run replaces an older one (resolves with null).
export async function run(code, checks = []) {
  if (!host) boot();
  active?.finish(null);
  const id = ++count;
  const got = { signs: [], logs: [], lines: [], results: [], cut: false, error: null };
  return new Promise(async (resolve) => {
    const finish = (value) => { if (active?.id === id) active = null; resolve(value); };
    active = {
      id, finish,
      take(m) {
        if (m.type === "out") {
          const line = String(m.line), kind = m.kind === "sign" ? "sign" : "log";
          got[kind + "s"].push(line);
          got.lines.push({ kind, line });
        } else if (m.type === "cut") got.cut = true;
        else if (m.type === "done") { got.results = m.results; finish(got); }
        else { got.error = { type: m.type, message: String(m.message || ""), line: m.line || 0 }; finish(got); }
      },
    };
    if (!(await ready)) { got.error = { type: "stuck" }; return finish(got); }
    if (active?.id === id) host.contentWindow.postMessage({ id, code, checks: checks.map((c) => ({ say: c.say, test: String(c.test) })) }, "*");
  });
}

// Forgets a running program, for example when the learner opens another step.
run.cancel = () => active?.finish(null);
