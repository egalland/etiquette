from traversee import *
from math import *
from contextlib import contextmanager
BERRY='9A2332'; MINT='62D6C1'; JADE='198987'; SPRING='B3E8CD'; PLUM='471F40'
ROW=2700;TAG=900
def scene(g,i):
    return g.tr(i*900,0)
def line(g,c,w,*pts):
    g.wire(c,w,*pts)
def gradient(g,colors,y2=500,stops=None):
    g.box(-2,-2,2704,604,colors[-1])
    with g.rectclip(-1,-1,2702,602):g.grad(0,0,0,y2,colors,stops)
def stars(g,seed=12,end=440,n=154,light=False):
    rng=Random(76+seed)
    for i in range(n):
        x=rng.uniform(6,2694);y=rng.uniform(10,end)
        if x%900<513 and y<234:continue
        color=rng.choice([CLOUD,LEMON,ICE,SNOW] if not light else [WATER,CORAL,HONEY])
        r=rng.uniform(.8,2.65)
        if i%10==0:g.shine(x,y,r*3.65,color,rng.uniform(1,1.67),5)
        else:g.dot(x,y,r,color)
def glints(g,ps):
    for t,p in enumerate(ps):
        x,y,r,*more=p
        c=more[0] if more else [LEMON,SNOW,GOLD,ICE][t%4]
        g.shine(x,y,r,c,1.52,4)
        if r>=17:g.shine(x,y,r*.68,SNOW,.96,45)
def disk(g,x,y,r,bottom=GOLD,top=SNOW):
    g.dot(x,y,r,top)
    with g.circleclip(x,y,r):
        g.grad(x,y-r,x,y+r,[top,LEMON,bottom],[0,.44,1])
        for yy,a,w in [(.37,-.76,.63),(.45,-1,.88),(.68,.76,.53),(.82,-.5,1.22)]:
            g.oval(x+a*r,y+yy*r,w*r,.024*r,LEMON)
def smallfir(g,x,y,h,c,seed,snow=None):
    rg=Random(seed+22)
    with g.tr(x,y,h/100):
        g.box(-1.6,-53,3.2,54,c)
        p=[(0,-100)]
        for d in (1,-1):
            q=[]
            for j in range(5):
                s=7+j*3.7;t=-81+j*18
                q.extend([(d*(s+rg.uniform(-1,2.5)),t+rg.uniform(-2,3)),(d*(s*.44),t-2.8)])
            p.extend(q if d==1 else q[::-1])
        g.p(c,*p)
        if snow:
            for a in range(4):g.p(snow,(-1,-99+a*16),(-7-a*3.5,-81+18*a),(-4,-85+17*a))
def treeline(g,y,seed=30,ink=TEAL,low=28,high=84,delta=26,light=None,gap=0):
    rg=Random(int(seed))
    ps=[(-40+i*121,y+delta*sin(i*.88+seed)) for i in range(24)]
    g.p(ink,*ps,(2750,607),(-40,607))
    for (x0,y0),(x1,y1) in zip(ps,ps[1:]):
        x=x0
        while x<x1:
            h=rg.uniform(low,high)
            yy=y0+(y1-y0)*(x-x0)/121
            if gap==0 or abs((x%900)-450)>gap:
                smallfir(g,x,yy+4,h,ink,rg.randrange(1000),light)
            x+=h*rg.uniform(.22,.38)
def boughs(g,seed=1,y=500,minh=101,maxh=273,snow=ICE,tint=FIR):
    r=Random(seed)
    for a in [0,900,1800,2700]:
        for dx in [-99,-52,17,60,106]:
            h=r.uniform(minh,maxh)
            if abs(dx)>90:h*=.72
            spruce(g,a+dx,y+r.randrange(-33,23),h,tint if abs(dx)>40 else INK,r.randrange(1,99),snow,r.uniform(-4,4),r.uniform(.95,1.42))
