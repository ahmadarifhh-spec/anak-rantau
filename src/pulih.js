// Jalan keluar jika mesin grafis atau data kota tidak tersedia.
export const ringan=new URL(location.href).searchParams.get('mode')==='ringan'
export function pulih(teks){
 if(document.getElementById('pulihGame'))return
 document.exitPointerLock?.()
 const p=document.createElement('dialog')
 p.id='pulihGame'
 p.innerHTML='<small>ANAK RANTAU　 /　 PEMULIHAN</small><h2>Permainan terhenti</h2><p></p><button>Coba lagi</button><button>Buka mode ringan</button>'
 p.querySelector('p').textContent=teks
 const [again,lite]=p.querySelectorAll('button')
 again.onclick=()=>location.reload()
 lite.onclick=()=>{const u=new URL(location.href);u.searchParams.set('mode','ringan');location.assign(u)}
 lite.hidden=ringan
 p.oncancel=e=>e.preventDefault()
 document.body.append(p);p.showModal()
}
export function mulai(){
 const c=document.getElementById('c')
 let gpu
 try{if(!ringan)gpu=c.getContext('webgl2',{powerPreference:'high-performance',alpha:true})}catch{}
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();pulih('Koneksi grafis terputus. Tutup aplikasi berat atau lanjutkan di mode ringan dengan simpanan terpisah.')})
 window.gagalMuat=pulih
 const timer=setTimeout(()=>{if(document.getElementById('mulai')?.disabled&&!document.getElementById('mulai')?.dataset.start)pulih('Pemuatan terlalu lama. Periksa jaringan atau pilih mode ringan.')},60000)
 ;(gpu?import('./main.js'):import('./ringan.js')).catch(e=>{clearTimeout(timer);console.error(e);pulih('Komponen permainan gagal dimuat. Periksa jaringan dan muat ulang.')})
}
