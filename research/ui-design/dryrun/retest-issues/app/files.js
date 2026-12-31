// Pictures, as bytes in IndexedDB: the 5 MB of localStorage are for the words.
let db = null, NAME = 'snag';
export const useFiles = (name) => { NAME = name; };
const ask = (r) => new Promise((yes, no) => { r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); });
async function box(mode) {
  db ??= new Promise((yes, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => yes(r.result); r.onerror = () => { db = null; no(r.error); };
  });
  return (await db).transaction('files', mode).objectStore('files');
}
const urls = new Map();

/** Makes it at most 1800 px wide and gives back what the issue keeps. Throws if it is not a picture or there is no room. */
export async function keep(file, id) {
  if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type)) throw new Error('Only pictures: PNG, JPEG, WebP, GIF or AVIF.');
  if (file.size > 30e6) throw new Error('This picture is over 30 MB.');
  const pic = await createImageBitmap(file).catch(() => { throw new Error('This picture cannot be read.'); });
  const k = Math.min(1, 1800 / pic.width, 6000 / pic.height), w = Math.max(1, Math.round(pic.width * k)), h = Math.max(1, Math.round(pic.height * k));
  let out = file;
  if (k < 1 || file.size > 1.5e6) {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    c.getContext('2d').drawImage(pic, 0, 0, w, h);
    out = await new Promise((r) => { c.toBlob(r, 'image/webp', 0.86); }) || file;
  }
  await store(id, out.type, await out.arrayBuffer()).catch(() => { throw new Error('There is no room left for this picture in the browser.'); });
  return { id, name: file.name || 'Picture', w, h };
}
export const store = async (id, type, bytes) => ask((await box('readwrite')).put({ type, bytes, t: Date.now() }, id));
export const load = async (id) => ask((await box('readonly')).get(id));
export async function url(id) {
  if (!urls.has(id)) {
    const f = await load(id).catch(() => null);
    if (!f) return null;
    urls.set(id, URL.createObjectURL(new Blob([f.bytes], { type: f.type })));
  }
  return urls.get(id);
}
/** Pictures that no issue uses any more. A day of patience, because another tab may still undo. */
export async function tidy(used) {
  try {
    const s = await box('readonly'), ids = await ask(s.getAllKeys());
    for (const id of ids.filter((x) => !used.has(x))) { const f = await load(id); if (f && Date.now() - f.t > 864e5) await ask((await box('readwrite')).delete(id)); }
  } catch { /* no pictures here, or no access: nothing to tidy */ }
}
