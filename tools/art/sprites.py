from draw import *
import math, random
SKIN=['#F1C9A5','#E0AE86','#C68E64','#9A6544','#EBBB97','#7A4E34']
HAIRC=['#1A1622','#2A1F1A','#4A3020','#14121C','#8C929E','#3B2A20']
SHIRT=['#5B63D6','#1491FF','#12A37F','#E8722A','#E5484D','#F2B544','#2B3566','#9AD07A','#F5B3C6','#46C6F0','#FFFFFF','#8C8CF2']
INK='#1A1426'
def bez(p0,p1,p2,n=16): return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
def head(c,x,y,o,back=False):
    sk,hc=o['skin'],o['hc']; st=o['hair']
    # back hair (long styles)
    if st in('long','wavy','braid','ponytail') and not back:
        c.r(x-18,y-12,36,36 if st!='wavy' else 26,hc,rad=14)
    if o.get('head')=='hijab':
        c.e(x,y+2,21,23,'#3E7C8C'); c.r(x-20,y+6,40,22,'#3E7C8C',rad=10)
    c.e(x,y,17,17,sk if not back else hc if st not in('bald','buzz') else sk)
    if back:
        if st=='bald': c.e(x-5,y-7,5,3,(255,255,255,90))
        elif st=='buzz': c.e(x,y,17,17,hx(hc,140))
        if st in('long','wavy','braid','ponytail'): c.r(x-17,y,34,24,hc,rad=12)
        if st=='bun': c.e(x,y-17,8,8,hc)
        if st=='ponytail': c.r(x-4,y+8,8,22,hc,rad=4)
        if st=='braid': 
            for k in range(4): c.e(x,y+14+k*7,5,4,hc)
        if o.get('head')=='cap': c.e(x,y-4,18,14,'#1491FF')
        if o.get('head')=='headphones': c.arc(x,y,19,19,180,360,INK,3)
        return
    # face
    c.e(x-6,y+2,2.4,3,INK); c.e(x+6,y+2,2.4,3,INK)
    c.arc(x,y+6,5,4,20,160,'#7A3E2E',1.6)
    c.e(x-10,y+8,3.2,2,hx('#FF7AA8',110)); c.e(x+10,y+8,3.2,2,hx('#FF7AA8',110))
    if o.get('head')!='hijab':
        if st=='short' or st in('long','wavy','braid','ponytail'): c.p(bez((x-17,y+1),(x-18,y-21),(x,y-20))+bez((x,y-20),(x+18,y-21),(x+17,y+1))+bez((x+17,y+1),(x+11,y-11),(x,y-11))+bez((x,y-11),(x-11,y-11),(x-17,y+1)),hc)
        elif st=='sidepart': c.p(bez((x-17,y+2),(x-20,y-22),(x+2,y-21))+bez((x+2,y-21),(x+20,y-20),(x+17,y+2))+bez((x+17,y+2),(x+13,y-14),(x-3,y-13))+[(x-8,y-8)],hc)
        elif st=='curly':
            for dx,dy in [(-13,-6),(-10,-15),(0,-19),(10,-15),(13,-6),(-4,-14),(6,-13)]: c.e(x+dx,y+dy,7,7,hc)
        elif st=='bun': c.e(x,y-21,8,8,hc); c.p(bez((x-17,y+1),(x-18,y-21),(x,y-20))+bez((x,y-20),(x+18,y-21),(x+17,y+1))+bez((x+17,y+1),(x+10,y-12),(x,y-12))+bez((x,y-12),(x-10,y-12),(x-17,y+1)),hc)
        elif st=='buzz': c.p(bez((x-17,y-2),(x-17,y-20),(x,y-20))+bez((x,y-20),(x+17,y-20),(x+17,y-2))+bez((x+17,y-2),(x+9,y-11),(x,y-11))+bez((x,y-11),(x-9,y-11),(x-17,y-2)),hx(hc,150))
        elif st=='bald': c.e(x-6,y-9,5,3,(255,255,255,110))
        elif st=='quiff': c.p(bez((x-17,y),(x-18,y-20),(x-4,y-21))+bez((x-4,y-21),(x+8,y-33),(x+19,y-21))+[(x+17,y)]+bez((x+17,y),(x+10,y-12),(x,y-12))+bez((x,y-12),(x-10,y-12),(x-17,y)),hc)
    b=o.get('beard')
    if b=='full': c.p(bez((x-17,y-1),(x-18,y+25),(x,y+26))+bez((x,y+26),(x+18,y+25),(x+17,y-1))+bez((x+17,y-1),(x+10,y+11),(x,y+11))+bez((x,y+11),(x-10,y+11),(x-17,y-1)),hc); c.arc(x,y+9,5,3,20,160,'#E9B9A0',1.6)
    elif b=='short': c.p(bez((x-15,y+3),(x-14,y+19),(x,y+20))+bez((x,y+20),(x+14,y+19),(x+15,y+3))+bez((x+15,y+3),(x+9,y+12),(x,y+12))+bez((x,y+12),(x-9,y+12),(x-15,y+3)),hc)
    elif b=='moustache': c.p([(x-7,y+7),(x,y+4.5),(x+7,y+7),(x,y+8.5)],hc)
    elif b=='stubble': c.p(bez((x-15,y+3),(x-14,y+19),(x,y+20))+bez((x,y+20),(x+14,y+19),(x+15,y+3))+bez((x+15,y+3),(x+9,y+12),(x,y+12))+bez((x,y+12),(x-9,y+12),(x-15,y+3)),hx(hc,80))
    g=o.get('glasses')
    if g=='round': c.e(x-6,y+2,5,5,None,o=INK,ow=1.6); c.e(x+6,y+2,5,5,None,o=INK,ow=1.6)
    elif g=='rect': c.r(x-12,y-1,10,7,None,o=INK,ow=1.6); c.r(x+2,y-1,10,7,None,o=INK,ow=1.6)
    elif g=='sun': c.r(x-13,y-1,11,8,INK,rad=3); c.r(x+2,y-1,11,8,INK,rad=3); c.l([(x-2,y+1),(x+2,y+1)],INK,1.5)
    h=o.get('head')
    if h=='cap': c.p(bez((x-18,y-3),(x-18,y-24),(x,y-24))+bez((x,y-24),(x+18,y-24),(x+18,y-3)),'#1491FF'); c.p([(x-4,y-6),(x+26,y-5),(x+24,y-1),(x-4,y-2)],'#0E6FCC')
    elif h=='beanie': c.p(bez((x-18,y-3),(x-18,y-28),(x,y-28))+bez((x,y-28),(x+18,y-28),(x+18,y-3)),'#E8722A'); c.r(x-19,y-9,38,8,'#C95A18',rad=3); c.e(x,y-29,4,4,'#FFFFFF')
    elif h=='turban': c.p(bez((x-19,y-1),(x-22,y-30),(x,y-30))+bez((x,y-30),(x+22,y-30),(x+19,y-1))+bez((x+19,y-1),(x+10,y-10),(x,y-10))+bez((x,y-10),(x-10,y-10),(x-19,y-1)),'#E0A030'); c.l(bez((x-17,y-9),(x,y-28),(x+17,y-13)),'#C98A1E',3)
    elif h=='hijab': c.p(bez((x-18,y+4),(x-20,y-22),(x,y-22))+bez((x,y-22),(x+20,y-22),(x+18,y+4))+bez((x+18,y+4),(x+15,y-13),(x,y-14))+bez((x,y-14),(x-15,y-13),(x-18,y+4)),'#3E7C8C')
    elif h=='headphones': c.arc(x,y,20,21,180,360,INK,3); c.r(x-24,y-4,9,15,'#46C6F0',rad=4); c.r(x+15,y-4,9,15,'#46C6F0',rad=4)
    j=o.get('jewel')
    if j=='bindi': c.e(x,y-7,1.8,1.8,'#D02A2A')
    elif j=='studs': c.e(x-17,y+4,2,2,'#E8B84B'); c.e(x+17,y+4,2,2,'#E8B84B')
    elif j=='hoops': c.e(x-17,y+8,3.5,3.5,None,o='#E8B84B',ow=1.5); c.e(x+17,y+8,3.5,3.5,None,o='#E8B84B',ow=1.5)
