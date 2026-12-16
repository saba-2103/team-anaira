# Walk-cycle sprite sheets: every person and pet gets front (down), back (up) and side (right) views,
# 4 frames each, with swinging arms and legs. Pets also get a 4-frame idle row with a slow tail wag.
# Sheet layout: columns = frames, rows = down, up, side[, idle]. The page flips the side row for "left".
import sys, os, math; sys.path.insert(0,'/home/claude/lab')
from draw import *
from sprites import head, torso, bez, INK
from render_all import FRONT, BACK
from pets import COL, dark
from dot import dotmatrix
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
PW,PH=60,112   # person frame
QW,QH=56,44    # pet frame
SW=[1,0,-1,0]  # swing per frame: contact, pass, contact, pass
PANTS='#2B3566'; SHOE='#FFFFFF'

def legs_front(c,x,y,s,back=False):
    for side,sg in ((-1,1),(1,-1)):
        ext=3*s*sg            # forward leg reaches lower, back leg lifts
        lx=x+side*7-5
        c.r(lx,y+40,10,40+ext,PANTS,rad=5)
        c.r(lx-1,y+77+ext,12,7,SHOE,rad=3,o='#AEB8CC',ow=1)
def arms_front(c,x,y,s,o):
    for side,sg in ((-1,-1),(1,1)):
        ext=3*s*sg
        ax=x+side*20-4
        c.r(ax,y+20,9,26+ext,o['shirt'],rad=4); c.e(ax+4.5,y+48+ext,5,5,o['skin'])
def person_front(o,s,back=False):
    c=C(PW,PH); x,y=30,20; bob=-1.5 if s==0 else 0
    c.shadow(x,104,18,4,70,2)
    legs_front(c,x,y+bob,s,back)
    if back: arms_front(c,x,y+bob,s,o); torso(c,x,y+16+bob,o,True); head(c,x,y+bob,o,True)
    else: torso(c,x,y+16+bob,o); arms_front(c,x,y+bob,s,o); head(c,x,y+bob,o)
    return c

def limb(c,x0,y0,ang,L,w,col,end=None,endr=0,endcol=None):
    a=math.radians(ang); x1=x0+math.sin(a)*L; y1=y0+math.cos(a)*L
    c.l([(x0,y0),(x1,y1)],col,w); c.e(x0,y0,w/2,w/2,col); c.e(x1,y1,w/2,w/2,col)
    if end=='shoe': c.r(x1-4,y1-2,13,6,endcol,rad=3,o='#AEB8CC',ow=1)
    elif end=='hand': c.e(x1,y1,endr,endr,endcol)
def head_side(c,x,y,o):
    sk,hc,st,hd=o['skin'],o['hc'],o['hair'],o.get('head')
    if hd=='hijab':
        c.e(x-1,y+2,19,21,'#3E7C8C'); c.r(x-16,y+8,22,22,'#3E7C8C',rad=8)
        c.e(x+5,y+3,11,13,sk)
    else:
        if st in('long','wavy','braid'): c.r(x-17,y-6,16,36 if st!='wavy' else 28,hc,rad=8)
        if st=='ponytail': c.r(x-22,y-2,8,22,hc,rad=4)
        c.e(x,y,17,17,sk); c.p([(x+15,y+2),(x+20,y+5),(x+15,y+8)],sk)
        if st not in('bald',) and hd not in('turban',):
            col=hx(hc,150) if st=='buzz' else hc
            c.p(bez((x+14,y-6),(x+6,y-22),(x-8,y-18))+bez((x-8,y-18),(x-20,y-10),(x-14,y+10))+[(x-6,y+6),(x-4,y-6),(x+6,y-8)],col)
            if st=='curly':
                for dx,dy in [(-12,-10),(-4,-17),(6,-16),(-15,0)]: c.e(x+dx,y+dy,7,7,hc)
            if st=='quiff': c.p([(x-2,y-16),(x+10,y-26),(x+16,y-12)],hc)
            if st=='bun': c.e(x-12,y-14,8,8,hc)
            if st=='braid':
                for k in range(3): c.e(x-10,y+22+k*7,5,4,hc)
        elif st=='bald': c.e(x-3,y-9,5,3,(255,255,255,110))
        c.e(x-4,y+4,4,5,hx(sk,255)); c.e(x-4,y+4,2,3,hx('#000000',40))   # ear
    c.e(x+9,y+1,2.2,3,INK); c.e(x+8,y+8,3,2,hx('#FF7AA8',110)); c.l([(x+11,y+10),(x+15,y+10)],'#7A3E2E',1.5)
    b=o.get('beard')
    if b in('full','short','stubble'): c.p(bez((x-2,y+8),(x+2,y+22 if b=='full' else 18),(x+16,y+12))+[(x+17,y+8),(x+6,y+12)],hc if b!='stubble' else hx(hc,80))
    elif b=='moustache': c.p([(x+9,y+8),(x+17,y+7),(x+15,y+10)],hc)
    g=o.get('glasses')
    if g: c.r(x+5,y-2,9,7,INK if g=='sun' else None,rad=2,o=INK,ow=1.6); c.l([(x+5,y+1),(x-3,y)],INK,1.4)
    if hd=='cap': c.p(bez((x-17,y-2),(x-14,y-24),(x+4,y-22))+bez((x+4,y-22),(x+16,y-18),(x+16,y-4)),'#1491FF'); c.p([(x+10,y-6),(x+28,y-4),(x+26,y),(x+10,y-2)],'#0E6FCC')
    elif hd=='beanie': c.p(bez((x-18,y-2),(x-16,y-28),(x,y-28))+bez((x,y-28),(x+16,y-26),(x+17,y-3)),'#E8722A'); c.r(x-18,y-9,36,8,'#C95A18',rad=3)
    elif hd=='turban': c.p(bez((x-19,y),(x-22,y-30),(x,y-30))+bez((x,y-30),(x+20,y-28),(x+17,y-2))+bez((x+17,y-2),(x+6,y-10),(x-19,y)),'#E0A030')
    elif hd=='headphones': c.arc(x-2,y,18,20,200,340,INK,3); c.r(x-10,y-4,12,15,'#46C6F0',rad=4)
