/* Mengunci isi buku: node scripts/kunci-sat-set.js <folder rahasia>
   Folder rahasia (JANGAN masuk repo) memuat polos/<buku>.json dan rahasia.json { garam, kode, kunci }.
   rahasia.json dibuat sendiri bila belum ada, lalu dipakai terus supaya kode pembeli tidak berubah. */
const fs = require('fs'), path = require('path'), C = require('crypto'), zlib = require('zlib');
const R = process.argv[2], T = path.join(__dirname, '../sat-set/isi'), BUKU = ['hit', 'log', 'fig', 'twk', 'tkp', 'str'], PUTARAN = 300000;
if (!R || path.resolve(R).startsWith(path.resolve(__dirname, '..') + path.sep)) throw new Error('Folder rahasia harus di luar repo');
const f = path.join(R, 'rahasia.json');
if (!fs.existsSync(f)) {
  const HURUF = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; // tanpa huruf yang mirip angka
  const kode = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => HURUF[C.randomInt(HURUF.length)]).join('')).join('-');
  fs.writeFileSync(f, JSON.stringify({ garam: C.randomBytes(16).toString('base64'), kode: Object.fromEntries([...BUKU, 'paket'].map((b) => [b, kode()])), kunci: Object.fromEntries(BUKU.map((b) => [b, C.randomBytes(32).toString('base64')])) }, null, 1), { mode: 0o600 });
}
const X = JSON.parse(fs.readFileSync(f)), B = (t) => Buffer.from(t, 'base64');
/* Periksa isi sebelum dikunci: tiap soal lengkap dan kuncinya sah. */
let nJ = 0, nS = 0;
for (const b of BUKU) {
  const d = JSON.parse(fs.readFileSync(path.join(R, 'polos', b + '.json')));
  d.jurus.forEach((j) => { nJ++; if (j.h.length !== 4 || !j.t.length || !j.l.length || !d.bagian[j.bg]) throw new Error(`${b} jurus ${j.n} tidak lengkap`); });
  [...d.jurus.flatMap((j) => j.l), ...d.sim].forEach((q) => {
    nS++;
    const o = q.g ? q.o.length === 5 : new Set(q.o).size === 5 && q.o.every(Boolean);
    if (!q.q || !o || !(q.a >= 0 && q.a < 5) || !q.b || (q.p && q.p[q.a] !== Math.max(...q.p))) throw new Error(`${b}: soal rusak: ${q.q}`);
  });
}
if (nJ !== 157 || nS !== 1254) throw new Error(`Jumlah berubah: ${nJ} jurus, ${nS} soal`);
function kunci(k, data) {
  const iv = C.randomBytes(12), c = C.createCipheriv('aes-256-gcm', k, iv);
  return Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()]);
}
fs.mkdirSync(T, { recursive: true });
for (const b of BUKU) fs.writeFileSync(path.join(T, b + '.bin'), kunci(B(X.kunci[b]), zlib.deflateSync(fs.readFileSync(path.join(R, 'polos', b + '.json')), { level: 9 })));
const bungkus = Object.entries(X.kode).map(([b, kode]) => {
  const kk = C.pbkdf2Sync(kode.replace(/-/g, ''), B(X.garam), PUTARAN, 32, 'sha256');
  return kunci(kk, JSON.stringify(b === 'paket' ? X.kunci : { [b]: X.kunci[b] })).toString('base64');
});
fs.writeFileSync(path.join(T, 'kunci.json'), JSON.stringify({ garam: X.garam, putaran: PUTARAN, kunci: bungkus }));
console.log('Terkunci:', BUKU.map((b) => `${b} ${Math.round(fs.statSync(path.join(T, b + '.bin')).size / 1024)} KB`).join(', '));
