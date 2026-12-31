// Reads a Google Takeout zip (or its single .json files) without a library.
// shortcut: no zip64 (archives over 4 GB); Takeout splits its zips at 2 GB by default.
import { uid } from './store.js';

const COLOURS = { RED: 'clay', ORANGE: 'clay', PINK: 'clay', BROWN: 'sand', YELLOW: 'amber', GREEN: 'lime', TEAL: 'mint', BLUE: 'sky', CERULEAN: 'sky', PURPLE: 'violet', GRAY: 'grey' };

export async function unzip(file) {
  const tail = new DataView(await file.slice(Math.max(0, file.size - 65558)).arrayBuffer());
  let e = tail.byteLength - 22;
  while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This is not a zip file, or it did not download completely.');
  const count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), start = tail.getUint32(e + 16, true);
  const dir = new DataView(await file.slice(start, start + size).arrayBuffer());
  const out = new Map(), dec = new TextDecoder();
  for (let p = 0, i = 0; i < count && p + 46 <= dir.byteLength; i++) {
    const n = dir.getUint16(p + 28, true), name = dec.decode(new Uint8Array(dir.buffer, p + 46, n));
    const at = dir.getUint32(p + 42, true), len = dir.getUint32(p + 20, true), how = dir.getUint16(p + 10, true);
    out.set(name, async () => {
      const head = new DataView(await file.slice(at, at + 30).arrayBuffer());
      const from = at + 30 + head.getUint16(26, true) + head.getUint16(28, true);
      const part = file.slice(from, from + len);
      if (how === 0) return new Blob([part]);
      if (how !== 8) throw new Error('Unknown compression in ' + name);
      return new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
    });
    p += 46 + n + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
  }
  return out;
}

const looksLikeKeep = j => j && typeof j === 'object' && !Array.isArray(j) && ('textContent' in j || 'listContent' in j || 'isArchived' in j || 'attachments' in j);
const ms = usec => Math.round(Number(usec) / 1000) || Date.now();

/** files -> { notes, skipped }. Labels come as names in note.labelNames. */
export async function readKeep(files) {
  const entries = new Map();
  for (const f of files) {
    if (/\.zip$/i.test(f.name)) for (const [k, v] of await unzip(f)) entries.set(k, v);
    else entries.set(f.name, async () => f);
  }
  const base = s => s.split('/').pop(), bare = s => base(s).replace(/\.\w+$/, '');
  const pictures = new Map();
  for (const [k, v] of entries) if (/\.(jpe?g|png|gif|webp)$/i.test(k)) pictures.set(bare(k), v);
  const notes = []; let skipped = 0;
  for (const [name, get] of entries) {
    if (!/\.json$/i.test(name)) continue;
    let j;
    try { j = JSON.parse(await (await get()).text()); } catch { skipped++; continue; }
    if (!looksLikeKeep(j)) { if (base(name) !== 'Labels.json') skipped++; continue; }
    const pics = [];
    for (const a of j.attachments || []) {
      const p = pictures.get(bare(a.filePath || ''));      // Takeout sometimes names .jpeg and packs .jpg
      if (p && /^image/.test(a.mimetype || 'image')) try { pics.push({ id: uid(), buf: await (await p()).arrayBuffer(), type: a.mimetype || 'image/jpeg' }); } catch { skipped++; }
      else skipped++;
    }
    const created = ms(j.createdTimestampUsec || j.userEditedTimestampUsec);
    notes.push({
      id: `keep-${created}-${(j.title || j.textContent || '').length}-${bare(name).slice(0, 40)}`,
      title: j.title || '', kind: j.listContent ? 'list' : 'text', text: j.textContent || '',
      items: (j.listContent || []).map(i => ({ id: uid(), text: i.text || '', done: !!i.isChecked })),
      color: COLOURS[j.color] || '', labelNames: (j.labels || []).map(l => l.name).filter(Boolean),
      pinned: !!j.isPinned, archived: !!j.isArchived, trashed: j.isTrashed ? Date.now() : 0,
      pics, created, edited: ms(j.userEditedTimestampUsec),
    });
  }
  return { notes, skipped };
}
