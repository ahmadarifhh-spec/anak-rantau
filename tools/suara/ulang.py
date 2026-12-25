# ulang.py bagian jumlah: dengarkan semua rekaman; yang kurang jelas direkam ulang sampai 4 kali, simpan yang terbaik
import sys,json,subprocess,numpy as np,difflib,imageio_ffmpeg,os,lameenc,time
from ts import *;from rekam_kunci import fnv,kunci
i,n=int(sys.argv[1]),int(sys.argv[2]);J=json.load(open('ac/daftar.json'));ff=imageio_ffmpeg.get_ffmpeg_exe()
SID={'pa':5,'pb':9,'wa':1,'wb':0,'ib':2};LAJU={'pa':1.08,'pb':1.02,'wa':1.1,'wb':1.05,'ib':.93}
K=[(v,k,t) for v in J for k,t in J[v].items()];K.sort(key=lambda q:({'ib':0}.get(q[0],1),fnv(q[1])));K=K[i::n]
r=asr(1);t=None;L=f'nilai{i}.json';H=json.load(open(L)) if os.path.exists(L) else {}
def dec(f):return np.frombuffer(subprocess.run([ff,'-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32).copy()
def nil(k,x):
    h=kunci(dengar(r,x,16000));return difflib.SequenceMatcher(None,k.replace(' ',''),h.replace(' ','')).ratio()
def olah(x,sr):
    e=np.sqrt(np.convolve(x**2,np.ones(441)/441,'same'));a=np.where(e>max(.004,e.max()*.018))[0]
    if len(a)==0:return None
    p=max(0,a[0]-1300);x=x[p:min(len(x),a[-1]+3500)].copy();m=min(400,len(x)//4);x[:m]*=np.linspace(0,1,m);x[-m*3:]*=np.linspace(1,0,m*3)
    rr=np.sqrt((x[e[p:p+len(x)]>e.max()*.1]**2).mean());x=np.tanh(x*(.115/rr)*1.05)*.95
    h=np.sinc(np.arange(-24,25)*.47)*np.hamming(49);h/=h.sum();y=np.convolve(x,h,'same')[::2]
    c=lameenc.Encoder();c.set_bit_rate(32);c.set_in_sample_rate(22050);c.set_channels(1);c.set_quality(2);c.silence();return c.encode((y*32767).astype(np.int16).tobytes())+c.flush()
T0=time.time();ul=0
for q,(v,k,s) in enumerate(K):
    f=f'suara/{v}/{fnv(k):08x}.mp3';id=v+k
    if id in H or not os.path.exists(f):continue
    b=nil(k,dec(f));b0=b
    if b<.72 and len(k)>5:
        if t is None:t=tts(1)
        for (lj,st) in((.93,10),(.86,12),(1.,16)):
            z=s.replace('-',' ') if st==12 else s
            if z[-1] not in '.?!…':z+='.'
            x,sr=buat(t,z,SID[v],LAJU[v]*lj,st);m=olah(x,sr)
            if m is None:continue
            open(f'u{i}.mp3','wb').write(m);w=nil(k,dec(f'u{i}.mp3'))
            if w>b+.04:b=w;open(f,'wb').write(m)
            if b>.86:break
        ul+=1
    H[id]=[round(b0,2),round(b,2)]
    if q%60==0:json.dump(H,open(L,'w'));print(i,q,len(K),'ulang',ul,round(time.time()-T0),flush=True)
json.dump(H,open(L,'w'));print('selesai',i,ul)
