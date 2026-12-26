// Pemetaan bidang samping ke sendi rig Anak Rantau. Video tidak dikirim.
let clip=[],start=0
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function angles(p,dir=1){
 if(!p||[11,12,13,14,15,16,23,24,25,26,27,28].some(i=>!p[i]||(p[i].visibility??1)<.28))return null
 const a=(i,j)=>Math.atan2(dir*(p[i].x-p[j].x),p[j].y-p[i].y)
 const diff=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y))
 const g=[]
 for(let i=0;i<2;i++){
 const hip=a(23+i,25+i),shoulder=a(11+i,13+i)
 g[i]=clamp(hip,-1.55,.8);g[2+i]=clamp(diff(a(25+i,27+i),hip),0,2.2)
 g[4+i]=clamp(shoulder,-2.9,1.3);g[6+i]=clamp(diff(a(13+i,15+i),shoulder),-2.45,0)
 }
 g[8]=clamp((a(11,23)+a(12,24))/2,-.4,.8)
 return g.every(Number.isFinite)?g:null
}
export function animate(g,dt){
 if(!clip.length)return
 start+=dt||0
 const frame=start*12,i=Math.floor(frame)
 if(i>=clip.length){clip=[];return}
 const w=Math.min(1,frame/3,(clip.length-frame)/3)
 g.forEach((v,j)=>{if(j<9)g[j]+=w*(clip[i][j]+(clip[Math.min(i+1,clip.length-1)][j]-clip[i][j])*(frame-i)-v)})
}
let last=[]
export function studio(el,aksi,close,lite){
 el('small','STUDIO GERAK   /   BETA')
 el('h2','Gerak dari video')
 el('p','Pilih video satu orang dari samping, seluruh tubuh terlihat menghadap kanan. Enam detik pertama diproses di perangkat. Model MediaPipe diunduh saat mulai.')
 if(lite)el('p','Mode ringan hanya menampilkan pratinjau rangka. Gunakan mode 3D untuk memainkan gerakan.')
 const file=el('input','');file.type='file';file.accept='video/*'
 const video=el('video','');video.hidden=true;video.muted=true;video.playsInline=true;video.preload='auto'
 const canvas=el('canvas','');canvas.width=300;canvas.height=160;canvas.style.cssText='width:100%;background:#091624;border-radius:12px'
 const status=el('p',''),ctx=canvas.getContext('2d')
 let url,off=false,tid
 const play=aksi('Terapkan saat berdiri',()=>{clip=last;start=0;close()})
 play.disabled=!last.length||lite
 function preview(frames){
 clearInterval(tid);let i=0
 tid=setInterval(()=>{
 const g=frames[i++%frames.length];ctx.clearRect(0,0,300,160)
 function limb(x,y,a,b,len,color){
 ctx.strokeStyle=color;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y)
 for(const t of [a,a+b])ctx.lineTo(x-=Math.sin(t)*len,y+=Math.cos(t)*len)
 ctx.stroke()
 }
 const x=150+Math.sin(g[8])*42,y=84-Math.cos(g[8])*42
 limb(150,84,Math.PI+g[8],0,21,'#f0f4eb')
 ctx.fillStyle='#ffe0ad';ctx.beginPath();ctx.arc(x,y-12,10,0,7);ctx.fill()
 for(let k=0;k<2;k++){const c=k?'#ffba66':'#4bd1c8';limb(150,84,g[k],g[k+2],30,c);limb(x,y,g[k+4],g[k+6],23,c)}
 },1000/12)
 }
 if(last.length)preview(last)
 file.onchange=()=>{if(url)URL.revokeObjectURL(url);if(file.files[0]){video.hidden=false;video.src=url=URL.createObjectURL(file.files[0]);play.disabled=true;clearInterval(tid);ctx.clearRect(0,0,300,160);status.textContent='Video dipilih. Tekan Baca gerakan.'}}
 const scan=aksi('Baca gerakan',async()=>{
 if(!video.videoWidth||!Number.isFinite(video.duration)){status.textContent='Pilih video dan tunggu hingga terbuka.';return}
 scan.disabled=file.disabled=true;status.textContent='Memuat model gerak…'
 let model
 try{
 const root='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
 const {FilesetResolver,PoseLandmarker}=await import(root+'/vision_bundle.mjs')
 const wasm=await FilesetResolver.forVisionTasks(root+'/wasm')
 if(off)return
 model=await PoseLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'VIDEO'})
 const frames=[];let good=0
 for(let i=0;i<Math.min(72,Math.floor(video.duration*12))&&!off;i++){
 await new Promise((res,rej)=>{const id=setTimeout(()=>rej(Error()),4000);video.onseeked=()=>{clearTimeout(id);res()};video.currentTime=i/12+.001})
 if(off)return
 const a=angles(model.detectForVideo(video,Math.round(i*1000/12)).worldLandmarks[0])
 if(a)good++
 if(a||frames.length)frames.push(a||frames.at(-1))
 status.textContent='Terbaca '+good+' dari '+(i+1)+' bingkai'
 }
 if(good<6){status.textContent='Tubuh kurang terlihat. Coba klip lebih terang dengan kaki dan tangan utuh.';return}
 last=frames;preview(last);play.disabled=lite
 }catch{status.textContent='Gagal membaca video. Periksa akses model internet dan format video.'}
 finally{model?.close();scan.disabled=file.disabled=false}
 })
 return ()=>{off=true;clearInterval(tid);if(url)URL.revokeObjectURL(url)}
}