def person_side(o,s):
    c=C(PW,PH); x,y=30,20; bob=-1.5 if s==0 else 0
    c.shadow(x,104,16,4,70,2)
    hy=y+46+bob; sa=26*s; dk=hx(PANTS,255)
    far=(70,82,140,255)
    # far arm + far leg (behind), near leg + torso + near arm (front)
    limb(c,x,y+22+bob,-sa,24,8,hx(o['shirt'],255) if False else o['shirt'],'hand',4.5,o['skin'])
    if s==0: limb(c,x,hy,-14,36,10,far,'shoe',0,SHOE); limb(c,x,hy,10,38,10,PANTS,'shoe',0,SHOE)
    else: limb(c,x,hy,-sa,38,10,far,'shoe',0,SHOE); limb(c,x,hy,sa,38,10,PANTS,'shoe',0,SHOE)
    c.r(x-11,y+16+bob,22,34,o['shirt'],rad=8)
    if o['shirt']=='#FFFFFF': c.r(x-11,y+16+bob,22,34,None,rad=8,o='#AEB8CC',ow=1.2)
    limb(c,x+1,y+22+bob,sa,24,8,dark(o['shirt'],.86) if o['shirt']!='#FFFFFF' else '#E6EAF2','hand',4.5,o['skin'])
    head_side(c,x,y+bob,o)
    return c
def person_sheet(o):
    rows=[[person_front(o,s) for s in SW],[person_front(o,s,True) for s in SW],[person_side(o,s) for s in SW]]
    return sheet(rows,PW,PH,4)
def sheet(rows,w,h,cell):
    out=Image.new('RGBA',(len(rows[0])*w*S,len(rows)*h*S),(0,0,0,0))
    for r,row in enumerate(rows):
        for f,c in enumerate(row): out.alpha_composite(dotmatrix(c.im,cell,1.0),(f*w*S,r*h*S))
    return out

# ---- pets ----
def pet_side(kind,col,s,tail=0,idle=False):
    c=C(QW,QH); f=COL[col]; d=dark(f); out='#C9CCD6' if col=='white' else None
    c.shadow(26,40,18,3,60,2)
    ta=tail*18  # tail angle offset (wag)
    if kind=='dog':
        bx=(10,20); c.l(bez(bx,(2+ta*.2,12-ta*.1),(6+ta*.35,4)),d if col=='white' else f,4)
        legs=[(13,1),(19,-1),(31,-1),(37,1)]
    else:
        c.l(bez((11,24),(0+ta*.2,18),(6+ta*.35,2)),d if col=='white' else f,3.5)
        legs=[(14,1),(20,-1),(30,-1),(35,1)]
    for k,(lx,ph) in enumerate(legs):
        sw=0 if idle else 3*s*ph; lift=0 if idle else max(0,-s*ph)*2
        c.r(lx+sw,26-lift if kind=='dog' else 27-lift,5 if kind=='dog' else 4,13 if kind=='dog' else 12,d if k in(1,3) else f,rad=2)
    if kind=='dog':
        c.e(25,22,15,9,f,o=out,ow=1); c.e(40,13,9,8.5,f,o=out,ow=1)
        c.e(47,16,5,3.6,dark(f,.9) if col!='black' else '#4A4252'); c.e(51,14.6,1.8,1.6,INK)
        c.p([(34,7),(31,9),(32,20),(36,18)],d); c.e(42,11,1.6,1.8,INK if col!='black' else '#FFFFFF'); c.r(33,19,8,3,'#1491FF',rad=1.5)
    else:
        c.e(25,24,13,8,f,o=out,ow=1)
        c.p([(33,8),(35,-1),(39,6)],f); c.p([(42,6),(46,-1),(47,9)],f)
        c.p([(34.5,6),(35.5,2),(37.5,6)],'#F5A3B8'); c.p([(43.5,6),(45.5,2),(46,7)],'#F5A3B8')
        c.e(40,13,8.5,7.5,f,o=out,ow=1)
        if col in('orange','grey','brown'):
            for k in range(3): c.l([(19+k*5,17),(20+k*5,23)],d,1.6)
        c.e(37,12,1.4,2,'#12A37F'); c.e(43,12,1.4,2,'#12A37F'); c.p([(39.4,15.5),(40.6,15.5),(40,16.6)],'#E5708C'); c.r(34,19,11,2.6,'#E5484D',rad=1.3)
    return c
