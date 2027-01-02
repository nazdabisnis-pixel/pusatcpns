{
// CAT dipakai tryout-online, tryout-serentak, dan tryout-hasil. window.ACARA mengatur tryout bertanggal.
const A=window.ACARA||null,M=window.MEREK||null,KEY=A?A.kunci:M&&M.kunci||'pcTO1000',SEEN=M&&M.kunci?M.kunci+'s':'pcTO1000s',DUR=100*60,AMB={TWK:65,TIU:80,TKP:166},MAX={TWK:150,TIU:175,TKP:225};
const LYNK='https://lynk.id/pusatcpns/';
const P={
 twk:{t:'Jalan Ninja TWK: Cara Cepat Hafal TWK',h:'Rp29.900',u:'twk',w:'Potensi hemat hingga 74% hafalan (perkiraan: 110 butir hafalan menjadi 28 kunci). Cukup ingat kuncinya, lalu jawab soalnya.'},
 hit:{t:'Jalan Ninja: Cara Cepat Hitungan TIU',h:'Rp29.900',u:'ninja',w:'Cara cepat soal hitungan, deret, dan perbandingan.'},
 log:{t:'Jalan Ninja Logika TIU',h:'Rp29.900',u:'logika',w:'Cara cepat soal logika dan silogisme.'},
 fig:{t:'Jalan Ninja Figural TIU',h:'Rp29.900',u:'figural',w:'Cara cepat soal gambar dan pola.'},
 tiu:{t:'Jalan Ninja Logika TIU',h:'Rp29.900',u:'logika',w:'Cara cepat soal logika dan silogisme.'},
 tkp:{t:'Jalan Ninja TKP: Cara Cepat Menjawab TKP',h:'Rp29.900',u:'tkp',w:'Cara memilih jawaban TKP dengan skor tertinggi.'},
 str:{t:'Jalan Ninja Strategi SKD: Atur Skor dan Waktu',h:'Rp29.900',u:'strategi',w:'Ambil yang mudah dulu, jangan terjebak satu soal. Potensi hemat hingga 50% waktu soal macet (perkiraan).'},
 pjn:{t:'Paket Jalan Ninja: 6 buku cara cepat',h:'Rp49.000',u:LYNK+'em92prkj60dp',w:'Enam buku cara cepat dalam satu paket: 160 jurus, bonus 1.281 soal latihan.'}
};
const J={twk:'jurus-twk.jpg',hit:'jurus-hitungan.jpg',log:'jurus-logika.jpg',fig:'jurus-figural.jpg',tkp:'jurus-tkp.jpg',str:'jurus-strategi.jpg'};
const G={'Berhitung':'hit','Deret Angka':'hit','Perbandingan Kuantitatif':'hit','Soal Cerita':'hit','Silogisme':'log','Penalaran Induktif':'log','Analitis':'log','Serial':'fig','Analogi Figural':'fig','Penalaran Matriks':'fig'};
const grup=q=>q.s==='TKP'?'tkp':q.s==='TWK'?'twk':(G[q.k]||'tiu');
const $=id=>document.getElementById(id);
let S=[],ALL=[],st=null,cur=0,tick=null;const FULL={TWK:30,TIU:35,TKP:45},KIL={TWK:8,TIU:10,TKP:12},KDUR=25*60;
const acak=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Ambil soal acak per subtes. Soal yang belum pernah keluar didahulukan; kalau sudah habis, putaran subtes itu dimulai lagi.
const pick=N=>{let seen=[];try{seen=JSON.parse(localStorage.getItem(SEEN))||[]}catch(e){}let lihat=new Set(seen),r=[];
 for(const s in N){const semua=ALL.map((q,i)=>i).filter(i=>ALL[i].s===s);const baru=acak(semua.filter(i=>!lihat.has(i))),lama=acak(semua.filter(i=>lihat.has(i)));
  if(baru.length<N[s])semua.forEach(i=>lihat.delete(i));
  const p=baru.concat(lama).slice(0,N[s]);p.forEach(i=>lihat.add(i));r=r.concat(p)}
 try{localStorage.setItem(SEEN,JSON.stringify([...lihat]))}catch(e){}return r.sort((x,y)=>x-y)};
const setS=()=>{S=st&&st.idx?st.idx.map(i=>ALL[i]):ALL};
const save=()=>localStorage.setItem(KEY,JSON.stringify(st));
const show=v=>{for(const x of['vStart','vUji','vHasil'])$(x).hidden=x!==v;document.body.classList.toggle('cat',v==='vUji');scrollTo(0,0)};
fetch('tryout-soal-1000.json').then(r=>r.json()).then(j=>{ALL=S=j;if(A){try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){}setS();A.siap({st,mulai:()=>mulai(!st,'lengkap'),hasil,waktuHabis:()=>st&&!sisa()});return}$('bMulai').disabled=false;$('bKilat').disabled=false;$('bMulai').textContent=M&&M.mulai||'Mulai simulasi CAT gratis';$('bKilat').textContent=M&&M.kilat||'Ingin cepat? Coba Cek Titik Lemah Instan';try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){}setS();if(location.hash==='#kilat'&&!(st&&st.ans&&!st.done&&Object.keys(st.ans).length)){history.replaceState(null,'',location.pathname);mulai(true,'kilat');return}
 if(st&&st.done)hasil();else if(st&&st.ans)$('bLanjut').hidden=false;}).catch(()=>{if(!$('bMulai'))return;$('bMulai').disabled=true;$('bMulai').textContent='Soal belum bisa dimuat';});
