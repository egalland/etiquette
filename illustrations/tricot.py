"""Kikalmo en tissu découpé. Tous les motifs sont tracés ici, sans données du jeu."""
from engine import *
from alpine import gradient
from northwest import veil

D='291832';N='1A1129';M='643153'; G='FFD053'; O='ED8425'; W='FFF1D6'; S='F5E0BA'
P='BA3760';R='E84D44';Q='8F5BAB';J='0E565C';T='2A9890';B='9CD9B5';C='F49D41'
INKS=[[W,G],[D,P],[W,G]]
WIDTHS=[374,378,346,363,340,344,333,348,312]
def stitch(g,pts,col=W,scale=1,closed=False):
    with g.tr():
        g.c.setDash([9*scale,8*scale],0)
        g.stroke(veil(D,.22),5.5*scale,*pts,close=closed)
        g.stroke(col,3.8*scale,*pts,close=closed)
def felt(g,pts,col,seam=None,scale=1,line=11):
    with g.tr(3,10):
        g.p(veil(N,.30),*pts,s=veil(N,.22),w=line+7)
    with g.tr(0,5):g.p(mix(col,D,.42),*pts,s=mix(col,D,.46),w=line)
    g.p(col,*pts,s=col,w=line)
    if seam:stitch(g,pts,seam,scale,True)
def wool(g,pts,col=G,size=15):
    with g.tr(2,5):g.stroke(veil(D,.3),size*1.16,*pts)
    g.stroke(mix(col,D,.34),size,*pts)
    with g.tr(0,-1.7):g.stroke(col,size*.79,*pts)
    with g.tr(-.6,-2.5):
        g.c.setDash([1.5,4],0);g.stroke(mix(col,W,.43),size*.49,*pts)
def stud(g,x,y,r,col,deg=0):
    with g.tr(x,y,r/31,deg):
        g.dot(3,6,33,veil(D,.36));g.dot(0,2,31,mix(col,D,.48));g.dot(0,0,31,col)
        g.dot(0,0,25,None,mix(col,W,.42),3)
        g.dot(0,0,19,mix(col,D,.17))
        for a,b in [(-8,-8),(8,-8),(-8,8),(8,8)]:g.dot(a,b,4,D)
        g.stroke(W,5,(-8,-8),(8,8));g.stroke(W,5,(-8,8),(8,-8))
def yarn(g,x,y,r,col,angle=0):
    with g.tr(x,y,r/100,angle):
        g.dot(5,9,101,veil(N,.32))
        g.dot(0,0,100,mix(col,D,.56))
        with g.circleclip(0,0,99):
            for j in range(14):
                a=-100+j*15
                wool(g,[(-130,a),(16,a+5,23,a+67,137,a+49)],mix(col,D,.18),17)
            for i in range(6):
                a=-82+i*16
                wool(g,[(a,-134),(a+42,-20,a+43,31,a+68,132)],mix(col,W,.10),16)
            for i in range(7):
                a=-91+i*16
                wool(g,[(-135,a+36),(-56,a+68,59,a-56,102,a-84)],col,17)
            for i in range(5):
                a=20+i*15
                wool(g,[(a,-128),(a+68,-47,a-18,69,a-106,126)],mix(col,D,.09),17)
            g.oval(-34,-50,64,52,veil(W,.062))
def needles(g,x,y,k):
    with g.tr(x,y,k):
        for dx,a in [(6,-14),(41,21)]:
            with g.tr(dx,0,1,a):
                g.p('BD612F',(-8,-231),(8,-230),(9,34),(0,173),(-8,36))
                g.box(-6,-236,7,268,'F6B957');g.dot(0,-235,18,'DD8733')
                g.dot(-5,-240,8,G)
def crossed(g,x,y,z,c=W):
    with g.tr(x,y,z,45):
        for a in range(2):
            with g.tr(0,0,1,90*a):
                g.stroke(veil(D,.4),7,(-1,-14),(-1,15));g.stroke(c,5,(0,-14),(0,14))
def scatter(g,seed,lite=False):
    rng=Random(seed)
    for i in range(84):
        x,y=rng.uniform(12,2690),rng.uniform(15,576)
        if x%900<445 and y<231:continue
        color=rng.choice([B,T,P,C] if lite else [W,S,G,B])
        if i%7==2:crossed(g,x,y,rng.uniform(.5,1.1),color)
        elif i%3==0:g.shine(x,y,rng.uniform(6,16),color,1.2,5)
        else:g.dot(x,y,rng.uniform(1.7,4.2),color)
