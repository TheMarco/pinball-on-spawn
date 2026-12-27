"""Draws the layout from above and checks that nothing overhead collides: python tools/plan.py [out.png]"""
import sys,math
sys.path.insert(0,'tools');from layout import *
from PIL import Image,ImageDraw,ImageFont
OUT=sys.argv[1] if len(sys.argv)>1 else 'build/plan.png'
BALL=25;WIRE=27;RAILW=31;WALLH=62;RAMPW=36

def fine(pts,step=8):
    out=[]
    for a,b in zip(pts,pts[1:]):
        n=max(1,int(math.dist(a[:3],b[:3])/step))
        out+=[tuple(a[j]+(b[j]-a[j])*k/n for j in range(3)) for k in range(n)]
    return out+[tuple(pts[-1][:3])]
R={n:fine(p) for n,p in RAILS.items()};RA={n:fine(p) for n,p in(('RampL',RAMP_L),('RampR',RAMP_R),('RampC',RAMP_C))}
bad=[]
def report(msg,p):bad.append((msg,p))
names=list(R)
# rail over rail: where two cross, the upper ball's wires must clear the lower ball
for i,a in enumerate(names):
    for b in names[i+1:]:
        worst=None
        for p in R[a]:
            for q in R[b]:
                if math.dist(p[:2],q[:2])<2*RAILW-6:
                    gap=abs(p[2]-q[2])-(BALL+WIRE)
                    if worst is None or gap<worst[0]:worst=(gap,p)
        if worst:
            print('%s over %s: %.0f units to spare'%(a,b,worst[0]))
            if worst[0]<4:report('%s and %s collide'%(a,b),worst[1])
# rail over ramp: the wires must clear the ramp's walls, except where the rail leaves its own ramp
own={'RailL':'RampL','RailR':'RampR','RailC':'RampC'}
for a in names:
    for b,pts in RA.items():
        worst=None
        for k,p in enumerate(R[a]):
            if own[a]==b and k<12:continue
            for q in pts:
                if math.dist(p[:2],q[:2])<RAILW+RAMPW:
                    gap=(p[2]-WIRE)-(q[2]+WALLH)
                    if worst is None or gap<worst[0]:worst=(gap,p)
        if worst:
            print('%s over %s: %.0f units to spare'%(a,b,worst[0]))
            if worst[0]<4:report('%s hits %s'%(a,b),worst[1])
# rails and ramps against the Core, the tower and the black box
for a,pts in list(R.items())+[(n,[(x,y,z+BALL) for x,y,z in p]) for n,p in RA.items()]:
    if a not in('RailC','RampC'):
        g=min(math.dist(p,CORE[:3])-CORE[3]-RAILW for p in pts)
        if g<60:print('%s past the Core: %.0f to spare'%(a,g))
        if g<4:report(a+' hits the Core',CORE)
    if a!='RailL':
        g=min(math.dist(p[:2],TOWER[:2])-TOWER[2]-RAILW for p in pts if p[2]<TOWER[3]+BALL)
        if g<4:report(a+' hits the tower',TOWER)
    for p in pts:
        if BOX[0]-RAILW<p[0]<BOX[2]+RAILW and BOX[1]<p[1]<BOX[3]+RAILW and BOX[4]-8<p[2]+BALL and p[2]-WIRE<BOX[5]:
            report(a+' hits the black box',p);break
g=min(math.dist(p[:2],TOWER[:2]) for p in R['RailL'][30:] if p[2]<206)-TOWER[2]-RAILW
print('RailL round the tower: %.0f to spare'%g)
# the loop goes under the middle ramp: a ball needs 50, the ramp's floor a few more
g=min(z for x,y,z in RA['RampC'] if y<=RING[1]+RO)-56
print('the loop under RampC: %.0f to spare'%g)
if g<4:report('the loop is too low under RampC',(C,RING[1]+RC))
# the floor: a ball on the playfield under a rail
for a,pts in R.items():
    low=min(p[2] for p in pts[:-12])
    print('%s lowest point before its end: %.0f'%(a,low))

