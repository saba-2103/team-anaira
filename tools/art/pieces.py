# Splits the room into separately placed pieces so the web page can spread them across any screen width.
# Every piece is drawn in base coordinates (1680x1200) and stored with its bounding box and the x of the
# group it belongs to (gx). The page shifts each piece by mx(gx) - gx, where mx stretches the layout.
import sys, os, json; sys.path.insert(0,'/home/claude/lab')
from room2 import *
from dot import stipple
from concurrent.futures import ProcessPoolExecutor
OUT='/home/claude/team-anaira/public/art/room'
CITIES=['Bengaluru','Mumbai','Pune']
ROOM=dict(cell=7); PROP=dict(cell=4,jitter=.25,cjit=14,minr=1.0,maxr=.62)
def plants(c,lst):
    for (px,py,s,k) in lst: plant(c,px,py,s,k)
PLANTS=[(342,232,1.2,1),(176,250,1,0),(1504,250,1,1),(176,880,1.1,0),(1504,880,1.1,1),(80,300,1,1),(W2-80,300,1,0),
        (300,1150,1.2,1),(800,1170,1,0),(1330,1160,1.2,1),(760,960,.9,0),(80,1180,1,0),(W2-80,1180,1,1)]
def shared():
    P=[]  # (id, gx, anchor, style, drawfn)
    P.append(('shelfwall',334,'map',ROOM,lambda c:(c.rshadow(244,40,180,112,8,35,5,4),c.r(244,166,180,6,'#C99A6B',rad=2),[c.r(256+k*14,146,10,20,col,rad=2) for k,col in enumerate(['#1491FF','#E5484D','#12A37F','#E8722A','#5B63D6'])])))
    P.append(('motor',334,'map',PROP,lambda c:motor_screen(c)))
    P.append(('clock',886,'map',ROOM,lambda c:(c.e(886,60,14,14,'#FFFFFF',o='#2B3566',ow=2.5),c.l([(886,60),(886,51)],'#2B3566',2),c.l([(886,60),(893,63)],'#2B3566',2))))
    P.append(('doorL',0,'left',ROOM,lambda c:doorway(c,0,True)))
    P.append(('doorR',W2,'right',ROOM,lambda c:doorway(c,W2-36,False)))
    for k,kind in enumerate(['Motor','Health','Life','Credit']):
        x,y=[224,1456,224,1456][k],[350,350,810,810][k]
        P.append((f'holo{k}',x,'map',ROOM,lambda c,x=x,y=y,kind=kind:hologram(c,x,y,kind)))
    xs=[(310,330),(585,330),(860,330),(1135,330),(310,640),(1135,640)]
    for i,(x,y) in enumerate(xs): P.append((f'bay{i}',x+117.5,'map',ROOM,lambda c,x=x,y=y,i=i:bay(c,x,y,235,180,TEAMC[i],i)))
    P.append(('lounge',860,'map',ROOM,lambda c:(lounge(c,590,610,540,230),c.e(840,565,70,20,None,o='#BFD8FF',ow=2),c.e(840,565,46,12,None,o='#DCE9FF',ow=1.5))))
    P.append(('coolerL',92,'map',ROOM,lambda c:cooler(c,92,700))); P.append(('coolerR',W2-92,'map',ROOM,lambda c:cooler(c,W2-92,700)))
    P.append(('pingpong',565,'map',ROOM,lambda c:pingpong(c,440,960))); P.append(('carrom',1080,'map',ROOM,lambda c:carrom(c,1080,1040)))
    P.append(('shelfL',165,'map',ROOM,lambda c:shelf(c,90,1080))); P.append(('shelfR',W2-165,'map',ROOM,lambda c:shelf(c,W2-240,1080)))
    for k,pl in enumerate(PLANTS): P.append((f'plant{k}',pl[0],'map',ROOM,lambda c,pl=pl:plant(c,*pl)))
    return P
def motor_screen(c):
    c.r(244,40,180,112,'#0B1446',rad=8,o='#1491FF',ow=3)
    c.t(256,50,'MOTOR · LIVE',13,'#4FA8FF',MONO)
    x,y=300,98
    c.p([(x-44,y+8),(x-40,y-6),(x-22,y-10),(x-10,y-26),(x+18,y-27),(x+32,y-10),(x+44,y-6),(x+46,y+8)],'#46C6F0')
    c.p([(x-6,y-22),(x+16,y-23),(x+26,y-11),(x-16,y-10)],'#0B1446')
    for wx in (-26,28): c.e(x+wx,y+9,10,10,'#0B1446'); c.e(x+wx,y+9,6,6,'#FFFFFF')
    c.l([(x+56,y-6),(x+66,y+4),(x+84,y-16)],'#12A37F',5)
    c.t(256,124,'1,284 SETTLED',13,'#FFFFFF',MONO)
