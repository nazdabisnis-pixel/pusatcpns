/* Aplikasi Jalan Ninja: tampilan. Isi buku terkunci di isi/*.bin (lihat kunci.js); pernyataan Tebas Kilat dari soal.js. */
(function () {
  'use strict';
  const S = self.SatSet, G = self.SatSetGambar, K = self.SatSetKunci, ISI = K.isi;
  const B = Object.assign({}, S.BUKU, { str: { nama: 'Jalan Ninja Strategi SKD', topik: 'Strategi', id: 'oyx7nxz5vj5v', isi: 'buku-strategi' } });
  const SITUS = 'https://pusatcpns.pages.dev/', LYNK = 'https://lynk.id/pusatcpns/';
  const JATAH = 54; // 100 menit untuk 110 soal SKD, sekitar 54 detik per soal
  const layar = document.getElementById('layar');
  const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const desimal = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

  const ribu = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

  /* Simpanan di HP. Kalau diblokir, latihan tetap jalan tanpa riwayat. */
  let D = {};
  try { D = JSON.parse(localStorage.getItem('satset')) || {}; } catch (e) { /* tanpa riwayat */ }
  D.hari = D.hari || {};     // hasil latihan harian: { b: benar, t: detik }
  D.aktif = D.aktif || {};   // jumlah soal yang dijawab per hari, latihan apa pun
  D.topik = D.topik || {};   // { hit: { n, ok } }
  D.salah = (D.salah || []).filter((x) => typeof x === 'string' && /^\w{3}\.\w+\.\d+$/.test(x)); // rujukan soal yang perlu diulang
  D.sim = D.sim || {};       // simulasi per buku: { jawab } yang berjalan, { b, n } hasil terbaik
  /* Buku Logika bertambah 3 jurus di depan (29 Des 2026): geser riwayat lama supaya tetap menunjuk jurus dan soal yang sama. */
  if (!D.log27) {
    const SIM = [25, 4, 30, 34, 26, 21, 27, 33, 32, 28, 16, -1, 9, 18, 24, 20, 23, 12, 13, 22, 1, 31, 14, -1, 29, 6, -1, 2, 7, 5, 11, 15, 8, 19, 10];
    const geser = (r) => r.replace(/^log\.(\d+)/, (_, n) => `log.${+n + 3}`);
    D.jurus = Object.fromEntries(Object.entries(D.jurus || {}).map(([r, v]) => [geser(r), v]));
    const pindah = (r) => (r.startsWith('log.s.') ? `log.s.${SIM[r.slice(6)]}` : geser(r)), sah = (r) => r !== 'log.s.-1' && !r.endsWith('undefined');
    D.salah = D.salah.map(pindah).filter(sah);
    if (D.akhir) D.akhir = geser(D.akhir);
    if (D.jalan && D.jalan.ref) { D.jalan.ref = D.jalan.ref.map(pindah); if (!D.jalan.ref.every(sah)) delete D.jalan; }
    if (D.sim.log) delete D.sim.log.jawab; // simulasi yang belum selesai diulang, urutan soalnya berubah
    D.log27 = 1;
  }
  const MIN = 3;             // jumlah soal supaya satu hari dihitung belajar
  D.jurus = D.jurus || {};   // jurus yang latihannya sudah lulus, mis. 'hit.3'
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
  const TINGKAT = [['putih', 0], ['kuning', 20], ['hijau', 80], ['biru', 200], ['merah', 450], ['hitam', 900]];
  function sabuk() {
    const i = TINGKAT.findLastIndex ? TINGKAT.findLastIndex((x) => D.xp >= x[1]) : TINGKAT.filter((x) => D.xp >= x[1]).length - 1;
    const lanjut = TINGKAT[i + 1];
    return { warna: TINGKAT[i][0], lanjut, isi: lanjut ? (D.xp - TINGKAT[i][1]) / (lanjut[1] - TINGKAT[i][1]) : 1 };
  }

  /* Rujukan soal: buku.nomor jurus.nomor soal, atau buku.s.nomor soal untuk simulasi. */
  function ambil(ref) {
    const [b, j, n] = ref.split('.'), bk = ISI[b], x = bk && (j === 's' ? bk.sim[n] : bk.jurus[j] && bk.jurus[j].l[n]);
    return x ? { b, ref, q: x.q, o: x.o, a: x.a, p: x.p, g: x.g, bahas: x.b, gbr: x.o[0].startsWith('<svg'), j: j === 's' ? x.j : +j } : null;
  }
  const semuaRef = (b) => ISI[b].jurus.flatMap((x, j) => x.l.map((_, n) => `${b}.${j}.${n}`));
  function kocok(L, r) {
    const a = L.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* Sepuluh soal bergiliran dari buku yang terbuka. */
  function campur(buku, r) {
    const tumpuk = kocok(buku, r).map((b) => kocok(semuaRef(b), r)), h = [];
    for (let i = 0; h.length < 10; i++) h.push(tumpuk[i % tumpuk.length].pop());
    return h;
  }
  const bukuku = () => K.daftar();
  const lulus = (b) => ISI[b].jurus.filter((_, i) => D.jurus[b + '.' + i]).length;
  const persenLulus = (b) => Math.round((lulus(b) / ISI[b].jurus.length) * 100);

  let kl = null, sesi = null, detak = 0, tawaran = null;
  /* induk = layar yang dibuka tombol kembali HP. */
  let induk = null;
  function pasang(html, balik) {
    clearInterval(detak);
    if (kl) clearTimeout(kl.jeda);
    layar.innerHTML = html;
    if (balik && !induk) history.pushState({ dalam: 1 }, '');
    induk = balik || null;
    layar.querySelectorAll('.bk').forEach(muatkan);
    scrollTo(0, 0);
    const j = layar.querySelector('[data-fokus]');
    if (j) j.focus({ preventScroll: true });
  }

  /* Bagan yang lebih lebar dari layar dikecilkan supaya tidak terpotong. */
  function muatkan(k) {
    const penuh = (e) => e.scrollWidth > e.clientWidth + 1 || [...e.querySelectorAll('.bx,.pn,div')].some((x) => x.scrollWidth > x.clientWidth + 1);
    k.querySelectorAll('.rt,.rk').forEach((e) => { if (e.clientWidth && (penuh(e) || e.getBoundingClientRect().right > k.getBoundingClientRect().right || e.textContent.length > 46)) e.classList.add('tegak'); });
    k.querySelectorAll('.br,.dg,.gm,.kr,.fseri,.fdua,.bo,.du,.sk,table').forEach((e) => {
      const luas = e.parentElement.clientWidth - parseFloat(getComputedStyle(e.parentElement).paddingLeft) - parseFloat(getComputedStyle(e.parentElement).paddingRight);
      if (e.scrollWidth > e.clientWidth + 1 || e.offsetWidth > luas + 1) {
        for (let z = .96; z > .5; z -= .04) { e.style.zoom = z; if (e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= e.parentElement.getBoundingClientRect().right + 1) break; }
      }
    });
  }

  /* ---------- Beranda ---------- */
  function beranda() {
    const h = kini(), hasil = D.hari[h], jeda = D.jalan && D.jalan.h === h && D.jalan.jawab.length, n = S.runtun(aktif, h), lemah = terlemah();
    const senin = h - ((new Date().getDay() + 6) % 7);
    const minggu = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((t, i) => {
      const x = D.hari[senin + i], a = aktif(senin + i);
      return `<li class="${a ? 'ada' : ''}${senin + i === h ? ' kini' : ''}"><i>${x ? x.b : a ? '✓' : ''}</i>${t}</li>`;
    }).join('');
    const sb = sabuk(), punya = bukuku(), belum = Object.keys(B).filter((k) => !punya.includes(k)), nSalah = Math.min(10, D.salah.filter(ambil).length);
    const nJurus = punya.reduce((a, b) => a + ISI[b].jurus.length, 0), nSoal = punya.reduce((a, b) => a + semuaRef(b).length + ISI[b].sim.length, 0);
    pasang(`
<div class="malam pahlawan"><div class="isi">
  <div class="merek"><img src="logo.png" alt="" width="42" height="42"></div>
  <div class="adegan">${G.ninja('lompat', 'siap', sb.warna === 'putih' ? 'oranye' : sb.warna)}</div>
  <h1 tabindex="-1" data-fokus>Jalan <b>Ninja</b></h1>
  <p>${nJurus} jurus dan ${ribu(nSoal)} soal dari bukumu, siap dilatih di HP.</p>
  ${hasil ? '<button class="tbl" data-aksi="lanjutJurus">Lanjut belajar jurus</button>' : `<button class="tbl" data-aksi="harian">${jeda ? `Lanjutkan dari soal ${D.jalan.jawab.length + 1}` : 'Mulai 10 soal hari ini'}</button>`}
  ${hasil ? `<p class="catat">Soal hari ini selesai: ${hasil.b} dari 10 benar. Soal baru terbuka besok.</p>` : ''}
</div></div>
<div class="isi">
  <section class="bagian"><h2>${punya.length > 1 ? 'Buku-bukumu' : 'Bukumu'}</h2><div class="rakbuku${punya.length > 1 ? ' dua2' : ''}">${punya.map((k) => `<button class="sampul t-${k}" data-aksi="buku" data-k="${k}"><img src="sampul-${k}.jpg" alt="" width="220" height="220"><b>${B[k].topik}</b><span>${lulus(k)} dari ${ISI[k].jurus.length} jurus lulus</span><i class="maju"><i style="width:${persenLulus(k)}%"></i></i></button>`).join('')}</div></section>
  <section class="bagian menu">
    <button class="kartu k-kilat" data-aksi="kilat">${G.ikon('kilat')}<b>Tebas Kilat</b><span>${D.rekor ? `Rekormu ${D.rekor}` : 'Permainan 60 detik'}</span></button>
    ${nSalah ? `<button class="kartu k-ulang" data-aksi="ulang">${G.ikon('ulang')}<b>Ulang yang salah</b><span>${nSalah} soal</span></button>` : `<button class="kartu k-ulang" data-aksi="bebas">${G.ikon('ulang')}<b>Latihan bebas</b><span>10 soal campuran</span></button>`}
  </section>
  <section class="bagian tingkat"><div class="wajah">${G.muka('senang', sb.warna)}</div><div><h2>Sabuk ${sb.warna}</h2><div class="maju"><i style="width:${Math.round(sb.isi * 100)}%"></i></div><p class="kecil">${sb.lanjut ? `${sb.lanjut[1] - D.xp} jawaban benar lagi menuju sabuk ${sb.lanjut[0]}.` : 'Ini sabuk tertinggi. Pertahankan.'}</p></div></section>
  <section class="bagian"><h2>${n ? `Rangkaian belajar: ${n} hari` : 'Mulai rangkaian belajarmu'}</h2>
    <ol class="minggu">${minggu}</ol>
    <p class="kecil">Cukup ${MIN} soal untuk mengisi satu hari. Libur satu hari dalam seminggu tidak memutus rangkaian.</p></section>
  <section class="bagian"><h2>Latihan per topik</h2>
    <div class="topik">${punya.map((k) => `<button class="t-${k}" data-aksi="topik" data-k="${k}">${G.ikon(k)}<b>${B[k].topik}</b><span>${persen(k) === null ? '10 soal' : persen(k) + '% benar'}${k === lemah ? '<br>Perlu dilatih' : ''}</span></button>`).join('')}</div>
    <label class="sakelar"><input type="checkbox" id="timer"${D.tanpaTimer ? '' : ' checked'}><i></i>Pakai timer saat latihan</label></section>
  ${belum.length ? `<section class="bagian"><h2>Buku yang belum terbuka</h2><div class="topik">${belum.map((k) => `<a class="t-${k}" href="${SITUS}${B[k].isi}" target="_blank" rel="noopener">${G.ikon(k)}<b>${B[k].topik}</b><span>Lihat isi buku</span></a>`).join('')}</div><button class="tbl sepi" data-aksi="kode">Masukkan kode buku lain</button></section>` : ''}
  <section class="bagian" id="pasang" hidden></section>
  <section class="bagian"><h2>Mau suasana ujian lengkap?</h2>
    <p class="kecil">Simulasi CAT berisi 110 soal dengan waktu 100 menit.</p>
    <a class="taut" href="${SITUS}tryout-online" target="_blank" rel="noopener">Buka Simulasi CAT</a></section>
</div>
<footer class="kaki"><div class="isi">Penulis: Taufik Najda, S.E., M.Sc., Ak., CA, ACPA, CertDA, CertIPSAS. Untuk pemakaian pribadi pembeli buku. Bukan aplikasi resmi BKN. Semua soal ditulis sendiri, bukan soal resmi dan bukan bocoran.</div></footer>`);
    ajakPasang();
  }

  function ajakPasang() {
    const k = document.getElementById('pasang');
    if (!k || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
    const dalamApp = /Instagram|FBAN|FBAV|Barcelona|Threads|TikTok|musical_ly/i.test(navigator.userAgent);
    if (tawaran) k.innerHTML = '<h2>Pasang di HP</h2><p class="kecil">Buka langsung dari layar utama, bisa tanpa internet.</p><button class="tbl sepi" data-aksi="pasang" style="margin-top:12px">Pasang aplikasi Jalan Ninja</button>';
    else if (dalamApp) k.innerHTML = '<h2>Pasang di HP</h2><p class="kecil">Ketuk menu tiga titik di pojok atas, lalu pilih buka di Chrome. Tombol pasang muncul di sana.</p>';
    else return;
    k.hidden = false;
  }

  /* ---------- Buku ---------- */
  const atas = (aksi, label, judul, kanan) => `<header class="atas"><div class="isi"><button class="tutup" data-aksi="${aksi}" aria-label="${label}">×</button><span class="no">${judul}</span>${kanan || ''}</div></header>`;
  let bk = null; // buku yang sedang dibuka
  function buku(k) {
    bk = k;
    const X = ISI[k], sm = D.sim[k] || {}, jalan = sm.jawab && sm.jawab.length;
    pasang(`${atas('beranda', 'Kembali ke beranda', B[k].topik)}
<div class="isi t-${k}"><div class="kopbuku"><img src="sampul-${k}.jpg" alt="Sampul ${B[k].nama}" width="110" height="110"><div><h1 tabindex="-1" data-fokus>${B[k].nama}</h1><p class="kecil">${lulus(k)} dari ${X.jurus.length} jurus lulus</p><div class="maju"><i style="width:${persenLulus(k)}%"></i></div></div></div>
<div class="alat"><button data-aksi="simulasi">Simulasi ${X.sim.length} soal<span>${jalan ? `Lanjut dari soal ${jalan + 1}` : sm.n ? `Terbaik ${sm.b} dari ${sm.n}` : 'Pembahasan di akhir'}</span></button><button data-aksi="contekan">Contekan<span>Rangkuman dan rencana belajar</span></button></div>
<label class="cari"><span>Cari jurus dari ciri soalnya</span><input type="search" id="cari" placeholder="${{ hit: 'diskon', log: 'semua', fig: 'putar', twk: 'pasal', tkp: 'atasan', str: 'waktu' }[k]}" autocomplete="off" enterkeyhint="search"></label>
<div id="daftarjurus">${Object.keys(X.bagian).map((g) => `<section><h2 class="kepala">${X.bagian[g][0]}</h2><p class="kecil">${X.bagian[g][1]}</p><ol class="jurus">${X.jurus.map((x, i) => (x.bg !== +g ? '' : `<li><button data-aksi="buka" data-i="${i}" class="${D.jurus[k + '.' + i] ? 'lulus' : ''}"><i>${D.jurus[k + '.' + i] ? '✓' : i + 1}</i><b>${x.n}</b><span>${x.c}</span></button></li>`)).join('')}</ol></section>`).join('')}</div>
<p class="kecil" id="kosong" hidden>Tidak ada jurus yang cocok. Coba kata lain dari soalnya.</p></div>`, beranda);
  }
  function saring(t) {
    const kata = t.toLowerCase().trim();
    let ada = 0;
    layar.querySelectorAll('#daftarjurus section').forEach((s) => {
      let n = 0;
      s.querySelectorAll('li').forEach((li) => {
        const x = ISI[bk].jurus[+li.firstElementChild.dataset.i], cocok = !kata || (x.n + ' ' + x.c + ' ' + x.t.map((y) => y[0]).join(' ') + ' ' + x.h[0][2]).replace(/<[^>]*>/g, ' ').toLowerCase().includes(kata);
        li.hidden = !cocok; if (cocok) n++;
      });
      s.hidden = !n; ada += n;
    });
    document.getElementById('kosong').hidden = !!ada;
  }
  function contekan() {
    const k = bk;
    pasang(`${atas('kebuku', 'Kembali ke buku', 'Contekan ' + B[k].topik)}
<div class="isi t-${k}"><h1 class="besar" tabindex="-1" data-fokus>Contekan ${B[k].topik}</h1>${ISI[k].contekan.map((x, i) => `<details class="lipat"${i ? '' : ' open'}><summary>${x[0]}</summary><div class="bk">${x[1]}</div></details>`).join('')}</div>`, () => buku(k));
  }

  /* Satu jurus: contoh soal, cara ninja, trik lain, contoh kedua, lalu latihan. */
  let pel = null;
  const LANGKAH = ['Contoh soal', 'Cara ninja', 'Trik cepat lainnya', 'Contoh kedua'];
  function pelajaran(k, i, l) {
    const x = ISI[k].jurus[i], h = x.h[l];
    bk = k; pel = { k, i, l }; D.akhir = `${k}.${i}`; simpan();
    pasang(`${atas('kebuku', 'Kembali ke buku', `Jurus ${i + 1}`, `<span class="titik" role="img" aria-label="Langkah ${l + 1} dari 5">${[0, 1, 2, 3, 4].map((n) => `<i class="${n <= l ? 'on' : ''}"></i>`).join('')}</span>`)}
<div class="isi soal pelajaran t-${k}"><p class="jenis">${G.ikon(k)}${LANGKAH[l]}</p><h1 tabindex="-1" data-fokus>${l === 1 ? h[1] : x.n}</h1>
<div class="bk">${h[2]}</div>${l === 2 ? `<details class="lipat"><summary>Penjelasan lengkap</summary><p>${x.k}</p><ol class="langkah">${x.t.map((t) => `<li><div><b>${t[0]}</b><br>${t[1]}</div></li>`).join('')}</ol></details>` : ''}
<div class="kemudi">${l ? '<button class="tbl sepi" data-aksi="mundur">Kembali</button>' : ''}<button class="tbl" data-aksi="${l < 3 ? 'maju' : 'coba'}">${['Lihat cara ninja', 'Trik lainnya', 'Contoh kedua', `Latihan ${x.l.length} soal`][l]}</button></div></div>`, () => buku(k));
  }
  function cobaJurus() {
    const { k, i } = pel;
    sesi = { mode: 'jurus', k, i, h: kini(), jawab: [], soal: ISI[k].jurus[i].l.map((_, n) => ambil(`${k}.${i}.${n}`)) };
    tampilSoal();
  }
  function lanjutJurus() {
    const [k, i] = (D.akhir || '').split('.');
    if (ISI[k] && !D.jurus[D.akhir]) return pelajaran(k, +i, 0);
    const b = ISI[k] ? k : bukuku()[0], n = ISI[b].jurus.findIndex((_, j) => !D.jurus[b + '.' + j]);
    if (n < 0) return buku(b);
    pelajaran(b, n, 0);
  }

  /* ---------- Tebas Kilat ---------- */
  function kilat() {
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Kembali ke beranda">×</button><span class="no">Tebas Kilat</span></div></header>
<div class="arena"><div class="isi"><div class="adegan">${G.ninja('tunjuk', 'siap')}</div><h1 tabindex="-1" data-fokus>Benar atau salah?</h1><p>Baca pernyataannya, lalu tebas secepatnya. Tiga jawaban benar berturut-turut menggandakan poin.</p><button class="tbl" data-aksi="tebas">Mulai 60 detik</button>${D.rekor ? `<p class="catat">Rekormu ${D.rekor} poin</p>` : ''}</div></div>`, beranda);
  }
  function tebas() {
    kl = { r: S.acak(Date.now() % 4294967296), n: 0, poin: 0, benar: 0, beruntun: 0, luput: [], akhir: Date.now() + 60000, jeda: 0 };
    pasang(`
<header class="atas" id="atas"><div class="isi"><button class="tutup" data-aksi="kilat" aria-label="Hentikan permainan">×</button><span class="no" id="poin">0 poin</span><span class="jam" id="jam" role="timer" aria-live="off">60</span></div><div class="sumbu"><i id="sumbu"></i></div></header>
<div class="arena main"><div class="isi"><p class="kombo" id="kombo">&nbsp;</p><div class="gulungan" id="gulungan" aria-live="polite"></div><div class="dua"><button class="tbl tidak" data-tebas="0">Salah</button><button class="tbl iya" data-tebas="1">Benar</button></div></div></div>`, kilat);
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
    const k = Object.keys(hit).sort((a, b) => hit[b] - hit[a])[0];
    sesi = { teks: `Aku dapat ${kl.poin} poin di Tebas Kilat, 60 detik. Bisa lebih tinggi? Aplikasinya didapat dari buku Jalan Ninja: ${SITUS}jalan-ninja` };
    pasang(`
<header class="atas"><div class="isi"><button class="tutup" data-aksi="beranda" aria-label="Kembali ke beranda">×</button><span class="no">Tebas Kilat</span></div></header>
<div class="arena"><div class="isi"><div class="adegan">${G.ninja('tunjuk', 'senang')}</div><h1 tabindex="-1" data-fokus>${kl.poin} poin</h1><p>${kl.benar} jawaban benar. ${baru ? 'Ini rekor barumu.' : `Rekormu ${D.rekor || 0} poin.`}</p><button class="tbl" data-aksi="tebas">Main lagi</button></div></div>
<div class="isi">${kl.luput.length ? `<section class="bagian"><h2>Yang tadi meleset</h2><ul class="luput">${kl.luput.slice(0, 5).map((x) => `<li>${E(x.betul)}</li>`).join('')}</ul></section>` : ''}
${k ? `<section class="bagian"><h2>Perkuat ${B[k].topik}</h2><p class="kecil" style="margin-bottom:12px">${hit[k]} dari ${kl.luput.length} yang meleset berasal dari topik ini.</p>${ISI[k] ? `<button class="tbl sepi" data-aksi="topik" data-k="${k}">Latihan 10 soal ${B[k].topik}</button>` : `<a class="taut" href="${SITUS}${B[k].isi}" target="_blank" rel="noopener">Lihat isi buku ${B[k].topik}</a>`}</section>` : ''}
<section class="bagian tumpuk"><button class="tbl sepi" data-aksi="bagi">Tantang teman</button><button class="tbl sepi" data-aksi="lanjutJurus">Lanjut belajar jurus</button></section></div>`, beranda);
  }

  /* ---------- Soal ---------- */
  function mulai(mode, k) {
    const h = kini(), harian = mode === 'harian', acak = S.acak(Math.floor(Math.random() * 4294967296));
    let ref, jawab = [];
    if (harian && D.jalan && D.jalan.h === h && D.jalan.ref && D.jalan.ref.every(ambil)) { ref = D.jalan.ref; jawab = D.jalan.jawab.slice(); }
    else if (harian) ref = campur(bukuku(), S.acak(Math.imul(h, 2654435761) >>> 0));
    else if (mode === 'ulang') ref = D.salah.filter(ambil).slice(0, 10);
    else if (mode === 'sim') { ref = ISI[k].sim.map((_, n) => `${k}.s.${n}`); jawab = ((D.sim[k] || {}).jawab || []).slice(); }
    else ref = campur(mode === 'topik' ? [k] : bukuku(), acak);
    sesi = { mode, k, harian, h, jawab, ref, soal: ref.map(ambil) };
    tampilSoal();
  }
  const keluarSesi = () => (sesi.mode === 'jurus' || sesi.mode === 'sim' ? buku(sesi.k) : beranda());
  function tampilSoal() {
    const i = sesi.jawab.length;
    if (i >= sesi.soal.length) return sesi.mode === 'jurus' ? hasilJurus() : sesi.mode === 'sim' ? hasilSim() : hasil();
    const x = sesi.soal[i];
    pasang(`
<header class="atas${D.tanpaTimer ? ' tenang' : ''}" id="atas"><div class="isi"><button class="tutup" data-aksi="keluarSesi" aria-label="Tutup latihan">×</button><span class="no">Soal ${i + 1} dari ${sesi.soal.length}</span><span class="jam" id="jam" role="timer" aria-live="off">${JATAH}</span></div><div class="sumbu"><i id="sumbu"></i></div></header>
<div class="isi soal"><p class="jenis t-${x.b}">${G.ikon(x.b)}${B[x.b].topik}</p><h1 class="tanyaan" tabindex="-1" data-fokus>${x.q}</h1>${x.g ? `<div class="bk stem">${x.g}</div>` : ''}
<div class="${x.gbr ? 'gbr' : ''}" id="op">${x.o.map((o, j) => `<button class="op" data-j="${j}"${x.gbr ? ` aria-label="Gambar ${'ABCDE'[j]}"` : ''}>${x.gbr ? o : ''}<b>${'ABCDE'[j]}</b>${x.gbr ? '' : `<span>${o}</span>`}</button>`).join('')}</div>
<div id="bahas" aria-live="polite"></div></div>`, keluarSesi);
    sesi.mulai = Date.now();
    const jam = document.getElementById('jam'), sumbu = document.getElementById('sumbu'), kop = document.getElementById('atas');
    const gerak = () => {
      const d = (Date.now() - sesi.mulai) / 1000, sisa = JATAH - d;
      jam.textContent = sisa >= 0 ? Math.ceil(sisa) : '+' + Math.floor(-sisa);
      sumbu.style.transform = `scaleX(${Math.max(0, sisa / JATAH)})`;
      kop.classList.toggle('lewat', sisa < 0);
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
    if (!ok) D.salah = D.salah.concat(x.ref).slice(-100);
    if (sesi.harian) D.jalan = { h: sesi.h, ref: sesi.ref, jawab: sesi.jawab };
    if (sesi.mode === 'sim') { D.sim[sesi.k] = Object.assign({}, D.sim[sesi.k], { jawab: sesi.jawab }); simpan(); return tampilSoal(); }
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
    const k = document.getElementById('bahas'), jr = ISI[x.b].jurus[x.j];
    k.innerHTML = `<div class="nilai ${ok ? 'ya' : 'no'}">${G.muka(ok ? 'senang' : 'pikir')}<h2 tabindex="-1">${judul}</h2><span>${desimal(t)} detik${!D.tanpaTimer && t > JATAH ? `, lewat dari jatah ${JATAH} detik` : ''}</span></div>
<div class="ninja"><h3>Jurus ${x.j + 1}: ${jr.n}</h3><p class="inti">${x.bahas}</p>${x.p ? '<small>Skor tiap pilihan adalah penilaian penulis berdasarkan aspek TKP, bukan kunci BKN.</small>' : ''}</div>
<details class="lipat t-${x.b}" id="intip"><summary>Lihat gambar jurusnya</summary><div class="bk">${jr.h[1][2]}</div></details>
<button class="tbl" data-aksi="lanjut">${i === sesi.soal.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}</button>`;
    k.querySelector('h2').focus({ preventScroll: true });
    k.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  function hasilJurus() {
    const { k, i } = sesi, x = ISI[k].jurus[i], N = sesi.jawab.length, n = sesi.jawab.filter((y) => y.ok).length, batas = Math.ceil(N * .75), ok = n >= batas;
    if (ok) D.jurus[`${k}.${i}`] = 1;
    simpan();
    const lanjut = ISI[k].jurus.findIndex((_, j) => !D.jurus[`${k}.${j}`]);
    pasang(`${atas('kebuku', 'Kembali ke buku', x.n)}
<div class="arena"><div class="isi"><div class="adegan">${G.ninja(ok ? 'tunjuk' : 'duduk', ok ? 'senang' : 'pikir')}</div><h1 tabindex="-1" data-fokus>${ok ? 'Jurus dikuasai' : 'Hampir'}</h1><p>${n} dari ${N} soal benar. ${ok ? 'Pakai jurus ini saat latihan harian.' : `Perlu ${batas} benar untuk lulus jurus ini.`}</p>
<div class="tumpuk">${ok ? (lanjut >= 0 ? `<button class="tbl" data-aksi="buka" data-i="${lanjut}">Jurus berikutnya: ${ISI[k].jurus[lanjut].n}</button>` : '<button class="tbl" data-aksi="simulasi">Mulai simulasi</button>') : `<button class="tbl" data-aksi="buka" data-i="${i}">Pelajari lagi</button><button class="tbl sepi" data-aksi="coba">Ulangi latihannya</button>`}</div></div></div>`, () => buku(k));
  }

  /* ---------- Simulasi per buku ---------- */
  function hasilSim() {
    const k = sesi.k, J = sesi.jawab, N = J.length, n = J.filter((x) => x.ok).length, lama = D.sim[k] || {}, rata = J.reduce((s, x) => s + x.t, 0) / N;
    const skor = sesi.soal.reduce((s, x, i) => s + (x.p ? x.p[J[i].j] : J[i].ok ? 5 : 0), 0);
    D.sim[k] = lama.n && lama.b >= n ? { b: lama.b, n: lama.n } : { b: n, n: N }; simpan();
    const salah = sesi.soal.map((x, i) => ({ x, i, y: J[i] })).filter((q) => !q.y.ok);
    pasang(`${atas('kebuku', 'Kembali ke buku', 'Hasil simulasi')}
<div class="arena"><div class="isi"><div class="adegan">${G.ninja(n / N >= .6 ? 'tunjuk' : 'duduk', n / N >= .6 ? 'senang' : 'pikir')}</div><h1 tabindex="-1" data-fokus>${n} dari ${N}</h1><p>Skor ${skor} dari ${N * 5}, rata-rata ${desimal(rata)} detik per soal.</p><button class="tbl" data-aksi="simulasi">Ulangi simulasi</button></div></div>
<div class="isi t-${k}"><section class="bagian"><h2>${salah.length ? 'Pembahasan yang belum tepat' : 'Semua jawabanmu benar'}</h2>${salah.map(({ x, i, y }) => `<details class="lipat"><summary>Soal ${i + 1}: ${ISI[k].jurus[x.j].n}</summary><p class="tanyaan">${x.q}</p>${x.g ? `<div class="bk stem">${x.g}</div>` : ''}<div class="banding"><span>Jawabanmu</span><div>${x.o[y.j]}</div><span>Kunci</span><div>${x.o[x.a]}</div></div><p>${x.bahas}</p><button class="taut" data-aksi="buka" data-i="${x.j}">Pelajari jurus ${x.j + 1}</button></details>`).join('')}</section></div>`, () => buku(k));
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
    const ulang = Math.min(10, D.salah.filter(ambil).length), perlu = [...new Set(sesi.soal.filter((_, i) => !J[i].ok).map((x) => `${x.b}.${x.j}`))].slice(0, 4);
    const cepat = rata <= JATAH ? `Lebih cepat dari jatah SKD, sekitar ${JATAH} detik per soal.` : `Jatah SKD sekitar ${JATAH} detik per soal. Coba jurusnya di latihan berikutnya.`;
    sesi.teks = `Aplikasi Jalan Ninja: ${benar} dari ${N} benar, rata-rata ${desimal(rata)} detik per soal. Aplikasinya didapat dari buku Jalan Ninja: ${SITUS}jalan-ninja`;
    pasang(`
<div class="malam pahlawan hasil"><div class="isi"><div class="merek"><img src="logo.png" alt="" width="42" height="42">Hasil latihan</div><div class="adegan">${G.ninja(benar / N >= 0.6 ? 'tunjuk' : 'duduk', benar / N >= 0.6 ? 'senang' : 'pikir')}</div>
  <h1 tabindex="-1" data-fokus style="position:absolute;clip-path:inset(50%)">Hasil: ${benar} dari ${N} benar</h1>
  <div class="skor"><div><b>${benar}/${N}</b>jawaban benar</div><div><b>${desimal(rata)}</b>detik per soal</div></div><p>${lalu ? `Latihan harian sebelumnya: ${lalu.b} benar, ${desimal(lalu.t)} detik per soal.` : cepat}</p></div></div>
<div class="isi">
  ${perlu.length ? `<section class="bagian"><h2>Jurus yang perlu dilihat lagi</h2><ol class="jurus">${perlu.map((r) => { const [b, i] = r.split('.'); return `<li class="t-${b}"><button data-aksi="buka" data-k="${b}" data-i="${i}"><i>${+i + 1}</i><b>${ISI[b].jurus[i].n}</b><span>${B[b].topik}</span></button></li>`; }).join('')}</ol></section>` : ''}
  <section class="bagian"><h2>Per topik</h2><ul class="daftar">${topik.map((x) => `<li>${B[x.k].topik}<span>${desimal(x.t)} detik</span>${x.ok}/${x.n}</li>`).join('')}</ul>${ulang ? `<button class="tbl sepi" data-aksi="ulang" style="margin-top:18px">Ulang ${ulang} soal yang salah</button>` : ''}</section>
  <section class="bagian tumpuk"><button class="tbl" data-aksi="${sesi.mode === 'topik' ? 'topik' : 'bebas'}" data-k="${sesi.k || ''}">Latihan 10 soal ${sesi.mode === 'topik' ? B[sesi.k].topik + ' ' : ''}lagi</button><button class="tbl sepi" data-aksi="bagi">Bagikan hasil</button><button class="taut" data-aksi="beranda" style="text-align:center">Kembali ke beranda</button></section>
</div>`, beranda);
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
    else if (a === 'buku') buku(t.dataset.k);
    else if (a === 'kebuku') buku(bk);
    else if (a === 'simulasi') mulai('sim', bk);
    else if (a === 'contekan') contekan();
    else if (a === 'kode') self.SatSetGerbang.tambah(siap);
    else if (a === 'keluarSesi') keluarSesi();
    else if (a === 'lanjutJurus') lanjutJurus();
    else if (a === 'buka') pelajaran(t.dataset.k || bk, +t.dataset.i, 0);
    else if (a === 'maju' || a === 'mundur') pelajaran(pel.k, pel.i, pel.l + (a === 'maju' ? 1 : -1));
    else if (a === 'coba') cobaJurus();
    else if (a === 'kilat') kilat();
    else if (a === 'tebas') tebas();
    else if (a === 'lanjut') tampilSoal();
    else if (a === 'beranda') beranda();
    else if (a === 'bagi') bagi();
    else if (a === 'pasang' && tawaran) { tawaran.prompt(); tawaran = null; document.getElementById('pasang').hidden = true; }
  });
  layar.addEventListener('change', (e) => { if (e.target.id === 'timer') { D.tanpaTimer = !e.target.checked; simpan(); } });
  layar.addEventListener('input', (e) => { if (e.target.id === 'cari') saring(e.target.value); });
  layar.addEventListener('toggle', (e) => { if (e.target.open) e.target.querySelectorAll('.bk').forEach(muatkan); }, true);
  addEventListener('popstate', () => { if (induk) { const f = induk; induk = null; f(); } });
  addEventListener('keydown', (e) => {
    if (!document.getElementById('gulungan')) return;
    if (e.key === 'ArrowLeft') tebasJawab(false);
    if (e.key === 'ArrowRight') tebasJawab(true);
  });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; ajakPasang(); });
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* tanpa mode luring */ }
  /* gerbang.js: layar kode akses. */
  const siap = () => { induk = null; beranda(); };
  self.SatSetGerbang.mulai(siap);
})();
