from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math
S=2
def hx(h,a=255):
    h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
def _col(f):
    return hx(f) if isinstance(f,str) else f
def _translucent(*cols):
    return any(c is not None and len(c)==4 and c[3]<255 for c in cols)
class C:
    def __init__(s,w,h,bg=None):
        s.im=Image.new('RGBA',(int(w*S),int(h*S)),(0,0,0,0) if bg is None else hx(bg)); s.d=ImageDraw.Draw(s.im)
    def _layer(s,fn):
        lay=Image.new('RGBA',s.im.size,(0,0,0,0)); fn(ImageDraw.Draw(lay)); s.im.alpha_composite(lay)
    def _do(s,fn,*cols):
        if _translucent(*cols): s._layer(fn)
        else: fn(s.d)
    def r(s,x,y,w,h,f,rad=0,o=None,ow=0):
        fc=_col(f) if f is not None else None; oc=_col(o) if o else None
        if fc is not None and fc[3]==0: fc=None
        s._do(lambda d: d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],radius=rad*S,fill=fc,outline=oc,width=int(ow*S)),fc,oc)
    def e(s,cx,cy,rx,ry,f,o=None,ow=0):
        fc=_col(f) if f else None; oc=_col(o) if o else None
        s._do(lambda d: d.ellipse([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],fill=fc,outline=oc,width=int(ow*S)),fc,oc)
    def p(s,pts,f,o=None,ow=0):
        fc=_col(f); oc=_col(o) if o else None
        s._do(lambda d: d.polygon([(x*S,y*S) for x,y in pts],fill=fc,outline=oc,width=int(ow*S) if o else 0),fc,oc)
    def l(s,pts,c,w=1):
        cc=_col(c); s._do(lambda d: d.line([(x*S,y*S) for x,y in pts],fill=cc,width=max(1,int(w*S)),joint='curve'),cc)
    def arc(s,cx,cy,rx,ry,a0,a1,c,w=1):
        cc=_col(c); s._do(lambda d: d.arc([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],a0,a1,fill=cc,width=int(w*S)),cc)
    def t(s,x,y,txt,size,c,font='/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf',anchor='la'):
        f=ImageFont.truetype(font,int(size*S)); s.d.text((x*S,y*S),txt,font=f,fill=hx(c),anchor=anchor)
    def shadow(s,cx,cy,rx,ry,a=60,blur=6):
        lay=Image.new('RGBA',s.im.size,(0,0,0,0)); dd=ImageDraw.Draw(lay)
        dd.ellipse([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],fill=(58,74,138,a))
        lay=lay.filter(ImageFilter.GaussianBlur(blur*S)); s.im.alpha_composite(lay)
    def rshadow(s,x,y,w,h,rad=8,a=55,blur=8,dy=8):
        lay=Image.new('RGBA',s.im.size,(0,0,0,0)); dd=ImageDraw.Draw(lay)
        dd.rounded_rectangle([x*S,(y+dy)*S,(x+w)*S,(y+h+dy)*S],radius=rad*S,fill=(58,74,138,a))
        lay=lay.filter(ImageFilter.GaussianBlur(blur*S)); s.im.alpha_composite(lay)
    def glow(s,cx,cy,rx,ry,col,a=120,blur=18):
        lay=Image.new('RGBA',s.im.size,(0,0,0,0)); dd=ImageDraw.Draw(lay)
        dd.ellipse([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],fill=hx(col,a))
        lay=lay.filter(ImageFilter.GaussianBlur(blur*S)); s.im.alpha_composite(lay)
    def vgrad(s,x,y,w,h,c1,c2,rad=0):
        g=Image.new('RGBA',(int(w*S),int(h*S)))
        a,b=hx(c1),hx(c2); gd=ImageDraw.Draw(g)
        for i in range(int(h*S)):
            t=i/max(1,h*S-1); gd.line([(0,i),(w*S,i)],fill=tuple(int(a[k]+(b[k]-a[k])*t) for k in range(4)))
        m=Image.new('L',g.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,g.size[0]-1,g.size[1]-1],radius=int(rad*S),fill=255)
        s.im.paste(g,(int(x*S),int(y*S)),m)
