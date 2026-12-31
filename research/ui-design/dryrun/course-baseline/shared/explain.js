import { tokens } from "./editor.js";

const PAIR = { ")": "(", "}": "{", "]": "[" };
const NAME = { "(": "round bracket (", "{": "curly bracket {", "[": "square bracket [", ")": "round bracket )", "}": "curly bracket }", "]": "square bracket ]" };

// Finds the first quote or bracket that does not match, with its line.
function unmatched(code) {
  let line = 1;
  const open = [];
  for (const [kind, s] of tokens(code)) {
    if (kind === "open") return { line, title: "A text never ends", say: `On line ${line} a text starts with ${s[0]} but there is no second ${s[0]} to end it.` };
    if (!kind && "({[".includes(s)) open.push({ s, line });
    if (!kind && PAIR[s]) {
      const last = open.pop();
      if (!last) return { line, title: "One bracket too many", say: `On line ${line} there is a closing ${NAME[s]} with nothing open before it. Take it away, or add the one that opens it.` };
      if (last.s !== PAIR[s]) return { line: last.line, title: "A bracket is still open", say: `The ${NAME[last.s]} on line ${last.line} is not closed before the ${NAME[s]} on line ${line}.` };
    }
    line += s.split("\n").length - 1;
  }
  const last = open.pop();
  return last && { line: last.line, title: "A bracket is still open", say: `The ${NAME[last.s]} on line ${last.line} is opened but never closed.` };
}

function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
function nearest(word, code) {
  const known = new Set(["sign", "show", "console", "log", ...tokens(code).filter(([k]) => k === "word" || k === "call").map(([, s]) => s)]);
  // a name counts only when the code makes it somewhere, or it is built in
  const made = new Set(["sign", "show", "console", "log", ...[...code.matchAll(/\b(?:let|const|var|function)\s+([\p{L}_$][\p{L}\p{N}_$]*)/gu)].map((m) => m[1])]);
  return [...known].filter((k) => made.has(k) && k !== word)
    .map((k) => [k, k.toLowerCase() === word.toLowerCase() ? 0 : distance(k.toLowerCase(), word.toLowerCase())])
    .filter(([k, d]) => d <= (Math.min(k.length, word.length) > 4 ? 2 : 1)).sort((a, b) => a[1] - b[1])[0]?.[0];
}

// Turns a run error into { line, title, say, raw }. Messages differ per browser, so patterns cover Chrome, Firefox and Safari.
export function explain(error, code, limit) {
  if (error.type === "timeout") return { line: 0, title: "Stopped after " + limit / 1000 + " seconds", say: "Your program was still running, so it was stopped. Usually this is a loop whose rule never becomes false. Look at what changes on each round." };
  if (error.type === "stuck") return { line: 0, title: "The code could not start", say: "This is not about your code. Reload the page; what you wrote is kept." };
  const raw = error.message.replace(/^Uncaught (exception: )?/, "").replace(/Failed to execute 'importScripts' on 'WorkerGlobalScope': /, "");
  const lines = code.split("\n");
  const line = Math.min(error.line, lines.length);
  const on = line ? `On line ${line}` : "In your code";
  const make = (title, say, at = line) => ({ line: at, title, say, raw });
  let m;

  if (/^SyntaxError/.test(raw)) {
    if ((m = raw.match(/['"]?([\p{L}_$][\p{L}\p{N}_$]*)['"]? has already been declared|redeclaration of \w+ (\S+)|Cannot declare .*?['"](\S+)['"]/u))) {
      const name = m[1] || m[2] || m[3];
      return make(`"${name}" exists already`, `You make "${name}" twice. Use let only the first time. To change it later, write the name without let.`);
    }
    const found = unmatched(code);
    if (found) return { ...found, raw };
    if (/[Mm]issing initializer|missing = in const|must have an initializer/.test(raw)) return make("A const needs its value at once", `${on} a const is made without a value. Add = and the value on the same line.`);
    if (/left-hand side|left hand side|Left side of assignment/i.test(raw)) return make("This side cannot be changed", `${on} there is something on the left of = that cannot hold a value. To compare, use ===.`);
    if (/Unexpected (token|keyword).*else|expected expression, got keyword 'else'/.test(raw)) return make("An else without its if", `${on} there is an else, but no if block ends right before it.`);
    return make("This line cannot be read", `${on}, or just before it, something is missing or does not belong. Check for a missing comma, plus sign or quote between two words.`);
  }
  if ((m = raw.match(/([\p{L}_$][\p{L}\p{N}_$]*) is not defined|Can't find variable: (\S+)|undeclared variable (\S+)/u))) {
    const name = m[1] || m[2] || m[3], near = nearest(name, code);
    if (near) return make(`"${name}" is not known`, `${on} it says ${name}. Did you mean ${near}?${near.toLowerCase() === name.toLowerCase() ? " Capital letters count." : ""}`);
    if (new RegExp(`^\\s*${name.replace(/\$/g, "\\$")}\\s*=[^=]`).test(lines[line - 1] || "")) return make(`"${name}" does not exist yet`, `${on} you give ${name} a value, but there is no variable with that name. To make a new one, write let in front of it.`);
    return make(`"${name}" is not known`, `${on} the word ${name} is used, but nothing has that name. If it is text, put it in quotes: "${name}". If it is a variable, make it first with let.`);
  }
  if ((m = raw.match(/([\p{L}_$][\p{L}\p{N}_$.]*) is not a function/u))) {
    const last = m[1].split(".").at(-1), near = nearest(last, code);
    return make(`"${last}" cannot be used like that`, `${on} the brackets after ${m[1]} ask it to do something, but there is no such command.${near ? ` Did you mean ${near}?` : ""}`);
  }
  if (/Assignment to constant|invalid assignment to const|Attempted to assign to readonly/.test(raw)) return make("A const cannot change", `${on} you give a new value to something made with const. If it needs to change, make it with let.`);
  if (/before initialization|can't access lexical declaration|uninitialized variable/.test(raw)) return make("Used before it is made", `${on} a variable is used, but the line that makes it comes later. Move that line up.`);
  if (/Cannot read propert|is undefined|is null|undefined is not an object|null is not an object/.test(raw)) return make("There is nothing here", `${on} the code looks inside something that has no value yet.`);
  if (/Maximum call stack|too much recursion/.test(raw)) return make("A function keeps calling itself", "A function calls itself again and again without an end. Look for its name inside its own curly brackets.");
  return make("The program stopped", `${on} something went wrong. The browser's own words below say what.`);
}
