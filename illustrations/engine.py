from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor,Color
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path
from math import *
from random import Random
from functools import lru_cache
from contextlib import contextmanager
ROOT = Path(__file__).resolve().parent
ASSETS = ROOT.parent / 'docs' / 'assets'
FONTS = ASSETS / 'fonts'
U = mm/10
FONTSPEC = {'D':'dm-sans-latin-500-normal', 'Db':'dm-sans-latin-700-normal', 'F':'fraunces', 'O':'outfit-700'}
for n,f in FONTSPEC.items():
    pm.registerFont(TTFont(n,str(FONTS/(f+'.ttf'))))
@lru_cache(None)
def col(c):return HexColor('#'+c.lstrip('#')) if isinstance(c,str) else c
def mix(a,b,u):
    a=col(a);b=col(b)
    return Color(*(x+(y-x)*u for x,y in zip(a.rgb(),b.rgb())))
def pt(a,r,x=0,y=0):return (x+r*cos(a),y+r*sin(a))
def interp(a,b,t):return (a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]))
def cross(A,B):return A[0]*B[1]-A[1]*B[0]
def sub(a,b):return (a[0]-b[0],a[1]-b[1])
def bez(p0,p1,p2,p3,t):
    s=1-t
    return tuple(s**3*p0[j]+3*s*s*t*p1[j]+3*s*t*t*p2[j]+t**3*p3[j] for j in [0,1])
def sample(segs,n=20):
    out=[segs[0]]
    for seg in segs[1:]:
        if len(seg)==2:out.append(seg)
        elif len(seg)==6:
            a=out[-1]
            for i in range(1,n+1):out.append(bez(a,seg[:2],seg[2:4],seg[4:],i/n))
    return out
def normal(ps,i):
    a,b=ps[max(0,i-1)],ps[min(len(ps)-1,i+1)]
    dx,dy=b[0]-a[0],b[1]-a[1];r=hypot(dx,dy) or 1
    return (-dy/r,dx/r)
def polyline_at_width(ps,widths):
    left=[];right=[]
    for i,((x,y),w) in enumerate(zip(ps,widths)):
        dx,dy=normal(ps,i)
        left.append((x+dx*w/2,y+dy*w/2));right.append((x-dx*w/2,y-dy*w/2))
    return left+right[::-1]
def rpol(x,y,r,n=5,k=.5,deg=0):
    return [pt((i/n-.5)*pi+radians(deg),r if i%2==0 else r*k,x,y) for i in range(2*n)]
def rectpoints(x,y,w,h):return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def width(s,font,size,track=0):
    return pm.stringWidth(s,font,size)+(len(s)-1)*track