function mulai(baru,mode){if(baru||!st){const k=mode==='kilat';st={start:Date.now(),ans:{},ragu:{},done:false,mode:k?'kilat':'lengkap',idx:A?A.soal:pick(k?KIL:FULL),dur:k?KDUR:DUR}}setS();cur=0;save();show('vUji');nums();go(0);clearInterval(tick);tick=setInterval(jam,1000);jam()}
function sisa(){return Math.max(0,(st.dur||DUR)-Math.floor((Date.now()-st.start)/1000))}
function jam(){const s=sisa();$('clock').classList.toggle('warn',s<600);$('clock').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(!s)selesai()}
function go(i){const pv=cur;cur=Math.max(0,Math.min(S.length-1,i));if(pv!==cur)scrollTo(0,0);const q=S[cur];$('pos').textContent=(cur+1)+'/'+S.length;$('qsub').textContent=q.s;$('qtext').textContent=q.q;$('qno').textContent=cur+1;
 const im=$('qimg');if(q.img){im.src=q.img;im.hidden=false}else im.hidden=true;
 const o=$('opts');o.textContent='';q.o.forEach((t,k)=>{const b=document.createElement('button');b.className='opt'+(st.ans[cur]===k?' sel':'');const l=document.createElement('span');l.className='l';l.textContent='ABCDE'[k];b.append(l);if(!q.img){const tt=document.createElement('span');tt.className='t';tt.textContent=t;b.append(tt)}else{b.style.alignItems='center';const tt=document.createElement('span');tt.className='t';tt.textContent='Pilihan '+'ABCDE'[k];b.append(tt)}b.onclick=()=>{st.ans[cur]=k;save();go(cur);upd()};o.append(b)});
 $('bRagu').textContent=st.ragu[cur]?'✓ Ragu-ragu':'Ragu-ragu';$('bRagu').classList.toggle('on',!!st.ragu[cur]);$('bNext').textContent=cur===S.length-1?'Selesai':'Berikutnya ›';upd()}
