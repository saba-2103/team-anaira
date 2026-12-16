# Story scene illustrations (pointillist), 640x320 each, Polly composited as dot-matrix.
from room import *
from room2 import window2
from draw import *
from dot import stipple, dotmatrix
from sprites import polly
from PIL import Image
W,H=640,320
def base():
    c=C(W,H,'#FFFFFF'); c.vgrad(0,0,W,H,'#F6F7FA','#E9ECF2')
    for xx in range(0,W,64): c.l([(xx,0),(xx,H)],'#E3E6EC',1)
    for yy in range(0,H,64): c.l([(0,yy),(W,yy)],'#E3E6EC',1)
    return c
def check(c,x,y,r=22,col='#12A37F'):
    c.e(x,y,r,r,col); c.l([(x-r*.45,y),(x-r*.1,y+r*.38),(x+r*.5,y-r*.35)],'#FFFFFF',r*.22)
def car(c,x,y,s=1,col='#1491FF',dent=True):
    c.shadow(x,y+30*s,90*s,12*s,60,5)
    c.p([(x-86*s,y+14*s),(x-80*s,y-10*s),(x-46*s,y-16*s),(x-24*s,y-44*s),(x+34*s,y-46*s),(x+60*s,y-16*s),(x+84*s,y-10*s),(x+90*s,y+14*s)],col)
    c.p([(x-18*s,y-38*s),(x+30*s,y-40*s),(x+48*s,y-16*s),(x-34*s,y-14*s)],'#CFE3F7')
    c.l([(x+6*s,y-40*s),(x+6*s,y-14*s)],col,3*s)
    for wx in (-52,52): c.e(x+wx*s,y+16*s,18*s,18*s,'#2B3566'); c.e(x+wx*s,y+16*s,8*s,8*s,'#C9D0DE')
    c.e(x+82*s,y-2*s,6*s,4*s,'#FFE6A8')
    if dent: c.l([(x-78*s,y-4*s),(x-70*s,y+2*s),(x-76*s,y+6*s),(x-66*s,y+10*s)],'#000030',3*s)
def doc(c,x,y):
    c.rshadow(x-40,y-52,80,104,6,40,6,4); c.r(x-40,y-52,80,104,'#FFFFFF',rad=6,o='#AEB8CC',ow=1.5)
    c.r(x-28,y-38,40,6,'#1491FF',rad=2)
    for k in range(4): c.r(x-28,y-22+k*14,56-(k%2)*16,4,'#C9D0DE',rad=2)
def phone(c,x,y):
    c.rshadow(x-60,y-110,120,220,18,50,10,8); c.r(x-60,y-110,120,220,'#2B3566',rad=18); c.r(x-52,y-100,104,200,'#FFFFFF',rad=12)
    c.r(x-40,y-84,80,10,'#1491FF',rad=3); 
    for k in range(3): c.r(x-40,y-44+k*16,80-(k%2)*24,5,'#DCE1EA',rad=2)
    check(c,x,y+40,26); c.r(x-34,y+74,68,14,'#DFF5EC',rad=7)
def arrow(c,x0,x1,y):
    c.l([(x0,y),(x1,y)],'#AEB8CC',4); c.p([(x1,y-10),(x1+16,y),(x1,y+10)],'#AEB8CC')
def sparkle(c,x,y,r,col='#46C6F0'):
    c.p([(x,y-r),(x+r*.25,y-r*.25),(x+r,y),(x+r*.25,y+r*.25),(x,y+r),(x-r*.25,y+r*.25),(x-r,y),(x-r*.25,y-r*.25)],col)
def s1():
    c=base(); phone(c,400,160); car(c,190,200,.9); arrow(c,288,310,170)
    for x,y,r in [(540,60,12),(590,110,7),(300,70,8)]: sparkle(c,x,y,r)
    return c,('happy',(500,150))
def s2():
    c=base()
    for k,kind in enumerate(['Motor','Health','Life','Credit']): hologram(c,95+k*150,250,kind)
    return c,None
def s3():
    c=base(); car(c,140,200,.85); arrow(c,240,262,180); doc(c,330,180); arrow(c,380,402,180); check(c,470,180,36)
    c.r(420,232,100,24,'#DFF5EC',rad=12)
    return c,('wink',(520,40))
def s4():
    c=base()
    for k,city in enumerate(['Bengaluru','Mumbai','Pune']):
        window2(c,city,X=28+k*204,Y=70,W=176,Hh=130)
        c.r(28+k*204,214,176,26,'#FFFFFF',rad=13,o='#DCE1EA',ow=1)
    return c,None
def s5():
    c=base(); bay(c,170,70,300,200,'#B9B2F4',0)
    c.r(250,228,140,28,(255,255,255,230),rad=14,o='#2F5BFF',ow=2); c.l([(320,234),(320,250)],'#2F5BFF',4); c.l([(312,242),(328,242)],'#2F5BFF',4)
    return c,('alert',(500,120))
def render(i,fn):
    c,pl=fn(); st=stipple(c.im,cell=6,bg=(255,255,255,255),seed=i)
    if pl:
        face,(x,y)=pl; sp=dotmatrix(polly(face,'#46C6F0').im,4,1.0)
        sp=sp.resize((sp.width*2,sp.height*2),Image.NEAREST); st.alpha_composite(sp,(x*S,y*S))
    st.convert('RGB').save(f'out2/story_{i}.png'); return i
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(5) as ex: print(list(ex.map(render,range(1,6),[s1,s2,s3,s4,s5])))
    ims=[Image.open(f'out2/story_{i}.png').resize((640,320)) for i in range(1,6)]
    sheet=Image.new('RGB',(1280,960),'white')
    for k,im in enumerate(ims): sheet.paste(im,((k%2)*640,(k//2)*320))
    sheet.save('/tmp/story_sheet.png')