def menu(c,city):
    d,sd=DISH[city]
    c.r(1346,30,196,118,'#14213F',rad=8,o='#C99A6B',ow=5)
    c.t(1360,42,"TODAY'S SPECIAL",11,'#46C6F0',MONO); c.t(1360,60,d,26,'#FFFFFF',SERIF)
    c.t(1360,96,sd,13,'#F2B544',MONO); c.t(1360,122,'~ on the house ~',11,'#9AA3C7',MONO)
def per_city(city):
    l,r=NEXT[city]
    return [('window',654,'map',ROOM,lambda c:window2(c,city)),
            ('kitchen',1160,'map',ROOM,lambda c:kitchen2(c,city)),
            ('menu',1444,'map',PROP,lambda c:menu(c,city)),
            ('signL',200,'map',PROP,lambda c:signpost_text(c,200,True,l)),
            ('signR',W2-200,'map',PROP,lambda c:signpost_text(c,W2-200,False,r))]
def render(task):
    folder,i=task
    pid,gx,anchor,style,fn=(shared() if folder=='shared' else per_city(folder.capitalize()))[i]
    c=C(W2,H2); fn(c)
    bb=c.im.getbbox()
    if not bb: return None
    cs=style['cell']*S; m=cs*2
    x0=max(0,bb[0]-m)//cs*cs; y0=max(0,bb[1]-m)//cs*cs; x1=min(c.im.width,bb[2]+m); y1=min(c.im.height,bb[3]+m)
    crop=c.im.crop((x0,y0,x1,y1))
    st=stipple(crop,seed=sum(map(ord,pid))%97,**style)
    b2=st.getbbox()
    if not b2: return None
    st=st.crop(b2); X=(x0+b2[0])/S; Y=(y0+b2[1])/S
    os.makedirs(f'{OUT}/{folder}',exist_ok=True)
    st.save(f'{OUT}/{folder}/{pid}.webp',quality=86)
    return dict(id=pid,src=f'/art/room/{folder}/{pid}.webp',x=round(X,1),y=round(Y,1),w=round(st.width/S,1),h=round(st.height/S,1),gx=gx,anchor=anchor)
def tile():
    # Repeating background: floor + grid + back wall, 480 base px wide (grid lines every 96 and 160 line up).
    Wt=480; c=C(Wt,H2,'#FFFFFF')
    c.vgrad(0,200,Wt,H2-200,'#F1F2F5','#E7EAF0')
    for yy in range(240,H2,64): c.l([(0,yy),(Wt,yy)],'#E2E5EC',1)
    for xx in range(48,Wt,96): c.l([(xx,212),(xx,H2)],'#E5E8EE',1)
    c.vgrad(0,0,Wt,212,'#FCFCFB','#F2F2EF')
    for xx in range(80,Wt,160): c.l([(xx,12),(xx,204)],'#E9E9E5',1.5)
    c.r(0,0,Wt,12,'#E4E7EE'); c.r(0,9,Wt,3,'#BFD8FF'); c.r(0,200,Wt,12,'#C3CADA')
    st=stipple(c.im,cell=7,bg=(255,255,255,255),seed=11)
    os.makedirs(f'{OUT}/shared',exist_ok=True); st.convert('RGB').save(f'{OUT}/shared/tile.webp',quality=86)
    for side in ('L','R'):
        w=C(36,H2-212); w.r(0,0,36,H2-212,'#E8EAEF'); w.r(34 if side=='L' else 0,0,2,H2-212,'#D7DBE4')
        stipple(w.im,cell=7,bg=(255,255,255,255),seed=5).convert('RGB').save(f'{OUT}/shared/wall{side}.webp',quality=86)
if __name__=='__main__':
    tasks=[('shared',i) for i in range(len(shared()))]+[(c.lower(),i) for c in CITIES for i in range(len(per_city(c)))]
    with ProcessPoolExecutor(8) as ex:
        f=ex.submit(tile); res=list(ex.map(render,tasks)); f.result()
    man={'shared':[],'bengaluru':[],'mumbai':[],'pune':[]}
    for (folder,_),r in zip(tasks,res):
        if r: man[folder].append(r)
    json.dump(man,open('/home/claude/team-anaira/data/roomArt.json','w'),indent=0)
    print({k:len(v) for k,v in man.items()})