def snowbank(g,y=450,h=30,c=SNOW,ic=ICE):
    g.p(ic,(-2,y-14),(370,y-h*1.6,540,y+h*1.3,897,y-13),(1287,y-h*1.65,1515,y+h,1810,y-18),(2190,y-h*1.63,2420,y+h,2702,y-13),(2710,608),(-10,608))
    g.p(c,(-2,y+5),(315,y-h,569,y+h*1.66,897,y),(1265,y-h,1539,y+h*1.42,1810,y-1),(2150,y-h*1.6,2446,y+h*1.25,2703,y-3),(2710,610),(-10,610))
    if y<482:
        for i in range(3):
            a=900*i
            g.p(CLOUD,(a-65,559),(a+210,483,a+465,609,a+870,517),(a+524,625,a+208,521,a-65,559))
            g.p(ICE,(a+21,494),(a+244,467),(a+352,477),(a+233,474))
            g.p(ICE,(a+366,562),(a+622,591),(a+781,580),(a+624,583))
def close_white(g):
    snowbank(g,531,59)
def close_dark(g):
    g.p(NIGHT,(-10,535),(232,596,601,622,883,551),(1225,470,1519,657,1825,569),(2240,491,2535,611,2710,548),(2710,615),(-10,615))
    for x in [-2,45,855,925,1773,1827,2650,2695]:
        spruce(g,x,594,111+(x%85),NIGHT,x,CLOUD,ratio=1.13)
def alpine_range(g,seed=2,level=260,far=1,warm=False):
    rng=Random(seed)
    for i in range(12):
        x=-75+i*265
        y=level+rng.randrange(-36,73)
        ink=[LEMON,'835671','D59779','503B62'] if warm else [ICE,LAKE,WATER,AZ]
        mountain(g,x,y,rng.randrange(350,480),520-y,8+i+seed,*ink)
    if far==1:return
    for i in range(7):
        x=4+i*448
        y=level+rng.randrange(12,101)
        ink=[LEMON,'683E56','C6725F','302C46'] if warm else [SNOW,AZ,WATER,TEAL]
        mountain(g,x,y,rng.randrange(430,550),540-y,i+seed,*ink)
def shade(g,x,y,w=261,c=ICE):
    g.oval(x,y,w,14,c)
    g.p(WATER,(x-w*1.28,y+4),(x-w*.25,y-1),(x+w*1.05,y-4),(x+w*.49,y+4))
    g.oval(x,y+21,w*.48,2.8,ICE)
def cloud(g,x,y,w,c=SNOW,k=1):
    with g.tr(x,y,w/200,0,k):
        g.p(c,(-112,7),(-75,1),(-56,-6,-41,0,-36,-8),(-25,-22,-9,-18,4,-12),(22,-13,36,-4,45,2),(105,5))
def bird(g,x,y,k=1,turn=0,c=INK):
    with g.tr(x,y,k,turn):
        g.taper(c,(-30,-9,.5),(-12,-7,-7,7,0,8,6),(9,-5,17,-8,32,-6,.2))
def road(g):
    g.p(ICE,(-2,550),(656,451,935,544,1410,520),(2068,495,2366,469,2700,512),(2705,620),(-5,620))
    g.stroke(SNOW,6,(-2,554),(656,461,935,554,1410,530),(2068,505,2366,479,2700,522))
def skyday(g,seed=6):
    g.box(-2,-2,2704,607,SNOW)
    g.p(CLOUD,(-4,274),(382,263,572,120,898,162),(1263,208,1391,295,1811,243),(2185,197,2459,189,2705,56),(2705,600),(-4,600))
    for x,y,w in [(28,295,243),(613,232,266),(1165,270,330),(1688,195,222),(2102,233,238),(2499,164,309)]:cloud(g,x,y,w,SNOW)
    alpine_range(g,seed,292)
def dayground(g,seed=0):
    treeline(g,404,17+seed,TEAL,19,65,21)
    treeline(g,464,38+seed,FIR,38,95,20)
    boughs(g,125+seed,467,86,203)
    snowbank(g,434,37)
def nightground(g,seed=2):
    treeline(g,403,21+seed,TEAL,23,80,47)
    treeline(g,456,24+seed,FIR,39,113,35)
    boughs(g,209+seed,458,136,246)
    snowbank(g,445,34)
