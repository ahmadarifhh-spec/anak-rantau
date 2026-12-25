# menggabungkan rekaman per kalimat menjadi berkas 2 MB dan membuat daftar isinya: kemas.py <folder rekaman> <folder tujuan>
import os,sys,json,glob
S,T=sys.argv[1:3];os.makedirs(T,exist_ok=True)
for f in glob.glob(T+'/*.mp3'):os.remove(f)
def b36(n):
    s=''
    while n:n,r=divmod(n,36);s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return s or '0'
I={};tot=0
for v in sorted(os.listdir(S)):
    if not os.path.isdir(S+'/'+v):continue
    I[v]={};b=0;d=bytearray()
    for f in sorted(os.listdir(S+'/'+v)):
        if not f.endswith('.mp3'):continue
        x=open(f'{S}/{v}/{f}','rb').read()
        if len(d)+len(x)>2_000_000:open(f'{T}/{v}{b}.mp3','wb').write(d);b+=1;d=bytearray()
        I[v][b36(int(f[:8],16))]=[b,len(d),len(x)];d+=x;tot+=len(x)
    open(f'{T}/{v}{b}.mp3','wb').write(d);print(v,len(I[v]))
json.dump(I,open(T+'/indeks.json','w'),separators=(',',':'));print(round(tot/1e6,1),'MB')
