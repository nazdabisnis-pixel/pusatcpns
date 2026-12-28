/* Pembuka isi buku. Isi tersimpan terenkripsi (AES-GCM); kode akses pembeli membuka kuncinya di HP pembaca. */
(function () {
  'use strict';
  const SIMPAN = 'satset-kunci', isi = {};
  const biner = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const bersih = (t) => String(t).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const baca = () => { try { return JSON.parse(localStorage.getItem(SIMPAN)) || {}; } catch (e) { return {}; } };
  const tulis = (x) => { try { localStorage.setItem(SIMPAN, JSON.stringify(x)); } catch (e) { /* perlu kode lagi nanti */ } };
  async function ambil(alamat) {
    let r;
    try { r = await fetch(alamat); } catch (e) { throw new Error('jaringan'); }
    if (!r.ok) throw new Error('jaringan');
    return r;
  }
  async function buru(kunci, data) {
    const k = await crypto.subtle.importKey('raw', kunci, 'AES-GCM', false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.subarray(0, 12) }, k, data.subarray(12));
  }
  async function muat(b, kunci) {
    const data = new Uint8Array(await (await ambil(`isi/${b}.bin`)).arrayBuffer());
    const padat = await buru(biner(kunci), data);
    isi[b] = await new Response(new Blob([padat]).stream().pipeThrough(new DecompressionStream('deflate'))).json();
  }
  const daftar = () => ['hit', 'log', 'fig', 'twk', 'tkp', 'str'].filter((b) => isi[b]);

  /* Mengembalikan daftar buku yang dibuka kode ini; kosong kalau kodenya salah. Galat "jaringan" kalau tidak ada sinyal. */
  async function buka(kode) {
    const t = bersih(kode);
    if (t.length < 12) return [];
    const K = await (await ambil('isi/kunci.json')).json();
    const dasar = await crypto.subtle.importKey('raw', new TextEncoder().encode(t), 'PBKDF2', false, ['deriveBits']);
    const kk = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: biner(K.garam), iterations: K.putaran }, dasar, 256));
    for (const x of K.kunci) {
      let hasil;
      try { hasil = JSON.parse(new TextDecoder().decode(await buru(kk, biner(x)))); } catch (e) { continue; }
      await Promise.all(Object.keys(hasil).map((b) => muat(b, hasil[b])));
      tulis(Object.assign(baca(), hasil));
      return Object.keys(hasil);
    }
    return [];
  }
  /* Buka lagi tanpa kode di HP yang sama, termasuk tanpa internet. */
  async function pulihkan() {
    const x = baca();
    await Promise.all(Object.keys(x).map((b) => muat(b, x[b]).catch((e) => {
      if (e.message !== 'jaringan') { const y = baca(); delete y[b]; tulis(y); }
    })));
    return daftar();
  }
  function keluar() {
    try { localStorage.removeItem(SIMPAN); } catch (e) { /* tidak ada simpanan */ }
    Object.keys(isi).forEach((b) => delete isi[b]);
  }
  self.SatSetKunci = { buka, pulihkan, keluar, daftar, isi };
})();
