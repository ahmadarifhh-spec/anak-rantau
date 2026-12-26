// Mode jalan tanpa WebGL. Proyeksi bidang toko menurut jarak, diurutkan dari jauh.
import * as SU from './suara.js'
import {kendali,pulihkan,jalan as kecepatan,waktu} from './harian.js'
import {pasangKawan} from './kawan.js';
const $=s=>document.getElementById(s),key=kendali(),im=n=>{const a=new Image;a.src='aset/'+n+'.webp';return a};
const armada=im('armada'),sprites=document.createElement('canvas');
armada.onload=()=>{
 const W=sprites.width=armada.naturalWidth,H=sprites.height=armada.naturalHeight;
 const ctx=sprites.getContext('2d');ctx.drawImage(armada,0,0);
 const image=ctx.getImageData(0,0,W,H),b=image.data;
 for(let i=0;i<b.length;i+=4){
 const delta=b[i+1]-Math.max(b[i],b[i+2]);
 if(delta>18){b[i+3]=Math.max(0,255-3*(delta-18));b[i+1]=Math.max(b[i],b[i+2])}
 }
 ctx.putImageData(image,0,0);sprites.ready=true
}
const warga=im('warga'),kios=im('kios'),toko=im('etalase'),jalan=im('permukaan'),sky=im('cakrawala');
$('turFilm').hidden=true;$('muat').style.display='none';$('tautan').style.display='none';$('km').textContent='0';
$('usia').textContent='WebGL 2 tidak aktif. Mode ringan mencakup jalan Melawai, warung, dan misi Kabar Rumah. Buka dengan akselerasi grafis untuk dunia 3D dan misi lengkap.';
$('mulai').textContent='Jelajah ringan';$('mulai').disabled=false;
$('mulai').onclick=()=>{SU.mulai();
 document.body.innerHTML='<canvas id="jalur"></canvas><div id="jelajah"><div><small>ANAK RANTAU　/　MODE RINGAN</small><b>Melawai　<span id="meter"></span></b></div><button id="volumeLite" aria-label="Suara">SFX</button><button id="cuacaLite">Hujan</button><button id="kembali">Keluar</button></div><div id="statusLite"></div><div id="kemudi"><button data-ar="a">←</button><button data-ar="d">→</button><button id="lariLite" aria-pressed="false">Lari</button><button data-ar="s">↓</button><button data-ar="w">↑</button></div>';
 const c=$('jalur'),g=c.getContext('2d',{alpha:false});let w,h,f,y0,X=-2.32,Z=0,wet=false,t=0,last=0;
 const id='rantau-jalan-v2';let data={uang:100000},pause=false,prev=Z
 try{data=JSON.parse(localStorage.getItem(id))||data}catch{}
 if(!data||typeof data!=='object'||Array.isArray(data))data={uang:100000}
 if(!Number.isFinite(data.uang))data.uang=100000
 const vol=$('volumeLite')
 function volume(){SU.saklar(!data.bisu);vol.textContent=data.bisu?'Bisu':'SFX';vol.setAttribute('aria-pressed',String(!data.bisu))}
 volume();vol.onclick=()=>{data.bisu=!data.bisu;volume();save()}
 const hri=data.harian=pulihkan(data.harian)
 X=hri.arah;Z=prev=hri.jarak;wet=hri.hujan
 let sprint=false,saveTime=0,speed=0,stride=0
 function save(n=0){data.uang+=n;Object.assign(hri,{arah:X,jarak:Z,hujan:wet});try{localStorage.setItem(id,JSON.stringify(data))}catch{}}
 addEventListener('pagehide',()=>save())
 document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){onblur();save()}})
 $('lariLite').onclick=()=>{sprint=!sprint;$('lariLite').textContent=sprint?'Jalan':'Lari';$('lariLite').setAttribute('aria-pressed',String(sprint))}
 $('cuacaLite').textContent=wet?'Cerah':'Hujan'
 const kawan=pasangKawan({state:data,saldo:()=>data.uang,simpan:save,harian:()=>hri,isi:(n,h)=>{hri.lapar=Math.min(100,hri.lapar+n);hri.tenaga=Math.min(100,hri.tenaga+h)},istirahat:on=>{pause=on;speed=0;key.reset();last=performance.now()},suara:()=>!data.bisu,ringan:true})
 let kualitas=1,ukur=0,lambat=0; function resize(){let k=Math.min(1.4,devicePixelRatio,1440/innerWidth)*kualitas;w=c.width=Math.floor(innerWidth*k);h=c.height=Math.floor(innerHeight*k);f=Math.min(h*.94,w*1.12);y0=h*.465}
 resize();addEventListener('resize',resize);
 $('kembali').onclick=()=>location.reload();$('cuacaLite').onclick=()=>{wet=!wet;save();$('cuacaLite').textContent=wet?'Cerah':'Hujan'}
 function input(k,down){
  if(pause||document.hidden)return
  const now=performance.now()
  update(now)
  key.ubah(k,down,now)
 }
 onkeydown=e=>{if(!e.repeat&&!e.isComposing&&['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(e.key.toLowerCase())){e.preventDefault();input(e.key.toLowerCase(),true)}}
 onkeyup=e=>input(e.key.toLowerCase(),false)
 onblur=()=>{speed=0;key.reset();last=performance.now()}
 for(const b of document.querySelectorAll('[data-ar]')){
 let ptr=null
 b.onpointerdown=e=>{if(ptr!==null)return;e.preventDefault();ptr=e.pointerId;input(b.dataset.ar,true);try{b.setPointerCapture(ptr)}catch{}}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{if(e.pointerId===ptr){ptr=null;input(b.dataset.ar,false)}}
 b.onclick=e=>{if(!e.detail&&e.pointerType===undefined){input(b.dataset.ar,true);input(b.dataset.ar,false)}}
 }
 const signs=['TOKO MAKMUR','KOPI SELA','NASI UDUK','BENGKEL','SEMBAKO','KEDAI 88','SOTO BETAWI','LAUNDRY'];
 function fill(color,x,y,a,b){g.fillStyle=color;g.fillRect(x,y,a,b)}
 function quad(color,x,z,y,Y,d){
 let a=f/z,b=f/(z+d),q=x-X;
 g.beginPath();g.moveTo(w/2+q*a,y0+y*a);g.lineTo(w/2+q*b,y0+y*b);g.lineTo(w/2+q*b,y0+Y*b);g.lineTo(w/2+q*a,y0+Y*a);g.closePath();g.fillStyle=color;g.fill()
 }
 function toko3(s,z,i){
 let x=5.9*s-X,b=f/(z+5),a=f/z;
 if(Math.abs(x)*b>w*.53)return;
 i=(i+(s>0?2:0)+8000)%8;
 let H=[6,9,5,6,10,8,5,5][i]
 quad(['#af8770','#655861','#d0956b','#847975'][i%4],s*5.9,z,1.6-H,1.6,5.03);
 let n=Math.max(2,Math.min(180,Math.ceil(Math.abs(x)*(a-b)/3)));
 let id=i%4,etal=i<4&&kios.naturalWidth?kios:toko,sw=etal.width/2,sh=etal.height/2
 for(let j=0;j<n;j++){
 let r=f/(z+5*j/n),u=f/(z+5*(j+1)/n),l=w/2+Math.min(x*r,x*u),dw=Math.abs(x*(r-u))+1;
 if(l>w||l+dw<0)continue
 if(sw&&etal.naturalWidth)g.drawImage(etal,(id%2+(s<0?j:n-1-j)/n)*sw,Math.floor(id/2)*sh,sw/n,sh,l,y0-1.9*r,dw,3.5*r)
 }
 quad(s>0?'#281c342a':'#25183459',s*5.9,z,-1.9,1.6,5.01)
 for(let j=0;j<3;j++){
 let zz=z+.24+j*1.58;quad('#302f38',s*5.88,zz,-3.86,-2.44,1.16);quad((i+j)%3?'#5b6670':'#ffd39c',s*5.87,zz+.05,-3.77,-2.57,1.04)
 }
 quad(['#307a70','#34212a','#be4727','#284554'][id],s*5.68,z,-2.34,-1.64,5);
 quad('#20172d88',s*5.68,z,-1.64,-1.5,5);
 let l=w/2+(5.93*s-X)*a;if(a<6||l<0||l>w)return;
 g.save();g.translate(l,y0-1.84*a);g.scale(a*s,a);fill('#181d25',-1.72,-.44,1.77,.065);fill(['#007c72','#422a31','#ba4928','#285066'][id],-1.91,-.38,1.85,.62);fill('#fada93',-1.91,.2,1.85,.036);g.translate(-.99,-.08);g.scale(s,1);g.fillStyle='#fff3cd';g.textAlign='center';g.font='bold 18px sans-serif';g.scale(.012,.012);g.fillText(signs[i],0,6,137);g.restore()
 }
 function car(x,z,idx,away){
 const a=f/z,l=w/2+(x-X)*a;if(l< -2*a||l>w+2*a)return;
 g.save();g.translate(l,y0+1.6*a);g.scale(a,a);
 if(sprites.ready){
 const r=idx%4>1?1:0,b=away?0:1,W=sprites.width/2,H=sprites.height/2;
 g.beginPath();g.ellipse(0,-.02,1.17,.155,0,0,2*Math.PI);g.fillStyle='#16122498';g.fill();
 g.save();g.scale(1,-.67);g.globalAlpha=wet?.32:.088;g.drawImage(sprites,r*W,b*H,W,H,-1.12,-1.7,2.24,1.8);
 for(const side of [-1,1]){
 g.save();g.translate(side*.72,-.49);g.globalCompositeOperation='screen'
 const halo=g.createRadialGradient(0,0,.01,0,0,.54)
 halo.addColorStop(0,away?'#ff1905ea':'#fffbc9ed');halo.addColorStop(.32,away?'#ff30145d':'#ffcd734c');halo.addColorStop(1,'#ff823500');fill(halo,-.55,-.55,1.1,1.1)
 if(wet){const glow=g.createLinearGradient(0,.5,0,3.8);glow.addColorStop(0,away?'#ff330368':'#ffe29878');glow.addColorStop(1,'#ff521000');for(let j=0;j<30;j++){let len=.12+.15*Math.sin(35*j+t*4);fill(glow,-len,.53+.108*j,len*2,.075)}}
 g.restore()
 }g.restore();
 g.drawImage(sprites,r*W,b*H,W,H,-1.12,-1.7,2.24,1.8);
 for(const side of [-1,1]){
 g.save();g.translate(side*.72,-.49);g.globalCompositeOperation='screen'
 const halo=g.createRadialGradient(0,0,.01,0,0,.54)
 halo.addColorStop(0,away?'#ff1905ea':'#fffbc9ed');halo.addColorStop(.32,away?'#ff30145d':'#ffcd734c');halo.addColorStop(1,'#ff823500');fill(halo,-.55,-.55,1.1,1.1)
 if(wet){const glow=g.createLinearGradient(0,.5,0,3.8);glow.addColorStop(0,away?'#ff330368':'#ffe29878');glow.addColorStop(1,'#ff521000');for(let j=0;j<30;j++){let len=.12+.15*Math.sin(35*j+t*4);fill(glow,-len,.53+.108*j,len*2,.075)}}
 g.restore()
 }
 g.restore();return
 }
 const cat=['#434452','#9f4330','#c6b8a4','#2b6380'][idx%4];
 const body=(color,x,y,b,h,r)=>{g.beginPath();g.roundRect(x,y,b,h,r);g.fillStyle=color;g.fill()}
 body('#151522a6',-1.17,-.12,2.34,.18,.08);for(let s of [-1,1])body('#17141e',s*.75-.13,-.62,.26,.62,.06)
 body(cat,-.79,-1.58,1.58,1.12,.33);body('#222832',-.7,-1.49,1.4,.67,.21);body('#735b60',-.64,-1.44,1.28,.19,.09);body(cat,-.99,-.99,1.98,.78,.17);
 fill('#26242b',-.9,-.48,1.8,.15);fill('#151620',-.42,-.75,.84,.33);fill('#d7cdb7',-.26,-.53,.52,.135)
 for(let s of [-1,1]){
 let light=away?'#ff3939':'#ffebaf';
 g.shadowColor=light;g.shadowBlur=9;body(light,s*.68-.21,-.83,.42,.15,.049);g.shadowBlur=0;
 let q=g.createLinearGradient(0,0,0,2.6);q.addColorStop(0,light+(wet?'99':'52'));q.addColorStop(1,light+'00');fill(q,s*.68-.127,.02,.254,2.6)}
 g.restore()
 }
 function update(ms){
 if(!last||pause||document.hidden){last=ms;return}
 if(ms<=last)return
 last=Math.max(last,ms-500)
 while(last<ms&&!pause){
 const dt=Math.min(1/60,(ms-last)/1000),now=last
 last=Math.min(ms,last+dt*1000);t+=dt
 const move=(a,b)=>Number(key.baca(a,now)||key.baca(b,now))
 X=Math.max(-4.9,Math.min(4.9,X+dt*3.2*(move('d','arrowright')-move('a','arrowleft'))));const dir=move('w','arrowup')-move('s','arrowdown')
 const v=kecepatan(hri,dt,dir!==0&&(dir>0||Z>0),sprint||key.baca("shift",now))
 speed+=(v*dir-speed)*(1-Math.exp(-dt*13));Z=Math.max(0,Z+dt*speed)
 const pijak=Math.floor(stride/.96);stride+=Math.abs(Z-prev);if(Math.floor(stride/.96)>pijak)SU.langkah(Math.abs(speed)>3);y0=h*.465+Math.sin(stride*7)*Math.min(1,Math.abs(speed)/3)*h*.004
 if((saveTime+=dt)>5){save();saveTime=0}
 kawan.tick(Math.abs(Z-prev),dt);prev=Z
 }
 }
 let renderT=0
 function frame(ms){
 const elapsed=renderT?ms-renderT:0;renderT=ms
 SU.lingkungan({hujan:wet?1:0,jam:hri.menit/60%24,diam:pause,ramai:7})
 if(pause||document.hidden){last=performance.now();requestAnimationFrame(frame);return}
 if(++ukur<=20&&elapsed>55)lambat++
 if(ukur===20){if(lambat>=12&&kualitas>.7){kualitas*=.82;resize()}ukur=lambat=0}
 const sebelum=t
 update(performance.now())
 const dt=t-sebelum
 const bar=waktu(hri.menit)+' WIB　 ·　Kenyang '+Math.round(hri.lapar)+'%　 ·　Tenaga '+Math.round(hri.tenaga)+'%'
 if($('statusLite').textContent!==bar)$('statusLite').textContent=bar
 const label=(Z<10?Z.toFixed(1).replace('.',','):Math.floor(Z))+' m'
 if($('meter').textContent!==label)$('meter').textContent=label
 fill('#eeb292',0,0,w,h);let bg=Math.max(w,h*1.3);if(sky.naturalWidth)g.drawImage(sky,(w-bg)*.5-X*3,y0-bg*.39,bg,bg*.5625);
 const grad=g.createLinearGradient(0,y0,0,h);grad.addColorStop(0,'#a68c81');grad.addColorStop(1,'#32313c');fill(grad,0,y0,w,h);
 if(jalan.naturalWidth){g.globalAlpha=.39;for(let y=Math.floor(y0+3);y<h;y+=2){let u=(y-y0)/1.6,z=f/u,step=u*5.5; if(step<50)continue;let at=(w/2-X*u)%step;for(let x=at-step;x<w;x+=step)g.drawImage(jalan,0,((z+Z)%5.5)/5.5*(jalan.height/2-4),jalan.width/2,3,x,y,step+.8,2)}g.globalAlpha=1}
 for(let s of [-1,1]){
 g.beginPath();g.moveTo(w/2,y0);g.lineTo(w/2+(4.13*s-X)*(h-y0)/1.6,h);g.lineTo(w/2+(12*s-X)*(h-y0)/1.6,h);g.fillStyle='#94847c';g.fill()
 for(let j=1;j<=28;j++){
 const a=f/(j*1.2-Z%1.2+.1)
 g.strokeStyle='#241c293e';g.lineWidth=Math.min(3,.012*a);g.beginPath();g.moveTo(w/2+(4.13*s-X)*a,y0+1.46*a);g.lineTo(w/2+(5.9*s-X)*a,y0+1.46*a);g.stroke()
 }
 }
 const cars=Array.from({length:9},(_,i)=>({z:((i*11.8+(i%2?1:-1)*t*6-Z)%106+106)%106,i})).sort((a,b)=>b.z-a.z);
 if(Math.floor(t*8)!==Math.floor((t-dt)*8)){
 const dekat=cars.filter(a=>a.z<33).map(a=>{const dx=(a.i%2?-1.92:1.92)-X;return {id:a.i+1,j:a.i%3?'mpv':'matic',d:Math.hypot(dx,a.z),v:6,vr:(a.i%2?6:-6)-speed,pan:dx/(Math.abs(dx)+a.z*.2+1)}})
 SU.lalin(dekat.reverse())
 }
 for(let i=19;i>=0;i--){
 let z=i*5-Z%5,zz=Math.max(.22,z),n=i+Math.floor(Z/5)
 if(z>0){
 let a=f/z,b=f/(z+2.8);
 g.fillStyle='#ead5abce';g.beginPath();for(let [e,r] of [[-.064,a],[.064,a],[.064,b],[-.064,b]])g.lineTo(w/2+(e-X)*r,y0+r*1.6);g.fill()
 }
 for(let s of [-1,1]){
 toko3(s,Math.max(.5,z),n)
 for(let j=0;j<5;j++){let b=z+j;if(b>.15)quad(j%2?'#393640':'#e6d8bf',4.12*s,b,1.6,1.46,1.01)}
 if(n%3===0&&z>1){
 let a=f/z,l=w/2+(4.47*s-X)*a;
 fill('#282632',l,y0-4.8*a,.085*a,a*6.32);fill('#24232c',Math.min(l,l-s*a),y0-4.8*a,1.06*a,.07*a);
 g.shadowColor='#ffb859';g.shadowBlur=15;fill('#fff7cc',l-s*a-.19*a,y0-4.72*a,.44*a,.08*a);g.shadowBlur=0
 g.strokeStyle='#26202a';g.lineWidth=Math.max(.7,a*.013);
 for(let j=0;j<3;j++){g.beginPath();g.moveTo(l,y0-(4.48-j*.19)*a);g.quadraticCurveTo(w/2+(4.47*s-X)*f/(z+6),y0-(3.2-j*.21)*f/(z+6),w/2+(4.47*s-X)*f/(z+15),y0-(4.48-j*.19)*f/(z+15));g.stroke()}
 }}
 for(let k=0;k<16;k++){
 const dz=((k*7.16-Z+t*(k%3?1.16:-.97))%103+103)%103;
 if(dz<Math.max(.73,zz)||dz>=z+5)continue;
 const a=f/dz,x=w/2+((k%2?4.97:-4.94)-X)*a,phase=Math.sin(t*6+k*23);
 if(x< -a||x>w+a)continue;
 g.save();g.translate(x,y0+1.46*a);g.scale(a,a);
 const limb=(x,y,x1,y1,b,c)=>{g.beginPath();g.lineCap='round';g.lineWidth=b;g.strokeStyle=c;g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()};
 limb(-.16,-.01,.37,.02,.12,'#18142d55');
 if(warga.naturalWidth){
 const row=k%3?1:0,step=Math.floor(t*(row?3.36:3.15)+k*2.4)%4
 const tinggi=(row?1.67:1.79)+.045*Math.sin(k*7)
 g.drawImage(warga,step*300,row*600,300,600,-tinggi*.25,-tinggi+.025,tinggi*.5,tinggi)
 }else{
 for(let sign of [-1,1]){
 let u=sign*.103,y=-.058-Math.max(0,sign*phase)*.1;
 limb(u,-.88,u+phase*.033,y,.144,sign===1?'#343042':'#222231');limb(u-.03,y,u+.05,y,.097,'#221a22')
 }
 g.translate(0,Math.abs(phase)*.041);
 let shirt=['#27504e','#a94e28','#e2bd84','#1d2633','#5d314a'][k%5];
 limb(0,-1.32,0,-1,.386,shirt);
 for(let sign of [-1,1]){let u=sign*.19;limb(u,-1.31,u*1.28,-.88+phase*sign*.08,.085,'#915943');limb(u,-1.34,u*1.19,-1.14,.13,shirt)}
 limb(0,-1.6,0,-1.49,.21,'#ab7053');limb(-.04,-1.64,.036,-1.63,.187,'#211c26');
 }
 if(wet){limb(.16,-1.96,.16,-1.02,.018,'#272331');g.fillStyle=k%3?'#363b54':'#953923';g.beginPath();g.ellipse(0,-1.8,.62,.25,0,Math.PI,2*Math.PI);g.fill()}
 g.restore()
 }
 for(let a of cars)if(a.z>=zz&&a.z<z+5)car(a.i%2?-1.92:1.92,a.z,a.i,a.i%2)
 }
 const malam=Math.max(0,Math.min(1,.5-.85*Math.cos((hri.menit/720-1)*Math.PI)))
 if(malam>0){g.globalAlpha=malam*.41;fill('#061638',0,0,w,h);g.globalAlpha=1}
 const senja=Math.max(0,1-Math.abs(hri.menit/60%24-17.7)/2.1)
 if(senja>.01){const gl=g.createLinearGradient(0,0,0,h);gl.addColorStop(0,'#47106289');gl.addColorStop(.43,'#ff784444');gl.addColorStop(.61,'#92225414');gl.addColorStop(1,'#120f3b70');g.globalAlpha=senja;fill(gl,0,0,w,h);g.globalAlpha=1}
 if(wet){fill('#0b153b44',0,0,w,h);g.strokeStyle='#c8efff58';g.lineWidth=1;g.beginPath();for(let i=0;i<380;i++){let y=(i*763+t*760)%h,x=(i*283+y*.12)%w;g.moveTo(x,y);g.lineTo(x+2,y+17)}g.stroke()}
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
