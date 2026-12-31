// Fresh from the network when there is one, from the last visit when there is not.
const CACHE = 'redletter-1';
const FILES = ['app/', 'app/app.js', 'app/app.css', 'app/core.js', 'app/ui.js', 'app/motion.js', 'app/demo.js', 'app/manifest.webmanifest', 'base.css', 'icon.svg', 'fonts/abril-fatface.woff2', 'fonts/libre-franklin.woff2', 'fonts/abril-fatface-ext.woff2', 'fonts/libre-franklin-ext.woff2'];
addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(clients.claim()));
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