def pet_front(kind,col,s,back=False):
    c=C(QW,QH); f=COL[col]; d=dark(f); out='#C9CCD6' if col=='white' else None; x=28
    c.shadow(x,40,14,3,60,2)
    if back:
        c.e(x,22,11,12,f,o=out,ow=1)
        c.l(bez((x,14),(x+3*s,4),(x+6*s,0)),d if col=='white' else f,4)        # tail up, wagging
        for k,lx in enumerate((x-9,x+4)):
            lift=max(0,(s if k==0 else -s))*3; c.r(lx,28-lift,5,11,d,rad=2)
        if kind=='dog': c.r(x-8,8,16,3,'#1491FF',rad=1.5)
        c.e(x,8,9,7,f,o=out,ow=1)
        if kind=='cat': c.p([(x-8,4),(x-6,-3),(x-2,2)],f); c.p([(x+2,2),(x+6,-3),(x+8,4)],f)
        else: c.e(x-9,9,3,6,d); c.e(x+9,9,3,6,d)
        return c
    c.e(x,26,10,9,f,o=out,ow=1)
    for k,lx in enumerate((x-8,x+3)):
        lift=max(0,(s if k==0 else -s))*3; c.r(lx,28-lift,5,11,f if k==0 else d,rad=2)
    if kind=='dog':
        c.e(x,13,10,9.5,f,o=out,ow=1); c.p([(x-9,6),(x-13,9),(x-11,20),(x-7,17)],d); c.p([(x+9,6),(x+13,9),(x+11,20),(x+7,17)],d)
        c.e(x,17,5,3.6,dark(f,.9) if col!='black' else '#4A4252'); c.e(x,15.5,2,1.6,INK)
        c.e(x-4,11,1.6,1.8,INK if col!='black' else '#FFFFFF'); c.e(x+4,11,1.6,1.8,INK if col!='black' else '#FFFFFF'); c.r(x-6,21,12,3,'#1491FF',rad=1.5)
    else:
        c.p([(x-9,8),(x-7,-1),(x-2,5)],f); c.p([(x+2,5),(x+7,-1),(x+9,8)],f)
        c.e(x,13,9,8,f,o=out,ow=1); c.e(x-3.5,12,1.4,2,'#12A37F'); c.e(x+3.5,12,1.4,2,'#12A37F')
        c.p([(x-.8,15.5),(x+.8,15.5),(x,16.6)],'#E5708C'); c.r(x-5,20,10,2.6,'#E5484D',rad=1.3)
    return c
def pet_sheet(kind,col):
    rows=[[pet_front(kind,col,s) for s in SW],[pet_front(kind,col,s,True) for s in SW],
          [pet_side(kind,col,s,tail=s) for s in SW],[pet_side(kind,col,0,tail=t,idle=True) for t in (0,1,0,-1)]]
    return sheet(rows,QW,QH,3)

OUTP='/home/claude/team-anaira/public/art/sprites'; OUTQ='/home/claude/team-anaira/public/art/pets'
def job(t):
    if t[0]=='p':
        _,g,i=t; o=dict((FRONT if g=='f' else BACK)[i]); o.setdefault('outfit','tee')
        person_sheet(o).save(f'{OUTP}/walk{g}_{i}.webp',lossless=True)
    else:
        _,kind,col=t; pet_sheet(kind,col).save(f'{OUTQ}/{kind}_{col}.webp',lossless=True)
    return t
if __name__=='__main__':
    tasks=[('p','f',i) for i in range(16)]+[('p','b',i) for i in range(12)]+[('q',k,c) for k in('dog','cat') for c in COL]
    if len(sys.argv)>1: tasks=tasks[:1]+[('p','f',7),('p','b',8),('q','dog','golden'),('q','cat','orange')]
    with ProcessPoolExecutor(8) as ex: print(len(list(ex.map(job,tasks))))
