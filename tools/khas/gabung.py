"""Menggabungkan petak Kepulauan Seribu (hasil build_map.py ... pulau) ke data game.
Pakai: python gabung.py <folder hasil pulau> <folder data game>"""
import sys,json,gzip,shutil,glob,os,struct
import numpy as np
A,D=sys.argv[1],sys.argv[2]
for f in glob.glob(A+'/p_*.bin'):
    t=f'{D}/{os.path.basename(f)}'
    if os.path.exists(t): # petak pantai utara milik daratan tetap dipakai
        print('lewati',os.path.basename(f)); continue
    shutil.copy(f,t)
i=json.load(open(D+'/index.json')); p=json.load(open(A+'/index_pulau.json'))
ada={tuple(q) for q in i['packs']}; i['packs']+= [q for q in p['packs'] if tuple(q) not in ada]
if not any('Seribu' in k['n'] for k in i['kec']): i['kec']+=[dict(n='Kepulauan Seribu Utara',x=-23130,z=-49730),dict(n='Kepulauan Seribu Selatan',x=-35900,z=-43850)]
i['map2']=p['map']; json.dump(i,open(D+'/index.json','w'),ensure_ascii=False,separators=(',',':'))
def baca(f):
    b=gzip.decompress(open(f,'rb').read()); n,m=struct.unpack('<II',b[:8]); o=8
    N=np.frombuffer(b,'<i4',n*2,o);o+=n*8; E=np.frombuffer(b,'<u4',m*2,o);o+=m*8; return N,E,b[o:o+m]
n1,e1,k1=baca(D+'/rute.bin'); n2,e2,k2=baca(A+'/rute_pulau.bin')
if n1.reshape(-1,2)[:,1].min()>-165000:
    N=np.concatenate([n1,n2]).astype('<i4');E=np.concatenate([e1,e2+len(n1)//2]).astype('<u4')
    open(D+'/rute.bin','wb').write(gzip.compress(struct.pack('<II',len(N)//2,len(E)//2)+N.tobytes()+E.tobytes()+k1+k2,9,mtime=0))
print(len(i['packs']),len(i['kec']))
