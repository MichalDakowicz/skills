// The newest version when there is a network, the last one when there is not. Notes are not in here.
const CACHE = 'oh-and-app', FILES = ['./', 'app.css', '../tokens.css', '../card.css', '../fonts/Figtree-latin.woff2', '../fonts/Figtree-latin-ext.woff2', '../fonts/Shrikhand-latin.woff2', '../fonts/Shrikhand-latin-ext.woff2',
  ...['app', 'card', 'dom', 'editor', 'icons', 'keep', 'lines', 'panels', 'samples', 'store'].map(f => `js/${f}.js`), 'icon.svg', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = new URL(`./#/note/${encodeURIComponent(e.notification.tag)}`, registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus().then(c => c.navigate(to)) : self.clients.openWindow(to)));
});
