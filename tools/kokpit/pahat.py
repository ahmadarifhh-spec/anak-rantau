# Memahat bagian kokpit (tangan, lengan, badan stang, tangki, dasbor) dengan fungsi jarak, lalu menyimpannya jadi mesh ringkas.
# python pahat.py keluaran.json ; butuh numpy dan scikit-image. Satuan cm. X kanan, Y atas, Z ke arah pengendara.
import numpy as np, sys, json, base64
from skimage.measure import marching_cubes
from skimage.filters import gaussian
V=np.array
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def kapsul(p,a,b,r0,r1=None):
    r1=r0 if r1 is None else r1; a,b=V(a,float),V(b,float); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(r0+(r1-r0)*t)
def elip(p,c,r): q=(p-V(c,float))/V(r,float); k=np.linalg.norm(q,axis=-1); return (k-1)*min(r)
def kotak(p,c,h,r=0.5): q=np.abs(p-V(c,float))-V(h,float)+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def putar(p,c,ax,a):
    c=V(c,float); q=p-c; s,k=np.sin(a),np.cos(a); i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax]; o=q.copy(); o[...,i]=k*q[...,i]+s*q[...,j]; o[...,j]=-s*q[...,i]+k*q[...,j]; return o+c
def mesh(f,lo,hi,h,sudut=0):
    lo,hi=V(lo,float),V(hi,float); n=np.ceil((hi-lo)/h).astype(int)+1; G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).astype(np.float32); d=f(G).astype(np.float32)
    v,t,_,_=marching_cubes(d,0); # lekukan: selisih jarak dengan versi buram, menggelapkan celah
    b=gaussian(d,1.6/h*.55)-d; g=np.stack(np.gradient(d),-1)
    i=np.clip(np.round(v).astype(int),0,n-1); c=b[tuple(i.T)]
    from scipy.ndimage import map_coordinates as mc
    N=np.stack([mc(g[...,k],v.T,order=1) for k in range(3)],-1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    P=lo+v*h; a,b2,c2=P[t[:,0]],P[t[:,1]],P[t[:,2]]; fn=np.cross(b2-a,c2-a); 
    if (fn*N[t[:,0]]).sum()<0: t=t[:,::-1]
    return P,N,t,np.clip(1+c*1.5,.35,1.12)
# ---------- tangan kanan menggenggam batang sepanjang sumbu X (pusat 0,0) ----------
def tangan(p):
    X=[-3.55,-1.35,.75,2.6]; R=[.93,.98,.93,.80]; L=[1,1.05,1,.86]; d=None
    for i,x in enumerate(X):
        s=L[i]; m=(x*.93,3.05-.12*i,1.7+.12*i); a=(x*1.0,2.35,-2.35*s); b=(x*1.02,-.75,-2.95*s); c=(x*1.0,-2.55,-.95)
        f=smin(smin(kapsul(p,m,a,R[i]*1.12,R[i]*1.02),kapsul(p,a,b,R[i]*1.0,R[i]*.93),.35),kapsul(p,b,c,R[i]*.92,R[i]*.80),.35)
        f=smin(f,elip(p,(m[0],m[1]+.12,m[2]-.05),(R[i]*1.2,R[i]*1.12,R[i]*1.3)),.5)
        d=f if d is None else smin(d,f,.22)
    w=(1.0,1.5,9.6)
    for i,x in enumerate(X): d=smin(d,kapsul(p,(x*.93,2.85-.1*i,1.9),(w[0]+x*.42,w[1]+.35,w[2]-.6),R[i]*1.12,1.25),.75)
    d=smin(d,elip(p,(-.3,1.15,5.2),(4.1,1.75,4.1)),1.0); d=smin(d,elip(p,(2.7,.2,5.4),(1.7,1.7,3.4)),1.1)
    th=smin(kapsul(p,(-2.5,.7,7.2),(-4.6,-.1,3.7),1.65,1.25),kapsul(p,(-4.6,-.1,3.7),(-5.05,-1.75,.9),1.12,.98),.5); th=smin(th,kapsul(p,(-5.05,-1.75,.9),(-4.2,-2.75,-1.2),.95,.78),.4); d=smin(d,th,.7)
    d=smin(d,elip(p,(w[0],w[1]-.1,w[2]),(2.75,1.95,2.4)),1.0); d=smin(d,kapsul(p,w,(2.0,.1,17),2.35,2.9),1.0)
    # urat dan lipatan buku jari
    for i,x in enumerate(X): d=d-.10*np.exp(-((p[...,0]-(x*.80+.15))**2/.10+(p[...,2]-4.6)**2/7))*(p[...,1]>1.2)
    return d
def lengan(p):
    a,b,c=V([1.7,.55,12.2]),V([4.6,-3.4,27.]),V([8.5,-9.,46.]); d=smin(kapsul(p,a,b,3.35,4.3),kapsul(p,b,c,4.3,5.4),1.2); t=p[...,2]; q=p[...,0]*.55+p[...,1]*.9
    d=d+.16*np.sin(t*1.15+q*.8+1.1*np.sin(t*.31+q*.5))*np.clip((t-13)/4,0,1)+.09*np.sin(t*2.3-q*1.7)
    cuff=np.abs(kapsul(p,a,b,3.6,4.4))-.32; cuff=smax(cuff,np.abs(t-12.9)-1.35,.25); d=smin(d,cuff,.2)
    return smax(smax(d,11.4-t,.3),-(np.linalg.norm(p[...,:2]-V([1.55,.7]),axis=-1)-2.95+np.clip((t-13.5),0,9)*2),.2)
# ---------- badan stang skuter ----------
PN=V([0,.60,.80]);
def bidang(p,c): # koordinat di bidang meter yang miring ke arah pengendara
    q=p-V(c,float); u=q[...,0]; n=q@PN; v=q[...,1]*.80-q[...,2]*.60; return u,v,n
def skuter(p):
    ax=np.abs(p[...,0]); s=p.copy(); s[...,0]=ax
    d=elip(s,(0,-.8,-.5),(17.5,6.2,8.2)); d=smin(d,kapsul(s,(8,-.4,.2),(23.5,-1.3,2.2),4.5,3.0),3.0); d=smin(d,elip(s,(0,6.8,-5.2),(11.6,6.6,6.6)),3.2)
    d=smin(d,kapsul(s,(0,-5,-3),(0,-34,-9),9.5,15),4.5); u,v,n=bidang(p,(0,2.7,3.2))
    lb=np.sqrt((u/13.4)**2+((v+.4*np.cos(u*.1))/6.1)**2)-1; cek=smax(lb*5.5,-n-1.2,.5); d=smax(d,n-1.55,1.6); d=smax(d,-cek,.7)
    d=smax(d,-kotak(s,(17.2,2.6,1.),(3.6,.35,2.1),.3)+0*d-.2,.3) # alur kotak kecil
    return d
def bingkai(p): # cincin meter
    u,v,n=bidang(p,(0,2.7,3.2)); lb=(np.sqrt((u/13.2)**2+((v+.4*np.cos(u*.1))/5.9)**2)-1)*6.4; return np.sqrt((lb)**2+(n-.55)**2)-.42
def kap(p): # pelindung lampu di atas meter
    d=np.abs(elip(p,(0,5.2,-3.6),(12.6,10.4,8.6)))-.28; d=smax(d,3.6-p[...,1]-.05*p[...,0]**2*.12,.4); return smax(d,p[...,2]-.6-(p[...,1]-9)*-.35,.5)
def saklar(p):
    d=kotak(p,(26.4,-1.35,2.6),(2.5,2.25,2.35),1.0); return smin(d,kotak(p,(23.2,-1.2,2.4),(1.0,2.75,2.6),.8),.4)
# ---------- motor sport: segitiga stang dan tangki ----------
def sport(p):
    s=p.copy(); s[...,0]=np.abs(p[...,0]); d=kotak(s,(0,-3.2,0),(10.5,1.0,3.2),.9); d=smin(d,kapsul(s,(9.3,-6,0),(9.3,2.2,0),2.6),.6); d=smin(d,kapsul(s,(10,-3.4,.6),(22,-3.6,3.0),1.7,1.45),.9); d=smin(d,kotak(s,(0,3.4,-4.4),(9.6,4.6,1.7),1.4),1.4)
    return d
def tangki(p):
    s=p.copy(); s[...,0]=np.abs(p[...,0]); d=elip(s,(0,-15.5,27),(15,10.5,20)); d=smin(d,elip(s,(8.5,-16,17),(8,7.5,10)),4.0); d=smax(d,s[...,2]-45,1); d=smax(d,-elip(s,(17.5,-18,38),(5.5,10,13)),3.0); return d
def fairing(p):
    s=p.copy(); s[...,0]=np.abs(p[...,0]); d=np.abs(elip(s,(0,-10,-12),(25,21,20)))-.5; d=smax(d,-(9-s[...,2]*-.5-s[...,1])*-1-0,.5) if 0 else d; d=smax(d,s[...,2]+2.5,.6); return smax(d,s[...,1]-(3.2-.012*s[...,0]**2),.6)
# ---------- dasbor mobil: pengemudi di kanan, asal koordinat = pusat setir ----------
def dasbor(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; d=kotak(p,(-38,-9,-38),(76,13,19),6.5); d=smin(d,elip(p,(0,3.2,-30),(20,6.2,14)),5.0)
    d=smin(d,kotak(p,(-40,-24,-26),(76,10,13),5),5.0); d=smin(d,kotak(p,(-39,-32,-14),(12,30,22),4),4.5)
    u,v,n=x,(y-1.5)*.9-(z+20)*.42,(z+20)*.9+(y-1.5)*.42; d=smax(d,-(smax(np.sqrt((u/16.5)**2+(v/6.6)**2)*6.6-6.6,-n-5.0,.6)),.9)
    d=smax(d,-kotak(p,(-39,-1.2,-20.2),(12.5,6.6,3),.8),.5)
    for cx in(-58,-39+17.5+3,-104,30): d=smax(d,-kotak(p,(cx,-5.5,-19),(5.2,3.0,3.4),1.0),.4)
    d=d+.12*np.clip(1-np.abs(y+15.5+.02*(x+38))/.35,0,1)
    return d
def jok(p): return 0
from math import pi
B={}
def simpan(n,f,lo,hi,h): B[n]=mesh(f,lo,hi,h); print(n,len(B[n][0]),len(B[n][2]),flush=True)
simpan('tangan',tangan,(-7.5,-5,-5.5),(6.5,6,17),.26)
simpan('lengan',lengan,(-6,-17,10.8),(16,8,46),.62)
simpan('skuter',skuter,(-29,-36,-18),(29,16,12),.62)
simpan('bingkai',bingkai,(-15,-6,-5),(15,11,10),.34)
simpan('kap',kap,(-14,-3,-14),(14,17,7),.42)
simpan('saklar',saklar,(21,-5,-1),(30,3,6),.3)
simpan('sport',sport,(-25,-11,-8),(25,10,6),.5)
simpan('tangki',tangki,(-20,-32,2),(20,-1,48),.9)
simpan('fairing',fairing,(-28,-34,-36),(28,6,0),.95)
simpan('dasbor',dasbor,(-118,-66,-60),(42,16,14),1.9)
np.savez(sys.argv[1],**{k+'_'+s:a for k,v in B.items() for s,a in zip('PNTA',v)})
