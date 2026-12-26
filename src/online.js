// Satu koneksi WebRTC yang andal, tanpa akun. Jam pertandingan dikendalikan tuan rumah.
import {temanTab} from './lokal.js'
export function sprint(el,aksi){
 let peer,conn,timer,watch,closed=false,host=false,started=false,done=false,run=false
 let pos=[0,0],last=[-1,-1],times=[-999,-999]
 el('small','MELAWAI    /    DUEL DARING')
 el('h2','Sprint 60 meter')
 const msg=el('p','Buat ruang atau masukkan kode teman. PeerJS menghubungkan dua perangkat melalui internet. Hanya bagikan kode kepada teman. IP jaringan bisa terlihat oleh lawan.')
 const input=el('input','');input.placeholder='Kode ruang';input.maxLength=12;input.autocomplete='off'
 const create=aksi('Buat ruang',()=>open(true)), join=aksi('Gabung',()=>open(false))
 let local=false
 const mode=aksi('Pakai dua tab di perangkat ini',()=>{
 local=!local;mode.textContent=local?'Kembali ke mode internet':'Pakai dua tab di perangkat ini'
 msg.textContent=local?'Buka game di dua tab browser yang sama. Pilih mode dua tab di keduanya, lalu buat ruang di tab pertama dan gabung di tab kedua.':'Kode internet memakai PeerJS. IP bisa terlihat oleh lawan.'
 })
 const arena=el('section','','lintasan')
 arena.innerHTML='<div>Kamu <b>0 m</b><progress max="60" value="0"></progress></div><div>Teman <b>0 m</b><progress max="60" value="0"></progress></div>'
 const keys=['Kiri  ·  A','Kanan  ·  D'].map((label,i)=>aksi(label,()=>step(i)))
 const dialog=arena.closest('dialog')
 const end=()=>{if(closed)return;closed=true;clearInterval(timer);clearTimeout(watch);dialog.removeEventListener('keydown',key);conn?.close();peer?.destroy()}
 function fail(t){if(closed||done)return;msg.textContent=t+' Kembali lalu coba lagi.';end()}
 function key(e){if(!e.repeat&&e.target.tagName!=='INPUT'&&['a','d'].includes(e.key.toLowerCase()))step(e.key.toLowerCase()==='a'?0:1)}
 function step(i){if(!run||closed||done)return;if(host)move(0,i);else if(conn.open)conn.send({step:i})}
 function show(){
 const [a,b]=host?pos:[pos[1],pos[0]]
 ;[a,b].forEach((v,i)=>{arena.querySelectorAll('progress')[i].value=v;arena.querySelectorAll('b')[i].textContent=v+' m'})
 if(Math.max(a,b)>=60){done=true;run=false;msg.textContent=a>b?'Kamu menang!':'Temanmu lebih cepat.'}
 }
 function move(k,i){
 const t=performance.now()
 if(!run||done||![0,1].includes(i)||i===last[k]||t-times[k]<85)return
 times[k]=t;last[k]=i;pos[k]+=2;show();conn.send({pos})
 }
 function bind(c){
 if(conn){c.on('open',()=>c.close());return}
 conn=c;c.on('error',()=>fail('Koneksi terganggu.'));c.on('close',()=>fail('Teman keluar.'))
 c.on('data',d=>{
 if(closed||done||!d)return
 if(host)move(1,d.step)
 else if(d.start){run=true;msg.textContent='Lari! Tekan kiri dan kanan bergantian.'}
 else if(Array.isArray(d.pos)&&d.pos.length===2&&d.pos.every(x=>Number.isInteger(x)&&x>=0&&x<=60)){pos=d.pos;show()}
 })
 c.on('open',()=>{
 clearTimeout(watch);started=true;dialog.addEventListener('keydown',key)
 let n=3;msg.textContent='Bersiap… 3'
 timer=setInterval(()=>{if(--n>0)msg.textContent='Bersiap… '+n;else{clearInterval(timer);if(host){run=true;msg.textContent='Lari! Tekan kiri dan kanan bergantian.';c.send({start:true})}}},1000)
 })
 }
 async function open(isHost){
 host=isHost
 const code=host?Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join(''):input.value.trim().toLowerCase()
 if(!/^[a-f0-9]{8}$/.test(code)){msg.textContent='Masukkan delapan karakter kode ruang.';return}
 mode.remove();input.remove();create.remove();join.remove();msg.textContent='Menghubungkan…'
 watch=setTimeout(()=>fail('Jaringan atau ruang tidak tersedia.'),20000)
 try{
 if(local){
 if(host){msg.textContent='Kode dua tab   '+code.toUpperCase()+'   ·   Menunggu teman…';clearTimeout(watch);watch=setTimeout(()=>fail('Ruang kedaluwarsa.'),180000)}
 bind(temanTab(code,host));return
 }
 await import('../vendor/peer.js');if(closed)return
 const id='rantau-melawai-'+code
 peer=new window.Peer(host?id:undefined,{secure:true})
 peer.on('error',()=>{if(!started)fail('Tidak dapat membuka ruang.')})
 if(host)peer.on('connection',bind)
 peer.on('open',()=>{if(host){clearTimeout(watch);msg.textContent='Kode ruang   '+code.toUpperCase()+'   ·   Menunggu teman…';watch=setTimeout(()=>fail('Ruang kedaluwarsa.'),180000)}else bind(peer.connect(id,{reliable:true}))})
 }catch{fail('WebRTC tidak tersedia.')}
 }
 return end
}