# ---- the picture
S=1;im=Image.new('RGB',(int(W*S),int(H*S)),'#0b0d12');d=ImageDraw.Draw(im,'RGBA')
F=lambda s:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',s)
P=lambda pts:[(p[0]*S,p[1]*S) for p in pts]
def poly(pts,fill,outline=None):d.polygon(P(pts),fill=fill,outline=outline)
def dot(x,y,r,fill,outline=None):d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline)
def text(x,y,s,c='#c8d0e0',size=15,anchor='mm'):d.text((x,y),s,fill=c,font=F(size),anchor=anchor)
# what the blank table brings: rails, arch, slingshots, inlanes, flippers, plunger lane
for box in((0,0,23,2000),(928,0,951,2162),(851,592,874,1818),(851,1883,874,2150),(0,0,953,23)):d.rectangle(box,fill='#3a3026')
arch=[(24,592),(35,401),(93,219),(257,76),(493,33),(700,70),(852,188),(915,357),(928,612)]
d.line(P(arch),fill='#8a8f9c',width=5);d.line(P([(872,590),(855,386),(758,217)]),fill='#8a8f9c',width=5)
for sl in([(182,1455),(163,1469),(163,1606),(171,1626),(243,1674),(265,1659),(199,1467)],[(694,1454),(711,1471),(711,1606),(703,1626),(631,1672),(609,1657),(677,1468)]):poly(sl,'#252a38','#8a8f9c')
for g in([(81,1517),(80,1673),(96,1708),(245,1807)],[(770,1618),(761,1647),(734,1678),(603,1772)]):d.line(P(g),fill='#8a8f9c',width=6)
for (x,y),a in(((278,1803),30),((596,1803),150),(UPFLIP,146)):
    r=115 if y>1500 else 92;d.line((x,y,x+r*math.cos(math.radians(a)),y+r*math.sin(math.radians(a))),fill='#f0f0f0',width=16)
# ours
for isle in(ISLE_L,ISLE_R,WEDGE_L,WEDGE_R,SEEDBOX,RING_N,RING_S):poly(isle,'#1d2230','#59607a')
poly(ISLAND,'#141a2a','#59607a')
d.line(P(arc(RING[0],RING[1],RC,0,360,n=72)),fill='#b070ff66',width=3)
for g in GUIDES.values():d.line(P(g),fill='#8a8f9c',width=5)
for g in DIVERT.values():d.line(P(g),fill='#ff3030',width=5)
for g in GATES.values():d.line(P(g),fill='#40ff70',width=4)
for x,y in POSTS:dot(x,y,9,'#d8d8d8')
for x,a_,b_ in DIVIDERS:d.line((x,a_,x,b_),fill='#caa030',width=7)
for n,pts,c in(('SCALE',RAMP_L,'#ffb020'),('ALIGN',RAMP_R,'#30e0ff'),('TAKEOFF',RAMP_C,'#f4f8ff')):
    for a_,b_ in zip(pts,pts[1:]):
        w=int(60-24*b_[2]/142);d.line((a_[0],a_[1],b_[0],b_[1]),fill=c+'55',width=w*2)
    text(pts[1][0],pts[1][1]+30,n,c,16)
box=(BOX[0],BOX[1],BOX[2],BOX[3]);d.rectangle(box,fill='#05060add',outline='#7080a0',width=3);text(C,BOX[1]+24,'THE BLACK BOX: latent space, floor at %d'%BOX[4],'#8fa0c8',14)
for x,y in FEATURES:dot(x,y,8,'#b070ff')
for x,y in BBUMP:dot(x,y,13,None,'#b070ff')
for (x,y),a_ in((BFLIP[0],25),(BFLIP[1],155)):d.line((x,y,x+44*math.cos(math.radians(a_)),y+44*math.sin(math.radians(a_))),fill='#f0f0f0',width=7)
dot(*BHOLE,11,'#000','#ff3030')
for n,pts in R.items():
    c={'RailL':'#ffb020','RailR':'#30e0ff','RailC':'#f4f8ff'}[n]
    for off in(-17,17):
        q=[]
        for i,p in enumerate(pts):
            a,b=pts[max(i-1,0)],pts[min(i+1,len(pts)-1)];l=math.dist(a[:2],b[:2]) or 1;q.append((p[0]-(b[1]-a[1])/l*off,p[1]+(b[0]-a[0])/l*off))
        d.line(q,fill=c,width=3)
    for i in range(20,len(pts)-5,34):text(pts[i][0],pts[i][1],'%d'%pts[i][2],'#0b0d12',11);d.rectangle((pts[i][0]-13,pts[i][1]-8,pts[i][0]+13,pts[i][1]+8),fill=c);text(pts[i][0],pts[i][1],'%d'%pts[i][2],'#0b0d12',12)
