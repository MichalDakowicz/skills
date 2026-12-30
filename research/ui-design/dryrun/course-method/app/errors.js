// Turns what the browser says into plain words, and picks the moth.
// Messages differ between Chrome, Firefox and Safari, so each pattern lists all three.
import { lex, lineOf, bare } from './lex.js';

/** The field guide. `bad` and `good` are shown side by side. */
export const GUIDE = {
  name: { n: 'The Stranger', real: 'ReferenceError: ... is not defined', wing: 'an eyespot like a blank name tag', what: 'The code uses a name that was never made. Most often it is a small typing slip, or a capital letter in a different place.', look: 'Compare the name on this line with the line where you made it, letter by letter.', bad: 'const score = 10;\nconsole.log(Score);', good: 'const score = 10;\nconsole.log(score);' },
  quote: { n: 'The Loose Quote', real: 'SyntaxError: Invalid or unexpected token', wing: 'quote marks on one side only', what: 'A piece of text was opened with a quote and never closed, so the computer kept reading code as if it were text.', look: 'Every text needs the same quote at both ends.', bad: 'console.log("Good night);', good: 'console.log("Good night");' },
  bracket: { n: 'The Open Bracket', real: 'SyntaxError: missing ) or Unexpected end of input', wing: 'a bracket on the left wing, none on the right', what: 'Something was opened with ( [ or { and never closed, or closed once too often.', look: 'Touch each opening bracket and find its partner.', bad: 'console.log("Hi";', good: 'console.log("Hi");' },
  token: { n: 'The Stray Mark', real: 'SyntaxError: Unexpected token', wing: 'one mark that does not belong with the others', what: 'The computer met a word or a sign in a place where the grammar of JavaScript does not allow it.', look: 'Look just before the place it points to. The slip is often one sign earlier.', bad: 'const total = 4 + ;', good: 'const total = 4 + 6;' },
  undef: { n: 'The Clearwing', real: "TypeError: Cannot read properties of undefined", wing: 'nothing between the veins', what: 'The code asked an empty value for something. undefined means "there is nothing here".', look: 'Print the thing before the dot. Lists start at 0, so the last place is length - 1.', bad: 'const bag = ["pen"];\nconsole.log(bag[1].length);', good: 'const bag = ["pen"];\nconsole.log(bag[0].length);' },
  nofn: { n: 'The Empty Call', real: 'TypeError: ... is not a function', wing: 'round brackets with nothing to call', what: 'Round brackets after a name mean "do this now". This name holds a value, not something that can be done.', look: 'Check the spelling, and check that the name was made with function.', bad: 'const shout = "HEY";\nshout();', good: 'function shout() {\n  return "HEY";\n}\nshout();' },
  const: { n: 'The Barred Wing', real: 'TypeError: Assignment to constant variable', wing: 'two bars across, closed for good', what: 'A name made with const keeps its first value. The code tried to give it another.', look: 'If the value should change, make the name with let.', bad: 'const lives = 3;\nlives = 2;', good: 'let lives = 3;\nlives = 2;' },
  twice: { n: 'The Double', real: 'SyntaxError: Identifier has already been declared', wing: 'the same eyespot twice', what: 'The same name was made two times. let and const make a new name, so use them once per name.', look: 'To change a value later, leave out let.', bad: 'let score = 1;\nlet score = 2;', good: 'let score = 1;\nscore = 2;' },
  early: { n: 'The Early Riser', real: 'ReferenceError: Cannot access ... before initialization', wing: 'a moon that is up too soon', what: 'The name exists, but it is used on a line above the one that makes it. Code runs from top to bottom.', look: 'Move the line that makes the name higher up.', bad: 'console.log(age);\nconst age = 14;', good: 'const age = 14;\nconsole.log(age);' },
  loop: { n: 'The Ringwing', real: 'No message. The page would simply hang.', wing: 'rings inside rings', what: 'The code went round and round and never reached an end.', look: 'Ask what makes the loop stop, and which line brings it closer to stopping.', bad: 'let n = 3;\nwhile (n > 0) {\n  console.log(n);\n}', good: 'let n = 3;\nwhile (n > 0) {\n  console.log(n);\n  n = n - 1;\n}' },
  mixed: { n: 'The Mixed Pair', real: 'No message. You see NaN, or 55 where 10 should be.', wing: 'two halves of different kinds', what: 'Text and number met in one sum. NaN means "not a number".', look: 'Turn text into a number with Number(...), and check that every name in the sum holds what you think.', bad: 'const typed = "5";\nconsole.log(typed + 5);', good: 'const typed = "5";\nconsole.log(Number(typed) + 5);' },
  quiet: { n: 'The Quiet One', real: 'No message. The code runs, the answer is off.', wing: 'the colours of bark, easy to miss', what: 'The code is good JavaScript. It just does something other than you meant.', look: 'Print the values halfway through and compare them with what you expect.', bad: 'let total = 4;\ntotal = 8;\nconsole.log(total);', good: 'let total = 4;\ntotal = total + 8;\nconsole.log(total);' },
};

const near = (a, b) => { // edit distance, small words only
  a = a.toLowerCase(); b = b.toLowerCase();
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } }
  return d[b.length];
};
const guessName = (name, code) => {
  const known = new Set(['console', 'log', 'const', 'let', 'function', 'return', 'while', 'for', 'if', 'else', 'true', 'false', 'length', 'push', 'Number', 'String', 'Math']);
  for (const m of bare(code).matchAll(/\b(?:const|let|var|function)\s+([\p{L}_$][\p{L}\p{N}_$]*)/gu)) known.add(m[1]);
  let best = null, score = Math.max(1, Math.floor(name.length / 3)) + .5;
  for (const k of known) if (k !== name) { const d = near(name, k) + (k.toLowerCase() === name.toLowerCase() ? 0 : .1); if (d < score) { best = k; score = d; } }
  return best;
};
const q = s => `\`${s}\``;
const pair = { '(': ')', '[': ']', '{': '}', '${': '}' };

