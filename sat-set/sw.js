/* Naikkan angka versi setiap kali berkas di folder ini berubah. */
const V = 'sat-set-3';
const ISI = ['./', 'soal.js', 'tkp.js', 'gambar.js', 'app.js', 'gaya.css', 'huruf.woff2', 'logo.png', 'ikon-192.png', 'manifest.webmanifest',
  ...['paket', 'hit', 'log', 'fig', 'twk', 'tkp'].map((n) => `sampul-${n}.jpg`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(ISI)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((k) => Promise.all(k.filter((n) => n.startsWith('sat-set-') && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
/* Internet dulu supaya selalu terbaru; kalau tidak ada sinyal, pakai simpanan. */
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(V).then((c) => c.put(e.request, s))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
