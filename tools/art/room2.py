# v2 room: 1680x900, top wall doubles as the navbar (blank slots at x24-224 and x1556-1666 for DOM signs).
from room import *
from draw import *
W2=1680
def window2(c,city,X=444,Y=26,W=420,Hh=152):
    c.rshadow(X-8,Y-6,W+16,Hh+14,10,40,6,4)
    c.r(X-8,Y-6,W+16,Hh+14,'#FFFFFF',rad=10,o='#DCE1EA',ow=1.5)
    sky=C(W,Hh); sky.vgrad(0,0,W,Hh,'#2F63C8','#9CC0F2'); s=sky; wc='#F4F8FF'
    for cx,cy,r in [(50,30,16),(74,26,20),(100,32,14),(300,40,18),(326,34,22),(354,42,14)]: s.e(cx,cy,r,r*.7,(255,255,255,220))
    if city=='Bengaluru':
        for x,y,w in [(10,70,28),(40,58,24),(330,62,26),(360,76,30),(392,66,22)]: s.r(x,y,w,Hh-y,(230,238,255,235))
        s.r(125,104,170,Hh-104,wc); s.r(179,88,62,18,wc); s.e(210,90,30,30,wc); s.r(208,52,4,12,wc)
        for k in range(10): s.r(135+k*16,112,5,40,(200,215,245,255))
        for cx in (20,58,96,330,372,410): s.e(cx,Hh-8,22,18,(214,238,226,255))
    elif city=='Mumbai':
        for x,y,w in [(262,40,26),(292,58,20),(316,30,28),(348,52,24),(376,70,30),(404,46,16)]: s.r(x,y,w,Hh-y,(230,238,255,235))
        s.r(0,Hh-26,W,26,(70,120,210,255)); s.l([(0,Hh-30),(262,Hh-34)],wc,3)
        for px in (70,175):
            s.l([(px-10,Hh-30),(px,Hh-96),(px+10,Hh-30)],wc,3)
            for dx in (-55,-36,-18,18,36,55): s.l([(px,Hh-90),(px+dx,Hh-31)],(240,245,255,200),1)
        for xx in range(20,250,40): s.l([(xx,Hh-14),(xx+16,Hh-14)],(255,255,255,140),1.5)
    else:
        s.p([(0,Hh-50),(60,Hh-86),(140,Hh-60),(220,Hh-96),(300,Hh-64),(360,Hh-92),(W,Hh-58),(W,Hh),(0,Hh)],(150,185,226,255))
        s.p([(0,Hh-30),(90,Hh-52),(200,Hh-34),(300,Hh-50),(W,Hh-32),(W,Hh),(0,Hh)],(170,214,190,255))
        s.r(130,Hh-44,170,44,(236,214,190,255))
        for x in (124,176,242,290): s.r(x,Hh-58,24,58,(226,196,166,255),rad=6)
        s.r(202,Hh-30,26,30,(150,110,90,255),rad=10)
    c.im.paste(sky.im,(X*S,Y*S),sky.im)
    c.r(X,Y,W,Hh,(0,0,0,0),o='#FFFFFF',ow=6); c.l([(X+W/2,Y),(X+W/2,Y+Hh)],'#FFFFFF',5)
    c.p([(X+40,Y+4),(X+80,Y+4),(X+20,Y+Hh-4),(X+4,Y+Hh-4),(X+4,Y+80)],(255,255,255,40))
