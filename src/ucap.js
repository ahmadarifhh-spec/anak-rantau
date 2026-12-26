// Suara orang: rekaman per kalimat di folder suara/, diambil sepotong-sepotong saat dibutuhkan. Dibuat dengan tools/suara.
import * as SU from './suara.js';
import { OP } from './orang.js';
const {max,min,random,hypot,round,sin,atan2}=Math,pk=a=>a[random()*a.length|0];
const WANITA=/\b(Bu|Ibu|Mak|Mamak|Amak|Ebok|Omak|Oma|Nenek|Mbak|Uni|Kak Tiur|Mpok|Neng|Teh|Ratna|Mirna|Lan|Sri|Nita|Penjual gorengan|perempuan|wanita|istri)\b/i, TUA=/\b(Pak|Bu|Ibu|Oma|Nenek|Kakek|Koh|Mang|Mak|Mamak|Amak|Ebok|Omak)\b/;
// kenangan yang terdengar saat pemain bengong; {m} = panggilan untuk Ibu
const KENANGAN={
  biasa:['Kalau capek, duduk dulu, Nak. Dunia tidak lari ke mana-mana.','Dulu kamu takut gelap. {m} nyalakan lampu dapur sampai kamu tidur.','Jangan lupa makan, ya. {m} tahu kamu suka lupa.','{m} masih simpan sepatu kecilmu. Yang merah itu.','Setiap sore {m} masih lihat ke pagar.'],
  sedih:['Menangis saja, Nak. {m} tidak akan bilang siapa-siapa.','Kamu tidak harus kuat setiap hari.','Pulang bukan berarti kalah. Ingat itu.','{m} bangga. Bukan karena kamu berhasil. Karena kamu tetap berjalan.'],
  malam:['Sudah malam. Selimutnya ditarik sampai leher, ya.','{m} belum tidur. {m} sedang mendoakan kamu.','Bulan di sana sama dengan bulan di sini, Nak.'],
  hujan:['Hujan begini kamu dulu lari ke halaman, dan {m} pura-pura marah.','Jangan hujan-hujanan. Nanti siapa yang menjagamu di sana?'] };
