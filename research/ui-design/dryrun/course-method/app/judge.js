// Runs a step and says, goal by goal, what is there and what is still open.
import { run } from './runner.js';
import { explain } from './errors.js';
import { bare } from './lex.js';

const tidy = a => { const b = a.map(s => s.trimEnd()); while (b.length && !b[b.length - 1]) b.pop(); return b; };
const show = v => JSON.stringify(v);
const flat = v => Array.isArray(v) ? `[${v.map(flat).join(', ')}]` : typeof v === 'string' ? JSON.stringify(v) : String(v);

function compare(want, got) {
  want = tidy(want); got = tidy(got);
  if (want.join('\n') === got.join('\n')) return null;
  if (!got.length) return 'Nothing was printed.';
  const i = want.findIndex((w, k) => w !== got[k]);
  if (i < 0) return want.length ? `There is more than asked. After ${show(want[want.length - 1])} it also printed ${show(got[want.length])}.` : `It printed ${show(got[0])}.`;
  if (got[i] === undefined) return `Line ${i + 1} is still missing. It should be ${show(want[i])}.`;
  const same = f => f(want[i]) === f(got[i]);
  const tip = same(s => s.toLowerCase()) ? ' Only capital letters differ.' : same(s => s.replace(/\s/g, '')) ? ' Only spaces differ.' : same(s => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()) ? ' Only the small signs differ.' : '';
  return `${want.length > 1 || got.length > 1 ? `Line ${i + 1} should be` : 'It should be'} ${show(want[i])}. Yours is ${show(got[i])}.${tip}`;
}
const swap = (code, set) => {
  for (const [name, val] of Object.entries(set)) {
    const re = new RegExp(`\\b((?:const|let|var)\\s+${name}\\s*=\\s*)[^;\\n]+`);
    if (!re.test(code)) return { miss: name };
    code = code.replace(re, (_, a) => a + val);
  }
  return { code };
};

/** @returns {{ok, status, out, moth, goals: {ok, note}[]}} */
export async function judge(step, code) {
  const goals = step.goals || [], asks = goals.filter(g => g.ask).map(g => g.ask);
  const res = await run(code, asks);
  if (res.status === 'dead') return { ok: false, status: 'dead', out: [], goals: [] };
  if (res.status !== 'ok') return { ok: false, status: res.status, out: res.out, moth: explain(code, res), goals: goals.map(() => ({ ok: false })) };
  const answers = Array.isArray(res.answers) ? res.answers : [];
  let odd = false, k = 0;
  const done = [];
  for (const g of goals) {
    let note = null;
    if (g.set) {
      const s = swap(code, g.set);
      if (s.miss) note = `I cannot find the line that makes ${s.miss}. Please leave it in.`;
      else {
        const r = await run(s.code);
        note = r.status === 'ok' ? compare(g.out, r.out) : 'It breaks with that value.';
      }
    } else if (g.out) note = compare(g.out, res.out);
    else if (g.uses) note = g.uses.test(bare(code)) ? null : 'I do not see it in the code yet.';
    else if (g.ask) {
      const a = answers[k++] || {}, name = g.ask.split('(')[0];
      if (a.x) note = new RegExp(`${name} is not defined|variable: ${name}`).test(a.x) ? `There is nothing called ${name} yet.` : /not a function/.test(a.x) ? `${name} is not a function yet.` : `It broke: ${a.x}`;
      else if (a.v !== flat(g.is)) {
        note = `It is ${a.v ?? 'nothing'}.` + (a.v === 'undefined' && g.ask.includes('(') ? ' Is there a return?' : typeof g.is === 'number' && a.v === `"${g.is}"` ? ' That is text, not a number.' : '');
        if (/NaN/.test(a.v) || (typeof g.is === 'number' && a.v?.[0] === '"')) odd = true;
      }
    }
    if (note && /NaN/.test(note)) odd = true;
    if (note && g.out && /["'`]\d+["'`]/.test(code) && /^\d+$/.test(res.out[0] || '') && res.out[0].length > g.out[0]?.length) odd = true;
    done.push({ ok: !note, note });
  }
  const ok = done.every(g => g.ok);
  const tried = res.out.length || answers.some(a => a.v && a.v !== 'undefined');
  return { ok, status: 'ok', out: res.out, goals: done, moth: ok || !tried ? null : { id: odd ? 'mixed' : 'quiet', line: 0 } };
}
