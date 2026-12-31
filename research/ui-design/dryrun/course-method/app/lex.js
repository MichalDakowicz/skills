// A small JavaScript reader: colours for the editor, and where a quote or bracket was left open.
// shortcut: regular expression literals are read as division, fine until a lesson teaches them
const KW = new Set('const let var if else for while do of in return function true false null undefined new typeof break continue class switch case default throw try catch'.split(' '));
const PAIR = { ')': '(', ']': '[', '}': '{' };

export function lex(code) {
  const toks = [], open = [], extra = [];
  let i = 0, badQuote = -1;
  const push = (t, v, at) => { if (v) toks.push({ t, v, i: at }); };
  const template = at => { // reads template text up to the closing ` or the next ${
    let j = i;
    while (j < code.length && code[j] !== '`' && !(code[j] === '$' && code[j + 1] === '{')) j += code[j] === '\\' ? 2 : 1;
    if (j >= code.length) { push('str', code.slice(at), at); i = code.length; badQuote = open.pop()?.i ?? at; return; }
    if (code[j] === '`') { i = j + 1; push('str', code.slice(at, i), at); open.pop(); return; }
    push('str', code.slice(at, j), at); push('pun', '${', j); open.push({ c: '${', i: j }); i = j + 2;
  };
  while (i < code.length) {
    const at = i, c = code[i], rest = code.slice(i);
    let m;
    if ((m = /^\s+/.exec(rest))) { push('ws', m[0], at); i += m[0].length; }
    else if ((m = /^\/\/[^\n]*/.exec(rest)) || (m = /^\/\*[\s\S]*?(\*\/|$)/.exec(rest))) { push('com', m[0], at); i += m[0].length; }
    else if (c === '"' || c === "'") {
      m = (c === '"' ? /^"(?:\\[\s\S]|[^"\\\n])*("?)/ : /^'(?:\\[\s\S]|[^'\\\n])*('?)/).exec(rest);
      if (!m[1] && badQuote < 0) badQuote = at;
      push('str', m[0], at); i += m[0].length;
    } else if (c === '`') { open.push({ c: '`', i: at }); i++; template(at); }
    else if ((m = /^(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)/i.exec(rest))) { push('num', m[0], at); i += m[0].length; }
    else if ((m = /^[\p{L}_$][\p{L}\p{N}_$]*/u.exec(rest))) { push(KW.has(m[0]) ? 'kw' : /^\s*\(/.test(rest.slice(m[0].length)) ? 'fn' : 'id', m[0], at); i += m[0].length; }
    else {
      i++;
      if ('([{'.includes(c)) open.push({ c, i: at });
      else if (PAIR[c]) {
        const top = open[open.length - 1];
        if (c === '}' && top?.c === '${') { open.pop(); push('pun', c, at); template(i); continue; }
        if (top?.c === PAIR[c]) open.pop(); else extra.push({ c, i: at });
      }
      push('pun', c, at);
    }
  }
  return { toks, open: open.filter(o => o.c !== '`'), extra, badQuote };
}
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const paint = code => lex(code).toks.map(t => t.t === 'ws' || t.t === 'id' ? esc(t.v) : `<i class="k-${t.t}">${esc(t.v)}</i>`).join('');
/** The code with comments and text blanked out, for questions such as "does it use a for loop". */
export const bare = code => lex(code).toks.map(t => t.t === 'com' || t.t === 'str' ? '""' : t.v).join('');
export const lineOf = (code, i) => code.slice(0, i).split('\n').length;