def redhat(g,x,y,k=1,a=0,c=RED):
    with g.tr(x,y,k,a):
        g.p(c,(-93,3),(-86,-69,-62,-120,9,-126),(79,-132,93,-49,92,5))
        g.p(BRICK,(24,-123),(86,-100,96,-59,92,3),(44,7),(47,-44,53,-94,24,-123))
        for t in range(3):
            g.stroke(FLAME,5,(-70+25*t,-6),(-70+25*t,-47,-48+18*t,-103,4,-114))
        for t in range(5):g.aster(-69+34*t,-40,11,LEMON,8,3.4)
        g.p(SNOW,(-104,-11),(-65,-25,54,-31,104,-9),(99,23),(74,6,-76,4,-102,28))
        g.p(ICE,(-100,14),(-54,0,72,-1,101,12),(99,23),(69,6,-69,7,-102,28))
        g.dot(7,-136,34,ICE);g.dot(3,-141,31,SNOW)
def eye(g,x,y,r,c=INK):
    g.dot(x,y,r,c);g.dot(x-r*.32,y-r*.43,r*.31,SNOW)
def stripe_scarf(g,x,y,k=1,ang=0):
    with g.tr(x,y,k,ang):
        g.p(BRICK,(22,10),(24,59,39,96,79,132),(111,86),(96,58,79,33,83,2))
        g.p(RED,(43,12),(93,108,20,131,12,181),(81,186),(138,93,97,57,79,12))
        for x1,y1,x2,y2 in [(26,151,88,157),(38,133,98,141)]:g.stroke(GOLD,8,(x1,y1),(x2,y2))
        for j in range(7):g.stroke(RED,5,(15+j*10,178),(9+j*10,196+4*(j%2)))
        g.p(RED,(-104,-18),(-47,3,62,-4,107,-21),(115,-19,122,15,113,23),(58,48,-55,53,-112,25),(-118,11,-119,-10,-104,-18))
        g.p(FLAME,(-106,-10),(-30,20,63,5,98,-12),(41,19,-33,30,-106,4))
        for t in (-72,-48,59):g.stroke(HONEY,7,(t,-2),(t-6,32))
def bunting(g,x,y,w,h,seed=1,lamps=True):
    rng=Random(seed)
    g.stroke(INK,4,(x,y),(x+w/3,y+h*4/3,x+2*w/3,y+h*4/3,x+w,y))
    n=int(w/48)
    for j in range(n):
        u=(j+.5)/n;xx=x+w*u;yy=y+4*h*u*(1-u)
        if lamps:
            g.box(xx-3,yy,7,9,INK)
            g.oval(xx,yy+14,6,10,([FLAME,LEMON,HONEY,ICE][j%4]))
            g.dot(xx-1,yy+13,2.1,SNOW)
        else:
            g.p([RED,ICE,GOLD,BERRY][j%4],(xx-17,yy-3),(xx+17,yy+1),(xx+rng.randint(-12,10),yy+41))
def bell(g,x,y,k=1,a=0):
    with g.tr(x,y,k,a):
        g.dot(0,3,9,BERRY);g.dot(0,-57,8,GOLD)
        g.p(GOLD,(-32,2),(-13,-7,-32,-53,0,-53),(32,-53,14,-7,32,2))
        g.p(LEMON,(-12,-40),(-1,-39),(-7,-8),(-21,-7))
        g.stroke(CORAL,5,(-31,0),(31,0))
def letter(g,x,y,w,a=-12):
    with g.tr(x,y,w/120,a):
        g.box(-60,-40,120,80,SNOW)
        for t in range(-60,51,14):g.p(RED if t%4==0 else TEAL,(t,-39),(t+5,-39),(t+9,-33),(t+4,-33))
        for k in (-1,1):g.wire(WATER,1.6,(-60*k,40),(-6*k,-5))
        g.p(CLOUD,(-61,-35),(60,-34),(0,14))
        g.stroke(WATER,2,(-59,-36),(0,12),(59,-36))
        g.dot(0,10,11,RED);g.star(0,10,7,LEMON)
