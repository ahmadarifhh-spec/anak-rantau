import {waktu} from './harian.js'
import {sprint} from './online.js'
import {studio} from './gerak.js'
import {adu} from './adu.js'
const rp=x=>'Rp'+x.toLocaleString('id-ID')
export const awal=()=>({bab:0,rel:[0,0,0],bon:0,stok:0,jual:0,usaha:false,cat:[],lari:null,hasil:null,rekor:0,ibu:false,kos:false})
export function pulihKawan(raw){
 const s={...awal(),...(raw&&typeof raw==='object'?raw:{})}
 if(!Number.isInteger(s.bab)||s.bab<0||s.bab>6)s.bab=0
 for(const k of ['bon','jual','stok','rekor','shift'])if(!Number.isFinite(s[k])||s[k]<0)s[k]=0
 s.cat=Array.isArray(s.cat)?s.cat.filter(x=>typeof x==='string').slice(0,20):[]
 s.rel=[0,1,2].map(i=>Number.isFinite(s.rel?.[i])?Math.max(0,s.rel[i]):0)
 for(const k of ['lari','hasil']){
 const m=s[k]
 if(!m||!['antar','lari','jualan','lepas'].includes(m.id)||![m.d,m.t,m.goal,m.limit].every(v=>Number.isFinite(v)&&v>=0)||!m.goal||!m.limit)s[k]=null
 }
 if(s.hasil)s.lari=null
 return s
}
export function langkah(s,jarak,dt){
 const m=s.lari;if(!m)return
 if(!Number.isFinite(dt)||dt<=0)return
 const dx=Number.isFinite(jarak)&&jarak<=dt*14+.12?Math.max(0,jarak):0
 const part=dx?Math.min(1,Math.max(0,(m.goal-m.d)/dx)):1
 const fraction=Math.min(part,Math.max(0,(m.limit-m.t)/dt))
 m.t=Math.min(m.limit,m.t+dt*fraction);m.d+=dx*fraction
 if(m.goal-m.d<1e-6)m.d=m.goal
 if(m.limit-m.t<1e-7)m.t=m.limit
 if(m.d>=m.goal||m.t>=m.limit){
 s.hasil={...m,ok:m.d>=m.goal&&m.t<=m.limit};s.lari=null;return true
 }
}
export function pasangKawan({state,saldo,simpan,istirahat,suara,ringan=false,harian,isi}){
 const s=state.kawan=pulihKawan(state.kawan),b=document.createElement('button'),p=document.createElement('dialog')
 b.id='kawanB';p.id='kawanP';b.type='button'
 document.body.append(b,p)
 let cleanup=null,audio=null,page='utama',playing=null
 function stop(){if(audio){audio.pause();audio=null;if(playing)playing.textContent="▶  Dengarkan pesan";playing=null}}
 function tutup(){if(s.lari)simpan(0);cleanup?.();cleanup=null;stop();if(p.open)p.close();istirahat(false);info()}
 p.oncancel=e=>{e.preventDefault();tutup()}
 p.addEventListener('keydown',e=>e.stopPropagation())
 const info=()=>{let m=s.lari;b.textContent=m?Math.max(0,Math.ceil(m.goal-m.d))+' m lagi · '+Math.max(0,Math.ceil(m.limit-m.t))+' dtk':s.hasil?'Lihat hasil ›':'Kabar rumah  ↗'}
 const judul=['Pesan dari Ibu','Dua tagihan','Titipan Bima','Giliranmu, Yoga','Warung bertiga','Pulang sebentar','Kabar dari rumah']
 function catat(txt,uang=0){
 s.cat.unshift(txt+(uang?'  ·  '+(uang>0?'+':'−')+rp(Math.abs(uang)):''));s.cat.length=Math.min(s.cat.length,20);simpan(uang);info()
 }
 function tampil(pilih='utama'){
 cleanup?.();cleanup=null;stop();page=pilih;istirahat(true)
 if(!p.open)p.showModal()
 p.replaceChildren();p.scrollTop=0
 function el(tag,t,klass=''){let a=document.createElement(tag);a.textContent=t;a.className=klass;p.append(a);return a}
 const teks=t=>el('p',t)
 function aksi(t,f,biaya=0){let a=el('button',t+(biaya?'   ·   '+rp(biaya):''));a.disabled=biaya>saldo();a.onclick=()=>{if(biaya<=saldo())f()};return a}
 function rekam(i,txt){
 teks('“'+txt+'”')
 const play=aksi('▶  Dengarkan pesan',()=>{
 if(audio&&playing===play&&!audio.paused){stop();play.textContent='▶  Dengarkan pesan';return}
 stop();playing=play;audio=new Audio('./aset/dialog/'+i+'.mp3');audio.volume=.86;play.textContent='Ⅱ  Jeda'
 audio.onended=()=>play.textContent='▶  Putar lagi';audio.play().catch(()=>play.textContent='Audio tidak tersedia')
 });play.disabled=!suara()
 }
 function lanjut(t,u=0){if(s.bab===1&&state.diri)state.diri.sewa=Math.max(state.diri.sewa||0,state.diri.hari||1)+1;s.bab++;catat(t,u);tampil()}
 function tugas(id,goal,limit){
 s.lari={id,goal,limit,t:0,d:0};simpan(0);tutup()
 }
 aksi('×',tutup).className='x'
 if(pilih==='online'||pilih==='studio'){
 cleanup=pilih==='studio'?studio(el,aksi,tutup,ringan):sprint(el,aksi)
 aksi('‹ Kembali',()=>tampil());return
 }
 if(pilih==='warung'){
 const h=harian(),jam=h.menit/60%24,hari=Math.floor(h.menit/1440)
 const buka=jam>=5&&jam<23
 el('small','HARI '+(hari+1)+'   /   '+waktu(h.menit)+' WIB   /   '+rp(saldo()))
 el('h2','Warung Bu Sari')
 teks('Kenyang '+Math.round(h.lapar)+'%'+(ringan?'   ·   Tenaga '+Math.round(h.tenaga)+'%':''))
 const menu=jam<10?['Nasi uduk telur',12000,38]:jam<16?['Nasi rames',17000,48]:['Soto ayam',15000,42]
 if(buka){
 teks(jam<10?'“Sambalnya sedikit dulu, ya. Baru diulek.”':jam<16?'“Tempenya masih panas. Hati-hati.”':'“Duduk sini, Mas. Kuahnya baru saya angetin.”')
 if(h.lapar>=96)teks('Masih kenyang. Mampir lagi nanti.')
 else for(const [n,u,v] of [menu,['Pisang goreng',3000,12]])aksi(n+'  ·  +'+v+' kenyang',()=>{isi(v,3);catat(n,-u);tampil('warung')},u)
 if(s.temu!==hari){
 teks('Bima mampir sebentar sebelum berangkat kerja.')
 aksi('Traktir Bima teh hangat',()=>{s.temu=hari;s.rel[0]++;isi(0,6);catat('Ngobrol dengan Bima',-4000);tampil('warung')},4000)
 }else teks('“Besok giliran gue yang traktir.” — Bima')
 }else teks('Warung tutup. Bu Sari melayani dari pukul 05.00 sampai 23.00.')
 if(h.lapar<15&&saldo()<3000&&s.bekal!==hari)aksi('Ambil bekal titipan tetangga',()=>{s.bekal=hari;isi(30,2);catat('Bekal dari tetangga');tampil('warung')})
 aksi('‹ Kembali',()=>tampil());return
 }
 if(pilih==='adu'){adu(p,msg=>catat('Estafet · '+msg));aksi('‹ Kembali',()=>tampil());return}
 el('small',(ringan?'MELAWAI':'JAKARTA')+'   /   '+rp(saldo()))
 if(pilih==='utama'&&harian&&!s.lari&&!s.hasil)aksi('Warung Bu Sari   ·   '+waktu(harian().menit)+' WIB',()=>tampil('warung'))
 el('h2',pilih==='buku'?'Catatanmu':pilih==='usaha'?'Warung bertiga':s.hasil?'Hasil perjalanan':judul[s.bab])
 if(pilih==='buku'){
 teks('Bon '+rp(s.bon)+'  ·  Rekor 100 m '+(s.rekor?s.rekor.toFixed(1)+' dtk':'—'))
 if(s.bon)aksi('Lunasi bon',()=>{let n=s.bon;s.bon=0;s.rel[0]++;catat('Bon lunas',-n);tampil('buku')},s.bon)
 for(const t of s.cat)teks(t)
 }else if(s.hasil){
 const h=s.hasil
 teks((h.ok?'Tuntas! ':'Waktu habis. ')+Math.floor(h.d)+' m dalam '+h.t.toFixed(1)+' detik.')
 const hadiah=h.id==='lari'?h.ok&&!s.rekor?25000:0:h.id==='jualan'?h.ok?42000:0:h.id==='lepas'?h.ok?30000+Math.min(5,s.shift||0)*5000:0:h.ok?65000:25000
 if(h.id==='antar')rekam(h.ok?'b2':'b3',h.ok?'Wah, pas banget! Makasih, ya. Besok gue kabarin lagi.':'Santai aja, urusan rumah dulu. Warung biar gue yang jagain.')
 aksi(hadiah?'Terima '+rp(hadiah):'Selesai',()=>{
 if(s.hasil!==h)return
 s.hasil=null
 if(h.id==='lari'&&h.ok){s.rel[1]++;s.rekor=Math.min(s.rekor||999,h.t);if(s.bab===3)s.bab++}
 if(h.id==='antar'){s.rel[0]+=h.ok?2:0;s.bab=3}
 if(h.id==='lepas'&&h.ok)s.shift=(s.shift||0)+1; if(h.id==='jualan'&&h.ok){s.jual++;s.rel[2]++}
 catat(({lari:'Lari',antar:'Pesanan Bima',jualan:'Jualan',lepas:'Kerja harian'})[h.id]+(h.ok?' selesai':' terlambat'),hadiah);tampil()
 })
 }else if(s.lari){
 teks('Sisa '+Math.ceil(s.lari.goal-s.lari.d)+' meter. Waktu berhenti selama panel ini terbuka. Lanjutkan dengan berjalan kaki.')
 aksi('Lanjutkan',tutup);aksi('Batalkan perjalanan',()=>{s.lari=null;catat('Perjalanan dibatalkan');tampil()})
 }else if(pilih==='usaha'||s.bab===4){
 teks('Reza mengurus dapur. Kamu mengantar pesanan. Satu paket bahan menghasilkan tiga porsi. Jika terlambat, porsinya hangus.')
 if(!s.usaha)aksi('Patungan modal dan tiga porsi',()=>{s.usaha=true;s.stok=3;s.rel[2]++;catat('Warung dibuka',-40000);tampil('usaha')},40000)
 else{
 teks(s.stok+' porsi tersedia · '+s.jual+' terjual')
 if(s.stok)aksi('Antar 60 m dalam 35 detik',()=>{s.stok--;tugas('jualan',60,35)})
 else aksi('Beli bahan untuk tiga porsi',()=>{s.stok=3;catat('Belanja bahan',-24000);tampil('usaha')},24000)
 }
 if(s.bab===4)aksi(s.usaha?'Telepon Ibu':'Tunda dulu',()=>lanjut(s.usaha?'Reza menjaga warung':'Modal disimpan'))
 }else if(s.bab===0){
 rekam('i0','Nak, udah makan belum? Ibu tadi masak sayur asem, kesukaan kamu.')
 teks('Obat Ibu tinggal dua hari. Uang kos juga harus disisihkan.')
 aksi('Kirim untuk obat',()=>{s.ibu=true;lanjut('Obat Ibu',-45000)},45000)
 aksi('Jujur soal uang kos',()=>lanjut('Janji menelepon Ibu lagi'))
 }else if(s.bab===1){
 rekam(s.ibu?'i2':'i1',s.ibu?'Nak, makasih ya. Tadi obatnya udah Ibu ambil.':'Nggak usah buru-buru kirim uang, ya. Bayar kos kamu dulu.')
 teks('Bu Tuti minta uang muka untuk satu hari tambahan. Bima menawarkan talangan yang bisa kamu lunasi di Catatan.')
 aksi('Bayar uang muka',()=>{s.kos=true;lanjut('Uang muka kamar',-35000)},35000)
 aksi('Terima talangan Bima',()=>{s.bon=35000;lanjut('Bon Bima Rp35.000')})
 }else if(s.bab===2){
 rekam('b1','Ada pesanan nasi buat anak-anak yang lagi lembur. Lo bisa nganter?')
 teks((s.bon?'Bima masih ingat bonmu. ':'')+'Tempuh 80 m dengan berjalan kaki dalam 42 detik. Upah Rp65.000, terlambat Rp25.000.')
 aksi('Ambil pesanan',()=>tugas('antar',80,42))
 aksi('Bantu bungkus saja',()=>{s.rel[0]++;lanjut('Bungkus nasi',20000)})
 }else if(s.bab===3){
 teks('Yoga menantangmu menempuh 100 m dalam 32 detik. Bonus pertama Rp25.000. Gunakan Shift atau pilih Lari.')
 aksi('Terima tantangan',()=>tugas('lari',100,32))
 aksi('Istirahat dulu',()=>lanjut('Yoga latihan sendiri'))
 }else if(s.bab===5){
 rekam('i3','Kapan pulang? Ibu kangen makan bareng kamu.')
 if(!s.ibu)aksi('Tebus obat Ibu',()=>{s.ibu=true;catat('Obat disusulkan',-45000);tampil()},45000)
 aksi('Pesan tiket pulang',()=>{s.pulang=true;lanjut('Tiket pulang',-65000)},65000)
 aksi('Tetap di Jakarta',()=>lanjut('Janji menelepon tiap Minggu'))
 }else{
 teks((s.pulang?'Ibu sudah menyiapkan kamar.':'Setiap Minggu, Ibu menunggu teleponmu.')+(s.ibu?' Obat sudah tersedia.':' Uang obat belum terkirim.')+(s.bon?' Bima masih menunggu pelunasan.':' Bima mengajakmu kerja lagi.'))
 if(!s.ibu)aksi('Kirim untuk obat',()=>{s.ibu=true;catat('Obat Ibu',-45000);tampil()},45000)
 }
 if(!s.lari&&!s.hasil){
 el('div','','sahabat')
 el('small','Bima  ♥ '+s.rel[0]+'　　 Yoga  ♥ '+s.rel[1]+'　　 Reza  ♥ '+s.rel[2])
 if(pilih==='utama'){aksi('Sprint daring · dua perangkat',()=>tampil('online'));aksi('Studio gerak · video',()=>tampil('studio'))}
 if(pilih==='utama')aksi('Duel dua pemain · satu layar',()=>tampil('adu'));if(pilih!=='utama')aksi('‹ Kembali',()=>tampil())
 if(pilih!=='buku')aksi('Catatan dan bon',()=>tampil('buku'))
 if(s.bab>=5&&pilih!=='usaha')aksi('Kelola warung',()=>tampil('usaha'))
 if(s.bab>=4)aksi('Lari 100 m · 32 detik',()=>tugas('lari',100,32))
 if(s.bab===0&&pilih==='utama')rekam('b0','Eh, lo masih di luar? Gue butuh bantuan nih, bentar aja.');if(s.bab!==2&&pilih==='utama')aksi('Kerja harian · 45 m dalam 30 detik · '+rp(30000+Math.min(5,s.shift||0)*5000),()=>tugas('lepas',45,30))
 }
 }
 b.onclick=()=>tampil();info()
 let cadang=0
 addEventListener('pagehide',()=>{if(s.lari)simpan(0)})
 return {p,tampil,refresh:info,tick(d,dt){if(!s.lari||p.open)return;if(langkah(s,d,dt)){simpan(0);tampil()}else if((cadang+=dt)>=3){cadang=0;simpan(0)}info()}}
}
