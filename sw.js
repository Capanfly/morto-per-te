// Prima la rete, cosi' gli aggiornamenti arrivano subito; senza rete si gioca con l'ultima versione vista.
const C = 'mpt-1', BASE = ['./', 'icona-180.png', 'icona-192.png', 'icona-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mpt-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (r.mode === 'navigate') return e.respondWith((async () => {
    const c = await caches.open(C), net = fetch(r).then(x => { if (x.ok) e.waitUntil(c.put('./', x.clone())); return x; });
    const slow = new Promise(f => setTimeout(f, 4000)).then(() => c.match('./')).then(x => x || net);
    return Promise.race([net, slow]).catch(async () => await c.match('./') || Response.error());
  })());
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(C).then(async c => { const h = await c.match(r); if (h) return h; const x = await fetch(r); if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x; }));
});