def torso(c,x,y,o,back=False):
    col=o['shirt']
    c.p(bez((x-20,y+30),(x-21,y+2),(x,y))+bez((x,y),(x+21,y+2),(x+20,y+30)),col)
    if col=='#FFFFFF': c.l(bez((x-20,y+30),(x-21,y+2),(x,y))+bez((x,y),(x+21,y+2),(x+20,y+30)),'#AEB8CC',1.2)
    if back: return
    out=o.get('outfit','tee')
    if out=='shirt': c.p([(x-8,y+1),(x,y+9),(x-3,y+1)],'#FFFFFF'); c.p([(x+8,y+1),(x,y+9),(x+3,y+1)],'#FFFFFF')
    elif out=='hoodie': c.l([(x-3,y+6),(x-3,y+16)],'#FFFFFF',1.4); c.l([(x+3,y+6),(x+3,y+16)],'#FFFFFF',1.4)
    elif out=='kurta': c.l([(x,y+3),(x,y+18)],'#E8B84B',1.6)
    elif out=='blazer': c.p([(x-6,y),(x,y+14),(x+6,y)],'#FFFFFF'); c.p([(x-20,y+30),(x-20,y+4),(x-6,y),(x,y+16),(x-2,y+30)],'#2B3566'); c.p([(x+20,y+30),(x+20,y+4),(x+6,y),(x,y+16),(x+2,y+30)],'#2B3566')
    elif out=='saree': c.p([(x+18,y+6),(x+6,y),(x-6,y+1),(x-18,y+28),(x-10,y+30),(x+4,y+8)],'#E5484D'); c.l([(x-10,y+30),(x+4,y+8)],'#E8B84B',1.4)
    else: c.arc(x,y+1,7,5,20,160,hx('#000000',60),1.5)