function nums(){$('nTot').textContent=S.length;const n=$('nums');n.textContent='';let g=null,box=null;S.forEach((q,i)=>{if(q.s!==g){g=q.s;const h=document.createElement('div');h.className='grp';h.textContent=g;box=document.createElement('div');box.className='nums';n.append(h,box)}const b=document.createElement('button');b.textContent=i+1;b.onclick=()=>{go(i);tutup()};box.append(b)});}
const tutup=()=>{$('ncard').classList.remove('open');$('shade').classList.remove('open')};$('bNo').onclick=()=>{$('ncard').classList.add('open');$('shade').classList.add('open')};$('shade').onclick=tutup;$('bTutup').onclick=tutup;
function upd(){const n=Object.keys(st.ans).length;$('nTer').textContent=n;$('prog').style.width=(n/S.length*100)+'%';[...$('nums').querySelectorAll('button')].forEach((b,i)=>{b.className=(st.ragu[i]?'r':st.ans[i]!=null?'d':'')+(i===cur?' c':'')})}
if(!A){$('bMulai').onclick=()=>mulai(true,'lengkap');$('bKilat').onclick=()=>mulai(true,'kilat');$('bLanjut').onclick=()=>mulai(false)}
$('bPrev').onclick=()=>go(cur-1);$('bNext').onclick=()=>cur===S.length-1?konfirm():go(cur+1);
$('bRagu').onclick=()=>{st.ragu[cur]=!st.ragu[cur];save();go(cur)};$('bSelesai').onclick=konfirm;
// Situs bermerek memakai dialog bergaya sendiri; tanpa MEREK tetap kotak konfirmasi bawaan browser.
function tanya(t,ya,ok){if(!M){if(confirm(t))ya();return}
 const l=document.createElement('div');l.className='mk-tanya-lapis';l.innerHTML='<div class="mk-tanya-kotak" role="alertdialog" aria-modal="true" aria-labelledby="mkTanyaT"><p id="mkTanyaT"></p><div><button type="button" class="btn ghost" data-a="batal">Batal</button><button type="button" class="btn" data-a="ya"></button></div></div>';
 l.querySelector('p').textContent=t;const y=l.querySelector('[data-a=ya]');y.textContent=ok;const dulu=document.activeElement;
 const tutup=()=>{l.remove();document.removeEventListener('keydown',esc);if(dulu&&dulu.focus)dulu.focus()},esc=e=>{if(e.key==='Escape')tutup()};
 l.onclick=e=>{const b=e.target.closest('button');if(e.target===l||b&&b.dataset.a==='batal')tutup();else if(b){tutup();ya()}};
 document.addEventListener('keydown',esc);document.body.append(l);y.focus()}
function konfirm(){const k=S.length-Object.keys(st.ans).length;tanya(k?`Masih ada ${k} soal kosong. Selesai sekarang?`:'Selesai dan lihat skor?',selesai,'Selesai')}
function selesai(){clearInterval(tick);st.done=true;st.end=Date.now();save();if(A)location.replace(A.hasil);else hasil()}
function hitung(){const sc={TWK:0,TIU:0,TKP:0},kat={};
 S.forEach((q,i)=>{const a=st.ans[i];let pt=0,mx;
  if(q.s==='TKP'){mx=5;pt=a!=null&&q.p?q.p[a]:0}else{mx=5;pt=a===q.a?5:0}
  sc[q.s]+=pt;const g=q.s+' · '+q.k;kat[g]=kat[g]||{p:0,m:0,r:grup(q)};kat[g].p+=pt;kat[g].m+=mx});
 return{sc,kat}}
