# periksa.py suara jumlah awal: membandingkan teks dengan yang terdengar
import sys,json,subprocess,numpy as np,random,difflib,re,imageio_ffmpeg,os
from ts import *;from rekam_kunci import fnv,kunci
v,n=sys.argv[1],int(sys.argv[2]);J=json.load(open('ac/daftar.json'))[v];ff=imageio_ffmpeg.get_ffmpeg_exe();r=asr(1);K=[k for k in J if os.path.exists(f'suara/{v}/{fnv(k):08x}.mp3')];random.seed(int(sys.argv[3]) if len(sys.argv)>3 else 1);random.shuffle(K);B=[];S=[];N=[]
for k in K[:n]:
    p=subprocess.run([ff,'-v','error','-i',f'suara/{v}/{fnv(k):08x}.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout;x=np.frombuffer(p,np.float32).copy()
    h=kunci(dengar(r,x,16000));q=difflib.SequenceMatcher(None,k,h).ratio();S.append(q);f,sd=nada(x,16000);N.append(sd)
    if q<.8:B.append((round(q,2),J[k],h,round(len(x)/16000,2)))
print(v,len(S),'mirip rata2',round(np.mean(S),3),'sebaran nada',round(float(np.mean(N)),2),'kurang jelas',len(B));[print('  ',*b,sep=' | ') for b in sorted(B)[:26]]
