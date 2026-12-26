// Dua pelari di perangkat yang sama, waktu aktif berhenti saat tab disembunyikan.
export function adu(panel,selesai){
 const arena=document.createElement('div')
 arena.className='adu'
 arena.innerHTML='<small>MELAWAI　/　DUA PEMAIN</small><h2>Estafet gang</h2><p>Ketuk saat garis masuk zona emas. Satu ketukan per putaran. Pemain pertama yang mencapai 100 meter menang.</p><b>3</b><div class="ritme"><i></i></div><p>Bima</p><progress max="100" value="0"></progress><p>Yoga</p><progress max="100" value="0"></progress><div class="tap"><button>A · Bima</button><button>L · Yoga</button></div>'
 panel.append(arena)
 const bar=arena.querySelector('i'),hasil=arena.querySelector('b'),p=arena.querySelectorAll('p'),runs=arena.querySelectorAll('progress'),buttons=arena.querySelectorAll('button')
 let t=-3,last=performance.now(),end=false,cycle=0,pos=0,score=[0,0],hit=[-1,-1]
 function tap(i){if(end||t<0||hit[i]===cycle)return;hit[i]=cycle;score[i]+=pos>=.53&&pos<=.78?6:1;buttons[i].textContent=(i?'L':'A')+(pos>=.53&&pos<=.78?' · +6':' · +1')}
 buttons.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();tap(i)})
 const key=e=>{let k=e.key.toLowerCase();if(!e.repeat&&['a','l'].includes(k))tap(k==='a'?0:1)}
 panel.addEventListener('keydown',key)
 function frame(ms){
 if(!arena.isConnected||!panel.open){panel.removeEventListener('keydown',key);return}
 let dt=Math.min(.08,(ms-last)/1000);last=ms;if(!document.hidden)t+=dt
 let phase=Math.max(t,0)/1.42;pos=phase%1
 if(Math.floor(phase)!==cycle){cycle=Math.floor(phase);buttons[0].textContent='A · Bima';buttons[1].textContent='L · Yoga'}
 bar.style.left=pos*100+'%';hasil.textContent=t<0?'Siap… '+Math.ceil(-t):t.toFixed(1)+' detik'
 for(let i=0;i<2;i++){if(t>0&&!document.hidden)score[i]+=3.6*dt;runs[i].value=score[i];p[i+1].textContent=(i?'Yoga':'Bima')+' · '+Math.min(100,Math.floor(score[i]))+' m'}
 if(Math.max(...score)>=100){end=true;const msg=score[0]===score[1]?'Seri':(score[0]>score[1]?'Bima':'Yoga')+' menang';hasil.textContent=msg+' · '+t.toFixed(1)+' detik';panel.removeEventListener('keydown',key);selesai(msg);return}
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
