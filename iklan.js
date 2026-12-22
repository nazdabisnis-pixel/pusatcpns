// Iklan AdSense, hanya dimuat di halaman soal (contoh-soal dan soal-*).
// Tidak aktif selama ID atau SLOT kosong: tidak ada skrip Google yang dimuat.
// Setelah AdSense disetujui, isi keduanya dari dasbor AdSense (Iklan > Per unit iklan).
const ID = '';   // contoh: 'ca-pub-1234567890123456'
const SLOT = ''; // contoh: '1234567890'
const JARAK = 10; // satu iklan setiap 10 soal
const MAKS = 3;

if (ID && SLOT && location.hostname !== 'nazdabisnis-pixel.github.io') {
  const soal = [...document.querySelectorAll('.qz, article.card')];
  // Lewati soal terakhir supaya iklan tidak menempel pada ajakan membeli buku.
  let titik = soal.filter((_, i) => (i + 1) % JARAK === 0 && i < soal.length - 1).slice(0, MAKS);
  if (!titik.length && soal.length > 5) titik = [soal[4]];

  if (titik.length) {
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ID;
    document.head.append(s);
  }
  for (const el of titik) {
    const kotak = document.createElement('div');
    kotak.className = 'iklan';
    kotak.innerHTML = '<small>Iklan</small><ins class="adsbygoogle" style="display:block" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    const ins = kotak.querySelector('ins');
    ins.dataset.adClient = ID;
    ins.dataset.adSlot = SLOT;
    el.after(kotak);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
}