def kitchen2(c,city,x0=910):
    for k in range(4): c.r(x0+k*104,30,98,56,'#FFFFFF',rad=4,o='#AEB8CC',ow=2); c.r(x0+k*104+40,74,20,4,'#C99A6B',rad=2)
    c.r(x0,92,420,56,'#DDEAF8')
    for yy in range(92,148,10): c.l([(x0,yy),(x0+420,yy)],'#B9CBE4',1)
    for xx in range(x0,x0+420,20): c.l([(xx,92),(xx,148)],'#C6D5EA',1)
    c.r(x0-4,148,430,14,'#FFFFFF',rad=3,o='#DCE1EA',ow=1); c.r(x0-4,160,430,40,'#E3C39C',rad=3)
    for k in range(5): c.r(x0+6+k*84,166,76,28,'#EBD2B2',rad=3); c.r(x0+36+k*84,170,16,3,'#B98858',rad=1)
    c.r(x0+20,112,44,36,'#2B3566',rad=6); c.r(x0+30,120,24,10,'#46C6F0',rad=2); c.r(x0+80,124,22,24,'#E5484D',rad=8); c.r(x0+300,118,40,30,'#FFFFFF',rad=4,o='#C9D0DE',ow=1.5)
    plant(c,x0+390,128,.6,1)
    for lx in (x0+170,x0+300,x0+430):
        c.l([(lx,0),(lx,196)],'#C9D0DE',1.2); c.p([(lx-16,214),(lx+16,214),(lx+8,198),(lx-8,198)],'#2B3566'); c.glow(lx,222,30,16,'#FFE6A8',110,10)
    ix=x0+120
    c.rshadow(ix,236,380,40,10,60,8,8)
    c.r(ix,262,380,26,'#E3C39C',rad=6); c.r(ix,234,380,34,'#FFFFFF',rad=8,o='#AEB8CC',ow=2)
    dish(c,city,ix+40,250)
    for sx in range(ix+30,ix+380,58): c.shadow(sx,312,16,5,60,3); c.e(sx,300,15,8,'#2B3566'); c.e(sx,297,15,8,'#3C4A85')
def cooler(c,x,y):
    c.shadow(x,y+44,20,6,60,3); c.r(x-16,y,32,46,'#FFFFFF',rad=4,o='#AEB8CC',ow=1.5)
    c.r(x-12,y-34,24,36,(190,225,255,200),rad=8,o='#9CC0F2',ow=1.5); c.r(x-4,y+12,8,5,'#46C6F0',rad=1)
H2=1200
def pingpong(c,x,y,w=250,h=136):
    c.rshadow(x,y,w,h,8,60,10,10)
    for lx in (x+16,x+w-16):
        for ly in (y+h-4,): c.r(lx-3,ly,6,16,'#8A93A8',rad=2)
    c.r(x,y,w,h,'#2E7D9A',rad=6,o='#FFFFFF',ow=3); c.l([(x+4,y+h/2),(x+w-4,y+h/2)],'#FFFFFF',1.5)
    c.r(x+w/2-3,y-6,6,h+12,'#E9ECF2',rad=2); c.l([(x+w/2,y-6),(x+w/2,y+h+6)],'#AEB8CC',1)
    c.e(x+50,y+40,14,14,'#E5484D'); c.r(x+44,y+52,12,18,'#C98A4B',rad=3)
    c.e(x+w-60,y+h-46,14,14,'#000030'); c.r(x+w-66,y+h-34,12,18,'#C98A4B',rad=3)
    c.e(x+w*.62,y+h*.35,5,5,'#FFFFFF',o='#F2B544',ow=1)
def carrom(c,cx,cy,s=120):
    c.e(cx,cy+12,150,60,'#F3E2C9'); c.e(cx,cy+12,136,52,None,o='#E0A45A',ow=3)
    c.rshadow(cx-s/2,cy-s/2,s,s,6,60,8,8)
    c.r(cx-s/2,cy-s/2,s,s,'#6B3E26',rad=6); c.r(cx-s/2+10,cy-s/2+10,s-20,s-20,'#F0D9A8',rad=2)
    for dx in (-1,1):
        for dy in (-1,1): c.e(cx+dx*(s/2-16),cy+dy*(s/2-16),7,7,'#1B1B2F')
    c.e(cx,cy,16,16,None,o='#C9361F',ow=1.5); c.e(cx,cy,4,4,'#E5484D')
    for k,(dx,dy) in enumerate([(-8,-6),(9,-5),(0,10),(-12,8),(12,9),(4,-14)]): c.e(cx+dx,cy+dy,4,4,'#FFFFFF' if k%2 else '#2B3566')
def shelf(c,x,y):
    c.rshadow(x,y,150,46,4,50,6,6); c.r(x,y,150,46,'#E3C39C',rad=4,o='#C99A6B',ow=2)
    cols=['#1491FF','#E5484D','#12A37F','#E8722A','#5B63D6','#F2B544','#2B3566','#9AD07A']
    for k in range(12): c.r(x+8+k*11,y+8,8,30-(k%3)*4,cols[k%8],rad=1)
