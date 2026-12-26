export const awalHari=()=>({menit:16*60+30,tenaga:82,lapar:80,jarak:0,arah:-2.32,hujan:false})
export function pulihkan(data){
 const h=awalHari()
 for(const [k,v] of Object.entries(h))if(typeof data?.[k]===typeof v&&(typeof v==='boolean'||Number.isFinite(data[k])))h[k]=data[k]
 h.lapar=Math.min(100,Math.max(0,h.lapar));h.tenaga=Math.min(100,Math.max(0,h.tenaga))
 h.menit=Math.max(0,h.menit);h.jarak=Math.max(0,h.jarak);h.arah=Math.max(-4.9,Math.min(4.9,h.arah))
 return h
}
export function jalan(h,dt,aktif,lari){
 const sprint=aktif&&lari&&h.tenaga>1&&h.lapar>5
 const v=sprint?5.25:aktif?(h.lapar<15?1.5:2.45):0
 h.menit+=dt*.85
 h.tenaga=Math.max(0,Math.min(100,h.tenaga+dt*(sprint?-3.6:aktif?.48:2.7)))
 h.lapar=Math.max(0,h.lapar-dt*(.08+v*.063))
 return v*(h.hujan?.9:1)
}
export const waktu=m=>[Math.floor(m/60)%24,Math.floor(m)%60].map(n=>String(n).padStart(2,'0')).join('.')
// Tombol yang ditekan dan dilepas di antara dua frame tetap memberi satu langkah kecil.
export function kendali(){
 const held=new Set(),pulse=new Map()
 return {
  ubah(k,down,now){
   if(down&&!held.has(k)){
    held.add(k)
    if(k!=='shift')pulse.set(k,now+155)
   }else if(!down)held.delete(k)
  },
  baca(k,now){return held.has(k)||(pulse.get(k)??-1)>now},
  reset(){held.clear();pulse.clear()}
 }
}