function hasil(){show('vHasil');const {sc,kat}=hitung();if(st.mode==='kilat')for(const s in sc)sc[s]=Math.round(sc[s]*FULL[s]/KIL[s]);$('kilatNote').hidden=st.mode!=='kilat';const tot=sc.TWK+sc.TIU+sc.TKP;$('total').textContent=tot;duel(tot);
 const bars=$('bars');bars.textContent='';
 for(const s of['TWK','TIU','TKP']){const d=document.createElement('div');d.style.margin='12px 0';const lulus=sc[s]>=AMB[s];
  d.innerHTML=`<b>${s}</b> · ${sc[s]} / ${MAX[s]} · ambang ${AMB[s]} · <span style="color:var(--${lulus?'ok':'bad'})">${lulus?'di atas ambang':'kurang '+(AMB[s]-sc[s])+' poin'}</span><div class="bar"><i class="${lulus?'':'low'}" style="width:${sc[s]/MAX[s]*100}%"></i><b style="left:${AMB[s]/MAX[s]*100}%"></b></div>`;bars.append(d)}
 const nama={twk:'TWK',hit:'TIU hitungan',log:'TIU logika',fig:'TIU figural',tiu:'TIU verbal',tkp:'TKP'};
 const L=Object.entries(kat).map(([g,v])=>({g,r:v.m?v.p/v.m:1,k:v.r})).sort((a,b)=>a.r-b.r);
 const kosong=S.length-Object.keys(st.ans).length;const lemah=L.filter(x=>x.r<0.7).slice(0,4);
 $('lemah').innerHTML=(kosong>S.length/2?'<p><b>Banyak soal masih kosong ('+kosong+' soal)</b>, jadi analisa titik lemah ini belum bisa dipercaya. Coba isi semua soal di tryout berikutnya.</p>':'')+(lemah.length?lemah.map(x=>`<p><b>${x.g}</b>: ${Math.round(x.r*100)}% poin didapat</p>`).join(''):'<p><b>Belum terlihat titik lemah.</b> Semua materi di atas 70%. Pertahankan dengan latihan rutin.</p>')+'<p class="muted">Persentase dihitung dari soal di tryout ini saja.</p>';
 const rk=kosong>S.length/2||!lemah.length?['pjn']:[...new Set(lemah.map(x=>x.k))].slice(0,2);if(!rk.includes('pjn'))rk.push('pjn');if(kosong>=10&&kosong<=S.length/2)rk.unshift('str');
 if(M)$('rec').innerHTML=`<div class="card"><h3>${M.cta.judul}</h3><p>${M.cta.teks}</p><a class="btn" href="${M.cta.url}">${M.cta.tombol}</a></div>`;else if(A)saran(sc,L,kosong);else $('rec').innerHTML=rk.filter((k,i)=>P[k]&&rk.findIndex(x=>P[x]&&P[x].u===P[k].u)===i).map(k=>[P[k],J[k]]).map(([p,j])=>`<div class="card"><h3>${p.t}</h3><p>${p.w}</p>${j?`<details><summary><b>Intip 1 halaman strateginya</b></summary><img src="${j}" alt="Contoh halaman ${p.t}" loading="lazy" style="width:100%;border-radius:10px;margin-top:8px"></details>`:''}<p class="big" style="font-size:24px">${p.h}</p><a class="btn" href="${p.u}">Investasi Sekarang</a></div>`).join('');
 const rv=$('review');rv.textContent='';S.forEach((q,i)=>{const a=st.ans[i],d=document.createElement('div');d.className='rv';
  const ok=q.s==='TKP'?null:a===q.a;const h=document.createElement('p');h.style.whiteSpace='pre-line';h.textContent=(i+1)+'. '+q.q;
  const ot=k=>k==null?'':(q.img?'':'. '+q.o[k]);const r=document.createElement('p');
  if(q.s==='TKP'){const hi=q.p.indexOf(Math.max(...q.p));r.textContent='Jawabanmu: '+(a!=null?'ABCDE'[a]+ot(a)+' (skor '+q.p[a]+')':'kosong')+' · skor tertinggi: '+'ABCDE'[hi]+ot(hi)}
  else{const sp=document.createElement('span');sp.className=ok?'ok':'no';sp.textContent=ok?'Benar':a==null?'Kosong':'Salah';r.append(sp,document.createTextNode((a!=null&&!ok?' · jawabanmu '+'ABCDE'[a]+ot(a):'')+' · kunci '+'ABCDE'[q.a]+ot(q.a)))}

  const b=document.createElement('p');b.className='muted';b.textContent=q.b||'';d.append(h);if(q.img){const im=document.createElement('img');im.src=q.img;im.className='qimg';im.loading='lazy';im.alt='Gambar soal '+(i+1);d.append(im)}d.append(r,b);rv.append(d)})}
if(!A)$('bUlang').onclick=()=>{tanya('Hapus jawaban dan mulai ulang?',()=>{const m=st&&st.mode;localStorage.removeItem(KEY);st=null;mulai(true,m)},'Mulai ulang')};

// Tryout bertanggal: satu buku yang paling cocok, lalu Paket.
const B={
 hit:{n:'Hitungan TIU',c:'jalan-ninja',i:'hitungan',j:'49 jurus dan 447 soal latihan',w:'Potensi hemat waktu menghitung hingga 60%*'},
 log:{n:'Logika TIU',c:'logika',i:'logika',j:'27 jurus dan 197 soal latihan',w:'Potensi hemat waktu menjawab hingga 27%*'},
 fig:{n:'Figural TIU',c:'figural',i:'figural',j:'23 jurus dan 177 soal latihan',w:'Potensi hemat waktu memeriksa gambar hingga 29%*'},
 twk:{n:'TWK',c:'twk',i:'twk',j:'27 jurus dan 202 soal latihan',w:'Potensi hafalan lebih ringan hingga 74%*'},
 tkp:{n:'TKP',c:'tkp',i:'tkp',j:'19 jurus dan 140 soal latihan',w:'Potensi hemat waktu menjawab hingga 33%*'},
 str:{n:'Strategi SKD',c:'strategi',i:'strategi',j:'15 jurus dan 118 soal latihan',w:'Potensi hemat waktu di soal macet hingga 50%*'}};
