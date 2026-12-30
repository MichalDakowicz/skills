// Answers from the cache at once, then fetches a complete new set in the background.
// The set is swapped only when every file arrived, so an interrupted update never mixes two versions.
const CACHE = 'stoppress';
const FILES = ['./', 'app.css', 'app.js', 'examples.js', 'app.webmanifest', '../paper.css', '../look.js', '../bill.js', '../store.js', '../editor.js', '../icon.svg',
  '../fonts/archivo-latin-wdth-normal.woff2', '../fonts/archivo-latin-ext-wdth-normal.woff2'];
const refresh = async () => {
  const got = await Promise.all(FILES.map(async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw Error(f); return [f, r]; }));
  const c = await caches.open(CACHE);
  await Promise.all(got.map(([f, r]) => c.put(f, r)));
};
addEventListener('install', e => e.waitUntil(refresh().then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(c => c.match(page ? './' : e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
  if (page) e.waitUntil(refresh().catch(() => {}));
});
