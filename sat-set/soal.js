/* Aplikasi Jalan Ninja: pembuat soal.
   Semua trik di sini sudah ada di sampel gratis 6 buku Jalan Ninja (sampel-gratis-*.pdf).
   Jangan menambahkan trik yang hanya ada di buku berbayar. */
(function (root) {
  'use strict';

  function acak(benih) {
    let a = benih >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pilih = (r, d) => d[Math.floor(r() * d.length)];
  function kocok(r, d) {
    const h = d.slice();
    for (let i = h.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [h[i], h[j]] = [h[j], h[i]];
    }
    return h;
  }
  const angka = (n) => {
    const [bulat, pecahan] = String(Math.round(n * 1000) / 1000).split('.');
    const b = bulat.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return pecahan ? b + ',' + pecahan : b;
  };
  const rupiah = (n) => 'Rp' + angka(n);
  const besar = (s) => s[0].toUpperCase() + s.slice(1);
  const kpk = (a, b) => {
    let x = a, y = b;
    while (y) [x, y] = [y, x % y];
    return (a * b) / x;
  };

  /* Menyusun 5 pilihan yang berbeda. `pengecoh` dipakai berurutan. */
  function susun(r, benar, pengecoh) {
    const o = [benar];
    for (const p of pengecoh) if (o.length < 5 && !o.includes(p)) o.push(p);
    if (o.length < 5) throw new Error('Pengecoh kurang untuk: ' + benar);
    const h = kocok(r, o);
    return { o: h, a: h.indexOf(benar) };
  }
  /* Pengecoh angka: kesalahan umum dulu, lalu angka di sekitar jawaban. */
  function sekitar(r, benar, umum, langkah) {
    const dekat = kocok(r, [1, -1, 2, -2, 3, -3, 4]).map((k) => benar + k * langkah);
    return umum.concat(dekat).filter((n) => n > 0 && n !== benar);
  }

  const BUKU = {
    hit: { nama: 'Jalan Ninja Hitungan TIU', topik: 'Hitungan', id: 'mmxr4ekpjzv3', isi: 'buku-hitungan' },
    log: { nama: 'Jalan Ninja Logika TIU', topik: 'Logika', id: 'ezrydkerqeyn', isi: 'buku-logika' },
    fig: { nama: 'Jalan Ninja Figural TIU', topik: 'Figural', id: 'qjx4lmzz76pp', isi: 'buku-figural' },
    twk: { nama: 'Jalan Ninja TWK', topik: 'TWK', id: '8medxeyd6xgl', isi: 'buku-twk' },
    tkp: { nama: 'Jalan Ninja TKP', topik: 'TKP', id: '1qen2zwnvzx5', isi: 'buku-tkp' }
  };

  /* ---------- Hitungan ---------- */
  function persenBalik(r) {
    const [y, bagi, daftar] = pilih(r, [
      [25, 4, [12, 16, 24, 28, 32, 36, 44, 48, 64, 68, 72, 76, 84, 88]],
      [50, 2, [14, 18, 26, 34, 38, 42, 46, 58, 62, 74, 86, 94]],
      [20, 5, [15, 35, 45, 55, 65, 85, 95]]
    ]);
    const x = pilih(r, daftar), h = x / bagi;
    const s = susun(r, angka(h), sekitar(r, h, [], x > 40 ? 2 : 1).map(angka));
    return {
      v: { t: 'persenBalik', x, y, h, bagi },
      b: 'hit', j: 'Persen Bolak-balik', q: `${x}% dari ${y} = …`, ...s,
      biasa: `${x} ÷ 100 × ${y} = ${angka(x * y)} ÷ 100 = ${angka(h)}.`,
      ninja: [`Tukar posisinya: ${x}% dari ${y} sama dengan ${y}% dari ${x}.`, `${y}% artinya dibagi ${bagi}. Jadi ${x} ÷ ${bagi} = ${angka(h)}.`]
    };
  }
  function persenRakit(r) {
    const p = pilih(r, [15, 35, 45, 55, 65]);
    const n = pilih(r, [120, 140, 160, 180, 220, 240, 260, 280, 320, 360, 420, 440, 480, 640]);
    const h = (p * n) / 100, s10 = n / 10, k = (p - 5) / 10;
    const s = susun(r, angka(h), sekitar(r, h, [h + s10, h - s10], 6).map(angka));
    return {
      v: { t: 'persenRakit', p, n, h },
      b: 'hit', j: 'Persen Bolak-balik', q: `${p}% dari ${n} = …`, ...s,
      biasa: `${p} ÷ 100 × ${n} = ${angka(p * n)} ÷ 100 = ${angka(h)}.`,
      ninja: [`Cari 10% dulu: ${s10}. Berarti 5% adalah ${angka(s10 / 2)}.`,
        k === 1 ? `Jumlahkan: ${s10} + ${angka(s10 / 2)} = ${angka(h)}.` : `${k * 10}% adalah ${k} × ${s10} = ${k * s10}. Tambah ${angka(s10 / 2)} menjadi ${angka(h)}.`]
    };
  }
  function persenBeruntun(r) {
    const a = pilih(r, [10, 20, 30, 40, 50]), b = pilih(r, [10, 20, 30, 40, 50]);
    const akhir = ((100 + a) * (100 - b)) / 100, d = akhir - 100;
    const teks = (n) => (n === 0 ? 'tetap' : (n > 0 ? 'naik ' : 'turun ') + angka(Math.abs(n)) + '%');
    const s = susun(r, teks(d), [teks(a - b), teks(-d), teks(d - 2), teks(d + 3), teks(d - 5), teks(d + 6), teks(d + 9)]);
    return {
      v: { t: 'persenBeruntun', a, b, akhir },
      b: 'hit', j: 'Persen Bolak-balik',
      q: `Harga sebuah barang naik ${a}%, lalu turun ${b}%. Dibanding harga awal, harga akhirnya …`, ...s,
      biasa: `Misal harga awal 100.000. Naik menjadi ${angka((100 + a) * 1000)}. Turunnya ${angka(((100 + a) * b) * 10)}, jadi ${angka(akhir * 1000)}. Lalu dibandingkan lagi dengan 100.000.`,
      ninja: [`Naik ${a}% berarti × ${angka(1 + a / 100)}. Turun ${b}% berarti × ${angka(1 - b / 100)}.`,
        `${angka(1 + a / 100)} × ${angka(1 - b / 100)} = ${angka(akhir / 100)}, jadi ${teks(d)}.`]
    };
  }
  function persenSemula(r) {
    const d = pilih(r, [10, 15, 20, 25, 30, 40]);
    const awal = pilih(r, [80, 120, 160, 200, 240, 300, 320, 400, 500, 600]) * 1000;
    const p = (awal * (100 - d)) / 100, u = d % 10 ? 5 : 10, kali = 100 / u, bagi = (100 - d) / u;
    const salah = Math.round((p * (100 + d)) / 100000) * 1000;
    const s = susun(r, rupiah(awal), sekitar(r, awal, [salah], 20000).map(rupiah));
    return {
      v: { t: 'persenSemula', d, p, awal, u },
      b: 'hit', j: 'Persen Bolak-balik',
      q: `Setelah diskon ${d}%, harga sepatu menjadi ${rupiah(p)}. Harga sebelum diskon …`, ...s,
      biasa: `Misal harga awal x. Maka x − ${angka(d / 100)}x = ${angka(p)}, sehingga ${angka(1 - d / 100)}x = ${angka(p)}, lalu dibagi.`,
      ninja: [`Yang dibayar ${100 - d}%. Jadi ${u}% nilainya ${angka(p)} ÷ ${bagi} = ${angka(p / bagi)}.`,
        `Harga awal 100%, yaitu ${kali} × ${angka(p / bagi)} = ${angka(awal)}.`]
    };
  }
  function papasan(r) {
    const [v1, v2] = pilih(r, [[70, 50], [60, 40], [80, 70], [55, 45], [65, 55], [75, 45], [50, 40], [85, 65]]);
    const t = pilih(r, [2, 3, 4, 2.5]), v = v1 + v2, jarak = v * t;
    const s = susun(r, angka(t) + ' jam', sekitar(r, t, [], 0.5).map((n) => angka(n) + ' jam'));
    return {
      v: { t: 'papasan', v1, v2, jarak, h: t },
      b: 'hit', j: 'Kecepatan, Jarak, dan Waktu',
      q: `Dua mobil berangkat bersamaan dari dua kota berjarak ${angka(jarak)} km dan saling mendekat dengan kecepatan ${v1} dan ${v2} km/jam. Mereka berpapasan setelah …`, ...s,
      biasa: `Misal t jam: ${v1}t + ${v2}t = ${angka(jarak)}, jadi ${v}t = ${angka(jarak)}, lalu cari t.`,
      ninja: ['Saling mendekat? Jumlahkan kecepatannya.', `${angka(jarak)} ÷ ${v} = ${angka(t)} jam.`]
    };
  }
  function pulangPergi(r) {
    const [a, b] = pilih(r, [[60, 40], [30, 60], [40, 120], [45, 90], [36, 72], [50, 75], [80, 120], [60, 90], [30, 70], [20, 30]]);
    const h = (2 * a * b) / (a + b), l = kpk(a, b);
    const s = susun(r, h + ' km/jam', sekitar(r, h, [(a + b) / 2], 3).map((n) => angka(n) + ' km/jam'));
    return {
      v: { t: 'pulangPergi', a, b, h },
      b: 'hit', j: 'Kecepatan, Jarak, dan Waktu',
      q: `Seseorang pergi dengan kecepatan ${a} km/jam dan pulang lewat jalan yang sama dengan ${b} km/jam. Kecepatan rata-ratanya …`, ...s,
      biasa: `Misal jaraknya ${l} km: pergi ${l / a} jam, pulang ${l / b} jam. Total ${2 * l} km dalam ${l / a + l / b} jam, jadi ${h} km/jam.`,
      ninja: ['Jaraknya sama? Pakai 2 × a × b ÷ (a + b).', `2 × ${a} × ${b} ÷ ${a + b} = ${angka(2 * a * b)} ÷ ${a + b} = ${h} km/jam.`]
    };
  }
  function kmKeM(r) {
    const k = pilih(r, [1, 2, 3, 4, 5, 6]), v = 18 * k, h = 5 * k;
    const s = susun(r, h + ' m/detik', sekitar(r, h, [v / 2], 2).map((n) => n + ' m/detik'));
    return {
      v: { t: 'kmKeM', v, h, k },
      b: 'hit', j: 'Kecepatan, Jarak, dan Waktu', q: `Kecepatan ${v} km/jam sama dengan …`, ...s,
      biasa: `${v} km/jam = ${angka(v * 1000)} meter ÷ 3.600 detik = ${h} m/detik.`,
      ninja: k === 1
        ? ['Hafalkan satu pasangan: 18 km/jam = 5 m/detik.', 'Semua kelipatan 18 tinggal mengikuti kelipatan 5.']
        : ['Hafalkan satu pasangan: 18 km/jam = 5 m/detik.', `${v} adalah ${k} × 18, jadi jawabannya ${k} × 5 = ${h} m/detik.`]
    };
  }
  function menyusul(r) {
    const [v1, v2, j] = pilih(r, [[40, 60, 1], [30, 50, 2], [40, 50, 1], [45, 60, 1], [50, 75, 1], [60, 80, 1], [30, 45, 1], [40, 80, 2]]);
    const jarak = v1 * j, beda = v2 - v1, t = jarak / beda;
    const s = susun(r, angka(t) + ' jam', sekitar(r, t, [jarak / v2, t + j], 0.5).filter((n) => n * 2 === Math.round(n * 2)).map((n) => angka(n) + ' jam'));
    return {
      v: { t: 'menyusul', v1, v2, jarak, h: t },
      b: 'hit', j: 'Kecepatan, Jarak, dan Waktu',
      q: `Motor berangkat dengan kecepatan ${v1} km/jam. ${j} jam kemudian, mobil berangkat dari tempat dan arah yang sama dengan ${v2} km/jam. Mobil menyusul motor setelah berjalan …`, ...s,
      biasa: `Misal mobil berjalan t jam: ${v2}t = ${v1}(t + ${j}), lalu selesaikan persamaannya.`,
      ninja: [`Saling mengejar? Kurangkan kecepatannya: ${v2} − ${v1} = ${beda}.`, `Motor sudah ${jarak} km di depan. ${jarak} ÷ ${beda} = ${angka(t)} jam.`]
    };
  }
  function kerjaBersama(r) {
    const [a, b] = pilih(r, [[6, 12], [3, 6], [4, 12], [10, 15], [12, 24], [20, 30], [15, 30], [8, 24], [5, 20], [9, 18], [18, 36], [6, 30]]);
    const h = (a * b) / (a + b);
    const [x, y, kerja, sat] = pilih(r, [
      ['Andi', 'Budi', 'mengecat pagar kantor', 'hari'], ['Sinta', 'Rani', 'merapikan arsip', 'hari'],
      ['Pipa A', 'pipa B', 'mengisi bak sampai penuh', 'jam'], ['Mesin A', 'mesin B', 'mencetak semua formulir', 'jam']
    ]);
    const s = susun(r, `${h} ${sat}`, sekitar(r, h, [(a + b) / 2], 1).map((n) => `${angka(n)} ${sat}`));
    return {
      v: { t: 'kerjaBersama', a, b, h, x, y, sat },
      b: 'hit', j: 'Kerja Bersama dan Pipa Air',
      q: `${x} bisa ${kerja} sendirian dalam ${a} ${sat}, sedangkan ${y} dalam ${b} ${sat}. Jika bersama-sama, waktunya …`, ...s,
      biasa: `1/${a} + 1/${b} disamakan penyebutnya menjadi ${kpk(a, b) / a + kpk(a, b) / b}/${kpk(a, b)}, lalu dibalik.`,
      ninja: ['Dua pelaku: kali, lalu bagi dengan jumlahnya.', `${a} × ${b} = ${a * b}, lalu ${a * b} ÷ ${a + b} = ${h} ${sat}.`]
    };
  }

  /* ---------- Logika ---------- */
  const SP = [
    ['pegawai', 'hadir'], ['berkas', 'lengkap'], ['peserta', 'membawa kartu ujian'], ['loket', 'buka sampai sore'],
    ['jalan di desa ini', 'diaspal'], ['formulir', 'sudah ditandatangani'], ['siswa', 'mengikuti upacara'],
    ['laporan', 'dikirim tepat waktu'], ['pelamar', 'lulus seleksi berkas'], ['lampu di ruangan ini', 'menyala'], ['warga', 'menerima undangan']
  ];
  const PQ = [
    ['kantor buka', 'kantor tidak buka', 'loket melayani warga', 'loket tidak melayani warga'],
    ['Sari rajin', 'Sari tidak rajin', 'Sari disiplin', 'Sari tidak disiplin'],
    ['Indra membaca', 'Indra tidak membaca', 'Indra mencatat', 'Indra tidak mencatat'],
    ['hujan turun', 'hujan tidak turun', 'jalan licin', 'jalan tidak licin'],
    ['rapat dimulai', 'rapat tidak dimulai', 'pintu ditutup', 'pintu tidak ditutup'],
    ['listrik padam', 'listrik tidak padam', 'layanan berhenti', 'layanan tidak berhenti'],
    ['berkas lengkap', 'berkas tidak lengkap', 'permohonan diproses', 'permohonan tidak diproses']
  ];
  function ingkaran(r) {
    const jenis = pilih(r, ['semua', 'sebagian', 'dan', 'atau', 'jika']);
    let asal, benar, salah, biasa, n1, n2, kata;
    if (jenis === 'semua' || jenis === 'sebagian') {
      const [s, p] = pilih(r, SP);
      kata = [s, p];
      if (jenis === 'semua') {
        asal = `Semua ${s} ${p}`; benar = `Sebagian ${s} tidak ${p}`;
        salah = [`Semua ${s} tidak ${p}`, `Sebagian ${s} ${p}`, `Tidak ada ${s} yang ${p}`, `Hanya satu ${s} yang ${p}`];
        biasa = `Memilih “Semua ${s} tidak ${p}” karena terlihat paling berlawanan.`;
        n1 = 'Semua → sebagian tidak.'; n2 = 'Satu pengecualian saja sudah cukup untuk membuat kata “semua” salah.';
      } else {
        asal = `Sebagian ${s} ${p}`; benar = `Semua ${s} tidak ${p}`;
        salah = [`Sebagian ${s} tidak ${p}`, `Semua ${s} ${p}`, `Hanya satu ${s} yang ${p}`, `Sebagian besar ${s} tidak ${p}`];
        biasa = `Memilih “Sebagian ${s} tidak ${p}” karena hanya menambah kata tidak.`;
        n1 = 'Sebagian → semua tidak.'; n2 = 'Supaya “sebagian” salah, tidak boleh ada satu pun.';
      }
    } else {
      const [p, tp, q, tq] = pilih(r, PQ);
      kata = [p, tp, q, tq];
      if (jenis === 'dan') {
        asal = `${besar(p)} dan ${q}`; benar = `${besar(tp)} atau ${tq}`;
        salah = [`${besar(tp)} dan ${tq}`, `${besar(p)} atau ${q}`, `${besar(p)} dan ${tq}`, `${besar(tp)} dan ${q}`];
        biasa = 'Mengingkari keduanya, tetapi tetap memakai kata “dan”.';
        n1 = 'Dan → atau, lalu ingkari keduanya.'; n2 = 'Satu bagian saja yang salah sudah membuat pernyataan “dan” salah.';
      } else if (jenis === 'atau') {
        asal = `${besar(p)} atau ${q}`; benar = `${besar(tp)} dan ${tq}`;
        salah = [`${besar(tp)} atau ${tq}`, `${besar(p)} dan ${q}`, `${besar(p)} dan ${tq}`, `Jika ${tp}, maka ${q}`];
        biasa = 'Mengingkari keduanya, tetapi tetap memakai kata “atau”.';
        n1 = 'Atau → dan, lalu ingkari keduanya.'; n2 = 'Pernyataan “atau” baru salah kalau kedua bagiannya salah.';
      } else {
        asal = `Jika ${p}, maka ${q}`; benar = `${besar(p)} dan ${tq}`;
        salah = [`Jika ${p}, maka ${tq}`, `Jika ${tp}, maka ${tq}`, `${besar(tp)} dan ${q}`, `Jika ${tq}, maka ${tp}`];
        biasa = 'Tetap memakai bentuk “jika … maka …” lalu menambah kata tidak.';
        n1 = 'Jika P maka Q → P dan tidak Q.'; n2 = 'Syaratnya terjadi, tetapi akibatnya tidak.';
      }
    }
    return { v: { t: 'ingkaran', jenis, kata }, b: 'log', j: 'Ingkaran Kilat', q: `Ingkaran dari “${asal}” adalah …`, ...susun(r, benar, salah), biasa, ninja: [n1, n2] };
  }
  const RANTAI = [
    ['penyuluh lapangan', 'pegawai dinas', 'peserta pelatihan'], ['pengrajin rotan', 'anggota koperasi', 'penerima bantuan modal'],
    ['atlet renang', 'mahasiswa', 'pemegang kartu perpustakaan'], ['guru honorer', 'warga desa', 'peserta iuran kesehatan'],
    ['pedagang ikan', 'penyewa kios', 'pembayar retribusi'], ['analis kebijakan', 'lulusan sarjana', 'pengguna aplikasi absensi'],
    ['relawan', 'pendonor darah', 'penerima sertifikat'], ['petugas arsip', 'karyawan tetap', 'pemilik kartu akses'],
    ['pemandu wisata', 'penutur dua bahasa', 'anggota paguyuban'], ['bidan desa', 'tenaga kesehatan', 'peserta seminar']
  ];
  function rantai(r) {
    const [a, b, c] = pilih(r, RANTAI);
    const s = susun(r, `Semua ${a} adalah ${c}`, [`Semua ${c} adalah ${a}`, `Sebagian ${a} bukan ${c}`, `Semua ${b} adalah ${a}`, `Tidak ada ${a} yang menjadi ${c}`]);
    return {
      v: { t: 'rantai', a, b, c },
      b: 'log', j: 'Rantai Semua', q: `Semua ${a} adalah ${b}. Semua ${b} adalah ${c}. Kesimpulan yang tepat adalah …`, ...s,
      biasa: 'Membayangkan ceritanya, lalu mencocokkan kelima pilihan satu per satu.',
      ninja: [`“${besar(b)}” muncul dua kali. Itu penghubung, coret.`, `Baca lurus sisanya: ${a} → ${c}. Jangan dibalik.`]
    };
  }

  /* ---------- Figural (digambar dengan SVG) ---------- */
  const svg = (isi, u) => `<svg viewBox="0 0 60 60" width="${u}" height="${u}" aria-hidden="true">${isi}</svg>`;
  const bendera = (d, u) => svg(`<g transform="rotate(${d} 30 30)"><path d="M30 54V8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M30 8l19 8-19 9z" fill="currentColor"/><circle cx="30" cy="54" r="4" fill="currentColor"/></g>`, u);
  function putaran(r) {
    const langkah = pilih(r, [45, -45, 90, -90, 135, -135]), awal = pilih(r, [0, 45, 90, 135, 180, 225, 270, 315]);
    const pos = (n) => (((awal + n * langkah) % 360) + 360) % 360;
    const benar = pos(3), lain = [pos(2), pos(4)].concat(kocok(r, [0, 45, 90, 135, 180, 225, 270, 315]));
    const s = susun(r, benar, lain.filter((x) => x !== benar));
    const arah = langkah > 0 ? 'searah jarum jam' : 'berlawanan arah jarum jam';
    const jam = { 45: 'satu setengah', 90: 'tiga', 135: 'empat setengah' }[Math.abs(langkah)];
    return {
      v: { t: 'putaran', langkah, sudut: [pos(0), pos(1), pos(2), benar] },
      b: 'fig', j: 'Putaran Tetap', q: 'Gambar mana yang melanjutkan deret ini?', sudut: { deret: [pos(0), pos(1), pos(2)], pilihan: s.o },
      gambar: `<div class="deret" role="img" aria-label="Bendera berputar dengan sudut ${pos(0)}, ${pos(1)}, dan ${pos(2)} derajat, lalu tanda tanya">${[0, 1, 2].map((n) => '<span>' + bendera(pos(n), 52) + '</span>').join('')}<span class="tanya">?</span></div>`,
      o: s.o.map((d) => bendera(d, 48)), a: s.a, og: s.o.map((d) => `Bendera pada sudut ${d} derajat`),
      biasa: 'Membayangkan seluruh gambar berputar di kepala.',
      ninja: ['Ikuti ujung benderanya saja, anggap jarum jam.', `Tiap langkah maju ${jam} angka jam ${arah}. Ulangi sekali lagi.`]
    };
  }
  const BENTUK = {
    segitiga: '<path d="M30 10l22 38H8z"/>', persegi: '<rect x="11" y="11" width="38" height="38"/>',
    lingkaran: '<circle cx="30" cy="30" r="21"/>', belah: '<path d="M30 6l22 24-22 24L8 30z"/>'
  };
  const NAMA = { segitiga: 'segitiga', persegi: 'persegi', lingkaran: 'lingkaran', belah: 'belah ketupat' };
  const WARNA = { putih: 'fill="none"', hitam: 'fill="currentColor"', abu: 'fill="currentColor" fill-opacity=".35"' };
  const ubin = (k, u) => { const [b, w] = k.split('-'); return svg(`<g stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" ${WARNA[w]}>${BENTUK[b]}</g>`, u); };
  const sebut = (k) => { const [b, w] = k.split('-'); return `${NAMA[b]} ${w === 'abu' ? 'abu-abu' : w}`; };
  function matriks(r) {
    const b = kocok(r, Object.keys(BENTUK)).slice(0, 3), w = kocok(r, Object.keys(WARNA));
    const kotak = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) kotak.push(b[(i + j) % 3] + '-' + w[(i + 2 * j) % 3]);
    const benar = kotak[8], [bb, bw] = benar.split('-'), semua = [];
    b.forEach((x) => w.forEach((y) => semua.push(x + '-' + y)));
    const s = susun(r, benar, kocok(r, semua.filter((x) => x !== benar && (x.startsWith(bb) || x.endsWith(bw)))).concat(kocok(r, semua)));
    return {
      v: { t: 'matriks', baris: kotak.slice(6) },
      b: 'fig', j: 'Sekali di Setiap Baris', q: 'Gambar mana yang mengisi kotak kosong?', kotak, pilihan: s.o,
      gambar: `<div class="matriks" role="img" aria-label="Matriks 3 kali 3: ${kotak.slice(0, 8).map(sebut).join(', ')}, lalu kosong">${kotak.map((k, n) => (n === 8 ? '<span class="tanya">?</span>' : '<span>' + ubin(k, 40) + '</span>')).join('')}</div>`,
      o: s.o.map((k) => ubin(k, 44)), a: s.a, og: s.o.map(sebut),
      biasa: 'Mencari pola miring atau putaran di seluruh kotak.',
      ninja: ['Absen baris terakhir: setiap baris punya tiga bentuk dan tiga warna yang sama.', `Bentuk yang belum hadir ${NAMA[bb]}, warna yang belum hadir ${bw === 'abu' ? 'abu-abu' : bw}.`]
    };
  }

  /* ---------- TWK ---------- */
  const URUT = ['kesatu', 'kedua', 'ketiga', 'keempat', 'kelima'];
  const LAMBANG = ['Bintang', 'Rantai', 'Pohon beringin', 'Kepala banteng', 'Padi dan kapas'];
  const SUKU = ['BI', 'RA', 'BE', 'BA', 'PA'];
  const SIKAP = [
    ['Panitia rapat menyediakan waktu bagi peserta yang hendak beribadah.', 'Seorang warga menjaga ketenangan saat tetangganya menjalankan ibadah.', 'Sekolah memberi izin kepada siswa untuk merayakan hari besar agamanya.'],
    ['Seorang perawat menolong korban kecelakaan tanpa menanyakan asal-usulnya.', 'Seorang siswa membela temannya yang dihina karena keadaan tubuhnya.', 'Warga mengirim makanan bagi korban banjir di daerah lain.'],
    ['Pemuda dari berbagai suku bekerja sama menjaga persatuan di asrama daerah.', 'Seorang pegawai mendahulukan kepentingan bangsa daripada kepentingan golongannya.', 'Warga menolak ajakan yang bisa memecah belah antarsuku.'],
    ['Warga berbeda pendapat soal jadwal ronda, lalu berembuk sampai sepakat.', 'Ketua kelas mengambil keputusan setelah mendengar pendapat semua anggota.', 'Anggota rapat menerima hasil musyawarah meskipun usulnya tidak terpilih.'],
    ['Pemerintah daerah membagi bantuan menurut tingkat kebutuhan warga.', 'Sebuah desa membangun jaringan air agar semua dusun mendapat pasokan yang adil.', 'Beasiswa diberikan kepada siswa kurang mampu agar kesempatan belajarnya setara.']
  ];
  const KUNCI = [
    'Kata kerjanya beribadah, jadi sila kesatu.', 'Ini soal menolong dan martabat manusia, jadi sila kedua.',
    'Kata kuncinya bersatu, jadi sila ketiga.', 'Ini cara mengambil keputusan, yaitu bermusyawarah. Jadi sila keempat, bukan ketiga.',
    'Ini soal pembagian hak yang adil, jadi sila kelima.'
  ];
  function sila(r) {
    const n = Math.floor(r() * 5);
    if (r() < 0.35) {
      return {
        v: { t: 'sila', n },
        b: 'twk', j: 'BIRA BEBA PA', q: `${LAMBANG[n]} pada perisai Garuda melambangkan sila …`, ...susun(r, URUT[n], URUT),
        biasa: 'Membayangkan perisai Garuda, lalu menebak letak gambarnya.',
        ninja: ['Hitung dengan jari: BI, RA, BE, BA, PA.', `${LAMBANG[n]} = ${SUKU[n]}, jari ke-${n + 1}. Jadi sila ${URUT[n]}.`]
      };
    }
    return {
      v: { t: 'sila', n },
      b: 'twk', j: 'BIRA BEBA PA', q: `${pilih(r, SIKAP[n])} Sikap ini paling mencerminkan sila …`, ...susun(r, URUT[n], URUT),
      biasa: 'Mengingat bunyi kelima sila, lalu mencocokkannya satu per satu.', ninja: ['Cari kata kerja sikapnya.', KUNCI[n]]
    };
  }
  const ALINEA = [
    ['Kemerdekaan itu ialah hak segala bangsa', 'HA', 'HAk segala bangsa', 'pertama'],
    ['Perjuangan pergerakan kemerdekaan Indonesia telah sampailah kepada saat yang berbahagia', 'JU', 'perJUangan', 'kedua'],
    ['Atas berkat rakhmat Allah Yang Maha Kuasa', 'RA', 'RAhmat Allah', 'ketiga'],
    ['Melindungi segenap bangsa Indonesia dan seluruh tumpah darah Indonesia', 'TU', 'TUjuan negara', 'keempat']
  ];
  function alinea(r) {
    const n = Math.floor(r() * 4), x = ALINEA[n], o = ALINEA.map((y) => 'Alinea ' + y[3] + ' Pembukaan');
    return {
      v: { t: 'alinea', n },
      b: 'twk', j: 'HA-JU-RA-TU', q: `Kalimat “${x[0]}” dalam UUD 1945 terdapat pada …`, ...susun(r, o[n], o.concat('Pasal 1 ayat (1)')),
      biasa: 'Mengingat seluruh isi Pembukaan dari awal.',
      ninja: ['Empat alinea, empat suku kata: HA, JU, RA, TU.', `Kalimat ini soal ${x[2]} = ${x[1]}, urutan ke-${n + 1}. Jadi alinea ${x[3]}.`]
    };
  }
  const HAM = {
    A: ['hak untuk hidup serta mempertahankan hidup dan kehidupannya', 'A = hidup.'],
    B: ['hak membentuk keluarga dan melanjutkan keturunan melalui perkawinan yang sah', 'B = berkeluarga.'],
    C: ['hak mengembangkan diri melalui pemenuhan kebutuhan dasar dan mendapat pendidikan', 'C = mengembangkan diri.'],
    D: ['hak atas pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil', 'D = kepastian hukum dan bekerja.'],
    E: ['kebebasan memeluk agama dan beribadat menurut agamanya', 'E = beragama dan berpendapat.'],
    F: ['hak berkomunikasi dan memperoleh informasi', 'F = berkabar.'],
    G: ['hak atas perlindungan diri pribadi dan rasa aman', 'G = perlindungan dan rasa aman.'],
    H: ['hak hidup sejahtera lahir dan batin serta memperoleh pelayanan kesehatan', 'H = sejahtera dan sehat.'],
    I: ['hak-hak yang tidak dapat dikurangi dalam keadaan apa pun', 'I = tidak bisa dikurangi.'],
    J: ['kewajiban menghormati hak asasi manusia orang lain', 'J = jangan langgar hak orang.']
  };
  function ham(r) {
    const h = pilih(r, Object.keys(HAM));
    return {
      v: { t: 'ham', h },
      b: 'twk', j: 'Cerita 28A sampai 28J', q: `Ketentuan tentang ${HAM[h][0]} diatur dalam UUD 1945 …`,
      ...susun(r, 'Pasal 28' + h, kocok(r, Object.keys(HAM)).map((x) => 'Pasal 28' + x)),
      biasa: 'Menghafal sepuluh pasal satu per satu.',
      ninja: ['Hafalkan sebagai cerita satu orang: hidup, menikah, belajar, bekerja, beragama, berkabar, berlindung, sejahtera.', HAM[h][1] + ` Jadi Pasal 28${h}.`]
    };
  }
  const TWK = [sila, alinea, ham];

  /* ---------- TKP: soal dari bank 1.000 soal gratis (tkp.js) ---------- */
  const ASPEK = {
    'Pelayanan Publik': 'Ada warga atau layanan: pelayanan publik. Cari yang ramah, cekatan, dan tuntas.',
    'Jejaring Kerja': 'Ada tim atau mitra: jejaring kerja. Cari yang mengajak, menyepakati, dan berbagi peran.',
    'Sosial Budaya': 'Ada perbedaan adat atau kebiasaan: sosial budaya. Cari yang menghargai dan merukunkan.',
    'Adaptasi TIK': 'Ada aplikasi, data, atau media sosial: adaptasi TIK. Cari yang mau belajar dan bijak memakainya.',
    'Profesionalisme': 'Ada tugas, tenggat, atau kesalahan: profesionalisme. Cari yang jujur dan bertanggung jawab.',
    'Anti Radikalisme': 'Ada ajakan, kebencian, atau ideologi: anti radikalisme. Cari yang menolak kekerasan dan menerima perbedaan.'
  };
  function tkp(r, bank, urutan) {
    const x = bank[urutan % bank.length], ix = kocok(r, [0, 1, 2, 3, 4]);
    return {
      v: { t: 'tkp', k: x.k },
      b: 'tkp', j: 'Tebak Aspeknya', q: x.q, o: ix.map((i) => x.o[i]), p: ix.map((i) => x.p[i]), a: ix.findIndex((i) => x.p[i] === 5),
      biasa: 'Membaca kelima pilihan berulang-ulang, lalu memilih yang terdengar paling baik.', ninja: [ASPEK[x.k], x.b]
    };
  }

  const PERSEN = [persenBalik, persenRakit, persenBeruntun, persenSemula];
  const CERITA = [papasan, pulangPergi, kmKeM, menyusul, kerjaBersama];

  /* Satu paket = 10 soal. Nomor hari yang sama selalu menghasilkan paket yang sama. */
  function paket(benih, bank) {
    const r = acak(Math.imul(benih + 1, 2654435761));
    /* Jenis hitungan digilir supaya tidak berulang di hari berikutnya. */
    const p = [PERSEN[benih % 4], PERSEN[(benih + 2) % 4]], c = [CERITA[(benih * 2) % 5], CERITA[(benih * 2 + 1) % 5]];
    return [
      p[0](r), ingkaran(r), c[0](r), putaran(r), TWK[benih % 3](r),
      p[1](r), rantai(r), c[1](r), matriks(r), tkp(r, bank, benih)
    ];
  }

  /* 10 soal dari satu topik, tanpa soal kembar. */
  const JENIS = { hit: PERSEN.concat(CERITA), log: [ingkaran, rantai], fig: [putaran, matriks], twk: TWK };
  function topik(k, benih, bank) {
    if (k === 'tkp') return Array.from({ length: 10 }, (_, i) => tkp(acak(benih + i), bank, benih + i));
    const r = acak(Math.imul(benih + 7, 2654435761)), h = [], ada = new Set();
    while (h.length < 10) {
      const x = JENIS[k][h.length % JENIS[k].length](r), kunci = x.q + (x.gambar || '');
      if (!ada.has(kunci)) { ada.add(kunci); h.push(x); }
    }
    return h;
  }
  /* Rujukan soal, misalnya "p:20815:3" atau "hit:512:0", cukup untuk membuat soal yang sama lagi. */
  function susunSesi(jenis, benih, bank) {
    return (jenis === 'p' ? paket(benih, bank) : topik(jenis, benih, bank)).map((x, i) => Object.assign(x, { ref: `${jenis}:${benih}:${i}` }));
  }
  function ambil(ref, bank) {
    const [jenis, benih, i] = ref.split(':');
    return susunSesi(jenis, +benih, bank)[+i];
  }

  /* Hari berturut-turut. Satu hari kosong per 7 hari tidak memutus rangkaian. */
  function runtun(aktif, hari) {
    let h = hari, n = 0, libur = null;
    if (!aktif(h)) h--;
    for (;; h--) {
      if (aktif(h)) n++;
      else if (n && aktif(h - 1) && (libur === null || libur - h >= 7)) libur = h;
      else return n;
    }
  }

  /* Tebas Kilat: pernyataan pendek, benar atau salah. */
  const KILAT = [persenBalik, persenRakit, kmKeM, sila, persenBalik, alinea, persenBeruntun, ham];
  function pernyataan(r, i) {
    const x = KILAT[i % KILAT.length](r), benar = r() < 0.5;
    const isi = benar ? x.o[x.a] : pilih(r, x.o.filter((_, n) => n !== x.a));
    const kalimat = (o) => x.q.replace(/…$/, o) + '.';
    return { b: x.b, benar, teks: kalimat(isi), betul: kalimat(x.o[x.a]) };
  }
  /* Satu contoh soal untuk pelajaran bergambar. */
  const contoh = (t, benih, bank) => (t === 'tkp' ? tkp(acak(benih), bank, benih) : api.semua[t](acak(benih)));

  const api = { paket, pernyataan, contoh, topik, susunSesi, ambil, runtun, BUKU, acak, semua: { persenBalik, persenRakit, persenBeruntun, persenSemula, papasan, pulangPergi, kmKeM, menyusul, kerjaBersama, ingkaran, rantai, putaran, matriks, sila, alinea, ham } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SatSet = api;
})(typeof self !== 'undefined' ? self : this);