const LINK={hit:'mmxr4ekpjzv3',log:'ezrydkerqeyn',fig:'qjx4lmzz76pp',twk:'8medxeyd6xgl',tkp:'1qen2zwnvzx5',str:'oyx7nxz5vj5v'};
function cocok(sc,kosong){
 const grp={};S.forEach((q,i)=>{const k=grup(q),a=st.ans[i];grp[k]=grp[k]||{p:0,m:0};grp[k].m+=5;grp[k].p+=q.s==='TKP'?(a!=null&&q.p?q.p[a]:0):a===q.a?5:0});
 const r=k=>grp[k].p/grp[k].m,tiu=()=>['hit','log','fig'].sort((a,b)=>r(a)-r(b))[0],nm={hit:'hitungan',log:'logika',fig:'figural'};
 if(kosong>=15)return['str',`Ada ${kosong} soal yang belum sempat terjawab. Atur waktu dulu, baru perdalam materi.`];
 const kurang=['TWK','TIU','TKP'].filter(s=>sc[s]<AMB[s]).sort((a,b)=>sc[a]/AMB[a]-sc[b]/AMB[b])[0];
 if(kurang==='TIU'){const k=tiu();return[k,`TIU kamu kurang ${AMB.TIU-sc.TIU} poin dari ambang, dan bagian terendahnya ${nm[k]} (${Math.round(r(k)*100)}% poin didapat).`]}
 if(kurang)return[kurang.toLowerCase(),`${kurang} kamu kurang ${AMB[kurang]-sc[kurang]} poin dari ambang batas.`];
 const k=Object.keys(grp).filter(k=>B[k]).sort((a,b)=>r(a)-r(b))[0];
 return[k,`Semua subtes sudah di atas ambang. Bagian terendahmu ${B[k].n} (${Math.round(r(k)*100)}% poin didapat), jadi di situ skor paling mungkin naik.`]}
function saran(sc,L,kosong){const paket=`<div class="card pkt"><img src="paket-ninja-cover.jpg" alt="Sampul Paket Jalan Ninja" width="600" height="600"><div><h3>Mau perbaiki semua bagian?</h3><p>Paket 6 buku Jalan Ninja: 160 jurus dan 1.281 soal latihan dengan pembahasan, plus akses aplikasinya.</p><a class="btn" href="${LYNK}em92prkj60dp">Investasi Rp49.000</a><a class="lk" href="jalan-ninja.html">Bandingkan semua buku</a></div></div>`;
 if(kosong>S.length/2){$('rec').innerHTML='<p>Lebih dari setengah soal masih kosong, jadi saran buku belum bisa dipercaya. Kerjakan dulu <a href="tryout-online.html">simulasi CAT biasa</a> sampai selesai.</p>'+paket;return}
 const [k,al]=cocok(sc,kosong),b=B[k];
 $('rec').innerHTML=`<div class="card satu"><img src="${b.c}-cover.jpg" alt="Sampul buku Jalan Ninja ${b.n}" width="600" height="600"><div><span class="tag">Paling cocok untukmu</span><h3>Jalan Ninja ${b.n}</h3><p><b>Kenapa ini?</b> ${al}</p><p>${b.w}. ${b.j}, plus akses aplikasinya.</p><a class="btn" href="${LYNK+LINK[k]}">Investasi Rp29.900</a><a class="lk" href="buku-${b.i}.html">Lihat isi buku</a></div></div>${paket}`}