def doorway(c,x,left=True):
    # Futuristic door in the side wall, both leaves swung open into the room.
    y0,y1=404,586; ox=36 if left else W2-36; sg=1 if left else -1
    c.r(x,y0-8,36,y1-y0+16,'#D9DEE8')                                  # frame
    c.vgrad(x+4 if left else x,y0,32,y1-y0,'#1B2A5C','#3B6FD0')         # glimpse of the corridor beyond
    for k in range(4): c.r(x+(8 if left else 4),y0+20+k*40,20,3,(140,220,255,140),rad=1.5)
    c.r(ox-(3 if left else 0),y0-8,3,y1-y0+16,'#46C6F0')               # LED edge
    c.glow(ox+sg*10,(y0+y1)/2,14,(y1-y0)/2,'#46C6F0',90,4)
    for yy,h in ((y0,(y1-y0)/2),((y0+y1)/2,(y1-y0)/2)):               # two glass leaves, swung in
        leaf=[(ox,yy),(ox+sg*58,yy+16),(ox+sg*58,yy+h+12),(ox,yy+h)]
        c.p(leaf,(214,236,252,215),o='#9FB4D6',ow=1.5)
        c.l([(ox+sg*58,yy+16),(ox+sg*58,yy+h+12)],'#46C6F0',2.5)
        c.l([(ox+sg*24,yy+26),(ox+sg*30,yy+h-6)],(255,255,255,200),2)
    c.r(ox+(4 if left else -64),y1+10,60,8,(70,198,240,120),rad=4)      # light strip on the floor
def signpost(c,cx,left=True,y=420):
    # Holo signpost: slim metal pole on a glowing base, navy arrow board with a cyan edge.
    bw,bh=168,50; bx=cx-bw/2
    c.shadow(cx,y+196,30,7,70,4)
    c.glow(cx,y+194,26,7,'#46C6F0',120,4)
    c.e(cx,y+192,22,6,'#E7ECF5',o='#46C6F0',ow=2)
    c.r(cx-4,y+bh-4,8,146,'#C9D2E2',rad=3,o='#8E9AB4',ow=1); c.r(cx-1,y+bh,2,140,'#46C6F0')
    tip=22
    pts=[(bx,y+bh/2),(bx+tip,y),(bx+bw,y),(bx+bw,y+bh),(bx+tip,y+bh)] if left else [(bx,y),(bx+bw-tip,y),(bx+bw,y+bh/2),(bx+bw-tip,y+bh),(bx,y+bh)]
    c.rshadow(bx,y,bw,bh,6,50,6,6)
    c.glow(cx,y+bh/2,bw/2,bh/2,'#46C6F0',70,6)
    c.p(pts,'#0B1446',o='#46C6F0',ow=3)
def room2(city):
    c=C(W2,H2,'#FFFFFF')
    c.vgrad(0,200,W2,H2-200,'#F1F2F5','#E7EAF0')
    for yy in range(240,H2,64): c.l([(36,yy),(W2-36,yy)],'#E2E5EC',1)
    for xx in range(36,W2-36,96): c.l([(xx,212),(xx,H2)],'#E5E8EE',1)
    c.vgrad(0,0,W2,212,'#FCFCFB','#F2F2EF')
    for xx in range(0,W2,160): c.l([(xx,12),(xx,204)],'#E9E9E5',1.5)
    c.r(0,0,W2,12,'#E4E7EE'); c.r(40,9,W2-80,3,'#BFD8FF'); c.r(0,200,W2,12,'#C3CADA')
    c.r(0,212,36,H2-212,'#E8EAEF'); c.r(W2-36,212,36,H2-212,'#E8EAEF'); c.r(34,212,2,H2-212,'#D7DBE4'); c.r(W2-36,212,2,H2-212,'#D7DBE4')
    window2(c,city)
    c.rshadow(244,40,180,112,8,35,5,4)
    kitchen2(c,city)
    c.r(244,166,180,6,'#C99A6B',rad=2)
    for k,col in enumerate(['#1491FF','#E5484D','#12A37F','#E8722A','#5B63D6']): c.r(256+k*14,146,10,20,col,rad=2)
    c.e(886,60,14,14,'#FFFFFF',o='#2B3566',ow=2.5); c.l([(886,60),(886,51)],'#2B3566',2); c.l([(886,60),(893,63)],'#2B3566',2)
    doorway(c,0,True); doorway(c,W2-36,False)
    for k,kind in enumerate(['Motor','Health','Life','Credit']):
        hologram(c,[224,1456,224,1456][k],[350,350,810,810][k],kind)
    xs=[310,585,860,1135]
    for i in range(4): bay(c,xs[i],330,235,180,TEAMC[i],i)
    bay(c,310,640,235,180,TEAMC[4],4); bay(c,1135,640,235,180,TEAMC[5],5)
    lounge(c,590,610,540,230)
    c.e(840,565,70,20,None,o='#BFD8FF',ow=2); c.e(840,565,46,12,None,o='#DCE9FF',ow=1.5)
    cooler(c,92,700); cooler(c,W2-92,700)
    # games corner below the fold
    pingpong(c,440,960); carrom(c,1080,1040); shelf(c,90,1080); shelf(c,W2-240,1080)
    for (px,py,s,k) in [(342,232,1.2,1),(176,250,1,0),(1504,250,1,1),(176,880,1.1,0),(1504,880,1.1,1),(80,300,1,1),(W2-80,300,1,0),
                        (300,1150,1.2,1),(800,1170,1,0),(1330,1160,1.2,1),(760,960,.9,0),(80,1180,1,0),(W2-80,1180,1,1)]: plant(c,px,py,s,k)
    return c
