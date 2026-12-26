// Membuat ulang model jarak menengah dan jauh (LOD 1 dan 2) di data/orang.bin dari model paling rinci (LOD 0).
// Tiap bagian (kulit, baju, celana, rambut, ...) disederhanakan sendiri-sendiri supaya tidak ada bagian yang hilang.
// node lod.mjs masuk.bin keluar.bin   (butuh paket npm meshoptimizer)
import fs from 'fs';import zlib from 'zlib';import {createRequire} from 'module';import {pathToFileURL} from 'url';
const rq=createRequire(process.cwd()+'/'),{MeshoptSimplifier:M}=await import(pathToFileURL(rq.resolve('meshoptimizer')));await M.ready;
let b=fs.readFileSync(process.argv[2]);if(b[0]===31)b=zlib.gunzipSync(b);const n=b.readUInt32LE(0),H=JSON.parse(b.subarray(4,4+n)),D=b.subarray(4+n);
// segitiga sasaran per bagian: [LOD1, LOD2]; angka < 1 berarti nisbah terhadap LOD0
const S={0:[.42,900],1:[.5,560],2:[.55,420],3:[.7,680],4:[.46,330],6:[.48,90],7:[.45,190],8:[.48,110],9:[.48,110],11:[.48,150],12:[.6,24],13:[.6,40],14:[.4,0],15:[.5,40]};
const out=[];let pos=0;const taruh=u=>{const p=pos;out.push(u);pos+=u.length;const s=(4-pos%4)%4;if(s){out.push(Buffer.alloc(s));pos+=s}return p};
for(const h of H){const c=(C,o,k)=>new C(Uint8Array.from(D.subarray(o,o+h.v*k*C.BYTES_PER_ELEMENT)).buffer),P=c(Int16Array,h.P,4),N=c(Int8Array,h.N,4),U=c(Uint16Array,h.U,2),J=c(Uint8Array,h.J,4),[a0,c0]=h.L[0],I0=new Uint16Array(Uint8Array.from(D.subarray(a0,a0+c0*2)).buffer);
 const pf=new Float32Array(h.v*3),at=new Float32Array(h.v*5);for(let i=0;i<h.v;i++){for(let k=0;k<3;k++){pf[i*3+k]=P[i*4+k]/16000;at[i*5+k]=N[i*4+k]/127}at[i*5+3]=U[i*2]/65535;at[i*5+4]=U[i*2+1]/65535}
 const G={};for(let i=0;i<c0;i+=3){const t=J[I0[i]*4+3];(G[t]=G[t]||[]).push(I0[i],I0[i+1],I0[i+2])}
 const L=[I0],ket=[];for(const l of[0,1]){const R=[],q={};for(const t in G){const I=new Uint32Array(G[t]),s=S[t][l],m=I.length/3,T=Math.min(m,Math.round(s<1?m*s:s));if(!T)continue;let r;if(+t===3){ // rambut berupa lembaran: buang lembar terdalam, jangan ditipiskan merata
    [r]=M.simplifyWithAttributes(I,pf,3,at,5,[.2,.2,.2,1.5,1.5],null,T*3,l?.25:.06,['Prune'].slice(0,0));if(r.length>T*4.2)[r]=M.simplify(I,pf,3,T*3,.4)}
   else{[r]=M.simplifyWithAttributes(I,pf,3,at,5,[.35,.35,.35,.6,.6],null,T*3,l?.09:.03,l?[]:['LockBorder']);if(r.length>T*3*1.35)[r]=M.simplify(I,pf,3,T*3,.2)}
   q[t]=r.length/3;R.push(...r)}L.push(Uint16Array.from(R));ket.push(R.length/3+' '+JSON.stringify(q))}
 console.log(h.n,...ket.map(x=>'\n  '+x));
 const o={};for(const [k,A] of[['P',P],['N',N],['U',U],['J',J]])o[k]=taruh(Buffer.from(A.buffer));h.L=L.map(I=>[taruh(Buffer.from(I.buffer,I.byteOffset,I.byteLength)),I.length]);Object.assign(h,o)}
let hd=Buffer.from(JSON.stringify(H));const s=(4-(hd.length)%4)%4;hd=Buffer.concat([hd,Buffer.alloc(s,32)]);const p=Buffer.alloc(4);p.writeUInt32LE(hd.length);const z=zlib.gzipSync(Buffer.concat([p,hd,...out]),{level:9});fs.writeFileSync(process.argv[3],z);console.log(z.length);
