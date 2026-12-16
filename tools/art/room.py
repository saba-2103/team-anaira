from draw import *
import math
LOB={'Motor':'#1491FF','Health':'#E5484D','Life':'#12A37F','Credit':'#E8722A'}
TEAMC=['#B9B2F4','#9EDCC2','#FFC39E','#A9CBFF','#FFE08A','#F5B3C6']
def plant(c,x,y,s=1,kind=0):
    c.shadow(x,y+22*s,16*s,5*s,70,3)
    c.p([(x-12*s,y+4*s),(x+12*s,y+4*s),(x+9*s,y+24*s),(x-9*s,y+24*s)],'#D98B5F'); c.r(x-13*s,y,26*s,6*s,'#C2714A',rad=2)
    g=['#1F7A55','#2E9B6A','#3DB37C','#5CC98F','#227F5C']
    if kind==0:
        for i,(dx,dy,r) in enumerate([(-10,-6,10),(9,-9,11),(0,-20,11),(-13,-20,8),(12,-24,8),(1,-6,8)]):
            c.e(x+dx*s,y+dy*s,r*s,r*s*.85,g[i%5])
    else:
        for ang in range(-80,81,20):
            a=math.radians(ang-90); L=34*s
            c.l([(x,y),(x+math.cos(a)*L*.5+ (ang/12)*s,y+math.sin(a)*L*.6),(x+math.cos(a)*L,y+math.sin(a)*L)],g[(ang//20)%5],4*s)
def beanbag(c,x,y,col,s=1):
    c.shadow(x,y+16*s,30*s,9*s,70,4)
    c.e(x,y+4*s,30*s,20*s,col); c.e(x-6*s,y-4*s,18*s,12*s,(255,255,255,70)); c.arc(x,y+4*s,30*s,20*s,20,160,'#00000022',2)
def desk(c,x,y,w,h=40):
    c.rshadow(x,y,w,h,6,40,6,6)
    c.r(x,y+h-10,w,12,'#AEB8CC',rad=4); c.r(x,y,w,h-6,'#FFFFFF',rad=6,o='#AEB8CC',ow=1.5)
def laptop_front(c,x,y):
    c.r(x-16,y-2,32,6,'#C9D0DE',rad=2); c.r(x-14,y-16,28,16,'#AAB4C8',rad=2); c.e(x,y-8,2,2,'#FFFFFF')
def laptop_back(c,x,y):
    c.r(x-15,y-14,30,18,'#2B3566',rad=2); c.r(x-13,y-12,26,14,'#7FB0FF',rad=1); c.r(x-16,y+4,32,5,'#C9D0DE',rad=2)
def mug(c,x,y,col='#E8722A'): c.e(x,y,4,4,col); c.e(x,y,2,2,'#6B3E26')
def bay(c,x,y,w,h,col,i):
    c.r(x,y,w,h,col,rad=18); c.r(x+6,y+6,w-12,h-12,(255,255,255,0),rad=14,o='#FFFFFF',ow=2)
    for k in range(0,int(w-40),14): c.e(x+20+k,y+h-12,1.6,1.6,'#FFFFFF')
    dw=w-70; dx=x+35; dy=y+84
    desk(c,dx,dy,dw,46)
    c.l([(dx+dw/2,dy+4),(dx+dw/2,dy+30)],'#E6EAF2',1.5)
    laptop_front(c,dx+dw*.27,dy+24); laptop_front(c,dx+dw*.73,dy+24)
    laptop_back(c,dx+dw*.27,dy+44); laptop_back(c,dx+dw*.73,dy+44)
    mug(c,dx+dw*.5+8,dy+16); c.r(dx+dw*.5-16,dy+12,10,12,'#FFF1A8',rad=1)
    plant(c,x+w-20,y+24,.8,i%2)
def hologram(c,cx,cy,kind):
    col=LOB[kind]
    c.glow(cx,cy-40,54,70,col,70,16)
    c.shadow(cx,cy+12,56,14,60,4)
    c.e(cx,cy+6,52,15,'#DCE1EC'); c.e(cx,cy,52,15,'#FFFFFF',o='#D5DAE4',ow=1.5); c.e(cx,cy,40,10,None,o=col,ow=2.5)
    c.p([(cx-40,cy-2),(cx+40,cy-2),(cx+30,cy-118),(cx-30,cy-118)],hx(col,46))
    t=cy-62
    if kind=='Motor':
        c.p([(cx-34,t+12),(cx-30,t-2),(cx-16,t-6),(cx-6,t-18),(cx+16,t-20),(cx+26,t-6),(cx+34,t-2),(cx+36,t+12)],hx(col,150),o=col,ow=3.5)
        c.e(cx-18,t+12,7,7,'#FFFFFF',o=col,ow=2.5); c.e(cx+20,t+12,7,7,'#FFFFFF',o=col,ow=2.5)
        c.l([(cx-42,t-6),(cx+42,t-6)],'#46C6F0',2); c.e(cx+12,t-10,4,4,'#E5484D')
    elif kind=='Health':
        pts=[(cx,t+18),(cx-24,t-4),(cx-30,t-16),(cx-22,t-28),(cx-10,t-28),(cx,t-18),(cx+10,t-28),(cx+22,t-28),(cx+30,t-16),(cx+24,t-4)]
        c.p(pts,hx(col,150),o=col,ow=3.5); c.l([(cx-30,t-6),(cx-12,t-6),(cx-6,t-18),(cx+2,t+4),(cx+8,t-10),(cx+30,t-10)],'#FFFFFF',2)
    elif kind=='Life':
        c.l([(cx,t+40),(cx,t-2)],col,3.5); c.l([(cx,t+14),(cx-14,t+2)],col,3); c.l([(cx,t+8),(cx+14,t-4)],col,3)
        for dx,dy,r in [(0,-16,20),(-20,-4,11),(20,-8,10)]: c.e(cx+dx,t+dy,r,r,hx(col,150),o=col,ow=3.5)
    else:
        c.e(cx,t-6,22,28,hx(col,150),o=col,ow=4); c.e(cx,t-6,14,19,None,o=col,ow=1.5); c.t(cx,t-6,'₹',22,col,'/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','mm')
        c.e(cx,t+30,46,9,None,o=col,ow=2)
def door(c,x,left=True):
    c.r(x,420,30,150,'#CFE3F7',rad=4,o='#B9C3D6',ow=3); c.l([(x+15,424),(x+15,566)],'#B9C3D6',2)
    c.p([(x+4,430),(x+12,430),(x+4,470)],'#FFFFFF')
    c.glow(x+15+(30 if left else -30),495,40,80,'#46C6F0',60,14)
def window(c,city):
    X,Y,W,Hh=250,26,470,152
    c.rshadow(X-8,Y-6,W+16,Hh+14,10,40,6,4)
    c.r(X-8,Y-6,W+16,Hh+14,'#FFFFFF',rad=10,o='#DCE1EA',ow=1.5)
    sky=C(W,Hh); sky.vgrad(0,0,W,Hh,'#2F63C8','#9CC0F2')
    s=sky
    wc='#F4F8FF'
    for cx,cy,r in [(60,30,16),(84,26,20),(110,32,14),(330,40,18),(356,34,22),(384,42,14)]: s.e(cx,cy,r,r*.7,(255,255,255,220))
    if city=='Bengaluru':
        for x,y,w in [(14,70,28),(46,58,24),(380,62,26),(410,76,34),(440,66,22)]: s.r(x,y,w,Hh-y,(230,238,255,235))
        s.r(150,104,170,Hh-104,wc); s.r(204,88,62,18,wc); s.e(235,90,30,30,wc); s.r(233,52,4,12,wc)
        for k in range(10): s.r(160+k*16,112,5,40,(200,215,245,255))
        for cx in (20,58,98,350,392,436): s.e(cx,Hh-8,22,18,(214,238,226,255))
    elif city=='Mumbai':
        for x,y,w in [(300,40,26),(330,58,20),(354,30,28),(386,52,24),(414,70,30),(446,46,22)]: s.r(x,y,w,Hh-y,(230,238,255,235))
        s.r(0,Hh-26,W,26,(70,120,210,255))
        s.l([(0,Hh-30),(300,Hh-34)],wc,3)
        for px in (80,190):
            s.l([(px-10,Hh-30),(px,Hh-96),(px+10,Hh-30)],wc,3)
            for dx in (-60,-40,-20,20,40,60): s.l([(px,Hh-90),(px+dx,Hh-31)],(240,245,255,200),1)
        for xx in range(20,280,40): s.l([(xx,Hh-14),(xx+16,Hh-14)],(255,255,255,140),1.5)
    else:
        s.p([(0,Hh-50),(60,Hh-86),(140,Hh-60),(220,Hh-96),(300,Hh-64),(380,Hh-92),(W,Hh-58),(W,Hh),(0,Hh)],(196,220,244,255))
        s.p([(0,Hh-30),(90,Hh-52),(200,Hh-34),(300,Hh-50),(W,Hh-32),(W,Hh),(0,Hh)],(214,236,226,255))
        s.r(150,Hh-44,170,44,wc)
        for x in (144,196,262,310): s.r(x,Hh-58,24,58,wc,rad=6)
        s.r(222,Hh-30,26,30,(170,190,220,255),rad=10)
    c.im.paste(sky.im,(X*S,Y*S),sky.im)
    c.r(X,Y,W,Hh,(0,0,0,0),o='#FFFFFF',ow=6); c.l([(X+W/2,Y),(X+W/2,Y+Hh)],'#FFFFFF',5)
    c.p([(X+40,Y+4),(X+80,Y+4),(X+20,Y+Hh-4),(X+4,Y+Hh-4),(X+4,Y+80)],(255,255,255,40))
def dish(c,city,x,y):
    if city=='Bengaluru':
        for k in range(3):
            px=x+k*92; c.e(px,y,36,13,'#FFFFFF',o='#D5DAE4',ow=1.5)
            c.r(px-28,y-6,56,12,'#E9A93A',rad=6); c.l([(px-24,y-3),(px+24,y-3)],'#C98320',1.5)
            c.e(px+20,y+6,5,4,'#F3F0E2'); c.e(px+8,y+8,5,4,'#E5484D'); 
        for k in range(3): c.e(x+250+k*16,y-2,5,6,'#C7CCD8'); c.e(x+250+k*16,y-3,3,3,'#8A5A3C')
    elif city=='Mumbai':
        for k in range(4):
            px=x+k*70; c.e(px,y,24,11,'#FFFFFF',o='#D5DAE4',ow=1.5); c.e(px,y-2,15,10,'#E8B86A'); c.e(px,y-2,10,7,'#C98A3A'); c.e(px+10,y+4,3,2,'#2E9B6A')
        for k in range(3): c.r(x+262+k*14,y-8,9,14,(255,255,255,150),rad=2,o='#D5DAE4',ow=1); c.r(x+263+k*14,y-2,7,7,'#C98A4B',rad=1)
    else:
        for k in range(3):
            px=x+k*92; c.e(px,y,30,13,'#FFFFFF',o='#D5DAE4',ow=1.5); c.e(px-6,y-2,16,9,'#C9361F'); c.e(px-6,y-4,11,5,'#E9A93A')
            c.e(px+16,y-1,8,6,'#F0C98A'); c.e(px+16,y+6,7,5,'#F0C98A')
        for k in range(3): c.r(x+262+k*14,y-8,9,14,(255,255,255,150),rad=2,o='#D5DAE4',ow=1); c.r(x+263+k*14,y-2,7,7,'#C98A4B',rad=1)
def kitchen(c,city):
    x0=760
    for k in range(4): c.r(x0+k*104,30,98,56,'#FFFFFF',rad=4,o='#AEB8CC',ow=2); c.r(x0+k*104+40,74,20,4,'#C99A6B',rad=2)
    c.r(x0,92,420,56,'#DDEAF8')
    for yy in range(92,148,10): c.l([(x0,yy),(x0+420,yy)],'#B9CBE4',1)
    for xx in range(x0,x0+420,20): c.l([(xx,92),(xx,148)],'#C6D5EA',1)
    c.r(x0-4,148,430,14,'#FFFFFF',rad=3,o='#DCE1EA',ow=1); c.r(x0-4,160,430,40,'#E3C39C',rad=3)
    for k in range(5): c.r(x0+6+k*84,166,76,28,'#EBD2B2',rad=3); c.r(x0+36+k*84,170,16,3,'#B98858',rad=1)
    c.r(x0+20,112,44,36,'#2B3566',rad=6); c.r(x0+30,120,24,10,'#46C6F0',rad=2); c.r(x0+80,124,22,24,'#E5484D',rad=8); c.r(x0+300,118,40,30,'#FFFFFF',rad=4,o='#C9D0DE',ow=1.5)
    plant(c,x0+390,128,.6,1)
    c.r(1196,30,196,118,'#2B3566',rad=8,o='#C99A6B',ow=4)   # menu board (text added in Figma)
    for lx in (930,1060,1190):
        c.l([(lx,0),(lx,196)],'#C9D0DE',1.2); c.p([(lx-16,214),(lx+16,214),(lx+8,198),(lx-8,198)],'#2B3566'); c.glow(lx,222,30,16,'#FFE6A8',110,10)
    # island
    c.rshadow(880,236,380,40,10,60,8,8)
    c.r(880,262,380,26,'#E3C39C',rad=6); c.r(880,234,380,34,'#FFFFFF',rad=8,o='#AEB8CC',ow=2)
    dish(c,city,920,250)
    for sx in range(910,1260,58): c.shadow(sx,312,16,5,60,3); c.e(sx,300,15,8,'#2B3566'); c.e(sx,297,15,8,'#3C4A85')
def lounge(c,x,y,w,h):
    cx,cy=x+w/2,y+h/2+6
    c.e(cx,cy,w/2,h/2,'#F3E2C9'); c.e(cx,cy,w/2-14,h/2-10,None,o='#E0A45A',ow=3)
    for k,col in enumerate(['#E8722A','#12A37F','#1491FF']): c.e(cx,cy,w/2-30-k*28,h/2-22-k*14,None,o=col,ow=2.5)
    c.shadow(cx,cy+12,46,14,60,3); c.e(cx,cy+4,44,16,'#C99A6B'); c.e(cx,cy,44,16,'#E3C39C')
    for (dx,dy) in [(-6,-2),(10,2)]: mug(c,cx+dx,cy+dy,'#FFFFFF')
    c.r(cx-26,cy-4,18,6,'#1491FF',rad=1)
    for (dx,dy,col) in [(-150,-24,'#F2B544'),(150,-22,'#E5484D'),(-118,40,'#2E9B9F'),(124,42,'#5B63D6'),(0,-58,'#9AD07A')]:
        beanbag(c,cx+dx,cy+dy,col)
    c.l([(x+w-10,y-10),(x+w-10,y+40)],'#2B3566',2.5); c.e(x+w-10,y-16,16,9,'#FFE6A8'); c.glow(x+w-10,y-10,26,20,'#FFE6A8',90,8)
    plant(c,x+14,y+10,1.1,1); plant(c,x+w-40,y+h-10,1,0)
def room(city):
    c=C(1440,900,'#FFFFFF')
    c.vgrad(0,200,1440,700,'#F1F2F5','#E7EAF0')
    for yy in range(240,900,64): c.l([(36,yy),(1404,yy)],'#E2E5EC',1)
    for xx in range(36,1404,96): c.l([(xx,212),(xx,900)],'#E5E8EE',1)
    c.vgrad(0,0,1440,212,'#FCFCFB','#F2F2EF')
    for xx in range(0,1440,160): c.l([(xx,12),(xx,204)],'#E9E9E5',1.5)
    c.r(0,0,1440,12,'#E4E7EE'); c.r(40,9,1360,3,'#BFD8FF'); c.r(0,200,1440,12,'#C3CADA')
    c.r(0,212,36,688,'#E8EAEF'); c.r(1404,212,36,688,'#E8EAEF'); c.r(34,212,2,688,'#D7DBE4'); c.r(1404,212,2,688,'#D7DBE4')
    window(c,city)
    c.rshadow(40,40,180,112,8,35,5,4); c.r(40,40,180,112,'#F4F7FF',rad=8,o='#1491FF',ow=2.5)    # motor screen
    c.rshadow(60,160,1,1,1,0,1,0)
    kitchen(c,city)
    c.r(40,166,180,6,'#C99A6B',rad=2)
    for k,col in enumerate(['#1491FF','#E5484D','#12A37F','#E8722A','#5B63D6']): c.r(52+k*14,146,10,20,col,rad=2)
    plant(c,186,148,.6,0)
    c.e(740,60,14,14,'#FFFFFF',o='#2B3566',ow=2.5); c.l([(740,60),(740,51)],'#2B3566',2); c.l([(740,60),(747,63)],'#2B3566',2)
    door(c,3,True); door(c,1407,False)
    for k,kind in enumerate(['Motor','Health','Life','Credit']):
        hologram(c,[104,1336,104,1336][k],[350,350,810,810][k],kind)
    xs=[190,465,740,1015]
    for i in range(4): bay(c,xs[i],330,235,180,TEAMC[i],i)
    bay(c,190,640,235,180,TEAMC[4],4); bay(c,1015,640,235,180,TEAMC[5],5)
    lounge(c,470,610,540,230)
    c.e(720,565,70,20,None,o='#BFD8FF',ow=2); c.e(720,565,46,12,None,o='#DCE9FF',ow=1.5)
    for (px,py,s,k) in [(222,232,1.2,1),(56,250,1,0),(1384,250,1,1),(56,880,1.1,0),(1384,880,1.1,1)]: plant(c,px,py,s,k)
    return c
if __name__=='__main__':
    import sys; from dot import stipple; import time
    t=time.time(); c=room('Bengaluru'); c.im.convert('RGB').resize((1440,900)).save('flat_blr.png')
    st=stipple(c.im,cell=7,bg=(255,255,255,255)); st.convert('RGB').save('dot_blr.png'); print(time.time()-t)
