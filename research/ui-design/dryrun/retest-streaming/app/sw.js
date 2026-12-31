// Only registered when somebody keeps the films on the device. Films come from there, with parts of a file for seeking.
// Page and scripts: from the network, and from the last copy without one.
const FILMS = 'bobine-films', SHELL = 'bobine-shell';
const PAGE = ['./', 'app.css', '../base.css', '../fonts/chonburi.woff2', '../fonts/hanken.woff2', '../icon.svg', 'js/app.js', 'js/parts.js', 'js/films.js', 'js/lengths.js', 'js/util.js', 'js/motion.js', 'js/store.js', 'js/player.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.addAll(PAGE))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  url.search = url.hash = '';
  e.respondWith(/\/(media|stills)\//.test(url.pathname) ? film(e.request, url.href) : shell(e.request, url.href));
});
async function film(req, href) {
  const hit = await (await caches.open(FILMS)).match(href);
  if (!hit) return fetch(req);
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!range) return hit;
  const blob = await hit.blob(), from = +range[1], to = range[2] ? Math.min(+range[2], blob.size - 1) : blob.size - 1;
  if (from >= blob.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(from, to + 1), { status: 206, headers: { 'Content-Type': blob.type || 'video/webm', 'Content-Range': `bytes ${from}-${to}/${blob.size}`, 'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes' } });
}
async function shell(req, href) {
  const c = await caches.open(SHELL);
  try { const r = await fetch(req); if (r.ok) c.put(href, r.clone()); return r; } catch { return await c.match(href) || Response.error(); }
}
