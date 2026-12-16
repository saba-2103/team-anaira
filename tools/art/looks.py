# Walking + beanbag poses for every seated look, so a person keeps their look when they get up.
import sys, os; sys.path.insert(0,'/home/claude/lab')
from render_all import FRONT, BACK
from sprites import walker, lounger, sit_front
from dot import dotmatrix
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
BAGS=['#F2B544','#E5484D','#2E9B9F','#5B63D6']
OUT='/home/claude/team-anaira/public/art/sprites'
def job(t):
    kind,g,i=t; o=(FRONT if g=='f' else BACK)[i]
    o=dict(o); o.setdefault('outfit','tee')
    im={'walk':lambda: walker(o),'lounge':lambda: lounger(o,BAGS[(i+(g=='b'))%4]),'sit':lambda: sit_front(o)}[kind]().im
    p=f'{OUT}/{kind}{g}_{i}.webp'; dotmatrix(im,4,1.0).save(p,lossless=True); return p
if __name__=='__main__':
    tasks=[(k,'f',i) for k in('walk','lounge') for i in range(16)]+[(k,'b',i) for k in('walk','lounge','sit') for i in range(12)]
    with ProcessPoolExecutor(8) as ex: r=list(ex.map(job,tasks))
    print(len(r))
