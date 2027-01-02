// Pita harga promo Paket 6 buku. Hilang sendiri setelah 7 Jan 2027 23.59 WIB.
(function(){
  return; // DIMATIKAN 2 Jan: harga Lynk Rp99.000, menunggu keputusan Aq. Hapus baris ini untuk menyalakan lagi.
  var akhir=Date.parse("2027-01-07T23:59:59+07:00"),kini=Date.now();
  if(kini>akhir)return;
  var hari=Math.ceil((akhir-kini)/864e5);
  var sisa=hari<=1?"berakhir hari ini pukul 23.59 WIB":"tinggal "+hari+" hari, sampai 7 Jan 23.59 WIB";
  var a=document.createElement("a");
  a.href="https://lynk.id/pusatcpns/em92prkj60dp";
  a.className="pita-promo";
  a.textContent="Harga promo Paket 6 buku Jalan Ninja Rp49.000: "+sisa+". Mulai 8 Jan kembali ke harga normal.";
  a.style.cssText="display:block;padding:10px 14px;text-align:center;font-weight:800;font-size:15px;line-height:1.35;text-decoration:none;background:#ffd23f;color:#1a1a1a";
  document.body.insertBefore(a,document.body.firstChild);
})();
