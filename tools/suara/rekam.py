# rekam.py bagian jumlah: merekam semua kalimat; hasil suara/<v>/<kunci>.mp3
import sys,json,os,hashlib,numpy as np,lameenc,time
from ts import *;from angka import ucapkan
i,n=int(sys.argv[1]),int(sys.argv[2]);J=json.load(open('ac/daftar.json'))
SID={'pa':5,'pb':9,'wa':1,'wb':0,'ib':2};LAJU={'pa':1.08,'pb':1.02,'wa':1.1,'wb':1.05,'ib':.93}
def fnv(s):
    h=2166136261
    for c in s.encode('utf-8'):h=((h^c)*16777619)&0xffffffff
    return h
K=[(v,k,t) for v in J for k,t in J[v].items()];K.sort(key=lambda q:({'ib':0}.get(q[0],1),fnv(q[1])));K=K[i::n]
t=tts(1);T0=time.time();D=0
for q,(v,k,s) in enumerate(K):
    d=f'suara/{v}';os.makedirs(d,exist_ok=True);f=f'{d}/{fnv(k):08x}.mp3'
    if os.path.exists(f):continue
    if s[-1] not in '.?!…':s+='.'
    s=ucapkan(s);laju=LAJU[v]*(.94 if len(s)<14 else 1)*(1+((fnv(k)>>5)%9-4)*.012)
    try:x,sr=buat(t,s,SID[v],laju)
    except Exception as e:print('GAGAL',v,s,e);continue
    if len(x)<2000:print('KOSONG',v,s);continue
    e=np.sqrt(np.convolve(x**2,np.ones(441)/441,'same'));a=np.where(e>max(.004,e.max()*.018))[0]
    if len(a)==0:print('SUNYI',v,s);continue
    x=x[max(0,a[0]-1300):min(len(x),a[-1]+3500)].copy();m=min(400,len(x)//4);x[:m]*=np.linspace(0,1,m);x[-m*3:]*=np.linspace(1,0,m*3)
    r=np.sqrt((x[e[max(0,a[0]-1300):max(0,a[0]-1300)+len(x)]>e.max()*.1]**2).mean());x=np.tanh(x*(.115/r)*1.05)*.95
    # 44100 -> 22050 dengan saringan
    h=np.sinc(np.arange(-24,25)*.47)*np.hamming(49);h/=h.sum();y=np.convolve(x,h,'same')[::2]
    c=lameenc.Encoder();c.set_bit_rate(32);c.set_in_sample_rate(22050);c.set_channels(1);c.set_quality(2);c.silence()
    b=c.encode((y*32767).astype(np.int16).tobytes())+c.flush();open(f+'~','wb').write(b);os.rename(f+'~',f);D+=len(x)/sr
    if q%100==0:print(i,q,len(K),round(D),round(time.time()-T0),flush=True)
print('selesai',i)
