/* Layar kode akses aplikasi Jalan Ninja.
   Memakai window.SatSetKunci: buka(kode) dan pulihkan() memberi Promise berisi daftar buku yang terbuka
   ('hit', 'log', 'fig', 'twk', 'tkp', 'str'), kosong kalau tidak ada.
   SatSetGerbang.mulai(siap)  : pulihkan akses; kalau belum ada, tampilkan layar kode. siap(buku) dipanggil setelah terbuka.
   SatSetGerbang.tambah(siap) : layar yang sama untuk memasukkan kode buku lain, bisa dibatalkan.
   Tautan dari PDF boleh memakai #kode=... supaya kode terisi sendiri. */
window.SatSetGerbang = (() => {
  'use strict';
  const TOKO = 'https://pusatcpns.pages.dev/jalan-ninja', CAT = 'https://pusatcpns.pages.dev/tryout-online';

  function kodeTautan() {
    const m = /[#&]kode=([^&]+)/.exec(location.hash);
    if (!m) return '';
    history.replaceState(null, '', location.pathname + location.search);
    try { return decodeURIComponent(m[1]); } catch (e) { return ''; }
  }

  function tampil(siap, { batal = false, kode = '' } = {}) {
    const g = document.createElement('div'), latar = document.getElementById('layar'), asal = document.activeElement;
    g.className = 'gerbang';
    g.innerHTML = `<div class="isi">
<div class="merek"><img src="logo.png" alt="" width="42" height="42"><span>Jalan Ninja</span>${batal ? '<button class="batal" type="button">Batal</button>' : ''}</div>
<h1>${batal ? 'Buka buku <b>berikutnya</b>' : 'Baca jurusnya. <b>Latih sampai refleks.</b>'}</h1>
<p>${batal ? 'Masukkan kode dari buku Jalan Ninja yang lain. Buku yang sudah terbuka tetap tersimpan.' : 'Semua jurus dan soal dari buku Jalan Ninja milikmu bisa dilatih di sini.'}</p>
<form novalidate><label for="kode">Kode dari bukumu</label>
<input id="kode" name="kode" placeholder="ABCD-1234-EFGH-5678" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="pesan petunjuk">
<p class="pesan" id="pesan" role="alert"></p>
<p class="petunjuk" id="petunjuk">Kodenya ada di PDF bukumu, di halaman setelah sampul. Cukup dimasukkan sekali di HP ini.</p>
<button class="tbl" type="submit">Buka latihan</button></form>
<section class="belum"><h2>Belum punya bukunya?</h2><p>Aplikasi ini khusus pembeli buku Jalan Ninja.</p>
<a class="tbl sepi" href="${TOKO}">Lihat buku Jalan Ninja</a><a class="taut" href="${CAT}">Coba Simulasi CAT gratis</a></section></div>`;
    document.body.append(g);
    if (latar) latar.inert = true;
    const f = g.querySelector('form'), isian = f.elements.kode, tombol = f.querySelector('.tbl'), pesan = g.querySelector('.pesan');
    const tutup = () => { g.remove(); if (latar) latar.inert = false; };
    const salah = (teks) => { pesan.textContent = teks; isian.setAttribute('aria-invalid', 'true'); isian.focus(); };
    isian.addEventListener('input', () => { pesan.textContent = ''; isian.removeAttribute('aria-invalid'); });
    if (batal) g.querySelector('.batal').addEventListener('click', () => { tutup(); if (asal) asal.focus(); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (tombol.disabled) return;
      const k = isian.value.trim();
      if (!k) return salah('Isi dulu kode dari bukumu.');
      pesan.textContent = '';
      tombol.disabled = true; tombol.textContent = 'Membuka…';
      let buku = null;
      try { buku = await window.SatSetKunci.buka(k); } catch (x) { /* gagal memuat, pesan di bawah */ }
      tombol.disabled = false; tombol.textContent = 'Buka latihan';
      if (!buku) return salah('Isi buku belum bisa dimuat. Periksa internetmu, lalu coba lagi.');
      if (!buku.length) return salah('Kode ini tidak cocok. Salin lagi dari bukumu, termasuk tanda hubungnya.');
      tutup(); siap(buku);
    });
    if (kode) { isian.value = kode; f.requestSubmit(); } else if (batal) isian.focus();
  }

  async function mulai(siap) {
    const kode = kodeTautan();
    let buku = [];
    try { buku = await window.SatSetKunci.pulihkan() || []; } catch (e) { /* belum ada akses tersimpan */ }
    if (kode && !buku.length) return tampil(siap, { kode });
    if (!buku.length) return tampil(siap);
    siap(buku);
    if (kode) tampil(siap, { batal: true, kode });
  }
  return { mulai, tambah: (siap) => tampil(siap, { batal: true }) };
})();
