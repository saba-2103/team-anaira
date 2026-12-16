import sys, json
sys.path.insert(0,'/home/claude/lab')
from sprites import *; from dot import dotmatrix, stipple
from room import room
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
FRONT=[dict(skin=SKIN[1],hc=HAIRC[0],hair='short',beard='short',glasses='rect',shirt='#1491FF',outfit='shirt'),
 dict(skin=SKIN[0],hc=HAIRC[1],hair='long',jewel='bindi',shirt='#E8722A',outfit='kurta'),
 dict(skin=SKIN[2],hc=HAIRC[3],hair='curly',glasses='round',shirt='#12A37F',outfit='hoodie'),
 dict(skin=SKIN[4],hc=HAIRC[2],hair='bun',jewel='studs',shirt='#F5B3C6',outfit='tee'),
 dict(skin=SKIN[3],hc=HAIRC[3],hair='buzz',beard='full',glasses='sun',shirt='#FFFFFF',outfit='tee'),
 dict(skin=SKIN[1],hc=HAIRC[0],hair='sidepart',beard='moustache',shirt='#2B3566',outfit='blazer'),
 dict(skin=SKIN[0],hc=HAIRC[0],hair='wavy',glasses='rect',jewel='hoops',shirt='#5B63D6',outfit='tee'),
 dict(skin=SKIN[2],hc=HAIRC[0],hair='short',head='turban',beard='full',shirt='#46C6F0',outfit='shirt'),
 dict(skin=SKIN[4],hc=HAIRC[1],hair='long',head='hijab',shirt='#9AD07A',outfit='tee'),
 dict(skin=SKIN[5],hc=HAIRC[0],hair='quiff',beard='stubble',head='headphones',shirt='#F2B544',outfit='hoodie'),
 dict(skin=SKIN[1],hc=HAIRC[4],hair='bald',glasses='round',beard='short',shirt='#8C8CF2',outfit='sweater'),
 dict(skin=SKIN[3],hc=HAIRC[1],hair='braid',jewel='bindi',shirt='#E5484D',outfit='saree'),
 dict(skin=SKIN[0],hc=HAIRC[2],hair='short',head='cap',shirt='#12A37F',outfit='tee'),
 dict(skin=SKIN[2],hc=HAIRC[0],hair='ponytail',glasses='round',shirt='#1491FF',outfit='shirt'),
 dict(skin=SKIN[4],hc=HAIRC[3],hair='curly',beard='short',head='beanie',shirt='#2B3566',outfit='hoodie'),
 dict(skin=SKIN[1],hc=HAIRC[1],hair='bun',jewel='nosepin',glasses='rect',shirt='#FFFFFF',outfit='blazer')]
BACK=[dict(skin=SKIN[k%6],hc=HAIRC[k%4],hair=h,head=hd,shirt=SHIRT[k]) for k,(h,hd) in enumerate([('short',None),('long',None),('curly',None),('bun',None),('buzz',None),('ponytail',None),('braid',None),('short','cap'),('wavy',None),('bald',None),('short','headphones'),('long',None)])]
def job(task):
    kind,i=task
    if kind=='room':
        city=i; c=room(city); st=stipple(c.im,cell=7,bg=(255,255,255,255),seed=hash(city)%100)
        p=f'out/room_{city}.png'; st.convert('RGB').save(p,optimize=True); return p
    if kind=='front': im=sit_front(FRONT[i]).im
    elif kind=='back': im=sit_back(BACK[i]).im
    elif kind=='walk': im=walker(FRONT[[0,3,6,9,11,13][i]]).im
    elif kind=='lounge': im=lounger(FRONT[[1,4,10,12][i]],['#F2B544','#E5484D','#2E9B9F','#5B63D6'][i]).im
    elif kind=='polly':
        face,crest=i; im=polly(face,crest).im; i=f'{face}_{crest[1:]}'
    p=f'out/{kind}_{i}.png'; dotmatrix(im,4,1.0).save(p,optimize=True); return p
tasks=[('room',c) for c in ['Bengaluru','Mumbai','Pune']]+[('front',i) for i in range(16)]+[('back',i) for i in range(12)]+[('walk',i) for i in range(6)]+[('lounge',i) for i in range(4)]
tasks+= [('polly',(f,'#46C6F0')) for f in ['happy','neutral','wink','love','alert','sleepy']]
tasks+= [('polly',('happy',c)) for c in ['#1491FF','#E5484D','#12A37F','#E8722A']]
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: res=list(ex.map(job,tasks))
    print(len(res)); json.dump(res,open('out/list.json','w'))
