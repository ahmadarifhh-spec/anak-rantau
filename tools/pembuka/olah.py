from PIL import Image, ImageChops
import numpy as np,json
A='../../aset/'
J={}
for m in('lebar','tegak'):
    a=Image.open(m+'0.png').convert('RGB');b=Image.open(m+'1.png').convert('RGB')
    a.save(A+f'buka_{m}.webp',quality=76,method=6)
    d=np.asarray(ImageChops.difference(a,b)).max(2).astype(float)
    # hanya bagian yang berubah: kota dan pantulannya
    al=np.clip((d-3)/9,0,1);ys,xs=np.where(al>.5);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    from PIL import ImageFilter
    M=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    c=b.convert('RGBA');c.putalpha(M);c=c.crop((x0,y0,x1,y1));c.save(A+f'buka_{m}_kota.webp',quality=76,method=6,alpha_quality=70)
    J[m]=[round(v*100,3) for v in(x0/a.width,y0/a.height,(x1-x0)/a.width,(y1-y0)/a.height)]
    print(m,a.size,J[m],a.getpixel((a.width//2,2)))
p=Image.open('patok.png');print(p.getbbox());p.crop(p.getbbox()).save(A+'buka_patok.webp',quality=82,method=6)
print(p.crop(p.getbbox()).size)
s=Image.open('../sprite.png').convert('RGBA');W,H=300,560;o=Image.new('RGBA',(16*210,392))
for i in range(16):
    f=s.crop((i%8*W,i//8*H,i%8*W+W,i//8*H+H)).resize((210,392),Image.LANCZOS);o.paste(f,(i*210,0))
q=np.asarray(o).astype(float);q[...,:3]*=np.array([.92,.74,.72]);Image.fromarray(q.clip(0,255).astype('uint8')).save(A+'buka_orang.webp',quality=80,method=6,alpha_quality=80)
q=np.asarray(p.crop(p.getbbox())).astype(float).copy();h,w=q.shape[:2];y=np.arange(h)[:,None]/h;x=np.arange(w)[None]/w
gr=(q[...,2]<q[...,1]*.72)&(y>.7)
q[...,:3]*=np.where(gr,.62,1)[...,None]
q[...,3]*=np.clip((1-y)/.13,0,1)*np.clip(np.minimum(x,1-x)/.09+ (y<.72)*1.,0,1)
Image.fromarray(q.clip(0,255).astype('uint8')).save(A+'buka_patok.webp',quality=82,method=6)