$('bGambar').onclick=async()=>{const {sc}=hitung();if(st.mode==='kilat')for(const s in sc)sc[s]=Math.round(sc[s]*FULL[s]/KIL[s]);
 const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#1a0d04');g.addColorStop(1,'#0e0e0e');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 const WM=M&&M.warna||'#ff6a13';const F=(w,s)=>`${w} ${s}px "Plus Jakarta Sans",system-ui,sans-serif`;x.textAlign='center';x.fillStyle=WM;x.font=F(800,54);x.fillText(M?M.nama.toUpperCase():'JALAN NINJA CPNS',540,200);
 x.fillStyle='#fff';x.font=F(700,56);x.fillText(A?A.nama:st.mode==='kilat'?'Cek Titik Lemah Instan':'Simulasi CAT SKD',540,330);x.fillStyle='#bbb';x.font=F(500,40);x.fillText('Prediksi Skor saya (perkiraan)',540,420);
 const tot=sc.TWK+sc.TIU+sc.TKP;x.fillStyle='#fff';x.font=F(800,260);x.fillText(tot,540,700);x.fillStyle='#bbb';x.font=F(500,44);x.fillText('dari 550',540,780);
 let y=920;for(const s of['TWK','TIU','TKP']){const ok=sc[s]>=AMB[s];x.textAlign='left';x.fillStyle='#fff';x.font=F(700,52);x.fillText(s,140,y);x.textAlign='right';x.fillStyle=ok?'#4fd18f':'#ff7a6b';x.fillText(sc[s]+' / '+MAX[s],940,y);
  x.fillStyle='#2e2e2e';x.fillRect(140,y+30,800,26);x.fillStyle=ok?'#1fa463':WM;x.fillRect(140,y+30,800*Math.min(1,sc[s]/MAX[s]),26);x.fillStyle='#fff';x.fillRect(140+800*AMB[s]/MAX[s]-3,y+22,6,42);y+=190}
 x.textAlign='center';x.fillStyle='#fff';x.font=F(700,50);x.fillText(A&&A.buka()?'Soalnya sama. Berani adu skor?':'Berani coba? Gratis, tanpa daftar:',540,1560);x.fillStyle=WM;x.font=F(800,A?44:58);x.fillText(M?M.alamat:A?A.alamat:'pusatcpns.pages.dev',540,1650);x.fillStyle='#bbb';x.font=F(600,42);x.fillText(M?(M.tagar||''):'#JalanNinja #SehargaKopi',540,1760);
 c.toBlob(async b=>{const f=new File([b],'skor-jalan-ninja.png',{type:'image/png'});const t=M?'Prediksi Skor SKD saya '+tot+' dari 550. Coba juga gratis: https://'+M.alamat:A?A.ajak(tot):'Prediksi Skor SKD saya '+tot+'. Coba juga gratis: https://pusatcpns.pages.dev/tryout-online #JalanNinja #SehargaKopi';
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:tantang(t,tot)})}catch(e){}}else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='skor-jalan-ninja.png';a.click()}},'image/png')};
$('bBagi').onclick=()=>{const t=M?'Simulasi CAT SKD gratis dari '+M.nama+', skor dan titik lemahnya langsung keluar: https://'+M.alamat:A?A.ajak():'1.000 Soal + Pembahasan Gratis. Coba Simulasi CAT-nya, skor dan titik lemahnya langsung keluar: https://pusatcpns.pages.dev/tryout-online #JalanNinja #SehargaKopi';const u=SKOR==null?t:tantang('Prediksi Skor SKD saya '+SKOR+' dari 550. Bisa lebih tinggi? '+t,SKOR);if(navigator.share)navigator.share({text:u}).catch(()=>{});else location.href='https://wa.me/?text='+encodeURIComponent(u)};
}

// Tantang teman: tautan ajakan membawa skor pengirim (?lawan=412). Tanpa server dan tanpa nama; skor hanya dibandingkan di perangkat penerima.
var SKOR;
function tantang(t,s){return t.replace(/https:\/\/[^\s?#]+/,m=>m+'?lawan='+s)}
function lawan(){try{const q=new URLSearchParams(location.search).get('lawan');if(q&&/^\d{1,3}$/.test(q)&&+q<=550)sessionStorage.setItem('pcLawan',q);const v=sessionStorage.getItem('pcLawan');return v==null?null:+v}catch(e){return null}}
function kotakDuel(id,induk,teks){let d=document.getElementById(id);if(!d){d=document.createElement('p');d.id=id;d.style.cssText='margin:0 0 16px;padding:14px 18px;border-radius:16px;background:#15171a;color:#fff;font-weight:600;line-height:1.45';induk.prepend(d)}d.textContent=teks}
function duel(tot){SKOR=tot;const l=lawan(),w=document.querySelector('#vHasil main')||$('vHasil');if(l==null||!w)return;
 kotakDuel('duelHasil',w,tot>l?'Kamu unggul '+(tot-l)+' poin dari temanmu (skor dia '+l+'). Tantang balik lewat tombol di bawah.':tot<l?'Temanmu masih unggul '+(l-tot)+' poin (skor dia '+l+'). Coba lagi, lalu tantang balik.':'Seri, skor kalian sama-sama '+l+'. Tantang teman lain lewat tombol di bawah.')}
(function(){const l=lawan(),w=document.querySelector('#vStart main')||document.getElementById('vStart');if(l!=null&&w)kotakDuel('duelAwal',w,'Kamu ditantang. Temanmu dapat Prediksi Skor '+l+' dari 550. Kerjakan sampai selesai, lalu lihat siapa yang lebih tinggi.')})();
