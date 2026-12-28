/* Aplikasi Jalan Ninja: semua ilustrasi (SVG). Tidak ada gambar dari luar. */
(function (root) {
  'use strict';
  const I = '#1b1613', O = '#ff6a13', K = '#ffd23f', H = '#17834f', A = '#dccfc3', P = '#fff';
  const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (n) => { const [b, d] = String(Math.round(n * 1000) / 1000).split('.'); return b.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : ''); };
  const bingkai = (isi, t, l = 320, kelas = '') => `<svg class="${kelas}" viewBox="0 0 ${l} ${t}" aria-hidden="true" focusable="false">${isi}</svg>`;
  const T = (x, y, s, u = 15, w = I, j = 'middle', b = 800) => `<text x="${x}" y="${y}" font-size="${u}" fill="${w}" text-anchor="${j}" font-weight="${b}">${E(s)}</text>`;
  const R = (x, y, l, t, w, r = 8, g = '') => `<rect x="${x}" y="${y}" width="${l}" height="${t}" rx="${r}" fill="${w}" ${g}/>`;
  const G = (x1, y1, x2, y2, w = I, t = 3, g = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${w}" stroke-width="${t}" stroke-linecap="round" fill="none" ${g}/>`;
  function panah(x1, y1, x2, y2, w = I, t = 3) {
    const a = Math.atan2(y2 - y1, x2 - x1), k = 9, p = (d) => `${x2 - k * Math.cos(a + d)} ${y2 - k * Math.sin(a + d)}`;
    return G(x1, y1, x2, y2, w, t) + `<path d="M${p(0.55)}L${x2} ${y2}L${p(-0.55)}" stroke="${w}" stroke-width="${t}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  /* Label berlatar kuning. */
  const cap = (x, y, s, l, w = K, u = 16) => R(x - l / 2, y - 17, l, 25, w, 6) + T(x, y + 1, s, u, w === K ? I : P);
  /* Teks panjang dipecah menjadi beberapa baris. */
  function baris(x, y, s, maks, u = 13, w = I) {
    const h = [''];
    s.split(' ').forEach((k) => { if ((h[h.length - 1] + ' ' + k).trim().length > maks) h.push(k); else h[h.length - 1] = (h[h.length - 1] + ' ' + k).trim(); });
    return h.map((b, i) => T(x, y + (i - (h.length - 1) / 2) * (u + 3) + u * 0.35, b, u, w, 'middle', 700)).join('');
  }

  /* ---------- Maskot ---------- */
  const MATA = {
    siap: '<path d="M-74-14L-16 2C-20 20-58 20-70 4ZM74-14L16 2C20 20 58 20 70 4Z" fill="#fff"/><circle cx="-38" cy="5" r="9.5"/><circle cx="38" cy="5" r="9.5"/><path d="M-82-24L-10-2L-12 6L-80-13ZM82-24L10-2L12 6L80-13Z"/>',
    senang: '<path d="M-66 8Q-42-22-18 8M18 8Q42-22 66 8" fill="none" stroke="#17171b" stroke-width="9" stroke-linecap="round"/>',
    pikir: '<ellipse cx="-40" cy="0" rx="22" ry="16" fill="#fff"/><ellipse cx="40" cy="0" rx="22" ry="16" fill="#fff"/><circle cx="-34" cy="-5" r="9.5"/><circle cx="46" cy="-5" r="9.5"/><path d="M-68-22L-22-27M22-31L66-24" stroke="#17171b" stroke-width="8" stroke-linecap="round"/>'
  };
  const SABUK = { putih: ['#f4efe9', '#cfc5bb'], kuning: ['#ffd23f', '#d9a400'], hijau: ['#2fae6e', '#17834f'], biru: ['#3f83f0', '#235cbf'], merah: ['#e5463b', '#ad251c'], hitam: ['#4b4b58', '#30303a'], oranye: ['#f4570b', '#c93d00'] };
  function kepala(m = 'siap', s = 'oranye') {
    const [a, b] = SABUK[s];
    return `<path d="M-72-62C-108-80-127-58-163-84C-154-56-141-44-148-30C-121-22-98-32-72-36Z" fill="${a}"/><path d="M-72-50C-101-40-114-8-147 0C-132 12-127 20-128 38C-102 26-85 0-69-28Z" fill="${b}"/>
<path d="M0-138C76-138 112-84 110-20C108 48 62 92 0 92C-62 92-108 48-110-20C-112-84-76-138 0-138Z" fill="#2d2d36"/><path d="M-40-131C-88-114-112-72-110-20C-108 48-62 92 0 92C-50 74-84 36-84-20C-84-70-72-106-40-131Z" fill="#1d1d23"/>
<path d="M-92-34C-60-44 60-44 92-34C98-8 92 16 76 26C40 16-40 16-76 26C-92 16-98-8-92-34Z" fill="#f2b98a"/><path d="M-92-34C-60-44 60-44 92-34L94-20C60-30-60-30-94-20Z" fill="#dc9767"/><g fill="#17171b">${MATA[m]}</g>
<path d="M-60 52C-24 40 24 40 60 52M-44 70C-18 60 18 60 44 70" fill="none" stroke="#4a4a57" stroke-width="4" stroke-linecap="round"/>
<path d="M-108-70C-60-86 60-86 108-70L111-32C60-47-60-47-111-32Z" fill="${a}"/><path d="M-111-40C-60-55 60-55 111-40L111-32C60-47-60-47-111-32Z" fill="${b}"/>
<rect x="-47" y="-94" width="94" height="56" rx="9" fill="#f3f3f0" stroke="#17171b" stroke-width="5"/><path d="M28-66L7-59L0-38L-7-59L-28-66L-7-73L0-94L7-73Z" fill="#c93d00" transform="translate(0 -11) scale(.85)"/>`;
  }
  const pensil = `<rect x="-9" y="-92" width="18" height="150" fill="#ffd23f"/><rect x="3" y="-92" width="6" height="150" fill="#e9a800"/><path d="M-9-92L0-122L9-92Z" fill="#f6d9ae"/><path d="M-3.4-111L0-122L3.4-111Z" fill="#17171b"/><rect x="-9" y="52" width="18" height="12" rx="3" fill="#e5463b"/>`;
  const anggota = (d, w = '#2d2d36', t = 24) => `<path d="${d}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tangan = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#f2b98a"/>`;
  const POSE = {
    lompat: (m, s) => `<g transform="translate(44 118) rotate(-52)">${pensil}</g>${anggota('M124 176L166 184L196 214', '#1d1d23')}${anggota('M112 178L78 196L50 180')}<path d="M88 122Q118 106 148 122L142 186Q116 196 92 186Z" fill="#2d2d36"/><path d="M91 164Q117 174 145 164L144 178Q117 188 92 178Z" fill="${SABUK[s][0]}"/>${anggota('M142 130L178 124L196 96', '#1d1d23', 20)}${tangan(198, 90)}<g transform="translate(120 72) scale(.52)">${kepala(m, s)}</g>${anggota('M94 132L70 136L54 124', '#3b3b47', 20)}${tangan(50, 121)}`,
    duduk: (m, s) => `<ellipse cx="120" cy="222" rx="88" ry="10" fill="#000" opacity=".12"/>${anggota('M86 192L44 208L120 216', '#1d1d23', 26)}${anggota('M154 192L196 208L120 216', '#2d2d36', 26)}<path d="M84 128Q120 108 156 128L160 202Q120 214 80 202Z" fill="#2d2d36"/><path d="M81 176Q120 188 159 176L160 192Q120 204 80 192Z" fill="${SABUK[s][0]}"/>${anggota('M88 136L72 166L112 164', '#3b3b47', 20)}${anggota('M152 136L168 166L128 164', '#3b3b47', 20)}<rect x="110" y="136" width="10" height="38" rx="5" fill="#f2b98a"/><rect x="120" y="136" width="10" height="38" rx="5" fill="#f2b98a"/><g transform="translate(120 76) scale(.56)">${kepala(m, s)}</g>`,
    tunjuk: (m, s) => `<ellipse cx="116" cy="228" rx="62" ry="9" fill="#000" opacity=".12"/>${anggota('M102 184L94 222', '#1d1d23', 26)}${anggota('M132 184L140 222', '#2d2d36', 26)}<path d="M84 126Q116 108 150 126L146 192Q116 202 88 192Z" fill="#2d2d36"/><path d="M87 168Q116 179 147 168L146 183Q116 193 88 183Z" fill="${SABUK[s][0]}"/>${anggota('M90 134L68 160L82 180', '#1d1d23', 20)}<g transform="translate(212 92) rotate(28) scale(.62)">${pensil}</g>${anggota('M144 134L178 138L200 116', '#3b3b47', 20)}${tangan(203, 112)}<g transform="translate(116 74) scale(.55)">${kepala(m, s)}</g>`
  };
  const ninja = (pose, m = 'siap', s = 'oranye') => `<svg class="maskot" viewBox="-26 -12 290 254" aria-hidden="true">${POSE[pose](m, s)}</svg>`;
  const muka = (m, s = 'oranye') => `<svg class="muka" viewBox="-168 -146 290 246" aria-hidden="true">${kepala(m, s)}</svg>`;

  /* ---------- Benda ---------- */
  const mobil = (x, y, w, balik) => `<g transform="translate(${x} ${y})${balik ? ' scale(-1 1)' : ''}"><path d="M-30 0V-12L-18-15L-9-28H13L23-14L31-11V0Z" fill="${w}"/><path d="M-12-15L-6-24H1V-15ZM5-15V-24H11L17-15Z" fill="#dff1ff"/><circle cx="-16" cy="1" r="7" fill="${I}"/><circle cx="17" cy="1" r="7" fill="${I}"/><circle cx="-16" cy="1" r="2.6" fill="#fff"/><circle cx="17" cy="1" r="2.6" fill="#fff"/></g>`;
  const motor = (x, y) => `<g transform="translate(${x} ${y})"><circle cx="-15" cy="-1" r="8" fill="none" stroke="${I}" stroke-width="4"/><circle cx="16" cy="-1" r="8" fill="none" stroke="${I}" stroke-width="4"/><path d="M-15-2L-5-14H9L16-2M9-14L6-24" stroke="#d3342c" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4-16L-1-30L8-22" stroke="#2f6bde" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="1" cy="-38" r="7" fill="${K}"/></g>`;
  const rumah = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-22-18L0-38L22-18Z" fill="#d3342c"/><rect x="-16" y="-19" width="32" height="20" fill="#f3e2cf"/><rect x="-5" y="-12" width="10" height="13" fill="${I}"/></g>`;
  const kantor = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-18" y="-42" width="36" height="43" rx="2" fill="#2f6bde"/>${[-34, -23].map((b) => [-11, 0, 11].map((a) => `<rect x="${a - 3.5}" y="${b - 3}" width="7" height="7" fill="#dff1ff"/>`).join('')).join('')}<rect x="-5" y="-11" width="10" height="12" fill="#fff"/></g>`;
  const orang = (x, y, w, u = 1) => `<g transform="translate(${x} ${y}) scale(${u})"><circle cy="-30" r="9" fill="${w}"/><path d="M-14 2V-6Q-14-18 0-18Q14-18 14-6V2Z" fill="${w}"/></g>`;
  const silang = (x, y, u = 7) => G(x - u, y - u, x + u, y + u, '#c62f24', 4) + G(x + u, y - u, x - u, y + u, '#c62f24', 4);
  const bendera = (d, w) => `<g transform="rotate(${d})"><path d="M0 0V-42" stroke="${w}" stroke-width="4" stroke-linecap="round"/><path d="M0-43L17-36L0-28Z" fill="${w}"/></g>`;
  const BENTUK = { segitiga: 'M0-17L18 14H-18Z', persegi: 'M-15-15H15V15H-15Z', lingkaran: 'M-16 0A16 16 0 1 0 16 0A16 16 0 1 0-16 0Z', belah: 'M0-19L18 0L0 19L-18 0Z' };
  const ISI = { putih: '#fff', hitam: I, abu: '#aaa29b' };
  const ubin = (x, y, b, w, g = I) => `<path transform="translate(${x} ${y})" d="${BENTUK[b]}" fill="${w}" stroke="${g}" stroke-width="3" stroke-linejoin="round"/>`;
  const LAMBANG = [
    `<path d="M0-18L5-6L18-5L8 3L11 16L0 9L-11 16L-8 3L-18-5L-5-6Z" fill="${K}" stroke="${I}" stroke-width="2"/>`,
    `<g fill="none" stroke="#a87b00" stroke-width="5"><circle cx="-10" cy="0" r="8"/><rect x="-2" y="-7" width="18" height="14" rx="2"/></g>`,
    `<path d="M-3 17V2H3V17Z" fill="#7a4a21"/><circle cx="0" cy="-6" r="12" fill="${H}"/><circle cx="-10" cy="0" r="8" fill="${H}"/><circle cx="10" cy="0" r="8" fill="${H}"/>`,
    `<path d="M-18-14Q-16-4-8-5H8Q16-4 18-14Q20 2 9 4L5 16H-5L-9 4Q-20 2-18-14Z" fill="${I}"/><circle cx="-4" cy="3" r="1.8" fill="#fff"/><circle cx="4" cy="3" r="1.8" fill="#fff"/>`,
    `<path d="M-6 17Q-12 0-7-17" stroke="#a87b00" stroke-width="2.500" fill="none"/>${[-13, -5, 3].map((y) => `<ellipse cx="-14" cy="${y}" rx="3.500" ry="5.500" fill="${K}" stroke="#a87b00" transform="rotate(-24 -14 ${y})"/><ellipse cx="-3" cy="${y}" rx="3.500" ry="5.500" fill="${K}" stroke="#a87b00" transform="rotate(24 -3 ${y})"/>`).join('')}<path d="M11 17V-2" stroke="${H}" stroke-width="3"/><g fill="#fff" stroke="${I}" stroke-width="1.800"><circle cx="6" cy="-6" r="6"/><circle cx="16" cy="-6" r="6"/><circle cx="11" cy="-12" r="6"/></g>`
  ];
  const ASPEK = {
    'Pelayanan Publik': ['Pelayanan publik', '<path d="M-20 14V-2H20V14Z" fill="#ff6a13"/><circle cx="0" cy="-13" r="7" fill="#1b1613"/><path d="M-10-3Q0-12 10-3Z" fill="#1b1613"/>'],
    'Jejaring Kerja': ['Jejaring kerja', '<path d="M0-11L-15 11H15Z" fill="none" stroke="#1b1613" stroke-width="3"/><circle cy="-12" r="7" fill="#ff6a13"/><circle cx="-15" cy="11" r="7" fill="#ffd23f"/><circle cx="15" cy="11" r="7" fill="#17834f"/>'],
    'Sosial Budaya': ['Sosial budaya', '<path d="M-20 4H20L15-2H-15ZM-15-5H15L8-11H-8ZM-6-13H6L0-20Z" fill="#d3342c"/><path d="M-15 4H15V15H-15Z" fill="#f3e2cf" stroke="#1b1613" stroke-width="2"/><rect x="-4" y="6" width="8" height="9" fill="#1b1613"/>'],
    'Adaptasi TIK': ['Adaptasi TIK', '<rect x="-11" y="-18" width="22" height="35" rx="4" fill="#1b1613"/><rect x="-8" y="-13" width="16" height="23" fill="#8ec5ff"/><circle cy="13.500" r="1.800" fill="#fff"/>'],
    'Profesionalisme': ['Profesionalisme', '<rect x="-19" y="-8" width="38" height="24" rx="4" fill="#7a4a21"/><path d="M-7-8V-15H7V-8" fill="none" stroke="#7a4a21" stroke-width="4"/><rect x="-4" y="0" width="8" height="7" fill="#ffd23f"/>'],
    'Anti Radikalisme': ['Anti radikalisme', '<path d="M0-19L17-12V1Q16 13 0 19Q-16 13-17 1V-12Z" fill="#17834f"/><path d="M-8 0L-2 6L9-7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>']
  };

  /* ---------- Gambar penjelas, satu untuk tiap jenis trik ---------- */
  const JELAS = {
    persenBalik({ x, y, h, bagi }) {
      const l = 280 / bagi;
      return bingkai(R(14, 14, 118, 40, P, 10, `stroke="${I}" stroke-width="2.5"`) + T(73, 40, `${x}% dari ${y}`, 17) + panah(142, 28, 178, 28, O, 4) + panah(178, 42, 142, 42, O, 4)
        + R(188, 14, 118, 40, K, 10, `stroke="${I}" stroke-width="2.5"`) + T(247, 40, `${y}% dari ${x}`, 17)
        + T(160, 82, `${x} dibagi ${bagi} bagian sama`, 14, I, 'middle', 700)
        + Array.from({ length: bagi }, (_, i) => R(20 + i * l + 1.5, 94, l - 3, 40, i ? A : O, 6) + T(20 + (i + 0.5) * l, 120, f(h), 17, i ? '#6a5e55' : I)).join(''), 146);
    },
    persenRakit({ p, n, h }) {
      const k = (p - 5) / 10, s = n / 10;
      return bingkai(T(160, 24, `${n} dibagi 10 kotak, isi satu kotak ${f(s)}`, 14, I, 'middle', 700)
        + Array.from({ length: 10 }, (_, i) => R(12 + i * 29.8, 38, 27, 42, i < k ? O : A, 5) + (i === k ? R(12 + i * 29.8, 38, 13.5, 42, K, 5) : '')).join('')
        + T(12 + k * 14.9, 103, `${k * 10}% = ${f(k * s)}`, 15, '#b34300', k < 2 ? 'start' : 'middle') + T(12 + k * 29.8 + (k < 2 ? 70 : 16), 103, `5% = ${f(s / 2)}`, 15, '#7a5a00', 'start')
        + cap(160, 135, `${f(k * s)} + ${f(s / 2)} = ${f(h)}`, 190), 152);
    },
    persenBeruntun({ a, b, akhir }) {
      const t = (v) => v * 0.68, B = (x, v, w, s) => R(x - 28, 128 - t(v), 56, t(v), w, 6) + T(x, 146, s, 13, I, 'middle', 700) + T(x, 128 - t(v) + 22, f(v), 17, w === I ? P : I);
      return bingkai(G(84, 60, 286, 60, '#8a7c70', 2, 'stroke-dasharray="4 6"') + B(50, 100, A, 'awal') + B(160, 100 + a, K, `naik ${a}%`) + B(270, akhir, O, `turun ${b}%`)
        + panah(84, 92, 124, 92, I) + T(104, 84, `× ${f(1 + a / 100)}`, 14) + panah(194, 92, 234, 92, I) + T(214, 84, `× ${f(1 - b / 100)}`, 14), 154);
    },
    persenSemula({ d, p, u, awal }) {
      const n = 100 / u, q = (100 - d) / u, l = 296 / n;
      return bingkai(T(12, 24, `Dibayar ${100 - d}%`, 15, '#b34300', 'start') + T(308, 24, `Diskon ${d}%`, 15, '#6a5e55', 'end')
        + Array.from({ length: n }, (_, i) => R(12 + i * l + 1, 34, l - 2, 40, i < q ? O : A, 3)).join('')
        + T(160, 98, `${q} kotak = ${f(p)}, jadi 1 kotak (${u}%) = ${f(p / q)}`, 13.5, I, 'middle', 700) + cap(160, 130, `${n} kotak = ${f(awal)}`, 190), 148);
    },
    papasan({ v1, v2, jarak, h }) {
      return bingkai(G(10, 78, 310, 78, I, 4) + mobil(48, 68, O) + mobil(272, 68, '#2f6bde', 1) + panah(88, 54, 142, 54, O, 5) + panah(232, 54, 178, 54, '#2f6bde', 5) + T(48, 26, `${v1} km/jam`, 14) + T(272, 26, `${v2} km/jam`, 14)
        + `<path d="M160 34L164 45L175 42L168 51L177 58L165 59L164 71L158 61L148 66L152 55L142 50L154 47Z" fill="${K}"/>` + T(160, 97, `jarak ${f(jarak)} km`, 13, I, 'middle', 700)
        + cap(160, 128, `${f(jarak)} ÷ (${v1} + ${v2}) = ${f(h)} jam`, 250), 144);
    },
    menyusul({ v1, v2, jarak, h }) {
      return bingkai(G(10, 78, 310, 78, I, 4) + mobil(50, 68, O) + motor(250, 69) + T(50, 26, `${v2} km/jam`, 14) + T(250, 20, `${v1} km/jam`, 14) + panah(90, 62, 214, 62, O, 4) + T(150, 52, `tertinggal ${f(jarak)} km`, 14, I, 'middle', 700)
        + T(160, 100, `Tiap jam jaraknya berkurang ${v2} − ${v1} = ${v2 - v1} km`, 13, I, 'middle', 700) + cap(160, 131, `${f(jarak)} ÷ ${v2 - v1} = ${f(h)} jam`, 200), 148);
    },
    pulangPergi({ a, b, h }) {
      const lo = Math.min(a, b), hi = Math.max(a, b), x = (v) => 40 + ((v - lo) / (hi - lo)) * 240, m = (lo + hi) / 2;
      return bingkai(rumah(40, 50) + kantor(280, 50) + panah(74, 24, 246, 24, O, 4) + T(160, 17, `pergi ${a} km/jam`, 13.5) + panah(246, 42, 74, 42, '#2f6bde', 4) + T(160, 60, `pulang ${b} km/jam`, 13.5)
        + G(40, 104, 280, 104, I, 4) + [lo, hi].map((v) => `<circle cx="${x(v)}" cy="104" r="6" fill="${I}"/>` + T(x(v), 128, v, 14)).join('') + `<circle cx="${x(m)}" cy="104" r="6" fill="${A}" stroke="${I}" stroke-width="2"/>` + T(x(m) + 4, 128, f(m), 14, '#7d7067', 'start') + silang(x(m), 104, 5)
        + `<path d="M${x(h)} 100l-9-13h18Z" fill="${O}"/>` + T(x(h), 83, h, 18, '#b34300') + T(160, 147, 'Hasilnya selalu lebih dekat ke yang lambat', 13, I, 'middle', 700), 156);
    },
    kmKeM({ k }) {
      return bingkai(T(8, 40, 'km/jam', 12.5, '#6a5e55', 'start') + T(8, 100, 'm/detik', 12.5, '#6a5e55', 'start') + [1, 2, 3, 4, 5, 6].map((i) => { const x = 80 + (i - 1) * 43, on = i === k; return R(x - 19, 18, 38, 34, on ? O : P, 7, `stroke="${I}" stroke-width="2"`) + T(x, 41, 18 * i, 16) + panah(x, 57, x, 73, on ? O : '#a99b8f', 3) + R(x - 19, 78, 38, 34, on ? K : P, 7, `stroke="${I}" stroke-width="2"`) + T(x, 101, 5 * i, 16); }).join('')
        + T(160, 136, 'Atas naik 18, bawah naik 5', 14, I, 'middle', 700), 146);
    },
    kerjaBersama({ a, b, h, sat }) {
      const u = 200 / Math.max(a, b), g = (y, n, w, s) => T(8, y + 17, s, 13, I, 'start', 700) + R(72, y, n * u, 24, w, 6) + (n * u > 80 ? T(72 + n * u - 8, y + 17, `${n} ${sat}`, 13, I, 'end') : T(72 + n * u + 7, y + 17, `${n} ${sat}`, 13, I, 'start'));
      return bingkai(g(10, a, '#ffb07f', 'Satu') + g(40, b, '#a9c6f7', 'Dua') + g(70, h, K, 'Bersama') + T(160, 113, 'Bersama selalu lebih cepat dari yang tercepat', 13, I, 'middle', 700) + cap(160, 140, `(${a} × ${b}) ÷ (${a} + ${b}) = ${h}`, 210), 156);
    },
    ingkaran({ jenis, kata }) {
      if (jenis === 'semua' || jenis === 'sebagian') {
        const s = jenis === 'semua', L = (y, on, ket) => [0, 1, 2, 3, 4].map((i) => orang(36 + i * 32, y, on(i) ? O : '#b9aca1')).join('') + baris(258, y - 16, ket, 15, 14);
        return bingkai(L(48, (i) => s || i < 2, s ? 'Semua: menyala semua' : 'Sebagian: ada yang menyala') + panah(100, 58, 100, 78, I, 4) + T(116, 74, 'ingkaran', 13, '#6a5e55', 'start', 700)
          + L(128, (i) => s && i < 4, s ? 'Satu saja padam sudah cukup' : 'Harus padam semua') + (s ? `<circle cx="164" cy="111" r="26" fill="none" stroke="${H}" stroke-width="3.5"/>` : ''), 146);
      }
      const [p, tp, q, tq] = kata, C = (x, y, s, w) => R(x, y, 118, 44, w, 9, `stroke="${I}" stroke-width="2"`) + baris(x + 59, y + 22, s, 16, 13);
      const A1 = jenis === 'jika' ? 'maka' : jenis, A2 = { dan: 'atau', atau: 'dan', jika: 'dan' }[jenis];
      return bingkai(C(8, 10, p, P) + C(194, 10, q, P) + T(160, 37, A1, 15) + panah(67, 60, 67, 84, I) + panah(253, 60, 253, 84, I) + panah(160, 48, 160, 92, O, 4)
        + C(8, 90, jenis === 'jika' ? p : tp, jenis === 'jika' ? P : '#ffd9c2') + C(194, 90, tq, '#ffd9c2') + cap(160, 117, A2, 52), 144);
    },
    rantai({ a, b, c }) {
      return bingkai(R(6, 6, 308, 138, '#dfeafd', 22, 'stroke="#2f6bde" stroke-width="3"') + baris(160, 24, c, 34, 14, '#1d4694') + R(30, 42, 260, 92, '#fff0c2', 18, 'stroke="#b98a00" stroke-width="3"') + baris(160, 58, b, 30, 14, '#6e5200') + R(62, 76, 196, 46, O, 14) + baris(160, 99, a, 24, 14), 150);
    },
    putaran({ langkah, sudut }) {
      const c = [160, 76], t = (d, r) => [c[0] + r * Math.sin(d * Math.PI / 180), c[1] - r * Math.cos(d * Math.PI / 180)];
      const w = ['#cbbfb4', '#a3968b', I, O], a = sudut[2], b = a + langkah, ta = t(a + Math.sign(langkah) * 6, 60), tb = t(b - Math.sign(langkah) * 6, 60), s = Math.sign(langkah), g = b - s * 6, arah = [Math.cos(g * Math.PI / 180) * s, Math.sin(g * Math.PI / 180) * s];
      return bingkai(`<circle cx="160" cy="76" r="70" fill="#fff" stroke="${I}" stroke-width="3"/>` + Array.from({ length: 12 }, (_, i) => { const p = t(i * 30, 69), q = t(i * 30, 64); return G(p[0], p[1], q[0], q[1], I, 2); }).join('')
        + sudut.map((d, i) => `<g transform="translate(160 76)">${bendera(d, w[i])}</g>`).join('') + `<path d="M${ta} A60 60 0 0 ${s > 0 ? 1 : 0} ${tb}" fill="none" stroke="${O}" stroke-width="4"/>` + `<path d="M${tb[0] - 9 * arah[0] - 6 * arah[1]} ${tb[1] - 9 * arah[1] + 6 * arah[0]}L${tb}L${tb[0] - 9 * arah[0] + 6 * arah[1]} ${tb[1] - 9 * arah[1] - 6 * arah[0]}" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
        + T(42, 72, 'ke-3', 14) + T(42, 90, 'hitam', 12.5, '#6a5e55', 'middle', 700) + T(280, 72, 'jawaban', 14, '#b34300') + T(280, 90, 'oranye', 12.5, '#6a5e55', 'middle', 700), 152);
    },
    matriks({ baris: z }) {
      const p = z.map((k) => k.split('-')), hb = p[2][0], hw = p[2][1], B = [p[0][0], p[1][0], hb], W = [p[0][1], p[1][1], hw];
      const c = (x, y) => `<path d="M${x - 6} ${y}l5 5l9-11" stroke="${H}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      return bingkai(T(8, 44, 'Bentuk', 14, I, 'start') + B.map((b, i) => ubin(104 + i * 54, 34, b, i === 2 ? K : '#efe7df', i === 2 ? I : '#8a7c70') + (i < 2 ? c(120 + i * 54, 54) : '')).join('') + T(8, 100, 'Warna', 14, I, 'start') + W.map((w, i) => `<circle cx="${104 + i * 54}" cy="94" r="16" fill="${ISI[w]}" stroke="${i === 2 ? O : '#8a7c70'}" stroke-width="${i === 2 ? 5 : 3}"/>` + (i < 2 ? c(120 + i * 54, 112) : '')).join('')
        + panah(240, 34, 266, 56, O, 4) + panah(240, 94, 266, 76, O, 4) + ubin(292, 66, hb, ISI[hw]) + T(160, 138, 'Yang belum hadir di baris terakhir = jawabannya', 13, I, 'middle', 700), 148);
    },
    sila({ n }) {
      return bingkai(['BI', 'RA', 'BE', 'BA', 'PA'].map((s, i) => { const x = 35 + i * 62.5, on = i === n; return R(x - 28, 8, 56, 112, on ? '#ffe9a6' : P, 12, `stroke="${on ? O : A}" stroke-width="${on ? 4 : 2}"`) + `<g transform="translate(${x} 36)">${LAMBANG[i]}</g>` + T(x, 82, s, 19, on ? '#b34300' : I) + T(x, 107, 'sila ' + (i + 1), 13, '#6a5e55', 'middle', 700); }).join(''), 128);
    },
    alinea({ n }) {
      return bingkai([['HA', 'hak segala bangsa'], ['JU', 'perjuangan'], ['RA', 'rahmat Allah'], ['TU', 'tujuan negara']].map(([s, k], i) => { const x = 42 + i * 78.7, on = i === n; return R(x - 36, 8, 72, 112, on ? '#ffe9a6' : P, 12, `stroke="${on ? O : A}" stroke-width="${on ? 4 : 2}"`) + T(x, 46, s, 27, on ? '#b34300' : I) + baris(x, 74, k, 10, 12.5) + T(x, 111, 'alinea ' + (i + 1), 12.5, '#6a5e55', 'middle', 700); }).join(''), 128);
    },
    ham({ h }) {
      const N = [['A', 'hidup'], ['B', 'menikah'], ['C', 'belajar'], ['D', 'hukum'], ['E', 'agama'], ['F', 'berkabar'], ['G', 'aman'], ['H', 'sejahtera'], ['I', 'tetap'], ['J', 'hormati']];
      return bingkai(G(36, 34, 284, 34, A, 6) + G(36, 100, 284, 100, A, 6) + N.map(([k, s], i) => { const x = 36 + (i % 5) * 62, y = i < 5 ? 34 : 100, on = k === h; return `<circle cx="${x}" cy="${y}" r="${on ? 22 : 17}" fill="${on ? O : P}" stroke="${I}" stroke-width="2.5"/>` + T(x, y + 6, k, on ? 21 : 16) + T(x, y + 39, s, 12.5, on ? '#b34300' : I, 'middle', on ? 800 : 700); }).join(''), 146);
    },
    tkp({ k }) {
      return bingkai(Object.keys(ASPEK).map((n, i) => { const x = 56 + (i % 3) * 104, y = i < 3 ? 6 : 78, on = n === k; return R(x - 48, y, 96, 66, on ? '#ffe9a6' : P, 10, `stroke="${on ? O : A}" stroke-width="${on ? 4 : 2}"`) + `<g transform="translate(${x} ${y + 26})" ${on ? '' : 'opacity=".55"'}>${ASPEK[n][1]}</g>` + T(x, y + 59, ASPEK[n][0], 11.5, I, 'middle', on ? 800 : 600); }).join(''), 150);
    }
  };
  const jelas = (v) => JELAS[v.t](v);

  const IKON = {
    hit: `<rect x="9" y="5" width="30" height="38" rx="5" fill="#fff"/><rect x="14" y="10" width="20" height="8" rx="2" fill="${I}"/>${[23, 30, 37].map((y) => [17, 24, 31].map((x) => `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" rx="1.200" fill="${x === 31 ? O : I}"/>`).join('')).join('')}`,
    log: `<rect x="3" y="6" width="42" height="36" rx="8" fill="#fff"/><rect x="9" y="15" width="30" height="22" rx="6" fill="#a9c6f7"/><rect x="15" y="22" width="18" height="10" rx="4" fill="${I}"/>`,
    fig: `<path d="M14 6L25 24H3Z" fill="#fff"/><rect x="27" y="7" width="17" height="17" fill="${K}"/><circle cx="14" cy="36" r="8.500" fill="${K}"/><path d="M36 26L46 36L36 46L26 36Z" fill="#fff"/>`,
    twk: `<path d="M24 3L42 10V24Q41 38 24 45Q7 38 6 24V10Z" fill="#fff"/><path d="M24 12L27 20H36L29 26L32 35L24 29L16 35L19 26L12 20H21Z" fill="#d3342c"/>`,
    tkp: `<circle cx="16" cy="15" r="7.500" fill="#fff"/><path d="M3 40V34Q3 25 16 25Q29 25 29 34V40Z" fill="#fff"/><circle cx="34" cy="18" r="6.500" fill="${K}"/><path d="M23 42V37Q24 28 34 28Q45 28 45 37V42Z" fill="${K}"/>`,
    str: `<circle cx="24" cy="26" r="18" fill="#fff"/><path d="M24 14V26L32 31" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="19" y="2" width="10" height="6" rx="2" fill="${K}"/>`,
    kunci: `<rect x="9" y="21" width="30" height="23" rx="5" fill="${K}"/><path d="M15 21V15A9 9 0 0 1 33 15V21" fill="none" stroke="${K}" stroke-width="5"/><circle cx="24" cy="31" r="3.500" fill="${I}"/><path d="M24 32V38" stroke="${I}" stroke-width="3"/>`,
    kilat: `<path d="M28 3L9 27H21L18 45L39 19H26Z" fill="${K}" stroke="${I}" stroke-width="2.500" stroke-linejoin="round"/>`,
    ulang: `<path d="M39 24A15 15 0 1 1 33 12" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M25 9L36 14L38 2Z" fill="${I}"/>`
  };
  const ikon = (k) => bingkai(IKON[k], 48, 48, 'ikon');

  const api = { ninja, muka, jelas, ikon, SABUK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SatSetGambar = api;
})(typeof self !== 'undefined' ? self : this);
