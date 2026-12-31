// A plain textarea that knows lists, with small buttons that say what it can do. Used for descriptions and comments.
import { icon } from './parts.js';
import { keep } from './files.js';
import { uid } from './store.js';
import { toast } from './core.js';

const TOOLS = [['bold', '<b>B</b>', 'Bold', 'Ctrl+B'], ['code', '<span class="mono">&lt;&gt;</span>', 'Code', 'Ctrl+E'], ['list', icon('list'), 'List'], ['task', icon('check'), 'Tick list'], ['pic', icon('image'), 'Picture']];
export const toolbar = (pics = true) => `<div class="fmt" role="group" aria-label="Format">${TOOLS.filter(([k]) => pics || k !== 'pic').map(([k, m, n, key]) => `<button type="button" class="b icon" data-fmt="${k}" aria-label="${n}" title="${n}${key ? ` (${key})` : ''}">${m}</button>`).join('')}</div>`;

/** As high as its text, where the browser cannot do it by itself. */
export const fit = (area) => { if (!CSS.supports('field-sizing', 'content')) { area.style.height = 'auto'; area.style.height = `${area.scrollHeight}px`; } };
/** Typing through the browser's own editing keeps Ctrl+Z working. */
const type = (area, from, to, text) => {
  area.focus();
  area.setSelectionRange(from, to);
  if (!(text ? document.execCommand('insertText', false, text) : from === to || document.execCommand('delete'))) { area.setRangeText(text, from, to, 'end'); area.dispatchEvent(new Event('input', { bubbles: true })); }
};
const wrap = (area, mark) => {
  const { selectionStart: a, selectionEnd: b, value: v } = area, inner = v.slice(a, b);
  type(area, a, b, mark + inner + mark);
  if (!inner) area.setSelectionRange(a + mark.length, a + mark.length);
};
const prefix = (area, mark) => {
  const { selectionStart: a, selectionEnd: b, value: v } = area, from = v.lastIndexOf('\n', a - 1) + 1, end = v.indexOf('\n', b), to = end < 0 ? v.length : end;
  const lines = v.slice(from, to).split('\n'), has = lines.every((l) => l.startsWith(mark));
  type(area, from, to, lines.map((l) => (has ? l.slice(mark.length) : mark + l.replace(/^(- \[[ x]\] |- )/, ''))).join('\n'));
};
export function format(area, k, onpics) {
  if (k === 'bold') wrap(area, '**');
  if (k === 'code') { const sel = area.value.slice(area.selectionStart, area.selectionEnd); if (sel.includes('\n')) type(area, area.selectionStart, area.selectionEnd, `\`\`\`\n${sel}\n\`\`\``); else wrap(area, '`'); }
  if (k === 'list') prefix(area, '- ');
  if (k === 'task') prefix(area, '- [ ] ');
  if (k === 'pic') pickPictures(onpics);
}
export function pickPictures(onpics) {
  const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif,image/avif', multiple: true });
  i.onchange = () => onpics([...i.files]);
  i.click();
}
/** Enter goes on with the list, Enter on an empty line of it ends it. */
export function editor(area, onpics) {
  area.addEventListener('input', () => fit(area)); fit(area);
  area.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.shiftKey && (e.key === 'b' || e.key === 'e')) { e.preventDefault(); format(area, e.key === 'b' ? 'bold' : 'code'); return; }
    if (e.key !== 'Enter' || mod || e.shiftKey || area.selectionStart !== area.selectionEnd) return;
    const at = area.selectionStart, from = area.value.lastIndexOf('\n', at - 1) + 1, line = area.value.slice(from, at);
    const m = line.match(/^(\s*)(- \[[ xX]\] |[-*] |(\d+)\. )/);
    if (!m) return;
    e.preventDefault();
    if (line.length === m[0].length) type(area, from, at, '');
    else type(area, at, at, `\n${m[1]}${m[3] ? `${+m[3] + 1}. ` : m[2].replace(/x/i, ' ')}`);
  });
  if (onpics) area.addEventListener('paste', (e) => { const p = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/')); if (p.length) { e.preventDefault(); onpics(p); } });
}
/** Stores the pictures and gives back what the issue keeps. What fails is said, the rest stays. */
export async function addPictures(files) {
  const done = [];
  for (const f of files) try { done.push(await keep(f, uid())); } catch (e) { toast(e.message, { loud: true }); }
  return done;
}
