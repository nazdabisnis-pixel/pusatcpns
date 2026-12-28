/* Latihan Sat Set: tampilan. Isi soal ada di soal.js dan tkp.js. */
(function () {
  'use strict';
  const S = self.SatSet, BANK = self.SatSetTKP, G = self.SatSetGambar, B = S.BUKU;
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
  D.jurus = D.jurus || {};   // jurus bergambar yang sudah selesai
  if (D.xp === undefined) D.xp = Object.values(D.topik).reduce((s, x) => s + x.ok, 0);
  const simpan = () => { try { localStorage.setItem('satset', JSON.stringify(D)); } catch (e) { /* tanpa riwayat */ } };

  const nomor = (t) => Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  const kini = () => nomor(new Date());
  const aktif = (h) => !!D.hari[h] || D.aktif[h] >= MIN;
  const persen = (k) => { const x = D.topik[k]; return x && x.n >= 2 ? Math.round((x.ok / x.n) * 100) : null; };
  function terlemah() {
    return Object.keys(B).filter((k) => persen(k) !== null && persen(k) < 100).sort((a, b) => persen(a) - persen(b))[0];
  }

  /* Sabuk naik dari jumlah jawaban benar di semua latihan. */
  const TINGKAT = [['putih', 0], ['kuning', 20], ['hijau', 60], ['biru', 120], ['merah', 220], ['hitam', 400]];
  function sabuk() {
    const i = TINGKAT.findLastIndex ? TINGKAT.findLastIndex((x) => D.xp >= x[1]) : TINGKAT.filter((x) => D.xp >= x[1]).length - 1;
    const lanjut = TINGKAT[i + 1];
    return { warna: TINGKAT[i][0], lanjut, isi: lanjut ? (D.xp - TINGKAT[i][1]) / (lanjut[1] - TINGKAT[i][1]) : 1 };
  }

  /* Jurus bergambar. Semuanya dari sampel gratis. Kolom: jenis soal, topik, judul, ciri, inti. */
  const JURUS = [
    ['persenBalik', 'hit', 'Tukar persennya', 'Ada persen yang sulit dari angka yang mudah, seperti 25, 50, atau 20.', 'x% dari y selalu sama dengan y% dari x. Tukar supaya hitungannya jadi mudah.', 3],
    ['persenRakit', 'hit', 'Rakit dari 10%', 'Persennya berakhiran 5, misalnya 35% atau 65%.', 'Cari 10% dulu, lalu susun. 5% adalah setengah dari 10%.', 8],
    ['persenBeruntun', 'hit', 'Naik lalu turun', 'Harga naik sekian persen, lalu turun atau didiskon lagi.', 'Persen beruntun dikalikan, tidak dijumlahkan.', 5],
    ['persenSemula', 'hit', 'Harga sebelum diskon', 'Yang diketahui harga setelah diskon, yang ditanya harga awal.', 'Anggap harga awal 100%, bagi menjadi kotak-kotak yang sama.', 12],
    ['papasan', 'hit', 'Saling mendekat', 'Dua kendaraan berangkat dari dua kota dan akan berpapasan.', 'Saling mendekat berarti kecepatannya dijumlahkan.', 3],
    ['menyusul', 'hit', 'Saling mengejar', 'Satu kendaraan berangkat lebih dulu, lalu disusul.', 'Saling mengejar berarti kecepatannya dikurangkan.', 6],
    ['pulangPergi', 'hit', 'Rata-rata pulang pergi', 'Jalannya sama, tetapi kecepatan pergi dan pulang berbeda.', 'Jangan dijumlah lalu dibagi dua. Hasilnya selalu lebih dekat ke yang lambat.', 4],
    ['kmKeM', 'hit', 'km/jam ke m/detik', 'Satuan di soal km/jam, satuan di jawaban m/detik.', 'Cukup hafal satu pasangan: 18 km/jam sama dengan 5 m/detik.', 9],
    ['kerjaBersama', 'hit', 'Kerja bersama', 'Dua orang atau dua pipa bekerja bersamaan.', 'Waktu tidak bisa dijumlahkan. Pakai kali, lalu bagi dengan jumlahnya.', 2],
    ['ingkaran', 'log', 'Ingkaran kilat', 'Soal meminta ingkaran dari sebuah pernyataan.', 'Mengingkari berarti membuat pernyataan salah dengan cara paling kecil.', 3],
    ['rantai', 'log', 'Kotak dalam kotak', 'Kedua pernyataan diawali kata “semua”.', 'Kalau kotak kecil ada di dalam kotak sedang, ia pasti ada di dalam kotak besar.', 3],
    ['putaran', 'fig', 'Jarum jam', 'Bentuknya sama, hanya arahnya yang berubah.', 'Ikuti satu ujung saja dan anggap jarum jam. Langkahnya selalu sama.', 3],
    ['matriks', 'fig', 'Absen baris', 'Bentuk dan warna yang sama muncul di setiap baris.', 'Seperti absen kelas: cari siapa yang belum hadir di baris terakhir.', 3],
    ['sila', 'twk', 'BI RA BE BA PA', 'Soal menyebut lambang, sila, atau contoh sikap.', 'Lima jari untuk lima sila: Bintang, Rantai, Beringin, Banteng, Padi dan kapas.', 7],
    ['alinea', 'twk', 'HA JU RA TU', 'Soal mengutip Pembukaan UUD 1945.', 'Empat alinea, empat suku kata: hak, perjuangan, rahmat, tujuan.', 2],
    ['ham', 'twk', 'Cerita 28A sampai 28J', 'Soal menanyakan pasal hak asasi manusia.', 'Hafalkan sebagai perjalanan hidup satu orang, dari hidup sampai sejahtera.', 3],
    ['tkp', 'tkp', 'Tebak aspeknya', 'Kamu bingung soal TKP ini sedang menguji apa.', 'Cari kata bendanya. Warga, tim, adat, aplikasi, tugas, atau ajakan akan membocorkan aspeknya.', 2]
  ];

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
    const sb = sabuk(), selesai = JURUS.filter((x) => D.jurus[x[0]]).length, nSalah = Math.min(10, D.salah.length);
    pasang(`
<div class="malam pahlawan"><div class="isi">
  <div class="merek"><img src="logo.png" alt="" width="42" height="42">Jalan Ninja</div>
  <div class="adegan">${G.ninja('lompat', 'siap', sb.warna === 'putih' ? 'oranye' : sb.warna)}</div>
  <h1 tabindex="-1" data-fokus>Latihan <b>Sat Set</b></h1>
  <p>Pahami trik cepat SKD lewat gambar, lalu uji kecepatanmu.</p>
  ${hasil ? '<button class="tbl" data-aksi="jurus">Belajar jurus bergambar</button>' : `<button class="tbl" data-aksi="harian">${jeda ? `Lanjutkan dari soal ${D.jalan.jawab.length + 1}` : 'Mulai 10 soal hari ini'}</button>`}
  ${hasil ? `<p class="catat">Soal hari ini selesai: ${hasil.b} dari 10 benar. Soal baru terbuka besok.</p>` : ''}
</div></div>
<div class="isi">
  <section class="bagian menu">
    <button class="kartu k-jurus" data-aksi="jurus"><span class="gb">${G.jelas(S.contoh('persenRakit', 8).v)}</span><b>Jurus Bergambar</b><span>${selesai ? `${selesai} dari ${JURUS.length} jurus selesai` : `${JURUS.length} trik cepat, dijelaskan dengan gambar`}</span></button>
    <button class="kartu k-kilat" data-aksi="kilat">${G.ikon('kilat')}<b>Tebas Kilat</b><span>${D.rekor ? `Rekormu ${D.rekor}` : 'Permainan 60 detik'}</span></button>
    ${nSalah ? `<button class="kartu k-ulang" data-aksi="ulang">${G.ikon('ulang')}<b>Ulang yang salah</b><span>${nSalah} soal</span></button>` : `<button class="kartu k-ulang" data-aksi="bebas">${G.ikon('ulang')}<b>Latihan bebas</b><span>10 soal campuran</span></button>`}
  </section>
  <section class="bagian tingkat"><div class="wajah">${G.muka('senang', sb.warna)}</div><div><h2>Sabuk ${sb.warna}</h2><div class="maju"><i style="width:${Math.round(sb.isi * 100)}%"></i></div><p class="kecil">${sb.lanjut ? `${sb.lanjut[1] - D.xp} jawaban benar lagi menuju sabuk ${sb.lanjut[0]}.` : 'Ini sabuk tertinggi. Pertahankan.'}</p></div></section>
  <section class="bagian"><h2>${n ? `Rangkaian belajar: ${n} hari` : 'Mulai rangkaian belajarmu'}</h2>
    <ol class="minggu">${minggu}</ol>
    <p class="kecil">Cukup ${MIN} soal untuk mengisi satu hari. Libur satu hari dalam seminggu tidak memutus rangkaian.</p></section>
  <section class="bagian"><h2>Latihan per topik</h2>
    <div class="topik">${Object.keys(B).map((k) => `<button class="t-${k}" data-aksi="topik" data-k="${k}">${G.ikon(k)}<b>${B[k].topik}</b><span>${persen(k) === null ? '10 soal' : persen(k) + '% benar'}${k === lemah ? '<br>Perlu dilatih' : ''}</span></button>`).join('')}</div>
    <label class="sakelar"><input type="checkbox" id="timer"${D.tanpaTimer ? '' : ' checked'}><i></i>Pakai timer saat latihan</label></section>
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

  /* ---------- Jurus bergambar ---------- */
  function daftarJurus() {
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Kembali ke beranda">×</button><span class="no">Jurus Bergambar</span></div></header>
<div class="isi jurus-isi"><h1 class="besar" tabindex="-1" data-fokus>Pilih jurusnya, lihat gambarnya</h1>
${Object.keys(B).map((k) => `<section class="t-${k}"><h2 class="kepala">${G.ikon(k)}${B[k].topik}</h2><div class="rak">${JURUS.map((x, i) => (x[1] !== k ? '' : `<button class="kartu" data-aksi="buka" data-i="${i}"><span class="gb">${G.jelas(S.contoh(x[0], x[5], BANK).v)}</span><b>${x[2]}</b>${D.jurus[x[0]] ? '<span class="beres">✓ Selesai</span>' : '<span>3 langkah</span>'}</button>`)).join('')}</div></section>`).join('')}
<p class="kecil" style="padding:8px 0 30px">Jurus di sini diambil dari sampel gratis 6 buku Jalan Ninja. <a href="${SITUS}sampel" target="_blank" rel="noopener">Lihat sampelnya</a></p></div>`);
  }
  let pel = null;
  function pelajaran(i, langkah) {
    const x = JURUS[i], c = S.contoh(x[0], x[5], BANK), k = x[1];
    pel = { i, langkah };
    const isi = [
      `<div class="adegan-kecil">${G.ninja('duduk', 'pikir')}</div><p class="jenis">Kapan dipakai?</p><h1 tabindex="-1" data-fokus>${x[3]}</h1><div class="contoh"><b>Contoh soal</b><p>${E(c.q)}</p>${c.gambar || ''}</div>`,
      `<p class="jenis">Bayangkan begini</p><h1 tabindex="-1" data-fokus>${x[4]}</h1><div class="papan">${G.jelas(c.v)}</div><div class="tunjuk">${G.ninja('tunjuk', 'senang')}</div>`,
      `<p class="jenis">Jadi, jawabannya</p><h1 tabindex="-1" data-fokus>${E(c.q)}</h1><div class="papan rendah">${G.jelas(c.v)}</div><ol class="langkah">${c.ninja.map((s) => `<li>${E(s)}</li>`).join('')}</ol><div class="jawab"><span>Jawaban</span>${c.b === 'fig' ? c.o[c.a] : `<b>${E(c.o[c.a])}</b>`}</div>`
    ][langkah];
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="jurus" aria-label="Kembali ke daftar jurus">×</button><span class="no">${x[2]}</span><span class="titik" role="img" aria-label="Langkah ${langkah + 1} dari 3">${[0, 1, 2].map((n) => `<i class="${n <= langkah ? 'on' : ''}"></i>`).join('')}</span></div></header>
<div class="isi soal pelajaran t-${k}">${isi}<div class="kemudi">${langkah ? '<button class="tbl sepi" data-aksi="mundur">Kembali</button>' : ''}<button class="tbl" data-aksi="${langkah < 2 ? 'maju' : 'coba'}">${['Lihat gambarnya', 'Lihat jawabannya', 'Coba 3 soal'][langkah]}</button></div></div>`);
  }
  function cobaJurus() {
    const t = JURUS[pel.i][0], h = [], ada = new Set();
    for (let n = 0; h.length < 3 && n < 60; n++) {
      const x = S.contoh(t, 1000 + Math.floor(Math.random() * 1e6), BANK), kunci = x.q + (x.gambar || '');
      if (!ada.has(kunci)) { ada.add(kunci); h.push(x); }
    }
    sesi = { mode: 'jurus', i: pel.i, h: kini(), jawab: [], soal: h };
    tampilSoal();
  }

  /* ---------- Tebas Kilat ---------- */
  let kl = null;
  function kilat() {
    clearTimeout(kl && kl.jeda);
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Kembali ke beranda">×</button><span class="no">Tebas Kilat</span></div></header>
<div class="arena"><div class="isi"><div class="adegan">${G.ninja('tunjuk', 'siap')}</div><h1 tabindex="-1" data-fokus>Benar atau salah?</h1><p>Baca pernyataannya, lalu tebas secepatnya. Tiga jawaban benar berturut-turut menggandakan poin.</p><button class="tbl" data-aksi="tebas">Mulai 60 detik</button>${D.rekor ? `<p class="catat">Rekormu ${D.rekor} poin</p>` : ''}</div></div>`);
  }
  function tebas() {
    kl = { r: S.acak(Date.now() % 4294967296), n: 0, poin: 0, benar: 0, beruntun: 0, luput: [], akhir: Date.now() + 60000, jeda: 0 };
    pasang(`
<header class="atas" id="atas"><div class="isi"><button class="tutup" data-aksi="kilat" aria-label="Hentikan permainan">×</button><span class="no" id="poin">0 poin</span><span class="jam" id="jam" role="timer" aria-live="off">60</span></div><div class="sumbu"><i id="sumbu"></i></div></header>
<div class="arena main"><div class="isi"><p class="kombo" id="kombo">&nbsp;</p><div class="gulungan" id="gulungan" aria-live="polite"></div><div class="dua"><button class="tbl tidak" data-tebas="0">Salah</button><button class="tbl iya" data-tebas="1">Benar</button></div></div></div>`);
    pernyataanBaru();
    detak = setInterval(() => {
      const s = (kl.akhir - Date.now()) / 1000;
      if (s <= 0) return hasilKilat();
      document.getElementById('jam').textContent = Math.ceil(s);
      document.getElementById('sumbu').style.transform = `scaleX(${s / 60})`;
      document.getElementById('atas').classList.toggle('lewat', s < 10);
    }, 200);
  }
  function pernyataanBaru() {
    kl.x = S.pernyataan(kl.r, kl.n++); kl.kunci = false;
    document.getElementById('gulungan').innerHTML = `<div class="kertas"><p>${E(kl.x.teks)}</p></div>`;
  }
  function tebasJawab(j) {
    if (!kl || kl.kunci || Date.now() >= kl.akhir) return;
    kl.kunci = true;
    const ok = j === kl.x.benar, k = document.querySelector('.kertas');
    if (ok) {
      kl.benar++; kl.beruntun++; D.xp++;
      kl.poin += kl.beruntun >= 3 ? 2 : 1;
    } else { kl.beruntun = 0; kl.luput.push(kl.x); }
    D.aktif[kini()] = (D.aktif[kini()] || 0) + 1; simpan();
    document.getElementById('poin').textContent = kl.poin + ' poin';
    document.getElementById('kombo').innerHTML = ok ? (kl.beruntun >= 3 ? `${kl.beruntun} beruntun, poin dobel` : 'Tepat') : '&nbsp;';
    k.classList.add(ok ? 'kena' : 'luput');
    k.insertAdjacentHTML('beforeend', ok ? '<svg class="sabetan" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 150Q150 60 310 6Q160 78-10 150Z"/></svg>' : `<p class="betul">${kl.x.benar ? 'Pernyataan ini benar.' : 'Yang benar: ' + E(kl.x.betul)}</p>`);
    kl.jeda = setTimeout(() => { if (document.getElementById('gulungan')) pernyataanBaru(); }, ok ? 420 : 1900);
  }
  function hasilKilat() {
    clearInterval(detak); clearTimeout(kl.jeda);
    const baru = kl.poin > (D.rekor || 0), hit = {};
    if (baru) D.rekor = kl.poin;
    simpan();
    kl.luput.forEach((x) => { hit[x.b] = (hit[x.b] || 0) + 1; });
    const k = Object.keys(hit).sort((a, b) => hit[b] - hit[a])[0], bk = k && B[k];
    sesi = { teks: `Aku dapat ${kl.poin} poin di Tebas Kilat, 60 detik. Bisa lebih tinggi? Gratis dan tanpa daftar: ${SITUS}sat-set/` };
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Kembali ke beranda">×</button><span class="no">Tebas Kilat</span></div></header>
<div class="arena"><div class="isi"><div class="adegan">${G.ninja('tunjuk', 'senang')}</div><h1 tabindex="-1" data-fokus>${kl.poin} poin</h1><p>${kl.benar} jawaban benar. ${baru ? 'Ini rekor barumu.' : `Rekormu ${D.rekor || 0} poin.`}</p><button class="tbl" data-aksi="tebas">Main lagi</button></div></div>
<div class="isi">${kl.luput.length ? `<section class="bagian"><h2>Yang tadi meleset</h2><ul class="luput">${kl.luput.slice(0, 5).map((x) => `<li>${E(x.betul)}</li>`).join('')}</ul></section>` : ''}
${bk ? `<section class="bagian"><h2>Perkuat ${bk.topik}</h2><div class="buku"><img src="sampul-${k}.jpg" alt="Sampul ${bk.nama}"><div><h3>${bk.nama}</h3><p class="kecil">${hit[k]} dari ${kl.luput.length} yang meleset berasal dari topik ini.</p><a class="taut" href="${SITUS}${bk.isi}" target="_blank" rel="noopener">Lihat isi buku</a></div></div></section>` : ''}
<section class="bagian tumpuk"><button class="tbl sepi" data-aksi="bagi">Tantang teman</button><button class="tbl sepi" data-aksi="jurus">Belajar jurus bergambar</button></section></div>`);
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
    if (i >= sesi.soal.length) return sesi.mode === 'jurus' ? hasilJurus() : hasil();
    const x = sesi.soal[i], gbr = x.b === 'fig';
    pasang(`
<header class="atas${D.tanpaTimer ? ' tenang' : ''}" id="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Tutup latihan">×</button><span class="no">Soal ${i + 1} dari ${sesi.soal.length}</span><span class="jam" id="jam" role="timer" aria-live="off">${JATAH}</span></div><div class="sumbu"><i id="sumbu"></i></div></header>
<div class="isi soal"><p class="jenis t-${x.b}">${G.ikon(x.b)}${B[x.b].topik}</p><h1 tabindex="-1" data-fokus>${E(x.q)}</h1>${x.gambar || ''}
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
    tp.n++; if (ok) { tp.ok++; D.xp++; }
    D.aktif[hr] = (D.aktif[hr] || 0) + 1;
    D.salah = D.salah.filter((r) => r !== x.ref);
    if (!ok && x.ref) D.salah = D.salah.concat(x.ref).slice(-50);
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
    k.innerHTML = `<div class="nilai ${ok ? 'ya' : 'no'}">${G.muka(ok ? 'senang' : 'pikir')}<h2 tabindex="-1">${judul}</h2><span>${desimal(t)} detik${!D.tanpaTimer && t > JATAH ? `, lewat dari jatah ${JATAH} detik` : ''}</span></div>
<div class="biasa"><b>Cara biasa</b>${E(x.biasa)}</div>
<div class="ninja"><h3>Cara ninja: ${E(x.j)}</h3><div class="papan">${G.jelas(x.v)}</div><p>${E(x.ninja[0])}</p><p><mark>${E(x.ninja[1])}</mark></p><small>Satu dari kumpulan jurus di buku ${bk.nama}.</small></div>
<button class="tbl" data-aksi="lanjut">${i === sesi.soal.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}</button>`;
    k.querySelector('h2').focus({ preventScroll: true });
    k.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  function hasilJurus() {
    const x = JURUS[sesi.i], n = sesi.jawab.filter((y) => y.ok).length, lulus = n >= 2, bk = B[x[1]];
    if (lulus) D.jurus[x[0]] = 1;
    simpan();
    const lanjut = JURUS.findIndex((y) => !D.jurus[y[0]]);
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="jurus" aria-label="Kembali ke daftar jurus">×</button><span class="no">${x[2]}</span></div></header>
<div class="arena"><div class="isi"><div class="adegan">${G.ninja(lulus ? 'tunjuk' : 'duduk', lulus ? 'senang' : 'pikir')}</div><h1 tabindex="-1" data-fokus>${lulus ? 'Jurus dikuasai' : 'Hampir'}</h1><p>${n} dari ${sesi.jawab.length} soal benar. ${lulus ? 'Pakai jurus ini saat latihan harian.' : 'Benar 2 soal untuk menyelesaikan jurus ini.'}</p>
${lulus ? (lanjut >= 0 ? `<button class="tbl" data-aksi="buka" data-i="${lanjut}">Jurus berikutnya: ${JURUS[lanjut][2]}</button>` : '<button class="tbl" data-aksi="kilat">Main Tebas Kilat</button>') : `<button class="tbl" data-aksi="buka" data-i="${sesi.i}">Lihat gambarnya lagi</button>`}</div></div>
<div class="isi"><section class="bagian"><h2>Mau jurus ${bk.topik} lainnya?</h2><div class="buku"><img src="sampul-${x[1]}.jpg" alt="Sampul ${bk.nama}"><div><h3>${bk.nama}</h3><p class="kecil">Jurus ini hanya sebagian dari isi bukunya.</p><a class="taut" href="${SITUS}${bk.isi}" target="_blank" rel="noopener">Lihat isi buku</a></div></div></section></div>`);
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
<div class="malam pahlawan hasil"><div class="isi"><div class="merek"><img src="logo.png" alt="" width="42" height="42">Hasil latihan</div><div class="adegan">${G.ninja(benar / N >= 0.6 ? 'tunjuk' : 'duduk', benar / N >= 0.6 ? 'senang' : 'pikir')}</div>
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
    const tb = e.target.closest('[data-tebas]');
    if (tb) return tebasJawab(tb.dataset.tebas === '1');
    const t = e.target.closest('[data-aksi]');
    if (!t) return;
    const a = t.dataset.aksi;
    if (a === 'harian' || a === 'bebas' || a === 'ulang') mulai(a);
    else if (a === 'topik') mulai(a, t.dataset.k);
    else if (a === 'jurus') daftarJurus();
    else if (a === 'buka') pelajaran(+t.dataset.i, 0);
    else if (a === 'maju' || a === 'mundur') pelajaran(pel.i, pel.langkah + (a === 'maju' ? 1 : -1));
    else if (a === 'coba') cobaJurus();
    else if (a === 'kilat') kilat();
    else if (a === 'tebas') tebas();
    else if (a === 'lanjut') tampilSoal();
    else if (a === 'beranda') beranda();
    else if (a === 'bagi') bagi();
    else if (a === 'pasang' && tawaran) { tawaran.prompt(); tawaran = null; document.getElementById('pasang').hidden = true; }
  });
  layar.addEventListener('change', (e) => { if (e.target.id === 'timer') { D.tanpaTimer = !e.target.checked; simpan(); } });
  addEventListener('keydown', (e) => {
    if (!document.getElementById('gulungan')) return;
    if (e.key === 'ArrowLeft') tebasJawab(false);
    if (e.key === 'ArrowRight') tebasJawab(true);
  });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; ajakPasang(); });
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* tanpa mode luring */ }
  beranda();
})();
