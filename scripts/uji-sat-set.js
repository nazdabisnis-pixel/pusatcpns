/* Jalankan: node scripts/uji-sat-set.js . Memeriksa kunci jawaban dengan hitungan yang terpisah dari pembuat soal. */
'use strict';
const assert = require('assert');
const S = require('../sat-set/soal.js'), TKP = require('../sat-set/tkp.js'), G = require('../sat-set/gambar.js');
const num = (s) => parseFloat(s.replace(/[^\d,]/g, '').replace(',', '.'));
const n = (s) => (s.match(/\d[\d.]*(?:,\d+)?/g) || []).map(num);
const dekat = (a, b, q) => assert(Math.abs(a - b) < 1e-9, `${q}: kunci ${a}, hitungan ${b}`);
const cek = {
  persenBalik: (x, k) => { const [a, b] = n(x.q); dekat(num(k), a * b / 100, x.q); },
  persenRakit: (x, k) => { const [a, b] = n(x.q); dekat(num(k), a * b / 100, x.q); },
  persenBeruntun: (x, k) => { const [a, b] = n(x.q), d = 100 * (1 + a / 100) * (1 - b / 100) - 100; const v = k === 'tetap' ? 0 : (k.startsWith('naik') ? 1 : -1) * num(k); dekat(v, d, x.q); },
  persenSemula: (x, k) => { const [d, p] = n(x.q); dekat(num(k) * (100 - d) / 100, p, x.q); },
  papasan: (x, k) => { const [j, a, b] = n(x.q); dekat(num(k) * a + num(k) * b, j, x.q); },
  pulangPergi: (x, k) => { const [a, b] = n(x.q); dekat(num(k), 2 / (1 / a + 1 / b), x.q); },
  kmKeM: (x, k) => { dekat(num(k), n(x.q)[0] * 1000 / 3600, x.q); },
  menyusul: (x, k) => { const [a, j, b] = n(x.q); dekat(num(k) * b, a * (num(k) + j), x.q); },
  kerjaBersama: (x, k) => { const [a, b] = n(x.q); dekat(num(k) / a + num(k) / b, 1, x.q); },
  putaran: (x) => { const [a, b, c] = x.sudut.deret, m = (v) => ((v % 360) + 360) % 360; assert.equal(m(b - a), m(c - b)); assert.equal(x.sudut.pilihan[x.a], m(c + b - a)); },
  matriks: (x) => { const t = x.kotak.slice(); t[8] = x.pilihan[x.a]; for (let i = 0; i < 3; i++) for (const g of [[0, 1, 2].map((j) => t[i * 3 + j]), [0, 1, 2].map((j) => t[i + 3 * j])]) for (const s of [0, 1]) assert.equal(new Set(g.map((v) => v.split('-')[s])).size, 3); },
  /* Tabel kebenaran: ingkaran harus selalu bernilai kebalikan, dan hanya satu pilihan yang begitu. */
  ingkaran: (x, k) => {
    const asal = x.q.match(/“(.*)”/)[1];
    if (/^(Semua|Sebagian)/.test(asal)) {
      const m = asal.match(/^(Semua|Sebagian) (.*)$/), isi = m[2];
      const nilai = (s) => {
        // dunia: h dari 4 anggota memenuhi sifat
        return [0, 1, 2, 3, 4].map((h) => {
          if (/^Hanya satu/.test(s)) return h === 1;
          if (/^Tidak ada/.test(s)) return h === 0;
          const neg = / tidak /.test(s), c = neg ? 4 - h : h;
          return /^Semua/.test(s) ? c === 4 : /^Sebagian besar/.test(s) ? c > 2 : c > 0;
        }).join();
      };
      const balik = nilai(asal).split(',').map((v) => String(v !== 'true')).join();
      assert.deepEqual(x.o.filter((o) => nilai(o) === balik), [k], x.q + isi);
    } else {
      const f = (s, q) => { let t = s.toLowerCase(); const h = (P, Q) => {
        const v = (c) => { const neg = / tidak /.test(' ' + c + ' '), pos = c.replace(/ tidak /, ' '); const kiri = q.includes(pos) && q.indexOf(pos) < q.search(/ dan | atau |, maka /); return neg ? !(kiri ? P : Q) : (kiri ? P : Q); };
        let m;
        if ((m = t.match(/^jika (.*), maka (.*)$/))) return !v(m[1]) || v(m[2]);
        if ((m = t.match(/^(.*) dan (.*)$/))) return v(m[1]) && v(m[2]);
        m = t.match(/^(.*) atau (.*)$/); return v(m[1]) || v(m[2]); };
        return [[1, 1], [1, 0], [0, 1], [0, 0]].map(([P, Q]) => !!h(!!P, !!Q)).join(); };
      const q = asal.toLowerCase(), balik = f(asal, q).split(',').map((v) => String(v !== 'true')).join();
      assert.deepEqual(x.o.filter((o) => f(o, q) === balik), [k], x.q);
    }
  },
  rantai: (x, k) => { const m = x.q.match(/^Semua (.*) adalah (.*)\. Semua (.*) adalah (.*)\. Kes/); assert.equal(m[2], m[3]); assert.equal(k, `Semua ${m[1]} adalah ${m[4]}`); },
  sila: () => {}, alinea: () => {}, ham: () => {}
};
let jumlah = 0;
const umum = (x) => {
  assert.equal(x.o.length, 5); assert.equal(new Set(x.o).size, 5, 'pilihan kembar: ' + x.q);
  assert(x.a >= 0 && x.a < 5); assert(S.BUKU[x.b] && x.j && x.biasa && x.ninja.length === 2);
  assert(x.v && x.v.t, 'data gambar: ' + x.q); const g = G.jelas(x.v); assert(g.startsWith('<svg') && !/undefined|NaN/.test(g), x.v.t + g);
  assert(!/undefined|NaN|null/.test(JSON.stringify(x)), JSON.stringify(x)); jumlah++;
};
for (const [nama, f] of Object.entries(S.semua)) for (let i = 0; i < 1500; i++) { const x = f(S.acak(i * 7919 + 13)); umum(x); cek[nama](x, x.o[x.a]); }
for (let h = 0; h < 2000; h++) {
  const p = S.paket(h, TKP); assert.equal(p.length, 10); p.forEach(umum);
  assert.equal(JSON.stringify(p), JSON.stringify(S.paket(h, TKP)));
  const t = p[9]; assert.equal(t.p[t.a], 5);
}
for (const k of Object.keys(S.BUKU)) for (let b = 0; b < 400; b++) {
  const p = S.susunSesi(k, b, TKP); assert.equal(p.length, 10); p.forEach(umum); p.forEach((x) => assert.equal(x.b, k));
  assert.equal(new Set(p.map((x) => x.q + (x.gambar || ''))).size, 10);
  assert.deepEqual(S.ambil(p[4].ref, TKP), p[4]);
}
for (let i = 0; i < 8000; i++) { const y = S.pernyataan(S.acak(i), i); assert.equal(y.teks === y.betul, y.benar, y.teks); assert(!/…/.test(y.teks)); }
const rt = (hari, kini) => S.runtun((h) => hari.includes(h), kini);
assert.equal(rt([], 20), 0);
assert.equal(rt([18, 19, 20], 20), 3);
assert.equal(rt([18, 19], 20), 2, 'hari ini belum latihan tidak memutus');
assert.equal(rt([15, 16, 18, 19, 20], 20), 5, 'satu hari libur');
assert.equal(rt([14, 15, 18, 19, 20], 20), 3, 'dua hari kosong memutus');
assert.equal(rt([14, 16, 18, 19, 20], 20), 4, 'libur kedua dalam 7 hari memutus');
assert.equal(rt([15, 16, 17, 18], 20), 0, 'dua hari lewat');
console.log(`Lolos: ${jumlah} soal diperiksa.`);
