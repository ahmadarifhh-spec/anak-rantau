// Dua tab dengan origin yang sama. Pilihan terpisah dari WebRTC.
export function temanTab(code,host){
 const ch=new BroadcastChannel('melawai-'+code),id=crypto.randomUUID()
 const handlers={}
 let other=null,closed=false
 const emit=(name,payload)=>handlers[name]?.(payload)
 const post=(type,data)=>ch.postMessage({from:id,to:other,type,data})
 const conn={open:false,on:(k,f)=>handlers[k]=f,send:d=>{if(conn.open)post('data',d)},close:()=>{
 if(closed)return
 closed=true;clearInterval(ping);clearTimeout(dead)
 if(other)post('bye')
 conn.open=false;ch.close()
 }}
 let dead
 const ping=setInterval(()=>{if(conn.open)post('ping');else if(!host)post('join')},1500)
 function live(){clearTimeout(dead);dead=setTimeout(()=>emit('close'),16000)}
 ch.onmessage=({data:m})=>{
 if(closed||m.to&&m.to!==id||other&&m.from!==other)return
 if(host&&m.type==='join'&&!other){other=m.from;post('ok')}
 else if(!host&&m.type==='ok'&&!other){other=m.from;post('ready')}
 else if(host&&m.type==='ready'&&other&&!conn.open){post('ready');conn.open=true;emit('open')}
 else if(!host&&m.type==='ready'&&other&&!conn.open){conn.open=true;emit('open')}
 else if(other&&m.type==='bye')emit('close')
 else if(conn.open&&m.type==='data')emit('data',m.data)
 if(conn.open)live()
 }
 if(!host)post('join')
 return conn
}
