/* Keeps the app opening without a connection. The network wins when there is one, so updates arrive at once.
   Notes are never touched here: they live in IndexedDB. */
const CACHE = 'dogear-1';
const FILES = ['index.html', 'app.css', 'app.js', 'io.js', 'samples.js', 'manifest.webmanifest', 'shelf.png', '../base.css', '../store.js', '../icon.svg', '../icon-192.png',
  '../fonts/gabarito-latin-wght-normal.woff2', '../fonts/gabarito-latin-ext-wght-normal.woff2',
  '../fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', '../fonts/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('dogear-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => await caches.match(e.request, { ignoreSearch: true })
    || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => {
    const url = new URL('index.html#/note/' + encodeURIComponent(e.notification.tag), self.registration.scope).href;
    return cs[0] ? cs[0].focus().then(c => c.navigate(url)) : self.clients.openWindow(url);
  }));
});