def ribbon(g,y,fill,seam,amp=1):
    pts=[(-48,y),(303,y+44*amp,520,y-60*amp,900,y),(1309,y+57*amp,1505,y-49*amp,1810,y),
         (2245,y+68*amp,2340,y-57*amp,2754,y)]
    g.p(fill,*pts,(2760,635),(-53,635))
    with g.tr(0,13):stitch(g,pts,seam,.97)
def fabric_letter(g,x,y,s,size,col,angle=0):
    with g.tr(x,y,size/130,angle):
        for dy,c,sw in [(13,N,21),(9,mix(col,D,.45),20),(0,mix(col,D,.24),23),(0,col,17),(0,col,2)]:
            g.text(0,dy,s,'O',130,c,al='c',weight=sw)
        with g.tr(0,-1):
            g.c.setDash([4.3,5],0)
            g.text(0,0,s,'O',130,col,al='c',outline=mix(col,D,.28),weight=2.2)
def logo(g,x,y,k):
    with g.tr(x,y,k,-6):
        for i,(l,u) in enumerate(zip('Kikalmo',[-263,-186,-114,-14,54,143,261])):
            fabric_letter(g,u,3.5*sin(i*3),l,149 if l in 'il' else 138,G if i in (1,3,6) else W,2*sin(i))
def puzzle(g,x,y,k,col,a):
    with g.tr(x,y,k,a):
        pts=[(-90,-87),(-33,-87),(-25,-89,-19,-96,-30,-112),(-70,-175,65,-180,35,-115),
             (23,-95,23,-87,34,-87),(96,-87),(96,-30),(96,-22,103,-19,118,-29),
             (183,-68,187,68,124,36),(96,22,96,30,96,41),(96,98),(34,98),
             (26,97,20,91,32,74),(66,12,-70,8,-33,73),(-23,93,-27,98,-38,98),
             (-90,98),(-90,36),(-89,20,-79,19,-68,29),(-4,64,-4,-70,-66,-35),
             (-84,-25,-90,-24,-90,-34)]
        felt(g,pts,col,mix(col,W,.7),.8,20)
def sky(g):
    gradient(g,[D,'42233F','792144','91334C'],565)
    scatter(g,9)
    ribbon(g,422,'66244C','DF7390',1.8)
    ribbon(g,474,'BE3760','F49497',1.36)
    wool(g,[(-12,336),(172,398,190,224,220,303),(255,388,97,373,227,456),
            (294,498,431,451,525,420),(866,331,800,575,1047,448),
            (1195,367,1108,505,1072,445),(1020,345,1350,445,1388,375),
            (1493,181,1720,191,1732,340),(1744,531,1950,496,2041,337),(2176,120,2151,407,2025,360),
            (1976,342,1983,247,2242,299),(2462,343,2424,569,2734,365)],G,14)
    needles(g,579,308,1.06)
    yarn(g,576,315,163,G,-9);yarn(g,379,389,97,T,33)
    stud(g,741,437,39,P,25);stud(g,259,469,23,Q)
    logo(g,1362,353,1.13)
    for x,y,a in [(1507,98,14),(1608,70,-8),(1690,132,11)]:crossed(g,x,y,1.1,G)
    puzzle(g,2354,222,1.11,Q,17);puzzle(g,2471,389,.91,G,-8);puzzle(g,2217,367,.9,T,-22)
    fabric_letter(g,2374,210,'?',118,W,15)
    stud(g,2093,422,37,R,23)
    ribbon(g,547,S,'D29A78',.99)
def tiles(g,x,y,s):
    for i,c in enumerate(s):
        with g.tr(x+93*(i-(len(s)-1)/2),y+9*sin(i*1.6),1,6*sin(i*2)):
            blank=c in 'AIOUE'
            color=W if blank else [J,P,Q,T,'B43C35',D][i]
            g.box(-40,-39,85,96,veil(D,.22),r=15)
            g.box(-41,-43,82,91,mix(color,D,.34),r=14)
            g.box(-41,-48,82,91,color,r=14)
            with g.tr():
                g.c.setDash([6,6],1)
                g.box(-34,-41,68,77,None,'B78C6E' if blank else W,2.1,10)
            if blank:g.stroke(P,6,(-15,19),(15,19))
            else:g.text(0,20,c,'O',67,W,al='c',weight=2)
