// Seite immer frisch aus dem Netz, große Modelle aus dem Speicher
const V = 'neuroverse-9da00f94', BIG = 'neuroverse-modelle-dd3a1485';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('neuroverse-') && k !== V && k !== BIG).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const big = /\/(modelle|hand)\/|\.woff2$/.test(u.pathname), put = (n, r) => { if (r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(n).then(x => x.put(e.request, c)).catch(() => { })) } return r };
  if (big) e.respondWith(caches.open(BIG).then(c => c.match(e.request)).then(h => h || fetch(e.request).then(r => put(BIG, r))));
  else e.respondWith(fetch(e.request).then(r => put(V, r)).catch(() => caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(h => h || Response.error())));
});