const kal=t=>t.split(/(?<=[.?!…])\s+(?=\S)/), kunci=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(), sandi=s=>{let h=2166136261;for(const c of new TextEncoder().encode(s))h=Math.imul(h^c,16777619)>>>0;return h.toString(36)};
const SAHUT={biasa:['Hmm.','Oh, gitu.','Iya, iya.','Oke.','Gimana ya.'],senang:['Haha, bisa aja.','Nah, itu dia.','Wah, masa?'],sedih:['Ya ampun.','Aduh.'],marah:['Heh!','Ih, apaan sih!']};
const AKAR=new URL('../suara/',import.meta.url).href;
export class Ucap{
  constructor(c,DR){ this.c=c;this.DR=DR;this.I=null;this.B=new Map;this.Q=[];this.kini=null;this.sm=0;this.sd=0;this.di=0;this.mimpi=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)this.diam()}) }
  get nyala(){ return this.c.DT.ucap!==0&&SU.nyala&&!(this.c.G.uji&&!this.c.G.ujiSuara) }
  get bicara(){ return !!this.kini||this.Q.length>0 }
  // daftar rekaman: {suara:{sandi:[berkas,awal,panjang]}}
  async mulai(){ if(this.I||this.mu)return this.mu;return this.mu=fetch(AKAR+'indeks.json').then(r=>r.ok?r.json():null).then(j=>{this.I=j}).catch(()=>{}) }
  // watak suara dari penampilan tokoh; nilainya tetap untuk orang yang sama
  watak(h){ const {c,DR}=this,S=DR.S; if(h===c.P){const w=S.sapa==='Mbak'||S.sapa!=='Bang'&&['cewek','hijab','ibu'].includes(S.g.t),u=DR.NS?.umur||24;return{w,n:.3,aku:1,tua:u>=50}} if(h.wt)return h.wt; const g=h.g||{},o=g.o||0,w=['cewek','hijab','ibu'].includes(g.t);return h.wt={w,ibu:!!h.ibu,anak:!!(o&OP.anak)||g.sk===0,tua:!!(o&OP.uban)||g.t==='kakek'||!!h.ibu,n:((g.w?.[1]||7)*31+(g.w?.[0]||3)*17+round((g.s||1)*1000))%97/97} }
  dariNama(k){ const mk=this.DR.PG_.mak,ibu=k===mk||k.startsWith(mk+' •')||k==='Telepon dari rumah';return{w:ibu||WANITA.test(k),ibu,tua:TUA.test(k)||ibu,n:[...String(k)].reduce((a,q)=>a+q.charCodeAt(0),0)%97/97} }
  // dua pria, dua wanita, dan Ibu; laju putar membuat tiap orang sedikit berbeda
  suara(k){ if(k.ibu)return['ib'];const a=k.w||k.anak?['wa','wb']:['pa','pb'];return k.tua||k.n>.52?[a[1],a[0]]:a }
  laju(k,emo){const dasar=k.ibu?1:k.anak?1.045:k.tua?.987:1+((k.n??.5)-.5)*.028;return dasar*(emo==='marah'?1.015:emo==='sedih'||emo==='capek'?.985:1) }
  bersih(t){ return String(t).replace(/["“”]/g,'').replace(/^\W*\.\.\./,'').replace(/\s+/g,' ').trim() }
  // kalimat yang punya rekaman; yang berisi nama atau angka cukup dibaca di layar
  cari(t,k){ if(!this.I)return[];const V=this.suara(k),kl=kal(t);for(const v of V){const T=this.I[v];if(!T)continue;const A=[];for(const s of kl){const q=kunci(s),e=T[sandi(q)]||/\b(mbak|kak)\b/.test(q)&&T[sandi(q.replace(/\bmbak\b/g,'kak'))];if(e)A.push([v,...e,s])}if(A.length===kl.length)return A}return[] }
  ambil([v,b,a,n]){ const id=v+b+'.'+a,B=this.B;if(B.has(id)){const p=B.get(id);B.delete(id);B.set(id,p);return p} const p=fetch(`${AKAR}${v}${b}.mp3`,{headers:{Range:`bytes=${a}-${a+n-1}`}}).then(async r=>{if(!r.ok)throw 0;const d=await r.arrayBuffer();return SU.urai(r.status===206?d:d.slice(a,a+n))});p.catch(()=>B.delete(id));B.set(id,p);if(B.size>70)B.delete(B.keys().next().value);return p }
  // pr: 2 percakapan utama, 1 adegan, 0 celetukan sekitar
  ucap(t,k,{pr=1,vol=1,pan=0,emo,ganti,ruang=0}={}){ if(!this.nyala)return;t=this.bersih(t);if(t.length<2)return; if(pr===0&&(this.bicara||this.sm>0))return; let A=this.cari(t,k);if(!A.length)return; if(this.terakhir===t&&performance.now()-this.saat<(pr?1600:14000))return;this.terakhir=t;this.saat=performance.now(); if(ganti||this.kini&&this.kini.pr<pr)this.diam();this.Q=this.Q.filter(q=>q.pr>=pr);if(this.Q.length>2)this.Q.shift();A.forEach(a=>this.ambil(a).catch(()=>{}));this.Q.push({A,k,pr,vol,pan,emo,ruang});if(pr===0)this.sm=4+random()*4;this.lanjut() }
  async lanjut(){ if(this.kini||!this.Q.length)return;const q=this.kini=this.Q.shift(),lj=this.laju(q.k,q.emo);SU.redam(q.pr?1:.35); for(const a of q.A){ if(this.kini!==q)return;let b=null;try{b=await Promise.race([this.ambil(a),new Promise((_,x)=>setTimeout(x,4000))])}catch{} if(this.kini!==q)return;if(!b||this.kini!==q||!this.nyala)break; q.s=SU.putarOrang(b,{laju:lj*(1+(random()-.5)*.014),vol:q.vol,pan:q.pan,ruang:q.ruang,telepon:q.k.ibu&&SU.tersambung()});if(this.catat)this.catat.push([a[0],a[4],+lj.toFixed(3),+q.vol.toFixed(2),SU.tersambung()?'telepon':q.ruang?'kenangan':'']);await new Promise(r=>{q.r=r;setTimeout(r,(b.duration/lj+(q.k.ibu?.19:.08)+(a[4]?.endsWith('?')?.085:0))*1000)});if(this.kini!==q)return } this.kini=null;if(!this.Q.length)SU.redam(0);this.lanjut() }
  diam(){ const q=this.kini;this.Q=[];this.kini=null;if(q){q.s?.();q.r?.()}SU.redam(0) }
  // menunggu sampai kalimat selesai, paling lama batas
  async selesai(batas=9000){ const t0=performance.now();while(this.bicara&&performance.now()-t0<batas)await this.DR.tunggu(90) }
  // balon kata di dunia
  dunia(h,t){ const {c,DR}=this,{P}=c;if(h.x===undefined||!h.g&&h!==P)return;const d=h===P?0:hypot(h.x-P.x,h.z-P.z);if(d>13)return;const utama=h===P||h.ibu||h.utama||h.staf||h.tet||h.diajak>0||DR.sibuk||DR.KG.aktif||!!h.musuh;this.ucap(t,this.watak(h),{pr:utama?1:0,vol:max(.2,1-d/15),pan:d<1.2?0:max(-.7,min(.7,-sin(atan2(h.x-P.x,h.z-P.z)-c.C.yaw)*.8)),emo:h.musuh||h.lg?'marah':h.emo}) }
  // lembar cerita: hanya kalimat dalam tanda kutip yang diucapkan
  lembar(k,j,t){ const A=[];for(const s of[j,...[].concat(t||[])])for(const m of String(s||'').matchAll(/"([^"]{2,240})"/g))A.push(m[1]);if(!A.length)return;const w=this.dariNama(String(k||''));this.diam();for(const s of A.slice(0,3))this.ucap(s,w,{pr:2}) }
  pilih(s){ const m=/^"([^"]{2,160})"/.exec(String(s||''));this.diam();if(m)this.ucap(m[1],this.watak(this.c.P),{pr:2}) }
  // suara hati: hanya kalimat Ibu yang terdengar, sisanya cukup dibaca
  hati(t){ const {DR}=this,i=t.indexOf(': "'),nm=i>0?t.slice(0,i):'';if(nm&&(nm===DR.PG_.mak||nm==='Ibu')){this.ucap(t.slice(i+2),{w:1,ibu:1,tua:1,n:.5},{pr:2,ruang:this.mimpi>0?1:0,emo:DR.R.r.hati<32?'sedih':null})} }
  // bengong: tidak bergerak, tidak bicara. Yang datang adalah suara Ibu.
  tick(dt){ this.sm=max(0,this.sm-dt);const {c,DR}=this,{P,D}=c,[ix,iy]=c.masukan(),sibuk=ix||iy||c.jeda()||P.kend||P.cari>0||DR.CK.h||DR.LK.buka||DR.LG.tempur||DR.KG.aktif||DR.sibuk&&!DR.K.aktif||DR.KS.a||DR.TG.a||DR.film; if(sibuk){this.di=0;if(this.mimpi>0)this.mimpi=min(this.mimpi,.6)}else this.di+=dt; if(this.mimpi>0)this.mimpi-=dt; this.sd-=dt;if(this.di>20&&this.sd<0&&this.nyalaCerita){this.kenang()} }
  get nyalaCerita(){ return !!this.DR.S.nasib&&!(this.c.G.uji&&!this.c.G.ujiSuara) }
  async kenang(){ const {c,DR}=this,{D}=c,R=DR.R.r,A=R.hati<38?KENANGAN.sedih:(D.hujan||0)>.3?KENANGAN.hujan:D.jam>=20||D.jam<4.5?KENANGAN.malam:KENANGAN.biasa;this.sd=75+random()*60;this.di=0;this.mimpi=11;let t=pk(A);if(t===this.kl)t=pk(A);this.kl=t;t=t.replace(/\{m\}/g,DR.PG_.mak);if(this.nyala)SU.senandungIbu();await DR.tunggu(this.nyala?3600:300);if(this.mimpi<=0)return;DR.batin(`${DR.PG_.mak}: "${t}"`);DR.R.beri({hati:3,sabar:2}) }
}