def evergreen(g,x,y,k):
    with g.tr(x,y,k,6):
        g.box(-24,-62,48,90,'764333',r=6)
        for t in range(3):
            with g.tr(0,-95*t,1-t*.166):
                pts=[(-152,-12),(-90,-67,-55,-134,0,-203),(26,-149,103,-59,148,-14),
                     (69,-18,8,25,-40,1),(-90,-11,-115,0,-152,-12)]
                felt(g,pts,[J,'178173',T][t],B,1.05,18)
                wool(g,[(-107,-62),(-23,-53,43,-88,70,-102)],G,11)
                for j,u in enumerate([-83,-26,43,98]):
                    stud(g,u,-24-10*((j+t)%3),15,[P,W,Q,R,G][(j+t)%5],j*5+t*24)
        felt(g,rpol(1,-335,49,5,.55,5),G,W,.65,13)
def bow(g,x,y,k,col):
    with g.tr(x,y,k):
        for d in (-1,1):
            with g.tr(0,0,d,ky=1):
                wool(g,[(0,0),(102,-109,157,-23,76,-16),(42,-14,22,-4,0,0)],col,20)
                wool(g,[(0,0),(35,35,59,28,92,62)],col,16)
        yarn(g,0,1,24,col)
def parcel(g,x,y,k):
    with g.tr(x,y,k,-7):
        felt(g,[(-142,-186),(137,-186),(137,0),(-142,0)],P,'F7B4B1',.96,19)
        g.box(-156,-224,307,64,'811C36',r=12)
        felt(g,[(-154,-236),(152,-236),(152,-177),(-154,-177)],R,S,.8,17)
        for dx in [-18,0,18]:wool(g,[(dx,-233),(dx,5)],G,21)
        for i,u in enumerate([-106,-57,70,113]):
            for j in range(3):
                crossed(g,u,-35-j*45-(i%2)*19,.58,W)
        bow(g,0,-237,1.13,G)
def cap(g,x,y,k):
    with g.tr(x,y,k,9):
        body=[(-143,-55),(-149,-230,-67,-255,-22,-264),(87,-280,152,-204,149,-52)]
        felt(g,body,Q,'DDB0C6',.81,21)
        with g.cut(*body):
            for i in range(-10,11):
                u=i*27
                for j in range(8):
                    v=-249+j*26
                    c=([Q,'A977B9',S,P,R,W,'9F6AB6','85539B'])[j]
                    g.stroke(mix(c,D,.38),13,(u-9,v),(u,v+15),(u+9,v))
                    g.stroke(c,10,(u-9,v-3),(u,v+12),(u+9,v-3))
        felt(g,[(-160,-86),(153,-86),(153,-12),(-160,-12)],T,W,.87,22)
        for i in range(-7,8):wool(g,[(i*19,-78),(i*19,-22)],T,12)
        stud(g,78,-55,34,G,-12)
        yarn(g,-24,-284,59,R,17)
def day(g):
    g.box(-4,-2,2708,609,S);scatter(g,12,True)
    ribbon(g,339,'E6AA65','B27847',1.8)
    ribbon(g,394,G,'FFF1CE',1.25)
    wool(g,[(-20,333),(187,254,51,457,217,368),(504,175,541,452,926,331),
            (1149,261,1166,426,1100,364),(1032,253,1300,371,1451,398),
            (1701,469,1655,257,1923,299),(1986,313,1966,381,1914,361),
            (1822,318,2025,212,2207,338),(2445,440,2679,293,2752,346)],P,16)
    evergreen(g,579,368,.87)
    parcel(g,1528,351,.91)
    cap(g,2374,350,.90)
    for i,word in enumerate(['SAPIN','CADEAU','BONNET']):
        tiles(g,490+900*i,450,word)
    for x,y,r,c in [(173,445,27,Q),(829,377,33,R),(1044,431,26,T),(1180,299,18,P),
                    (1817,361,24,W),(1953,457,30,J),(2615,424,23,R)]:
        stud(g,x,y,r,c,x%45)
    ribbon(g,547,J,'70BCA0',.83)