dot(CORE[0],CORE[1],CORE[3],'#ffffff18','#f4f8ff');dot(CORE[0],CORE[1],CORE[3]*.66,None,'#ffb020');dot(CORE[0],CORE[1],CORE[3]*.36,None,'#30e0ff');dot(CORE[0],CORE[1],9,'#ff3030');text(CORE[0],CORE[1]+34,'THE CORE','#f4f8ff',15)
dot(TOWER[0],TOWER[1],TOWER[2],'#ffb02030','#ffb020');text(TOWER[0],TOWER[1],'TOWER','#ffb020',12)
dot(LENS[0],LENS[1],LENS[3],None,'#30e0ff');text(LENS[0]+78,LENS[1]-16,'LENS','#30e0ff',13)
for i,(x,y) in enumerate(BUMPERS):dot(x,y,24,'#2a3040','#b070ff');text(x,y,'N%d'%(i+1),'#b070ff',14)
for k,(x,y) in LANES.items():d.rectangle((x-26,y-13,x+26,y+13),outline='#ffb020');text(x,y,k,'#ffb020',15)
for k,(x,y) in DROPS.items():d.rectangle((x-19,y-7,x+19,y+7),fill='#ff3030');text(x,y-20,k,'#ff3030',14)
for (k,(x,y)),c,t in zip(SAUCERS.items(),('#40ff70','#30e0ff'),('>_','LAB')):dot(x,y,28,'#000',c);text(x,y,t,c,13)
dot(*MAGNET,16,None,'#8090b0');text(MAGNET[0],MAGNET[1]+28,'magnet','#8090b0',12)
dot(*BOOST,10,'#b070ff');text(BOOST[0],BOOST[1]+22,'boost','#b070ff',12)
for k,x,y,r in DATA:d.rectangle((x-8,y-22,x+8,y+22),fill='#30e0ff');text(x+30,y,k[0],'#30e0ff',14)
for k,x,y,r in AGI:d.rectangle((x-8,y-22,x+8,y+22),fill='#ffb020');text(x-30,y,k,'#ffb020',14)
dot(*SEED,25,'#c0c8d8');text(SEED[0]+6,SEED[1]-44,'SEED','#b070ff',14)
d.line((40,760,96,760),fill='#f0f0f0',width=5);text(67,742,'spinner','#c8d0e0',12)
for n,(x,y,s_,r,t,c) in L.items():
    if s_=='arrow':
        p=[(0,-1.25),(1,.05),(.5,.05),(.5,1.15),(-.5,1.15),(-.5,.05),(-1,.05)];cs,sn=math.cos(math.radians(t)),math.sin(math.radians(t));poly([(x+(a_*cs-b_*sn)*r,y+(a_*sn+b_*cs)*r) for a_,b_ in p],c+'cc')
    else:dot(x,y,r,c+'aa')
for i in range(8):x,y=stage(i);text(x,y,str(i+1),'#0b0d12',15)
text(C-56,1368,'CAP','#ffb020',13);text(C+56,1368,'ALIGN','#30e0ff',13);text(C,1240,'p','#0b0d12',15)
for i,(sd,y) in enumerate(LEDS):d.rectangle(((W-17 if sd else 5),y-21,(W-5 if sd else 17),y+21),fill='#40ff7088')
for lab,x in(('orbit',67),('SCALE',171),('loop',270),('TAKEOFF',437),('loop',604),('ALIGN',703),('orbit',807)):text(x,1120 if x==437 else 1030 if lab=='loop' else 1022,lab,'#ffffff',13)
for msg,p in bad:dot(p[0],p[1],40,None,'#ff00ff');text(p[0],p[1]+52,msg,'#ff00ff',15)
im.save(OUT);print(OUT,'PROBLEMS: '+'; '.join(m for m,_ in bad) if bad else 'no collisions')
