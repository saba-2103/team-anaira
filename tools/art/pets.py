import sys; sys.path.insert(0,'/home/claude/lab')
from draw import *; from dot import dotmatrix
from sprites import bez, INK
COL={'brown':'#8B5A35','black':'#2E2836','white':'#F6F3EC','golden':'#E0A84A','grey':'#9AA0AC','orange':'#E8823A'}
def shade(c,k): return hx(c,k)
def dark(h,f=.72):
    h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]; return '#%02x%02x%02x'%(int(r*f),int(g*f),int(b*f))
def dog(col):
    c=C(56,44); f=COL[col]; d=dark(f); out='#C9CCD6' if col=='white' else None
    c.shadow(26,40,18,3,60,2)
    c.l(bez((10,20),(2,12),(6,4)),d if col=='white' else f,4)                      # tail up
    for x in (13,19,31,37): c.r(x,26,5,13,d if x in(19,37) else f,rad=2)
    c.e(25,22,15,9,f,o=out,ow=1)                             # body
    c.e(40,13,9,8.5,f,o=out,ow=1)                            # head
    c.e(47,16,5,3.6,dark(f,.9) if col!='black' else '#4A4252')  # snout
    c.e(51,14.6,1.8,1.6,INK)                                 # nose
    c.p([(34,7),(31,9),(32,20),(36,18)],d)                   # floppy ear
    c.e(42,11,1.6,1.8,INK if col!='black' else '#FFFFFF')    # eye
    c.r(33,19,8,3,'#1491FF',rad=1.5)                         # collar
    return c
def cat(col):
    c=C(56,44); f=COL[col]; d=dark(f); out='#C9CCD6' if col=='white' else None
    c.shadow(26,40,17,3,60,2)
    c.l(bez((11,24),(0,18),(6,2)),d if col=='white' else f,3.5)                     # tail curl
    for x in (14,20,30,35): c.r(x,27,4,12,d if x in(20,35) else f,rad=2)
    c.e(25,24,13,8,f,o=out,ow=1)
    c.p([(33,8),(35,-1),(39,6)],f); c.p([(42,6),(46,-1),(47,9)],f)
    c.p([(34.5,6),(35.5,2),(37.5,6)],'#F5A3B8'); c.p([(43.5,6),(45.5,2),(46,7)],'#F5A3B8')
    c.e(40,13,8.5,7.5,f,o=out,ow=1)
    if col in('orange','grey','brown'):
        for k in range(3): c.l([(19+k*5,17),(20+k*5,23)],d,1.6)
    c.e(37,12,1.4,2,'#12A37F'); c.e(43,12,1.4,2,'#12A37F')
    c.p([(39.4,15.5),(40.6,15.5),(40,16.6)],'#E5708C')
    c.r(34,19,11,2.6,'#E5484D',rad=1.3)
    return c
if __name__=='__main__':
    import os; os.makedirs('out_pets',exist_ok=True)
    for kind,fn in (('dog',dog),('cat',cat)):
        for col in COL:
            dotmatrix(fn(col).im,3,1.0).save(f'out_pets/{kind}_{col}.png')
