// Dua atlas sRGB. Campurkan sebelum pembuatan mipmap agar tidak perlu sampler tambahan.
let jalan,toko,kios;
async function atlas(n){
 const img=new Image();img.decoding='async';img.src=new URL('../aset/'+n+'.webp',import.meta.url).href;
 try{await img.decode();return img}catch{return null}
}
export async function muatSinema(){[jalan,toko,kios]=await Promise.all([atlas('permukaan'),atlas('etalase'),atlas('kios')])}
function ubin(g,im,id,berat){
 if(!im)return;
 let w=im.width/2,h=im.height/2;
 g.save();g.globalAlpha=berat;g.imageSmoothingQuality='high';
 g.drawImage(im,id%2*w+4,Math.floor(id/2)*h+4,w-8,h-8,0,0,512,512);g.restore()
}
export function teksturJalan(g,i){
 const bidang={0:[0,.72],1:[0,.56],2:[1,.63],3:[1,.32],5:[2,.71],10:[1,.41]}[i];
 if(bidang)ubin(g,jalan,...bidang)
}
export function teksturToko(g,m,k){
 const tokoId={rukoBuka:0,kafe:1,warung:2,rukoTutup:3,tokoMakan:4,tokoBengkel:5}[k];
 if(k==='plester'||k==='beton'||k==='dak')ubin(g,jalan,3,k==='plester'?.63:.36);
 if(k==='paving')ubin(g,jalan,1,.52);
 if(!toko||tokoId===undefined)return;
 if(tokoId>3&&!kios)return;ubin(g,tokoId===3?toko:kios||toko,tokoId>3?tokoId-2:tokoId,1);
 if(tokoId===3)return;
 // Emisi mengikuti kaca dan lampu, bukan seluruh dinding.
 const pixels=g.getImageData(0,0,512,512).data,mask=m.createImageData(512,512);
 for(let i=0;i<pixels.length;i+=4){
 const y=i>>11,x=(i>>2)%512;
 const l=(pixels[i]*.28+pixels[i+1]*.64+pixels[i+2]*.08)/255;
 const tepi=Math.min(1,Math.max(0,Math.min(x-25,486-x,y-70,490-y)/24));
 const nilai=tepi*(38+146*l*l);
 mask.data[i]=mask.data[i+1]=mask.data[i+2]=nilai;mask.data[i+3]=255
 }
 m.putImageData(mask,0,0)
}
export function suasana(id,D,HD,U){
 const [jam,cuaca,basah,awan]=[[6.52,'cerah',.38,0],[16.96,'cerah',.21,.04],[17.62,'reda',1.02,.31],[19.65,'hujan',1.08,.89]][id]
 D.jam=jam;D.jamE=-9;HD.atur(cuaca);D.hujan=id===3?.83:0;D.mendung=awan;U.basah.value=basah
}

// Kabut air dari roda kendaraan lain. Satu draw call untuk seluruh lalu lintas.
export function jejakAir(T,scene){
 const N=156,geo=new T.BufferGeometry(),v=new Float32Array(N*3),a=new Float32Array(N);
 const speed=new Float32Array(N*2),life=new Float32Array(N);
 geo.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('intensity',new T.BufferAttribute(a,1).setUsage(T.DynamicDrawUsage));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{brightness:{value:1}},
 vertexShader:'attribute float intensity; varying float alpha; void main(){vec4 p=modelViewMatrix*vec4(position,1.);alpha=intensity;gl_Position=projectionMatrix*p;gl_PointSize=clamp(135./max(-p.z,1.),1.,45.);}',
 fragmentShader:'varying float alpha; uniform float brightness; void main(){vec2 q=gl_PointCoord-.5;float s=1.-smoothstep(.0,.25,dot(q,q));gl_FragColor=vec4(vec3(.58,.67,.76)*brightness,alpha*s);}'});
 const cloud=new T.Points(geo,m);cloud.frustumCulled=false;cloud.visible=false;scene.add(cloud);
 let cursor=0,acc=0;
 return function(dt,D,L,P,wet,enabled){
 const active=enabled&&wet>.63;
 if(!active){if(cloud.visible){life.fill(0);a.fill(0)}cloud.visible=false;return}
 cloud.visible=true;m.uniforms.brightness.value=1-.76*(D.mlm||0);
 for(let i=0;i<N;i++)if(life[i]>0){
 life[i]=Math.max(0,life[i]-dt);a[i]=life[i]*.26;
 v[i*3]+=speed[2*i]*dt;v[i*3+2]+=speed[2*i+1]*dt;v[i*3+1]+=.54*dt
 }
 acc+=dt;if(acc>.055){
 acc=0;for(const k of L.mob){
 if(!k.K||!(Math.abs(k.v)>4)||Math.abs(k.x-P.x)>26||Math.abs(k.z-P.z)>26)continue;
 const sn=Math.sin(k.h),cs=Math.cos(k.h);
 for(let s=-1;s<=1;s+=2){
 let i=cursor++%N,drift=s*(.48+Math.random()*.55);
 v[i*3]=k.x-sn*k.K.L*.39+cs*s*k.K.W*.37;
 v[i*3+1]=(k.y||0)+.12;v[i*3+2]=k.z-cs*k.K.L*.39-sn*s*k.K.W*.37;
 speed[i*2]=cs*drift-sn*.88;speed[i*2+1]=-sn*drift-cs*.88;
 life[i]=(.25+Math.random()*.26)*Math.min(1,(wet-.63)*3);a[i]=life[i]*.26
 }}}
 geo.attributes.position.needsUpdate=geo.attributes.intensity.needsUpdate=true
 }
}