/** @returns {{id, line, what, look, raw}} line 0 means it has no line of its own */
export function explain(code, res) {
  const last = code.split('\n').length, L = lex(code);
  if (res.status === 'timeout') {
    const loops = [...bare(code).matchAll(/\b(while|for)\b/g)];
    const real = L.toks.filter(t => t.t === 'kw' && (t.v === 'while' || t.v === 'for'));
    return { id: 'loop', line: loops.length === 1 ? lineOf(code, real[0].i) : 0, raw: '',
      what: res.flood ? 'It kept printing without end, so I stopped it. Nothing is broken.' : 'It was still running after 2 seconds, so I stopped it. Nothing is broken.',
      look: loops.length ? `What makes ${loops.length === 1 ? 'this loop' : 'each loop'} stop? Some line inside has to bring it closer to the end each time.` : 'Look for something that calls itself again and again.' };
  }
  const { message: raw = '', line: at = 0 } = res.error || {};
  const line = Math.min(Math.max(at, 0), last);
  const out = (id, what, look, l = line) => ({ id, line: l, what, look, raw });
  let m;
  if (/Maximum call stack|too much recursion/i.test(raw)) return out('loop', 'A function kept calling itself and never came back.', 'Give it a case where it returns without calling itself.');
  if ((m = /access '?([\w$]+)'? before init|can't access lexical declaration '([^']+)'|Cannot access uninitialized variable/i.exec(raw))) return out('early', `${m[1] || m[2] ? q(m[1] || m[2]) : 'A name'} is used here, but it is made further down.`, 'Move the line that makes it above this one.');
  if ((m = /undeclared variable (\S+)/i.exec(raw)) || (m = /^ReferenceError: (?:Can't find variable: )?([^\s]+?)(?: is not defined)?(?:$|\s)/i.exec(raw))) {
    const g = guessName(m[1], code);
    return out('name', `Nothing here is called ${q(m[1])}.`, g ? `Did you mean ${q(g)}? Capital letters count.` : `If it should be text, put it in quotes. If it is a new name, make it first with const or let.`);
  }
  if ((m = /Identifier '([^']+)' has already|redeclaration of \w+ ([\w$]+)|Can(?:'t|not) declare .*'([^']+)'/i.exec(raw))) return out('twice', `${q(m[1] || m[2] || m[3])} was already made higher up.`, 'To change its value, write the name without let or const.');
  if (/Assignment to constant|invalid assignment to const|Attempted to assign to readonly/i.test(raw)) return out('const', 'This line changes a name that was made with const, and const does not let go of its first value.', 'If it should change, make it with let.');
  if ((m = /^TypeError: (.+?) is not a function/i.exec(raw))) {
    const n = m[1].split('.').pop(), g = guessName(n, code);
    return out('nofn', `${q(m[1])} is not something the computer can do, so the round brackets after it have nothing to start.`, n === m[1] ? 'Is the name right, and was it made with function?' : g && m[1].includes('.') ? `Check the spelling after the dot. Did you mean ${q(g)}?` : 'Check the spelling after the dot.');
  }
  if ((m = /of (undefined|null)(?: \((?:reading|setting) '([^']+)'\))?|^TypeError: .* is (undefined|null)|(undefined|null) is not an object/i.exec(raw))) return out('undef', `Something on this line is ${q(m[1] || m[3] || m[4])}, which means empty, and the code asks it for ${q(m[2] || /access property "([^"]+)"/.exec(raw)?.[1] || /evaluating '[^']*?([\w$]+)'/.exec(raw)?.[1] || 'something')}.`, 'Print the part before the dot. If it comes from a list, count again from 0.');
  if (/^SyntaxError/i.test(raw)) {
    if (L.badQuote >= 0) return out('quote', `A piece of text starts here with ${code[L.badQuote] === '`' ? 'a backtick' : q(code[L.badQuote])} and never ends.`, 'Put the same quote at the end of the text.', lineOf(code, L.badQuote));
    if (L.extra.length) return out('bracket', `This ${q(L.extra[0].c)} closes something that is not open.`, L.open.length ? `Before it, a ${q(L.open[L.open.length - 1].c)} is still waiting for its ${q(pair[L.open[L.open.length - 1].c])}.` : 'Take it out, or find the opening bracket that went missing.', lineOf(code, L.extra[0].i));
    if (L.open.length) { const o = L.open[L.open.length - 1]; return out('bracket', `The ${q(o.c)} on this line is never closed.`, `Add ${q(pair[o.c])} where its part ends.`, lineOf(code, o.i)); }
    if (/missing \)/i.test(raw)) return out('bracket', 'Inside these round brackets something is missing between two parts.', 'Two things next to each other need a comma or a + between them.');
    m = /'([^']+)'/.exec(raw);
    return out('token', m ? `The computer did not expect ${q(m[1])} here.` : 'The computer could not read this line.', 'Look at the sign just before it. Is something missing, or typed twice?');
  }
  return { ...out('token', raw ? `The code stopped with this message: ${raw}` : 'The code stopped and gave no reason.', 'Look at the line it stopped on, and print the values used there.'), raw: '' };
}