def sit_front(o):
    c=C(72,64); x,y=36,30
    c.r(10,14,52,50,'#3C4A85',rad=14)
    torso(c,x,y+16,o); head(c,x,y,o); return c
def sit_back(o):
    c=C(72,74); x,y=36,24
    torso(c,x,y+16,o,True); head(c,x,y,o,True)
    c.r(12,46,48,28,'#3C4A85',rad=10); c.r(12,46,48,6,'#4E5DA0',rad=3); return c
def walker(o):
    c=C(60,104); x,y=30,22
    c.shadow(x,98,20,5,70,2)
    c.r(x-12,y+40,10,52,'#2B3566',rad=5); c.r(x+2,y+40,10,52,'#2B3566',rad=5)
    c.r(x-14,y+88,13,7,'#FFFFFF',rad=3,o='#AEB8CC',ow=1); c.r(x+1,y+88,13,7,'#FFFFFF',rad=3,o='#AEB8CC',ow=1)
    torso(c,x,y+16,o); c.r(x-25,y+20,9,28,o['shirt'],rad=4); c.r(x+16,y+20,9,28,o['shirt'],rad=4); c.e(x-21,y+50,5,5,o['skin']); c.e(x+21,y+50,5,5,o['skin'])
    head(c,x,y,o); return c
def lounger(o,bag):
    c=C(84,80); x,y=42,26
    c.shadow(x,70,34,8,70,3); c.e(x,58,34,20,bag); c.e(x-8,50,18,10,(255,255,255,60))
    torso(c,x,y+16,o); c.r(x-24,y+36,48,12,'#2B3566',rad=6); head(c,x,y,o)
    c.r(x+8,y+26,18,12,'#AAB4C8',rad=2); return c
def polly(face='happy',crest='#46C6F0',size=1.0):
    c=C(80,92); 
    def P(px,py): return (8+px*.32,4+py*.32)
    body=bez(P(100,8),P(106,78),P(162,112))
    cx,cy,rr=P(100,128)[0],P(100,128)[1],64*.32
    ang0=math.degrees(math.atan2(112-128,62)); arc=[(cx+math.cos(math.radians(a))*rr,cy+math.sin(math.radians(a))*rr) for a in [ang0+i*(180-2*ang0+360)%360/40 for i in range(41)]]
    arc=[(cx+math.cos(math.radians(ang0+t*(180-2*ang0)))*rr,cy+math.sin(math.radians(ang0+t*(180-2*ang0)))*rr) for t in [i/40 for i in range(41)]]
    pts=body+arc+bez(P(38,112),P(94,78),P(100,8))
    c.glow(P(100,214)[0],P(100,214)[1],20,4,crest,140,3)
    c.p(pts,'#EEF2FA'); c.p(bez(P(100,8),P(106,78),P(162,112))[:9]+[P(110,120),P(80,150)],(255,255,255,200))
    c.p(bez(P(100,8),P(105,62),P(130,86))+bez(P(130,86),P(100,76),P(70,86))+bez(P(70,86),P(95,62),P(100,8)),crest)
    c.l(bez(P(40,168),P(100,192),P(160,168)),'#AEB9D6',1.5)
    vx,vy=P(100,140); c.e(vx,vy,46*.32,30*.32,'#000030')
    ey='#46C6F0'
    if face=='happy': c.arc(vx-4.5,vy+2,3.2,3.2,200,340,ey,2.2); c.arc(vx+4.5,vy+2,3.2,3.2,200,340,ey,2.2)
    elif face=='love': c.t(vx-4.5,vy,'♥',7,'#FF7AA8','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','mm'); c.t(vx+4.5,vy,'♥',7,'#FF7AA8','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','mm')
    elif face=='wink': c.r(vx-6,vy-3,3.6,6,ey,rad=1.8); c.arc(vx+4.5,vy+1,3,3,200,340,ey,2.2)
    elif face=='alert': c.e(vx-4.5,vy,3.4,3.4,'#E5484D'); c.e(vx+4.5,vy,3.4,3.4,'#E5484D')
    elif face=='sleepy': c.l([(vx-7,vy+1),(vx-2,vy+1)],ey,2); c.l([(vx+2,vy+1),(vx+7,vy+1)],ey,2)
    else: c.r(vx-6,vy-3,3.6,6,ey,rad=1.8); c.r(vx+2.4,vy-3,3.6,6,ey,rad=1.8)
    return c
