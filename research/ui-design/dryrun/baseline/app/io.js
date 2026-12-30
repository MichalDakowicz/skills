/* Getting notes in and out: Google Keep exports, Dogear backups, plain text. */
(() => {
  const { uid, normalize, isBlank, toText } = Dogear;

  /* ---- reading a .zip, one entry at a time, without loading the whole file ---- */
  async function readZip(file) {
    const tail = new DataView(await file.slice(Math.max(0, file.size - 65557)).arrayBuffer());
    let e = tail.byteLength - 22;
    while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('This zip file is damaged or not a zip.');
    const count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), start = tail.getUint32(e + 16, true);
    if (count === 0xffff || start === 0xffffffff) throw new Error('This zip is too big to open here. Unpack it and choose the .json files inside the Keep folder.');
    const dir = new DataView(await file.slice(start, start + size).arrayBuffer());
    const out = [], dec = new TextDecoder();
    for (let i = 0, p = 0; i < count && p + 46 <= dir.byteLength && dir.getUint32(p, true) === 0x02014b50; i++) {
      const method = dir.getUint16(p + 10, true), csize = dir.getUint32(p + 20, true), at = dir.getUint32(p + 42, true);
      const nl = dir.getUint16(p + 28, true), xl = dir.getUint16(p + 30, true), cl = dir.getUint16(p + 32, true);
      const name = dec.decode(new Uint8Array(dir.buffer, p + 46, nl));
      p += 46 + nl + xl + cl;
      if (name.endsWith('/')) continue;
      out.push({ name, blob: async () => {
        const head = new DataView(await file.slice(at, at + 30).arrayBuffer());
        const from = at + 30 + head.getUint16(26, true) + head.getUint16(28, true);
        const body = file.slice(from, from + csize);
        if (method === 0) return body;
        if (method !== 8) throw new Error('unknown compression');
        return new Response(body.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      } });
    }
    return out;
  }

  const KEEP_COLORS = { RED: 'peach', ORANGE: 'peach', YELLOW: 'butter', GREEN: 'mint', TEAL: 'mint', BLUE: 'sky', CERULEAN: 'sky', PURPLE: 'lilac', PINK: 'pink', BROWN: 'stone', GRAY: 'stone' };
  const TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };
  const stem = p => p.split('/').pop().replace(/\.[^.]*$/, '').toLowerCase();
  const ext = p => p.split('.').pop().toLowerCase();
  const isKeep = j => j && typeof j === 'object' && 'isTrashed' in j && ('userEditedTimestampUsec' in j || 'textContent' in j || 'listContent' in j);

  /* The id comes from the note itself, so importing the same export twice adds nothing twice. */
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

  async function fromKeep(j, find) {
    const ms = v => Number.isFinite(+v) && +v > 0 ? Math.round(+v / 1000) : null;
    const edited = ms(j.userEditedTimestampUsec) || ms(j.createdTimestampUsec) || Date.now();
    const created = ms(j.createdTimestampUsec) || edited;
    const list = Array.isArray(j.listContent) ? j.listContent : [];
    const images = [], files = new Map(), missing = [];
    for (const a of Array.isArray(j.attachments) ? j.attachments : []) {
      const hit = typeof a?.filePath === 'string' && TYPES[ext(a.filePath)] && find(a.filePath);
      const pic = hit && await shrink(await hit()).catch(() => null);
      if (!pic) { missing.push(a?.filePath); continue; }
      const id = uid(); files.set(id, pic.blob); images.push({ id, w: pic.w, h: pic.h });
    }
    const links = (Array.isArray(j.annotations) ? j.annotations : []).map(a => a?.url).filter(u => typeof u === 'string' && !(j.textContent || '').includes(u));
    return {
      note: normalize({
        id: `keep-${j.createdTimestampUsec || edited}-${hash(`${j.title}|${j.textContent}|${list.map(i => i?.text).join('|')}`)}`,
        title: j.title, text: [j.textContent || '', ...links].filter(Boolean).join('\n'),
        items: list.map(i => ({ text: i?.text, done: i?.isChecked === true })),
        labels: (Array.isArray(j.labels) ? j.labels : []).map(l => l?.name),
        color: KEEP_COLORS[j.color] || 'plain', folded: j.isPinned === true,
        status: j.isTrashed ? 'binned' : j.isArchived ? 'archived' : 'live',
        binnedAt: j.isTrashed ? Date.now() : null, images, created, edited, pos: created,
      }), files, missing,
    };
  }

  /* Large photos are made smaller, so a few hundred of them still fit in the browser's space. */
  async function shrink(blob, max = 1600) {
    const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    const { width: w, height: h } = bmp, k = Math.min(1, max / Math.max(w, h));
    if (k === 1 && blob.size < 6e5) { bmp.close(); return { blob, w, h }; }
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
    let out = await new Promise(r => c.toBlob(r, 'image/webp', .86));
    if (!out) throw new Error('The picture could not be read');
    return { blob: out, w: c.width, h: c.height };
  }

  /* Reads any mix of chosen files. Returns what was found; nothing is saved here. */
  async function read(list) {
    const notes = [], files = new Map(), problems = [];
    const entries = [];
    for (const f of list) {
      if (/\.zip$/i.test(f.name)) { try { entries.push(...await readZip(f)); } catch (e) { problems.push({ name: f.name, why: e.message }); } }
      else entries.push({ name: f.name, blob: async () => f });
    }
    const pics = new Map(entries.filter(e => TYPES[ext(e.name)]).map(e => [stem(e.name), e]));
    const find = path => { const e = pics.get(stem(path)); return e && (async () => new Blob([await e.blob()], { type: TYPES[ext(e.name)] })); };
    let missing = 0;
    for (const e of entries.filter(e => ext(e.name) === 'json')) {
      let j;
      try { j = JSON.parse(await (await e.blob()).text()); } catch { problems.push({ name: e.name, why: 'could not be read' }); continue; }
      if (j?.app === 'dogear' && Array.isArray(j.notes)) {
        if (j.version > 1) { problems.push({ name: e.name, why: 'was made by a newer Dogear' }); continue; }
        notes.push(...j.notes.map(normalize));
        for (const [id, url] of Object.entries(j.files || {})) {
          if (!/^data:image\/(png|jpeg|gif|webp);base64,/.test(url)) { missing++; continue; }
          try { files.set(id, await (await fetch(url)).blob()); } catch { missing++; }
        }
      } else if (isKeep(j)) {
        const r = await fromKeep(j, find);
        if (isBlank(r.note) && !r.missing.length) continue;
        notes.push(r.note); r.files.forEach((b, k) => files.set(k, b)); missing += r.missing.length;
      } else if (list.length === 1 && entries.length === 1) problems.push({ name: e.name, why: 'is not a Keep note or a Dogear backup' });
    }
    if (!notes.length && !problems.length) problems.push({ name: list[0]?.name || 'This file', why: 'has no notes in it. In Google Takeout, choose Keep and nothing else.' });
    return { notes, files, problems, missing };
  }

  const dataUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
  async function backup(notes) {
    const files = {};
    for (const n of notes) for (const i of n.images) { const b = await Dogear.file(i.id); if (b) files[i.id] = await dataUrl(b); }
    return new Blob([JSON.stringify({ app: 'dogear', version: 1, saved: new Date().toISOString(), notes, files })], { type: 'application/json' });
  }
  const asText = notes => new Blob([notes.map(n => toText(n) + (n.labels.length ? `\n\n${n.labels.map(l => '#' + l.replace(/\s/g, '_')).join(' ')}` : '')).join('\n\n----------\n\n')], { type: 'text/plain;charset=utf-8' });
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  window.DogearIO = { read, shrink, backup, asText, download };
})();