def token(g,x,y,z):
    with g.tr(x,y,z,-14):
        g.dot(3,14,145,veil(N,.4));g.dot(0,6,141,'AF5427');g.dot(0,0,138,G)
        g.dot(0,0,128,None,'F19C31',13)
        g.dot(0,0,105,'D77E24');g.dot(1,6,98,'EF9221')
        with g.tr():
            g.c.setDash([10,8],0)
            g.dot(0,0,121,None,W,6)
        for a,b in [((-39,-62),(-39,63)),((-31,10),(46,-60)),((-16,-4),(44,65))]:
            wool(g,[a,b],W,23)
        g.shine(84,-99,32,W,1.2)
def badge(g,x,y,z):
    with g.tr(x,y,z,17):
        felt(g,rpol(0,0,129,5,.57),Q,W,1,26)
        spiral=[pt(i*.13,3+i*.55) for i in range(98)]
        wool(g,spiral,'F9D7EF',12)
        g.shine(-108,-56,19,W,1.23)
def kitten(g,x,y,k,orange):
    fur=C if orange else '53456C';dark='9D4723' if orange else D
    light='FFDA9D' if orange else '967AA4'
    with g.tr(x,y,k,6 if orange else -6):
        def paw(u,v,a):
            with g.tr(u,v,1,a):
                g.oval(2,7,48,41,veil(N,.35));g.oval(0,0,47,37,W)
                for w in (-13,13):g.stroke('C28B7C',4,(w,34),(w,18))
        # Woolly ears, needle-cut whiskers and button eyes.
        g.oval(0,108,155,134,fur)
        with g.tr(0,77):
            g.oval(16,87,98,71,W)
        for s in (-1,1):
            with g.tr(0,0,s,ky=1):
                felt(g,[(42,-98),(144,-176),(143,-16)],fur,light,.8,13)
                g.p(P,(88,-92),(127,-140),(125,-49))
        shape=[(-154,4),(-154,-135,133,-160,154,-9),(176,150,-150,153,-154,4)]
        felt(g,shape,fur,light,.83,19)
        for u in (-58,0,58):
            g.p(dark,(u-22,-101+abs(u)*.33),(u*.61,-25-abs(u)*.17),(u+21,-104+abs(u)*.3))
        for s in (-1,1):
            with g.tr(0,0,s,ky=1):
                for v in [-12,22]:
                    g.p(dark,(155,v-15),(109,v+8),(148,v+10))
                g.oval(31,53,52,43,W)
                g.dot(64,3,33,N);g.dot(64,3,28,G if orange else B)
                g.dot(60,4,19,N);g.dot(56,-4,6,W);g.dot(70,13,3,W)
                for j in range(3):
                    g.stroke(N,5,(79,53+j*8),(196,19+j*34))
                    g.stroke(W,3,(79,51+j*8),(196,17+j*34))
                g.stroke(N,5,(0,53),(4,76,30,77,40,58))
        g.p(P,(-19,38),(0,33),(19,38),(0,57),s=P,w=5)
        felt(g,[(-103,110),(23,126),(106,99),(102,139),(18,166),(-92,144)],
             T if orange else R,W,.73,16)
        stud(g,11,149,25,G,20)
        paw(110,193,-3);paw(-106,191,-4)
def night(g):
    gradient(g,[J,'14434D','24213A'],536)
    scatter(g,13)
    ribbon(g,380,T,B,.93)
    ribbon(g,447,'174649','5EAE9E',1.5)
    wool(g,[(-23,470),(159,400,200,590,333,503),(552,362,611,536,823,480),
            (954,439,997,253,1084,311),(1154,359,990,456,1038,391),(1214,143,1285,622,1503,466),
            (1819,242,1796,568,1929,468),(1959,452,1978,405,1915,418),
            (1829,445,2023,545,2175,447),(2370,330,2447,605,2753,467)],G,15)
    for x,c in [(600,Q),(2355,P)]:g.oval(x-6,485,214,44,veil(N,.46))
    kitten(g,595,267,1.03,False)
    yarn(g,327,438,110,G,12)
    stud(g,174,457,33,P,13)
    stud(g,812,510,30,B,25)
    token(g,1361,366,1.12)
    badge(g,1563,244,1.18)
    stud(g,1688,456,31,T,19)
    kitten(g,2368,260,1.06,True)
    yarn(g,2083,433,102,P,-4)
    for x,y,k in [(1087,489,.9),(1483,119,.7),(1622,76,.72),(2530,112,1.1),(162,327,1)]:
        crossed(g,x,y,k,G)
    ribbon(g,573,D,'CB8396',.6)
