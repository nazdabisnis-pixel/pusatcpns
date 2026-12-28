/* Latihan Sat Set: tampilan. Isi soal ada di soal.js dan tkp.js. */
(function () {
  'use strict';
  const S = self.SatSet, BANK = self.SatSetTKP, B = S.BUKU;
  const SITUS = 'https://pusatcpns.pages.dev/', LYNK = 'https://lynk.id/pusatcpns/';
  const JATAH = 54; // 100 menit untuk 110 soal SKD, sekitar 54 detik per soal
  const layar = document.getElementById('layar');
  const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const desimal = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

  /* Simpanan di HP. Kalau diblokir, latihan tetap jalan tanpa riwayat. */
  let D = {};
  try { D = JSON.parse(localStorage.getItem('satset')) || {}; } catch (e) { /* tanpa riwayat */ }
  D.hari = D.hari || {};     // hasil latihan harian: { b: benar, t: detik }
  D.aktif = D.aktif || {};   // jumlah soal yang dijawab per hari, latihan apa pun
  D.topik = D.topik || {};   // { hit: { n, ok } }
  D.salah = D.salah || [];   // rujukan soal yang perlu diulang
  const MIN = 3;             // jumlah soal supaya satu hari dihitung belajar
  const simpan = () => { try { localStorage.setItem('satset', JSON.stringify(D)); } catch (e) { /* tanpa riwayat */ } };

  const nomor = (t) => Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  const kini = () => nomor(new Date());
  const aktif = (h) => !!D.hari[h] || D.aktif[h] >= MIN;
  const persen = (k) => { const x = D.topik[k]; return x && x.n >= 2 ? Math.round((x.ok / x.n) * 100) : null; };
  function terlemah() {
    return Object.keys(B).filter((k) => persen(k) !== null && persen(k) < 100).sort((a, b) => persen(a) - persen(b))[0];
  }

  let sesi = null, detak = 0, tawaran = null;
  function pasang(html) {
    clearInterval(detak);
    layar.innerHTML = html;
    scrollTo(0, 0);
    const j = layar.querySelector('[data-fokus]');
    if (j) j.focus({ preventScroll: true });
  }

  /* ---------- Beranda ---------- */
  function beranda() {
    const h = kini(), hasil = D.hari[h], jeda = D.jalan && D.jalan.h === h && D.jalan.jawab.length, n = S.runtun(aktif, h), lemah = terlemah();
    const senin = h - ((new Date().getDay() + 6) % 7);
    const minggu = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((t, i) => {
      const x = D.hari[senin + i], a = aktif(senin + i);
      return `<li class="${a ? 'ada' : ''}${senin + i === h ? ' kini' : ''}"><i>${x ? x.b : a ? '✓' : ''}</i>${t}</li>`;
    }).join('');
    pasang(`
<div class="malam"><div class="isi">
  <div class="merek"><img src="logo.png" alt="" width="42" height="42">Jalan Ninja</div>
  <h1 tabindex="-1" data-fokus>Latihan <b>Sat Set</b></h1>
  <p>${hasil ? `Soal hari ini selesai: ${hasil.b} dari 10 benar. Soal baru terbuka besok.` : '10 soal SKD hari ini. Jawab dengan timer, lalu lihat trik cepatnya.'}</p>
  ${hasil ? (D.salah.length ? `<button class="tbl" data-aksi="ulang">Ulang ${Math.min(10, D.salah.length)} soal yang salah</button>` : '<button class="tbl" data-aksi="bebas">Latihan 10 soal lagi</button>') : `<button class="tbl" data-aksi="harian">${jeda ? `Lanjutkan dari soal ${D.jalan.jawab.length + 1}` : 'Mulai 10 soal'}</button>`}
  <label class="sakelar"><input type="checkbox" id="timer"${D.tanpaTimer ? '' : ' checked'}><i></i>Pakai timer</label>
</div></div>
<div class="isi">
  <section class="bagian"><h2>${n ? `Rangkaian belajar: ${n} hari` : 'Mulai rangkaian belajarmu'}</h2>
    <ol class="minggu">${minggu}</ol>
    <p class="kecil">Cukup ${MIN} soal untuk mengisi satu hari. Libur satu hari dalam seminggu tidak memutus rangkaian.</p></section>
  <section class="bagian"><h2>Latihan per topik</h2>
    <div class="topik">${Object.keys(B).map((k) => `<button data-aksi="topik" data-k="${k}"><b>${B[k].topik}</b><span>${k === lemah ? 'Paling perlu dilatih · ' : ''}${persen(k) === null ? '10 soal' : persen(k) + '% benar'}</span></button>`).join('')}</div>
    ${!hasil && D.salah.length ? `<button class="taut" data-aksi="ulang">Ulang ${Math.min(10, D.salah.length)} soal yang pernah salah</button>` : ''}</section>
  <section class="bagian" id="pasang" hidden></section>
  <section class="bagian"><h2>Mau suasana ujian lengkap?</h2>
    <p class="kecil">Simulasi CAT berisi 110 soal dengan waktu 100 menit, gratis.</p>
    <a class="taut" href="${SITUS}tryout-online" target="_blank" rel="noopener">Buka Simulasi CAT</a></section>
</div>
<footer class="kaki"><div class="isi">Bukan aplikasi resmi BKN. Soal latihan dibuat oleh Jalan Ninja.</div></footer>`);
    ajakPasang();
  }

  function ajakPasang() {
    const k = document.getElementById('pasang');
    if (!k || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
    const dalamApp = /Instagram|FBAN|FBAV|Barcelona|Threads|TikTok|musical_ly/i.test(navigator.userAgent);
    if (tawaran) k.innerHTML = '<h2>Pasang di HP</h2><p class="kecil">Buka langsung dari layar utama, bisa tanpa internet.</p><button class="tbl sepi" data-aksi="pasang" style="margin-top:12px">Pasang Latihan Sat Set</button>';
    else if (dalamApp) k.innerHTML = '<h2>Pasang di HP</h2><p class="kecil">Ketuk menu tiga titik di pojok atas, lalu pilih buka di Chrome. Tombol pasang muncul di sana.</p>';
    else return;
    k.hidden = false;
  }

  /* ---------- Soal ---------- */
  function mulai(mode, k) {
    const h = kini(), harian = mode === 'harian', benih = harian ? h : 1e5 + Math.floor(Math.random() * 1e6);
    sesi = { mode, k, harian, h, jawab: [], soal: mode === 'ulang' ? D.salah.slice(0, 10).map((x) => S.ambil(x, BANK)) : S.susunSesi(mode === 'topik' ? k : 'p', benih, BANK) };
    if (harian && D.jalan && D.jalan.h === h) sesi.jawab = D.jalan.jawab.slice();
    tampilSoal();
  }
  function tampilSoal() {
    const i = sesi.jawab.length;
    if (i >= sesi.soal.length) return hasil();
    const x = sesi.soal[i], gbr = x.b === 'fig';
    pasang(`
<header class="atas${D.tanpaTimer ? ' tenang' : ''}" id="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Tutup latihan">×</button><span class="no">Soal ${i + 1} dari ${sesi.soal.length}</span><span class="jam" id="jam" role="timer" aria-live="off">${JATAH}</span></div><div class="sumbu"><i id="sumbu"></i></div></header>
<div class="isi soal"><p class="jenis">${B[x.b].topik}</p><h1 tabindex="-1" data-fokus>${E(x.q)}</h1>${x.gambar || ''}
<div class="${gbr ? 'gbr' : ''}" id="op">${x.o.map((o, j) => `<button class="op" data-j="${j}"${gbr ? ` aria-label="${'ABCDE'[j]}. ${E(x.og[j])}"` : ''}>${gbr ? o : ''}<b>${'ABCDE'[j]}</b>${gbr ? '' : `<span>${E(o)}</span>`}</button>`).join('')}</div>
<div id="bahas" aria-live="polite"></div></div>`);
    sesi.mulai = Date.now();
    const jam = document.getElementById('jam'), sumbu = document.getElementById('sumbu'), atas = document.getElementById('atas');
    const gerak = () => {
      const d = (Date.now() - sesi.mulai) / 1000, sisa = JATAH - d;
      jam.textContent = sisa >= 0 ? Math.ceil(sisa) : '+' + Math.floor(-sisa);
      sumbu.style.transform = `scaleX(${Math.max(0, sisa / JATAH)})`;
      atas.classList.toggle('lewat', sisa < 0);
    };
    gerak(); detak = setInterval(gerak, 200);
  }
  function jawab(j) {
    clearInterval(detak);
    const i = sesi.jawab.length, x = sesi.soal[i], t = Math.min(600, (Date.now() - sesi.mulai) / 1000), ok = j === x.a;
    sesi.jawab.push({ j, t: Math.round(t * 10) / 10, ok });
    const tp = D.topik[x.b] = D.topik[x.b] || { n: 0, ok: 0 }, hr = kini();
    tp.n++; if (ok) tp.ok++;
    D.aktif[hr] = (D.aktif[hr] || 0) + 1;
    D.salah = D.salah.filter((r) => r !== x.ref);
    if (!ok) D.salah = D.salah.concat(x.ref).slice(-50);
    if (sesi.harian) D.jalan = { h: sesi.h, jawab: sesi.jawab };
    simpan();
    layar.querySelectorAll('.op').forEach((b, n) => {
      b.disabled = true;
      let s = '';
      if (n === x.a) { b.classList.add('ya'); s = x.p ? 'Skor 5' : 'Benar'; }
      else if (n === j) { b.classList.add('no'); s = x.p ? 'Skor ' + x.p[n] : 'Pilihanmu'; }
      else if (x.p) s = 'Skor ' + x.p[n];
      if (s) b.insertAdjacentHTML('beforeend', `<em>${s}</em>`);
    });
    const judul = ok ? (t <= JATAH / 2 ? 'Sat set!' : 'Benar') : (x.p ? `Skormu ${x.p[j]} dari 5` : 'Belum tepat');
    const bk = B[x.b], k = document.getElementById('bahas');
    k.innerHTML = `<div class="nilai ${ok ? 'ya' : 'no'}"><h2 tabindex="-1">${judul}</h2><span>${desimal(t)} detik${!D.tanpaTimer && t > JATAH ? `, lewat dari jatah ${JATAH} detik` : ''}</span></div>
<div class="biasa"><b>Cara biasa</b>${E(x.biasa)}</div>
<div class="ninja"><h3>Cara ninja: ${E(x.j)}</h3><p>${E(x.ninja[0])}</p><p><mark>${E(x.ninja[1])}</mark></p><small>Satu dari kumpulan jurus di buku ${bk.nama}.</small></div>
<button class="tbl" data-aksi="lanjut">${i === sesi.soal.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}</button>`;
    k.querySelector('h2').focus({ preventScroll: true });
    k.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ---------- Hasil ---------- */
  function hasil() {
    const J = sesi.jawab, N = J.length, benar = J.filter((x) => x.ok).length, rata = J.reduce((s, x) => s + x.t, 0) / N;
    const lalu = sesi.harian && D.hari[Object.keys(D.hari).map(Number).filter((h) => h < sesi.h).sort((a, b) => b - a)[0]];
    if (sesi.harian) {
      D.hari[sesi.h] = { b: benar, t: Math.round(rata * 10) / 10 };
      delete D.jalan; simpan();
    }
    const topik = Object.keys(B).map((k) => {
      const ix = J.filter((_, i) => sesi.soal[i].b === k);
      return { k, n: ix.length, ok: ix.filter((x) => x.ok).length, t: ix.reduce((s, x) => s + x.t, 0) / ix.length };
    }).filter((x) => x.n);
    const ulang = Math.min(10, D.salah.length);
    const lemah = topik.filter((x) => x.ok < x.n).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n || b.t - a.t);
    const paket = lemah.length >= 3, pilih = lemah[0] || topik.slice().sort((a, b) => b.t - a.t)[0], bk = B[pilih.k];
    const alasan = lemah.length ? `${bk.topik} paling banyak meleset kali ini: ${pilih.ok} dari ${pilih.n} benar.` : `Semua benar. Yang paling lama ${bk.topik}, rata-rata ${desimal(pilih.t)} detik.`;
    const cepat = rata <= JATAH ? `Lebih cepat dari jatah SKD, sekitar ${JATAH} detik per soal.` : `Jatah SKD sekitar ${JATAH} detik per soal. Coba triknya di latihan berikutnya.`;
    sesi.teks = `Latihan Sat Set: ${benar} dari ${N} benar, rata-rata ${desimal(rata)} detik per soal. Coba juga, gratis dan tanpa daftar: ${SITUS}sat-set/`;
    pasang(`
<div class="malam"><div class="isi"><div class="merek"><img src="logo.png" alt="" width="42" height="42">Hasil latihan</div>
  <h1 tabindex="-1" data-fokus style="position:absolute;clip-path:inset(50%)">Hasil: ${benar} dari ${N} benar</h1>
  <div class="skor"><div><b>${benar}/${N}</b>jawaban benar</div><div><b>${desimal(rata)}</b>detik per soal</div></div><p>${lalu ? `Latihan harian sebelumnya: ${lalu.b} benar, ${desimal(lalu.t)} detik per soal.` : cepat}</p></div></div>
<div class="isi">
  <section class="bagian"><h2>Per topik</h2><ul class="daftar">${topik.map((x) => `<li>${B[x.k].topik}<span>${desimal(x.t)} detik</span>${x.ok}/${x.n}</li>`).join('')}</ul>${ulang ? `<button class="tbl sepi" data-aksi="ulang" style="margin-top:18px">Ulang ${ulang} soal yang salah</button>` : ''}</section>
  <section class="bagian"><h2>${paket ? 'Beberapa topik masih perlu dilatih' : 'Perkuat ' + bk.topik}</h2>
    <div class="buku">${paket
      ? `<img src="sampul-paket.jpg" alt="Sampul Paket Jalan Ninja"><div><h3>Paket Jalan Ninja</h3><p class="kecil">${lemah.map((x) => B[x.k].topik).join(', ')} belum semuanya benar. Paket ini memuat 6 buku: 150 jurus dan 1.200 soal.</p></div>`
      : `<img src="sampul-${pilih.k}.jpg" alt="Sampul ${bk.nama}"><div><h3>${bk.nama}</h3><p class="kecil">${alasan}</p></div>`}</div>
    <div class="tumpuk"><a class="tbl" href="${LYNK}${paket ? 'em92prkj60dp' : bk.id}" target="_blank" rel="noopener">Investasi ${paket ? 'Rp99.000' : 'Rp39.000'}</a>
    <a class="tbl sepi" href="${SITUS}${paket ? 'sampel' : bk.isi}" target="_blank" rel="noopener">${paket ? 'Lihat sampel gratis' : 'Lihat isi buku'}</a></div></section>
  <section class="bagian tumpuk"><button class="tbl sepi" data-aksi="bagi">Bagikan hasil</button><button class="tbl sepi" data-aksi="${sesi.mode === 'topik' ? 'topik' : 'bebas'}" data-k="${sesi.k || ''}">Latihan 10 soal ${sesi.mode === 'topik' ? B[sesi.k].topik + ' ' : ''}lagi</button><button class="taut" data-aksi="beranda" style="text-align:center">Kembali ke beranda</button></section>
</div>`);
  }
  async function bagi() {
    try {
      if (navigator.share) return await navigator.share({ text: sesi.teks });
    } catch (e) { if (e.name === 'AbortError') return; }
    open('https://wa.me/?text=' + encodeURIComponent(sesi.teks), '_blank', 'noopener');
  }

  layar.addEventListener('click', (e) => {
    const o = e.target.closest('.op');
    if (o) { if (!o.disabled) jawab(+o.dataset.j); return; }
    const t = e.target.closest('[data-aksi]');
    if (!t) return;
    const a = t.dataset.aksi;
    if (a === 'harian' || a === 'bebas' || a === 'ulang') mulai(a);
    else if (a === 'topik') mulai(a, t.dataset.k);
    else if (a === 'lanjut') tampilSoal();
    else if (a === 'beranda') beranda();
    else if (a === 'bagi') bagi();
    else if (a === 'pasang' && tawaran) { tawaran.prompt(); tawaran = null; document.getElementById('pasang').hidden = true; }
  });
  layar.addEventListener('change', (e) => { if (e.target.id === 'timer') { D.tanpaTimer = !e.target.checked; simpan(); } });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; ajakPasang(); });
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* tanpa mode luring */ }
  beranda();
})();
