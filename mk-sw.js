// Mode tanpa internet untuk situs tryout bermerek. Didaftarkan dengan scope sebatas halaman tryout-nya,
// jadi halaman lain di situs ini tidak ikut disimpan. Halaman dikirim lewat ?h=nama-berkas.html.
const HAL = new URL(location).searchParams.get('h') || 'demo-situs-tryout.html';
const CACHE = 'mk-luring-v1-' + HAL;
const FONT = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
const INTI = [HAL, 'style.css', 'cat.css', 'merek.css', 'cat.js', 'tryout-soal-1000.json', 'latar-mk.jpg'];

async function simpanSemua() {
  const c = await caches.open(CACHE);
  await c.addAll(INTI.map(u => new Request(u, { cache: 'reload' })));
  // Hosting yang mengalihkan .html ke alamat tanpa akhiran memberi respons "redirected", yang ditolak browser untuk navigasi: simpan salinan bersih.
  const h = await c.match(HAL);
  if (h && h.redirected) await c.put(HAL, new Response(await h.blob(), { status: 200, headers: h.headers }));
  const soal = await (await c.match('tryout-soal-1000.json')).json();
  const gambar = [...new Set(soal.filter(q => q.img).map(q => q.img))];
  for (let i = 0; i < gambar.length; i += 8) await c.addAll(gambar.slice(i, i + 8));
  try { // huruf: gagal di sini tidak membatalkan mode luring, huruf bawaan perangkat dipakai
    const r = await fetch(FONT, { mode: 'cors' });
    if (r.ok) {
      const css = await r.clone().text();
      await c.put(FONT, r);
      const berkas = [...new Set((css.match(/https:\/\/fonts\.gstatic\.com[^)'"]+/g) || []))];
      await Promise.all(berkas.map(u => fetch(u, { mode: 'cors' }).then(f => f.ok && c.put(u, f)).catch(() => {})));
    }
  } catch (e) {}
}

self.addEventListener('install', e => e.waitUntil(simpanSemua().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mk-luring-') && n.endsWith('-' + HAL) && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));

const tunggu = ms => new Promise((_, tolak) => setTimeout(() => tolak(new Error('lambat')), ms));

self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const u = new URL(q.url), huruf = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !huruf) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const tersimpan = async () => (await c.match(q, { ignoreSearch: q.mode === 'navigate' })) || (q.mode === 'navigate' ? c.match(HAL) : undefined);
    if (huruf) { const t = await c.match(q.url); if (t) return t; }
    try {
      // Jaringan dulu supaya pembaruan soal dan tampilan langsung terpakai; simpanan dipakai saat jaringan putus atau lambat.
      const r = await Promise.race([fetch(q), tunggu(5000)]);
      // Navigasi selalu memperbarui simpanan halaman: di hosting tanpa akhiran .html alamatnya tidak sama dengan nama simpanan (HAL).
      if (r && r.ok && !r.redirected) {
        if (q.mode === 'navigate') c.put(HAL, r.clone());
        else if (await c.match(q)) c.put(q, r.clone());
      }
      return r;
    } catch (err) {
      const t = await tersimpan();
      if (t) return t;
      throw err;
    }
  })());
});
