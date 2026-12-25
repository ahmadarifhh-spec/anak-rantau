# janggal.py bagian jumlah: rekaman yang terlalu panjang atau pendek untuk teksnya didengarkan, lalu direkam ulang bila kurang jelas
import sys,json,os,numpy as np
J=json.load(open('ac/daftar.json'));from rekam_kunci import fnv
C=[]
for v in J:
    A=[]
    for k,t in J[v].items():
        f=f'suara/{v}/{fnv(k):08x}.mp3'
        if os.path.exists(f):A.append((v,k,t,os.path.getsize(f)/4000,len(k)))
    d=np.array([a[3] for a in A]);n=np.array([a[4] for a in A]);p=np.polyfit(n,d,1);z=(d-np.polyval(p,n));s=np.where(n<25,.28,.22+.012*n);R=z/s
    q=[(a[0],a[1],a[2]) for a,r in zip(A,R) if abs(r)>1.9 or r<-1.5];print(v,len(A),'detik per huruf',round(p[0],3),'janggal',len(q));C+=q
json.dump(C,open('janggal.json','w'));print(len(C),[c[2] for c in C[:14]])
