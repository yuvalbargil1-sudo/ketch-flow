// Ketch Flow shell cache: the page is always fetched fresh, the saved copy is the fallback when the connection is slow or missing
const C = 'kf-6e5f0e2ade';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-store' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    // the app page itself: always the newest copy (so a reload shows an update at once); the saved copy is only for a slow or missing connection
    if (e.request.mode === 'navigate') return Promise.race([net, new Promise((_, no) => setTimeout(no, hit ? 3500 : 30000))]).catch(() => hit || net);
    return hit || net.catch(() => hit);
  }));
});
