import numpy as np
from PIL import Image, ImageDraw
def stipple(img, cell=8, jitter=.55, cjit=34, minr=.06, maxr=.56, seed=7, bg=None, passes=2, white=(250,250,248)):
    r=np.random.default_rng(seed)
    a=np.asarray(img.convert('RGBA')).astype(np.float32)
    H,W=a.shape[:2]
    out=Image.new('RGBA',(W,H),(0,0,0,0) if bg is None else bg)
    d=ImageDraw.Draw(out)
    wh=np.array(white,np.float32)
    for p in range(passes):
        off=0 if p==0 else cell/2
        sc=1.0 if p==0 else .7
        ys=np.arange(int(off),H,cell); xs=np.arange(int(off),W,cell)
        for y in ys:
            row=a[y:y+cell]
            for x in xs:
                blk=row[:,x:x+cell]
                al=blk[...,3].mean()/255
                if al<0.06: continue
                w=blk[...,3]/255+1e-6
                col=(blk[...,:3]*w[...,None]).sum((0,1))/w.sum()
                diff=np.abs(wh-col).max()/255
                k=min(1.0,minr+diff*2.2)
                rad=cell*maxr*k*sc*(al**.6)*(0.85+0.3*r.random())
                if rad<0.7: continue
                cx=x+cell/2+(r.random()-.5)*jitter*cell; cy=y+cell/2+(r.random()-.5)*jitter*cell
                c=np.clip(col+(r.random(3)-.5)*cjit,0,255).astype(int)
                d.ellipse([cx-rad,cy-rad,cx+rad,cy+rad],fill=(int(c[0]),int(c[1]),int(c[2]),255))
    return out
def dotmatrix(img, cell=3, fill=.62, square=False):
    a=np.asarray(img.convert('RGBA')).astype(np.float32); H,W=a.shape[:2]
    out=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(out)
    for y in range(0,H,cell):
        for x in range(0,W,cell):
            blk=a[y:y+cell,x:x+cell]; al=blk[...,3].mean()/255
            if al<0.35: continue
            w=blk[...,3]/255+1e-6; col=(blk[...,:3]*w[...,None]).sum((0,1))/w.sum()
            rr=cell*fill*.5*2
            cx,cy=x+cell/2,y+cell/2; c=tuple(int(v) for v in col)+(255,)
            if square: d.rectangle([x,y,x+cell-1,y+cell-1],fill=c)
            else: d.ellipse([cx-rr/1.0*0.5*2/2*2/2, cy-rr*0.5, cx+rr*0.5, cy+rr*0.5],fill=c) if False else d.ellipse([cx-rr*.5*1.0,cy-rr*.5,cx+rr*.5,cy+rr*.5],fill=c)
    return out