MONO='/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf'
SERIF='/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'
DISH={'Bengaluru':('Masala dosa','+ filter coffee'),'Mumbai':('Vada pav','+ cutting chai'),'Pune':('Misal pav','+ masala chai')}
NEXT={'Bengaluru':('Mumbai','Pune'),'Mumbai':('Pune','Bengaluru'),'Pune':('Bengaluru','Mumbai')}
def signpost_text(c,cx,left,name,y=420):
    signpost(c,cx,left,y)
    tx=cx+(10 if left else -10)
    c.t(tx,y+14,'WALK TO',10,'#8FE0FF',MONO,'mm'); c.t(tx,y+32,name.upper(),15,'#FFFFFF',MONO,'mm')
def props(city):
    c=C(W2,H2)
    # Motor screen
    c.r(244,40,180,112,'#0B1446',rad=8,o='#1491FF',ow=3)
    c.t(256,50,'MOTOR · LIVE',13,'#4FA8FF',MONO)
    x,y=300,98
    c.p([(x-44,y+8),(x-40,y-6),(x-22,y-10),(x-10,y-26),(x+18,y-27),(x+32,y-10),(x+44,y-6),(x+46,y+8)],'#46C6F0')
    c.p([(x-6,y-22),(x+16,y-23),(x+26,y-11),(x-16,y-10)],'#0B1446')
    for wx in (-26,28): c.e(x+wx,y+9,10,10,'#0B1446'); c.e(x+wx,y+9,6,6,'#FFFFFF')
    c.l([(x+56,y-6),(x+66,y+4),(x+84,y-16)],'#12A37F',5)
    c.t(256,124,'1,284 SETTLED',13,'#FFFFFF',MONO)
    # Menu board
    d,sd=DISH[city]
    c.r(1346,30,196,118,'#14213F',rad=8,o='#C99A6B',ow=5)
    c.t(1360,42,"TODAY'S SPECIAL",11,'#46C6F0',MONO)
    c.t(1360,60,d,26,'#FFFFFF',SERIF)
    c.t(1360,96,sd,13,'#F2B544',MONO)
    c.t(1360,122,'~ on the house ~',11,'#9AA3C7',MONO)
    l,r=NEXT[city]
    signpost_text(c,200,True,l); signpost_text(c,W2-200,False,r)
    return c

if __name__=='__main__':
    import sys; from dot import stipple
    from concurrent.futures import ProcessPoolExecutor
    def job(city):
        c=room2(city); st=stipple(c.im,cell=7,bg=(255,255,255,255),seed=hash(city)%100)
        st.alpha_composite(stipple(props(city).im,cell=4,jitter=.25,cjit=14,minr=1.0,maxr=.62,seed=3))
        p=f'out2/room_{city}.png'; st.convert('RGB').save(p); return p
    import os; os.makedirs('out2',exist_ok=True)
    with ProcessPoolExecutor(3) as ex: print(list(ex.map(job,['Bengaluru','Mumbai','Pune'])))
