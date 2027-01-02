// Simpanan tanpa internet untuk contoh aplikasi saku jamaah. Scope didaftarkan sebatas halaman itu saja.
const HAL = 'demo-saku-jamaah.html';
const CACHE = 'saku-luring-v1';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  const r = await fetch(new Request(HAL, { cache: 'reload' }));
  // Hosting yang mengalihkan .html memberi respons "redirected", yang ditolak browser untuk navigasi: simpan salinan bersih.
  if (r.ok) await c.put(HAL, new Response(await r.blob(), { status: 200, headers: r.headers }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('saku-luring-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || q.mode !== 'navigate') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(q);
      if (r.ok) c.put(HAL, new Response(await r.clone().blob(), { status: 200, headers: r.headers }));
      return r;
    } catch (err) {
      const t = await c.match(HAL);
      if (t) return t;
      throw err;
    }
  })());
});