class Press:
    def __init__(self,f,wh=(2970,2100),title='Noël 2026',draft=True):
        self.c=Canvas(str(f),pagesize=(wh[0]*U,wh[1]*U),pageCompression=1,initialFontName='D',invariant=int(draft))
        self.wh=wh
        self.c.setTitle(title)
        self.c.setSubject('Étiquettes cadeaux à découper • Noël 2026')
        self.c.setAuthor('')
        self.formlist=set()
    def start(self,wh=None):
        if wh is not None:
            self.wh=wh
            self.c.setPageSize((wh[0]*U,wh[1]*U))
        self.c.saveState()
        self.c.translate(0,self.wh[1]*U)
        self.c.scale(U,-U)
        self.c.setLineCap(1)
        self.c.setLineJoin(1)
    def end(self):
        self.c.restoreState()
        self.c.showPage()
    def close(self):self.c.save()
    @contextmanager
    def tr(self,x=0,y=0,k=1,deg=0,ky=None):
        c=self.c;c.saveState()
        c.translate(x,y)
        if deg:c.rotate(deg)
        if k!=1 or ky is not None:c.scale(k,ky if ky is not None else k)
        try:yield
        finally:c.restoreState()
    @contextmanager
    def alpha(self,k):
        self.c.saveState()
        self.c.setFillAlpha(k)
        self.c.setStrokeAlpha(k)
        try:yield
        finally:self.c.restoreState()
    def style(self,f=None,s=None,w=1):
        if f is not None:self.c.setFillColor(col(f))
        if s is not None:
            self.c.setStrokeColor(col(s));self.c.setLineWidth(w)
        return {'fill':int(f is not None),'stroke':int(s is not None)}
    def mk(self,ps,close=True):
        p=self.c.beginPath()
        opened=False
        for a in ps:
            if a is None:
                if close:p.close()
                opened=False
            elif not opened:p.moveTo(*a);opened=True
            elif len(a)==2:p.lineTo(*a)
            elif len(a)==6:p.curveTo(*a)
            else:raise ValueError(a)
        if close and opened:p.close()
        return p
    def fillp(self,p,f=None,s=None,w=1,mode=1):
        self.c.drawPath(p,fillMode=mode,**self.style(f,s,w))
    def p(self,f,*ps,s=None,w=1,mode=1):
        self.fillp(self.mk(ps),f,s,w,mode)
    def stroke(self,s,w,*ps,close=False):
        self.fillp(self.mk(ps,close),None,s,w)
    def wire(self,s,w,*ps):
        self.c.setLineCap(0);self.stroke(s,w,*ps);self.c.setLineCap(1)
    def taper(self,f,start,*ss,n=24):
        p=[start[:2]];ws=[start[2]]
        for x1,y1,x2,y2,x3,y3,w in ss:
            a=p[-1];v=ws[-1]
            for j in range(1,n+1):
                t=j/n
                p.append(bez(a,(x1,y1),(x2,y2),(x3,y3),t))
                ws.append(v+(w-v)*(3-2*t)*t*t)
        self.p(f,*polyline_at_width(p,ws))
    def box(self,x,y,w,h,f=None,s=None,sw=1,r=0):
        kw=self.style(f,s,sw)
        if r:self.c.roundRect(x,y,w,h,r,**kw)
        else:self.c.rect(x,y,w,h,**kw)
    def dot(self,x,y,r,f=None,s=None,sw=1):self.c.circle(x,y,r,**self.style(f,s,sw))
    def oval(self,x,y,rx,ry,f=None,s=None,sw=1):self.c.ellipse(x-rx,y-ry,x+rx,y+ry,**self.style(f,s,sw))
    def star(self,x,y,r,f,n=5,k=.45,deg=0):self.p(f,*rpol(x,y,r,n,k,deg))
    def shine(self,x,y,r,f,k=.7,deg=0):
        with self.tr(x,y,r,deg,ky=r*k):
            self.p(f,(0,-1),(.09,-.26,.19,-.09,1,0),(.19,.09,.09,.26,0,1),(-.09,.26,-.19,.09,-1,0),(-.19,-.09,-.09,-.26,0,-1))
    def aster(self,x,y,r,f,n=8,w=3,deg=0):
        with self.tr(x,y,1,deg):
            for i in range(n//2):
                a=i*2*pi/n
                self.wire(f,w,pt(a,r),pt(a,-r))
    def text(self,x,y,s,font,size,fill,track=0,al='l',mw=None,force=None,outline=None,weight=0):
        c=self.c
        w=width(s,font,size,track)
        k=(force/w if force is not None else min(1,mw/w) if mw is not None else 1)
        x-=w*k*{'l':0,'r':1,'c':.5}[al]
        with self.tr(x,y,k,ky=-1):
            c.setFillColor(col(fill))
            t=c.beginText(0,0)
            t.setFont(font,size)
            t.setCharSpace(track)
            if weight:
                c.setStrokeColor(col(outline or fill));c.setLineWidth(weight)
                t.setTextRenderMode(2)
            t.textOut(s)
            t.setCharSpace(0);t.setTextRenderMode(0)
            c.drawText(t)
        return w*k
    def ringtxt(self,x,y,s,font,size,color,r,angle1,angle2,flipped=False):
        advance=[pm.stringWidth(ch,font,size) for ch in s]
        dist=abs(radians(angle2-angle1)*r)
        gap=(dist-sum(advance))/(len(advance)-1)
        pos=0
        for ch,chW in zip(s,advance):
            a=angle1+(angle2-angle1)*(pos+chW*.5)/dist
            with self.tr(*pt(radians(a),r,x,y),1,a+(90 if not flipped else -90)):
                self.text(0,0,ch,font,size,color,al='c')
            pos+=chW+gap
    @contextmanager
    def cut(self,*ps,path=None,mode=1):
        c=self.c;c.saveState()
        c.clipPath(path if path is not None else self.mk(ps),stroke=0,fill=0,fillMode=mode)
        try:yield
        finally:c.restoreState()
    def rectclip(self,x,y,w,h):return self.cut(*rectpoints(x,y,w,h))
    def circleclip(self,x,y,r):
        p=self.c.beginPath();p.circle(x,y,r)
        return self.cut(path=p)
    def grad(self,x1,y1,x2,y2,cs,stops=None):
        self.c.linearGradient(x1,y1,x2,y2,[col(x) for x in cs],stops,extend=True)
    def form(self,key,bounds,proc):
        if key not in self.formlist:
            self.c.beginForm(key,*bounds);self.c.setLineJoin(1);self.c.setLineCap(1)
            proc()
            self.c.endForm();self.formlist.add(key)
    def use(self,key):self.c.doForm(key)
    def bookmark(self,anchor,title):
        self.c.bookmarkPage(anchor)
        self.c.addOutlineEntry(title,anchor,0,False)
    def texture(self,x,y,w,h,seed=10,opacity=.19,band=None):
        # One-bit stipple at 610 dpi. The woodcuts, posters and all type remain paths/text.
        self.c.saveState()
        def tile():
            rng=Random(seed+127)
            for ink,n in [('fff6d8',1640),('061833',770)]:
                N=480
                bits=bytearray(b'\xff'*(N*N//8))
                for j in range(n):
                    u,v=rng.randrange(4,N-5),rng.randrange(4,N-5)
                    r=.85+rng.random()**3*2.35
                    for a in range(-3,4):
                        for b in range(-3,4):
                            if abs(a*.81)+abs(b)*1.21>r:continue
                            idx=(u+a)+(v+b)*N
                            bits[idx//8]&=255^(128>>(idx%8))
                self.c.setFillColor(col(ink))
                self.c.addLiteral('q 200 0 0 200 0 0 cm BI /W 480 /H 480 /IM true /BPC 1 /F /AHx ID\n'+bits.hex()+'>\nEI Q')
        label=f'texture{seed}'
        self.form(label,(0,0,200,200),tile)
        with self.rectclip(x,y,w,h),self.alpha(opacity):
            rg=Random(seed)
            for i in range(ceil(w/200)):
                for j in range(ceil(h/200)):
                    a=rg.randrange(4)
                    if band is not None and j//3!=band:continue
                    dx,dy=[(0,0),(200,0),(200,200),(0,200)][a]
                    with self.tr(x+i*200+dx,y+j*200+dy,1,a*90):self.use(label)
        self.c.restoreState()

def trim(g,w=900,h=600,nx=3,ny=3,x=135,y=150,gap=0,color='555048'):
    # Marks sit entirely outside the artwork, staying clear of A4 printer margins.
    xs=sorted(set(x+i*(w+gap)+a for i in range(nx) for a in (0,w)))
    ys=sorted(set(y+i*(h+gap)+a for i in range(ny) for a in (0,h)))
    for xx in xs:
        for a,sign in [(ys[0],-1),(ys[-1],1)]:
            g.wire(color,1.56,(xx,a+sign*7),(xx,a+sign*36))
    for yy in ys:
        for a,sign in [(xs[0],-1),(xs[-1],1)]:
            g.wire(color,1.56,(a+sign*7,yy),(a+sign*36,yy))
