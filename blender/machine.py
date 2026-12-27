# The Last Invention machine, built from the table's own measurements (tools/layout.py and the parts of the built table).
# One Blender unit is 100 table units; x right, y away from the player, z up. Shapes and wear come from lib.py.
import bpy,sys,math,os,json,glob
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/tools']
bpy.ops.wm.read_factory_settings(use_empty=True)
import layout as LY
from layout import W,H,C,CORE,TOWER,LENS,RING,RC,RI,RO,RAMP_L,RAMP_R,RAMP_C,RAILS,BOX,BFLIP,FEATURES,BHOLE,BDRAIN,BIN,BBUMP,BUMPERS,LANES,DIVIDERS,DROPS,DATA,AGI,SAUCERS,SEED,SEEDPINS,MAGNET,BOOST,POSTS,GUIDES,GATES,FLASH,LEDS,METERS,ISLE_L,ISLE_R,WEDGE_L,WEDGE_R,ISLAND,SEEDBOX,DIVERT,RING_N,RING_S
from lib import *
from mathutils import Vector,Matrix
TB={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob(ROOT+'/Last Invention.vpz/parts/*.json')}
raw=lambda n:[(p['center']['x'],p['center']['y'],p['smooth']) for p in TB[n]['dragpoints']]
pts=lambda n,k=8:curve(raw(n),True,k)
ctr=lambda n:[sum(c)/len(TB[n]['dragpoints']) for c in zip(*[(p['center']['x'],p['center']['y']) for p in TB[n]['dragpoints']])]
UV=lambda co:(co.x*100/W,1+co.y*100/H)
V=lambda x,y,z=0:B(x,y,z)
mx=lambda x:2*C-x
AMBER,CYAN,VIOLET,RED,GREEN,WHITE=0xffb020,0x30e0ff,0xb070ff,0xff3030,0x40ff70,0xf4f8ff
# ---- materials
tr=lambda *a:[(V(x0,y0),V(x1,y1),w/100,q) for x0,y0,x1,y1,w,q in a]
M={}
M['pf']=wear(mat('playfield',0,.30,tex='playfield.png',coat=1,spec=.4),edge=.3,ecol=0xb08a5a,scr=.30,dirt=.32,fade=.04,dust=.10,smudge=.14,seed=1,k=9,size=.05,
 spots=[(V(437,1940),.13),(V(600,1722),.05),(V(274,1728),.05),(V(437,1000),.04)],
 trails=tr((437,965,437,1040,40,.7),(300,1790,437,1000,26,.35),(575,1790,437,1000,26,.35),(604,960,360,1800,26,.4),(270,960,520,1800,26,.4),(703,970,350,1800,26,.4),(171,970,520,1800,26,.4),(67,950,560,1810,22,.3),(807,950,320,1810,22,.3),(897,2050,897,650,30,.75),(130,1520,130,1660,26,.8),(743,1520,743,1660,26,.8),(140,1690,262,1765,24,.8),(733,1690,612,1765,24,.8),(67,640,67,930,24,.7),(807,640,807,930,24,.7),(100,1262,480,1790,24,.35)))
M['wood']=mat('sidewood',0x241a16,.42,coat=.35);t=M['wood'].node_tree;g=t.nodes.new('ShaderNodeNewGeometry');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(9,.55,9);n1=t.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.6;n1.inputs['Detail'].default_value=9;n1.inputs['Distortion'].default_value=1.1;rp=t.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[0].color=srgb(0x0c0a10);rp.color_ramp.elements[1].position=.72;rp.color_ramp.elements[1].color=srgb(0x2c2430);t.links.new(g.outputs['Position'],mp.inputs[0]);t.links.new(mp.outputs[0],n1.inputs['Vector']);t.links.new(n1.outputs[0],rp.inputs[0]);t.links.new(rp.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
wear(M['wood'],.5,0x9a8468,scr=.4,dirt=.6,seed=2)
M['steel']=wear(mat('steel',0xc4c8d2,.22,1),.2,0x8f8a80,1,scr=.45,dirt=.25,fade=.0,dust=.05,smudge=.07,seed=4,grime=0x2a1a10)
M['chrome']=wear(mat('chrome',0xe6e8ee,.07,1),.1,0x8a7860,1,scr=.35,dirt=.35,fade=0,dust=.10,smudge=.09,seed=5,grime=0x2c1a0c)
M['dark']=wear(mat('darksteel',0x30323c,.38,.8),.6,0xa0a2a8,1,scr=.6,seed=6)
M['railL']=wear(mat('railamber',0xffc050,.13,1),.15,0xd8d8e0,1,scr=.35,dirt=.25,fade=0,dust=.08,seed=7)
M['railR']=wear(mat('railcyan',0x60e8ff,.13,1),.15,0xd8d8e0,1,scr=.35,dirt=.25,fade=0,dust=.08,seed=8)
M['railC']=wear(mat('railwhite',0xf0f4ff,.10,1),.15,0xd8d8e0,1,scr=.35,dirt=.25,fade=0,dust=.08,seed=9)
M['rubber']=wear(mat('rubber',0xe8262a,.52,sss=.15),.12,0x5a3030,scr=.15,dirt=.55,dust=.15,seed=10,grime=0x200606)
M['rubw']=wear(mat('rubberwhite',0xf2e9dc,.55,sss=.1),.10,0x5a5048,scr=.15,dirt=.7,dust=.15,seed=11)
M['rubk']=wear(mat('rubberblack',0x101014,.6),.10,0x5a5048,scr=.15,dirt=.5,dust=.3,seed=12)
M['post']=wear(mat('post',0x9fd8ff,.16,trans=.55,coat=.4),0,scr=.2,dirt=.3,seed=12)
M['cream']=wear(mat('cream',0xf4f6ff,.26,coat=.6,sss=.08),.35,0x8a7a64,scr=.35,dirt=.35,dust=.05,seed=13)
M['plas']=wear(mat('plastics',0,.18,tex='plastics.png',coat=1,spec=.5,imgem=.12),.10,0xfff0e0,scr=.45,dirt=.18,fade=.04,dust=.25,seed=14,size=.03)
M['edge']=mat('acrylic',0xe0f0ff,.12,trans=.7,coat=.5,em=0x60c8ff,es=.06)
M['navy']=wear(mat('navy',0x101a3c,.34,coat=.5),.35,0x7080a8,scr=.25,dirt=.3,dust=.03,blot=.01,smudge=.08,seed=15)
M['armor']=wear(mat('armor',0x14161e,.30,metal=.55,coat=.6),0,0xa89a80,scr=.2,dirt=.12,dust=.02,blot=.0,smudge=.1,seed=17)
M['black']=wear(mat('black',0x0a0b10,.40,coat=.2),.6,0x6e6660,scr=.5,dirt=.3,dust=.3,seed=16)
M['gold']=wear(mat('gold',0xffc254,.17,1),.2,0x8a6a40,1,scr=.35,dirt=.2,fade=0,dust=.05,smudge=.07,seed=17)
M['screw']=wear(mat('screw',0xb8bac0,.25,1),.3,0x5a3416,1,scr=.5,dirt=.8,seed=18,grime=0x2a1408)
M['hole']=mat('hole',0,1);M['bulb']=mat('bulb',0xfff0d8,.1,em=0xdfe8ff,es=22);M['glass']=mat('glass',0xffffff,.02,trans=1,ior=1.45)
M['smoked']=mat('smoked',0x66707e,.03,trans=.96,ior=1.12,coat=.6)
M['blade']=wear(mat('blade',0,.22,tex='blade.png',coat=.8),0,scr=.5,dirt=.25,fade=.05,seed=19)
M['apron']=wear(mat('apron',0,.24,tex='hi_apron.png',coat=1),.5,0xb8b0a8,1,scr=.6,dirt=.3,dust=.25,seed=20,size=.04)
for k in('sideL','sideR','front','boxL','boxR','speaker'):M[k]=wear(mat(k,0,.26,tex='hi_%s.png'%k,coat=.8),.6,0xa8a8b8,scr=.55,dirt=.35,fade=.10,dust=.2,seed=24+len(k),size=.09,k=14,spots=[(B(-28,2150,60),.8),(B(980,2150,60),.8),(B(-28,300,-250),.6),(B(980,900,-330),.7)] if k.startswith('side') else ())
M['capA']=mat('capA',AMBER,.14,trans=.35,coat=1,em=AMBER,es=.6);M['capV']=mat('capV',VIOLET,.14,trans=.35,coat=1,em=VIOLET,es=.7)
def screw(x,y,z,r=6.2,m='screw'):
    lathe('screw',[(0,3.6),(r*.45,3.4),(r*.8,2.4),(r,0),(r,-1)],M[m],(x,y,z),20);box('slot',x,y,z+3.3,r*1.3,1.3,1.2,M['hole'],0,rot=(x*7+y*3)%3.1)
def standoff(x,y,h=50,r=4.4,rub=0,mm='post',z0=0):
    lathe('post',[(0,0),(r+3,0),(r+3,2),(r,5),(r*.82,h*.35),(r,h*.42),(r,h*.62),(r*.82,h*.7),(r+1.4,h-1),(0,h-1)],M[mm],(x,y,z0),24)
    if rub:tor(x,y,z0+rub,r+2.6,3.4,M['rubber'])
def tor(x,y,z,R,r,m,n=32,k=12):
    v,f=[],[]
    for i in range(n):
        for j in range(k):a,b=2*pi*i/n,2*pi*j/k;v.append(B(x+(R+r*math.cos(b))*math.cos(a),y+(R+r*math.cos(b))*math.sin(a),z+r*math.sin(b)))
    for i in range(n):
        for j in range(k):f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k))
    return fixn(mesh('ring',v,f,m,smooth=True))
# ---- the playfield
pf=slab('playfield',[(0,0),(W,0),(W,H),(0,H)],-13,0,M['pf'],0,side=M['wood'],uv=UV);pf['pf']=1
# ---- wooden rails and the steel that leads the ball round the back
for n in('Wood Rail - Left','Wood Rail - Right','Wood Rail - Plunger Lane - Top','Wood Rail - Plunger Lane - Bott','Wood Rail - Top'):slab('rail_'+n[-5:],[p[:2] for p in raw(n)],0,54,M['wood'],.03)
for n in('Wall37','Wall20'):slab('arc',pts(n),0,56,M['steel'],.006)
for a,b in GUIDES.items():ribbon(a,b,5,0,50,M['steel'])
ribbon('upguide',[(851,1176),(840,1206),(829,1236)],4,0,50,M['steel']);part('ogate',at=(275,118,0));ribbon('orbitgate',[(261,70),(288,166)],5,0,50,M['steel']);part('static')
for x,a,b in DIVIDERS:slab('div',roundpoly([(x-4,a+2),(x,a-3),(x+4,a+2),(x+4,b-2),(x,b+3),(x-4,b-2)],3),0,44,M['gold'],.02);tor(x,a+3,24,5.5,3,M['rubber']);tor(x,b-3,24,5.5,3,M['rubber'])
# ---- the loop: two polished arcs, two diverters that rise out of the floor, two wire gates
for n,P in(('ringN',RING_N),('ringS',RING_S)):slab(n,[p[:2] for p in raw('RingN' if n=='ringN' else 'RingS')],0,50,M['gold'],.008)
for n in('DivL','DivR'):part(n.lower(),at=(*ctr(n),0));slab(n,[p[:2] for p in raw(n)],0,50,M['cream'],.008);part('static')
for n,(a,b) in GATES.items():
    part(n.lower(),at=((a[0]+b[0])/2,(a[1]+b[1])/2,52));tube(n,[(a[0],a[1],52),(a[0],a[1],8),(b[0],b[1],8),(b[0],b[1],52)],1.8,M['chrome']);part('static')
    for q in(a,b):tube(n+'p',[(q[0],q[1],0),(q[0],q[1],56)],2.6,M['steel'])
    tube(n+'t',[(a[0],a[1],54),(b[0],b[1],54)],2.2,M['steel'])
# ---- raised printed plastics: a bent steel wall round the edge, posts, screws on top
def spread(poly,n,inset=12):
    # n places just inside an outline, far from each other
    q=grow(poly,-inset);step=max(1,len(q)//n);return [q[i] for i in range(0,len(q),step)][:n]
def island(n,poly,h=50,posts=(),wall='steel',over=5):
    ribbon(n+'w',grow(poly,-1.4),2.6,0,h-3,M[wall],True)
    slab(n,roundpoly(grow(poly,over),5,3),h,h+4,M['plas'],.012,side=M['edge'],uv=UV)
    for x,y in posts:standoff(x,y,h);screw(x,y,h+4)
island('isleL',ISLE_L,posts=[(124,668),(240,668),(140,440),(220,440),(210,270),(284,196),(286,290),(268,498)])
island('isleR',ISLE_R,posts=[(750,668),(634,668),(734,440),(654,440),(664,270),(588,300),(606,498)])
island('wedgeL',WEDGE_L,posts=[(336,930),(362,930),(334,790),(370,800)],over=2);island('wedgeR',WEDGE_R,posts=[(538,930),(512,930),(540,790),(504,800)],over=2)
island('seedbox',SEEDBOX,posts=[(36,1180),(36,1300)],over=2)
# ---- the Core: a drum, a short mast, three rings that turn inside each other, and the eye
X,Y,Z,R=CORE
slab('island',ISLAND,0,50,M['dark'],.01);slab('islandtop',ISLAND,50,53,M['plas'],.01,side=M['gold'],uv=UV)
lathe('mast',[(0,53),(20,53),(20,57),(13,60),(9,76),(11,80),(0,80)],M['chrome'],(X,Y,0),32)
for i in range(12):a=i*pi/6;screw(X+(RI-9)*math.cos(a),Y+(RI-9)*math.sin(a),53,4)
RINGM=('railC','railL','railR')
for i,(r,tilt) in enumerate(((R,(.35,0,0)),(R*.8,(1.2,.5,.6)),(R*.6,(.4,1.4,2.2)))):
    part('ring%d'%i,at=(X,Y,Z));o=tor(0,0,0,r,5.5,M[RINGM[i]],72,14);o.matrix_world=Matrix.Translation(B(X,Y,Z))@Matrix.Rotation(tilt[0],4,'X')@Matrix.Rotation(tilt[1],4,'Y')@Matrix.Rotation(tilt[2],4,'Z')
part('static')
# the outer ring hangs in a yoke
for s in(-1,1):
    tube('yoke',[(X+s*(R+12),Y,53),(X+s*(R+12),Y,Z),(X+s*(R+5),Y,Z)],4,M['chrome']);cyl('yokef',X+s*(R+12),Y,53,58,9,M['steel'],20)
M['eye']=mat('eye',0xd01010,.15,em=0xff1408,es=2.2,coat=1);part('eye',at=(X,Y,Z));lathe('eye',[(16*math.sin(i*pi/20),-16*math.cos(i*pi/20)) for i in range(21)],M['eye'],(X,Y,Z),40);part('static')
tube('eyestem',[(X,Y,80),(X,Y,Z-15)],2.4,M['chrome'])
# ---- the server tower with the amber rail wound round it
tx,ty,trr,th=TOWER
M['tower']=mat('tower',0,.3,tex='tower.png',imgem=1.4,coat=.5)
v=[];f=[];uv=[];K=48
for i in range(K+1):
    a=2*pi*i/K
    for z,vv in((54,0),(th,1)):v.append(B(tx+trr*math.cos(a),ty+trr*math.sin(a),z));uv.append((i/K,vv))
for i in range(K):f.append((i*2,i*2+2,i*2+3,i*2+1))
fixn(mesh('tower',v,f,M['tower'],uv,True))
lathe('towerbase',[(0,0),(trr+8,0),(trr+8,50),(trr+4,54),(0,54)],M['dark'],(tx,ty,0),40);lathe('towercap',[(trr+3,th-2),(trr+3,th+3),(trr-4,th+8),(8,th+10),(0,th+10)],M['dark'],(tx,ty,0),40)
M['beacon']=mat('beacon',0xff3030,.2,em=0xff2020,es=8);tube('mastT',[(tx,ty,th+10),(tx,ty,th+52)],1.6,M['chrome']);part('static');lathe('beacon',[(5*math.sin(i*pi/10),-5*math.cos(i*pi/10)) for i in range(11)],M['beacon'],(tx,ty,th+56),20);part('static')
# ---- the microscope: a lens in a cyan ring on a bent arm, over the right ramp
lx,ly,lz,lr=LENS;la=math.radians(-20)
o=tor(0,0,0,lr,5,M['railR'],64,12);RT=Matrix.Translation(B(lx,ly,lz))@Matrix.Rotation(-la,4,'Z')@Matrix.Rotation(pi/2,4,'X');o.matrix_world=RT
M['lens']=mat('lens',0xd8f4ff,.0,trans=1,ior=1.5,coat=1)
o=lathe('lensglass',[(0,3.5),(lr*.5,3),(lr-5,.6),(lr-5,-.6),(lr*.5,-3),(0,-3.5)],M['lens'],(0,0,0),64);o.matrix_world=RT;o['kind']='clear'
tube('lensarm',[(lx+62,ly-40,0),(lx+62,ly-40,lz+40),(lx+30,ly-18,lz+lr+26),(lx+4,ly-2,lz+lr+4)],3.4,M['chrome']);cyl('lensfoot',lx+62,ly-40,0,6,10,M['steel'],20)
# ---- the black box: a shelf of smoked glass across the back, latent space inside
x0,y0,x1,y1,FL,TOP=BOX
slab('boxfloor',[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],FL-10,FL,M['black'],.01)
M['latent']=mat('latent',0,.3,tex='latent.png',imgem=2.4,coat=1);o=quad('latent',[(x0,y1,FL+.3),(x1,y1,FL+.3),(x1,y0,FL+.3),(x0,y0,FL+.3)],M['latent']);o['part']='static'
for n in('BoxN','BoxE','BoxW','BoxSL','BoxSR','BoxSM'):slab(n,[p[:2] for p in raw(n)],FL-10,FL+30,M['armor'],.01)
for n in('BoxGL','BoxGR','BoxFL','BoxFR'):slab(n,[p[:2] for p in raw(n)],FL,FL+26,M['gold'],.01)
part('boxlid','clear')
for P in([(x0-8,y0-8),(x1+8,y0-8),(x1+8,y0-5),(x0-8,y0-5)],[(x0-8,y1+5),(x1+8,y1+5),(x1+8,y1+8),(x0-8,y1+8)],[(x0-8,y0-8),(x0-5,y0-8),(x0-5,y1+8),(x0-8,y1+8)],[(x1+5,y0-8),(x1+8,y0-8),(x1+8,y1+8),(x1+5,y1+8)]):slab('boxglass',P,FL+30,TOP,M['smoked'],0)
slab('boxtopglass',[(x0-8,y0-8),(x1+8,y0-8),(x1+8,y1+8),(x0-8,y1+8)],TOP,TOP+3,M['smoked'],0);part('static')
for x,y in((x0-6,y0-6),(x1+6,y0-6),(x0-6,y1+6),(x1+6,y1+6)):tube('boxpost',[(x,y,0),(x,y,TOP+3)],4,M['chrome']);screw(x,y,TOP+3,5)
for x in(x0+60,C,x1-60):tube('boxleg',[(x,y1+4,0),(x,y1+4,FL-10)],3.4,M['chrome'])
M['feat']=mat('feat',VIOLET,.2,coat=.6,em=VIOLET,es=1.6)
for i,(x,y) in enumerate(FEATURES):
    part('feat%d'%i,at=(x,y,FL));a=math.atan2(y-BHOLE[1],x-BHOLE[0]);box('feat',x,y,FL+12,8,30,24,M['feat'],.02,rot=-a)
part('static')
for x,y in BBUMP:lathe('bb',[(14,0),(14,3),(10,5),(8,16),(12,20),(11,25),(0,27)],M['capV'],(x,y,FL),32);tor(x,y,FL+18,11,1.6,M['chrome'])
for x,y,r in((*BHOLE,14),(*BDRAIN,20),(*BIN,11)):slab('bhole',[(x+r*math.cos(i*pi/12),y+r*math.sin(i*pi/12)) for i in range(24)],FL-.5,FL+.5,M['hole'],0)
# ---- flippers: rest pose; the pivot is the part's 'at'
def flipper(n,x,y,Rm,r0,r1,ang,z0,h,scale=1):
    part(n,at=(x,y,z0));a=math.radians(ang-90);d=(math.cos(a),math.sin(a));L_=Rm-r1;al=math.acos((r0-r1)/L_)
    def hull(g):
        o=[];A=math.atan2(d[1],d[0])
        for i in range(25):b=A+al+(2*pi-2*al)*i/24;o.append((x+(r0+g)*math.cos(b),y+(r0+g)*math.sin(b)))
        for i in range(17):b=A-al+2*al*i/16;o.append((x+d[0]*L_+(r1+g)*math.cos(b),y+d[1]*L_+(r1+g)*math.sin(b)))
        return o
    slab(n,hull(-3.6*scale),z0+2,z0+h,M['cream'],.035*scale,seg=4);slab(n+'r',hull(0),z0+h*.24,z0+h*.76,M['rubber'],.022*scale,seg=3)
    cyl(n+'c',x,y,z0+h,z0+h+5*scale,r0*.42,M['gold'],24);lathe(n+'cs',[(0,2*scale),(r0*.2,1.5*scale),(r0*.24,0)],M['screw'],(x,y,z0+h+5*scale),16)
for n,p in(('LeftFlipper','flipL'),('RightFlipper','flipR'),('UpFlipper','flipU')):q=TB[n];flipper(p,q['center']['x'],q['center']['y'],q['flipper_radius_max'],q['base_radius'],q['end_radius'],q['start_angle'],0,50)
for n,p in(('BFlipL','bflipL'),('BFlipR','bflipR')):q=TB[n];flipper(p,q['center']['x'],q['center']['y'],q['flipper_radius_max'],q['base_radius'],q['end_radius'],q['start_angle'],FL,24,.5)
part('static')
# ---- kerbs, back panels, posts
for f,top,rt in((lambda x:x,[(24,1318),(33,1322)],[(24,1316),(35,1320)]),(mx,[(22,1262),(28,1290)],[(22,1259),(30,1289)])):slab('kerb',[(f(x),y) for x,y in top+[(66,1408),(66,1420),(58,1428),(24,1440)]],0,46,M['cream'],.03);tube('kr',[(f(x),y,26) for x,y in rt+[(69,1408),(68,1422),(58,1431),(24,1443)]],4,M['rubber'])
for n in('BackL','BackR'):slab(n,[p[:2] for p in raw(n)],0,52,M['navy'],.02)
for x,y in POSTS:standoff(x,y,48,6,24);screw(x,y,47,5.5)
for x,y in SEEDPINS:tube('seedpin',[(x,y,0),(x,y,40)],3,M['gold']);tor(x,y,22,3.6,2.2,M['rubk'],20,8)
for n in('Pin3','Pin4'):x,y=ctr(n);standoff(x,y,50,5,30);screw(x,y,49,5)
# ---- slingshots
for n in('LSling','RSling'):
    p=curve([(q[0],q[1],1) for q in raw(n)],True,4);tube(n,[(x,y,29.5) for x,y in p],4.6,M['rubber'],True);tube(n+'2',[(x,y,14) for x,y in p],3.6,M['rubw'],True)
for w,ps,s in(('Wall30',[(181,1476),(181,1608),(245,1652)],1),('Wall31',[(694,1476),(692,1608),(628,1652)],-1)):
    slab(w,pts(w),50,53.5,M['plas'],.012,side=M['edge'],uv=UV)
    for x,y in ps:standoff(x,y,50,5.4);screw(x,y,53.5)
    ribbon(w+'k',[(ps[0][0]+s*8,1500),(ps[2][0]-s*6,1632)],3,4,44,M['dark'])
# ---- return lanes
for a,b in(('Wall5','Wall228'),('Wall7','Wall12')):
    slab(a,pts(a),50,53,M['gold'],.012);tube(b,[(x,y,27) for x,y in pts(b)],3.4,M['rubber'],True);ribbon(b+'w',grow(pts(b),-2),2.2,2,24,M['steel'],True)
for n in('Wall114','Wall112','Wall110','Wall9','Wall11','Wall14'):
    x,y=ctr(n);lathe('hex',[(0,0),(9,0),(9,8),(5.6,9),(5.6,50),(0,50)],M['screw'],(x,y,0),6);screw(x,y,53,6.4)
for k in(1,-1):
    f=(lambda x:x) if k>0 else mx;tube('drainwire',[(f(248),1829,3),(f(254),1831,30),(f(366),1879,30),(f(373),1882,3)],3,M['chrome'])
# ---- apron
ap=[(1,1722),(345,1960),(607,1960),(853,1791),(853,2162),(1,2162)];slab('apron',ap,60,64,M['apron'],.02,side=M['dark'],uv=lambda c:(c.x*100/W,1-(-c.y*100-1714)/451));ribbon('apronlip',ap[:4],3,2,62,M['steel'])
for x in(158,700):
    for a in(x-144,x+144):
        for b in(1957,2115):screw(a,b,64,4.2)
# ---- plunger
cyl('plg_house',898,2150,0,40,20,M['dark']);part('plunger',at=(898,2060,25))
tube('plg_rod',[(898,2160,25),(898,2005,25)],6,M['chrome']);tube('plg_tip',[(898,2006,25),(898,1990,25)],10,M['rubk'])
tube('plg_spring',[(898+11*math.cos(a*.55),2025+a*.55*1.55,25+11*math.sin(a*.55)) for a in range(130)],1.7,M['steel'],res=2);part('static')
slab('laneend',[(874,2112),(928,2112),(928,2162),(874,2162)],0,64,M['dark'],.02)
# ---- targets
for k,(x,y) in DROPS.items():
    part('drop'+k,at=(x,y,0));m=M['drop'+k]=wear(mat('drop'+k,0xd81c20,.28,coat=.6),.6,0xfff2dc,scr=.5,dirt=.35,seed=40+ord(k))
    box('drop',x,y,26,38,9,52,m,.03);quad('dropl',[(x-16,y+4.9,10),(x+16,y+4.9,10),(x+16,y+4.9,44),(x-16,y+4.9,44)],mat('let'+k,0,.35,tex='hi_let%s.png'%k,texalpha=True))
for grp,col in((DATA,CYAN),(AGI,AMBER)):
    for k,x,y,r in grp:
        part('tgt'+k+('d' if grp is DATA else 'a'),at=(x,y,0));m=M.get('tg%x'%col) or wear(mat('tg%x'%col,col,.28,coat=.6),.6,0xfff2dc,scr=.5,dirt=.35,seed=50);M['tg%x'%col]=m;s=1 if r>0 else -1
        box('tgt',x+s*2,y,28,7,46,44,m,.03);box('foam',x-s*3,y,26,5,30,30,M['black'],.01);box('blade',x-s*6,y,16,1.6,18,50,M['steel'],0)
        fx=x+s*5.7;quad('tgl',[(fx,y+s*15,12),(fx,y-s*15,12),(fx,y-s*15,44),(fx,y+s*15,44)],mat('tgl'+k,0,.35,tex='hi_tg%s.png'%k[0],texalpha=True))
part('static')
# ---- bumpers (a little smaller than usual)
def star(n,x,y,z,r,m,k=16):lathe(n,[(r*1.0,0),(r*1.03,4),(r*.98,9),(r*.7,15),(r*.35,18.5),(0,19)],m,(x,y,z),96,k,.022)
for i,(x,y) in enumerate(BUMPERS):
    s=.62;P=lambda pr:[(a*s,b*s+ (0 if b<1 else 0)) for a,b in pr]
    lathe('bbase',P([(46,0),(46,3),(40,8),(30,10),(30,58),(44,62),(46,66),(46,70),(0,71)]),M['cream'],(x,y,0),56)
    lathe('bskirt',P([(31,12),(47,15),(48,18),(31,21)]),M['rubber'],(x,y,0),56);part('bring%d'%(i+1),at=(x,y,0))
    tor(x,y,30,43*s,2.2,M['chrome'],64);[cyl('brod',x+43*s*math.cos(a),y+43*s*math.sin(a),0,30,2,M['chrome'],12) for a in(0,pi)];part('static')
    star('bcap%d'%i,x,y,43,46*s,M['capA'] if i<2 else M['capV']);screw(x,y,54.5,5)
# ---- the board: the disc in the playfield that turns
from layout import DISC
X,Y,R=DISC;part('disc',at=(X,Y,0));M['disc']=wear(mat('disc',0,.32,tex='disc.png',coat=.6),.4,0xc0b090,1,seed=37)
_v=[B(X,Y,1.2)]+[B(X+R*math.cos(a*pi/24),Y+R*math.sin(a*pi/24),1.2) for a in range(48)];_u=[(.5,.5)]+[(.5+.5*math.cos(a*pi/24),.5-.5*math.sin(a*pi/24)) for a in range(48)]
mesh('disc',_v,[(0,1+a,1+(a+1)%48) for a in range(48)],M['disc'],_u);part('static')
# ---- spinner and gate
x,y=67,760;part('spinner',at=(x,y,50));M['spin']=wear(mat('spin',0,.3,tex='spinner.png',coat=.7),.6,0xc0c0c0,1,seed=60);o=quad('spinner',[(x-34,y+1,16),(x+34,y+1,16),(x+34,y+1,72),(x-34,y+1,72)],M['spin']);o=quad('spinnerb',[(x+34,y-1,16),(x-34,y-1,16),(x-34,y-1,72),(x+34,y-1,72)],M['spin']);tube('spinw',[(x-42,y,50),(x+42,y,50)],1.8,M['chrome']);part('static')
for s in(-1,1):tube('spinleg',[(x+s*42,y,0),(x+s*42,y,58)],2.6,M['steel'])
a=math.radians(-60);part('gate',at=(762,164,56));tube('gate',[(762-50*math.cos(a),164-50*math.sin(a),56),(762-22*math.cos(a),164-22*math.sin(a),56),(762-20*math.cos(a),164-20*math.sin(a),16),(762+20*math.cos(a),164+20*math.sin(a),16),(762+22*math.cos(a),164+22*math.sin(a),56),(762+50*math.cos(a),164+50*math.sin(a),56)],1.8,M['chrome']);part('static')
# ---- rollover wires in their slots, saucers, magnet, the captive ball
for x,y in list(LANES.values())+[(67,610),(806,650),(52,1610),(820,1610),(129,1572),(743,1572),(897,1925)]:
    slab('slot',roundpoly([(x-3.2,y-22),(x+3.2,y-22),(x+3.2,y+22),(x-3.2,y+22)],3),-1,.3,M['hole'],0);tube('roll',[(x,y-20,-2),(x,y-12,6),(x,y+12,6),(x,y+20,-2)],1.5,M['chrome'])
for x,y in SAUCERS.values():lathe('hole',[(27,-1),(28,.8),(31,.8),(31.6,-1)],M['steel'],(x,y,0),48);slab('holeb',[(x+27*math.cos(i*pi/16),y+27*math.sin(i*pi/16)) for i in range(32)],-1,.4,M['hole'],0)
lathe('magnet',[(0,.9),(13,.9),(14,.3),(17,.3),(18,1.1),(21,1.1),(22,-.5)],M['steel'],(*MAGNET,0),48)
part('seedball',at=(*SEED,25));lathe('seedball',[(25*math.sin(i*pi/20),-25*math.cos(i*pi/20)) for i in range(21)],M['chrome'],(*SEED,25),40);part('static')
# ---- clear ramps with printed chevrons
def smoothline(P,step=11):
    f=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)];n=max(2,int(math.dist(b[:3],c[:3])/3))
        for k in range(n):t=k/n;f.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in range(3)))
    f.append(tuple(P[-1][:3]));o=[f[0]];left=step
    for a,b in zip(f,f[1:]):
        l=math.dist(a,b);dn=0
        while l-dn>=left:dn+=left;t=dn/l;o.append(tuple(a[j]+(b[j]-a[j])*t for j in range(3)));left=step
        left-=l-dn
    if math.dist(o[-1],f[-1])>3:o.append(f[-1])
    return o
def ramp(n,P,w0,w1,m,mt,hw=36,legs=(.55,.92)):
    L_=smoothline(P,9);N=len(L_);rows=[];tot=sum(math.dist(a,b) for a,b in zip(L_,L_[1:]));s=0
    for i,p in enumerate(L_):
        a,b=L_[max(i-1,0)],L_[min(i+1,N-1)];tx_,ty_=b[0]-a[0],b[1]-a[1];l=math.hypot(tx_,ty_);nx,ny=-ty_/l,tx_/l
        if i:s+=math.dist(L_[i-1],p)
        k=s/tot;w=(w0+(w1-w0)*k)/2;hh=hw*min(1,.25+k*5);rows.append((p,nx,ny,w,k,hh))
    prof=lambda w,h:[(-w-5,h),(-w-4,h+1.6),(-w,h),(-w,4),(-w+4,0),(w-4,0),(w,4),(w,h),(w+4,h+1.6),(w+5,h)]
    v=[];uv=[];K=10
    for p,nx,ny,w,k,h in rows:
        for j,(a,z) in enumerate(prof(w,h)):v.append(B(p[0]+nx*a,p[1]+ny*a,p[2]+z));uv.append((.5+a/(2*w),k))
    part('ramps','clear');o=mesh(n,v,[(i*K+j,i*K+j+1,(i+1)*K+j+1,(i+1)*K+j) for i in range(N-1) for j in range(K-1)],m,uv,True);sd=o.modifiers.new('s','SOLIDIFY');sd.thickness=.022;sd.offset=0
    v=[];uv=[]
    for p,nx,ny,w,k,h in rows:
        for a in(-w+4,w-4):v.append(B(p[0]+nx*a,p[1]+ny*a,p[2]+1.6));uv.append((.5+a/(2*w),k))
    mesh(n+'p',v,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(N-1)],mt,uv,True);part('static')
    p,nx,ny,w,_,_=rows[0];f=lambda a,d,z:(p[0]+nx*a-ny*d,p[1]+ny*a+nx*d,z)
    q=rows[3];quad(n+'flap',[f(-w+4,-16,.6),f(w-4,-16,.6),(q[0][0]+q[1]*(q[3]-4),q[0][1]+q[2]*(q[3]-4),q[0][2]+2.6),(q[0][0]-q[1]*(q[3]-4),q[0][1]-q[2]*(q[3]-4),q[0][2]+2.6)],M['steel'])
    q=rows[2]
    for a in(-.7,-.25,.25,.7):screw(q[0][0]+q[1]*q[3]*a,q[0][1]+q[2]*q[3]*a,q[0][2]+2,3.2)
    for fr in legs:
        p,nx,ny,w,_,_=rows[min(N-1,int(N*fr))]
        for s_ in(-1,1):x,y=p[0]+nx*(w+8)*s_,p[1]+ny*(w+8)*s_;tube(n+'leg',[(x,y,0),(x,y,p[2]+10)],3,M['chrome']);screw(x,y,p[2]+9,4.5);box('tab',x-nx*5*s_,y-ny*5*s_,p[2]+9,14,10,2,M['steel'],0)
CL=lambda n,c:mat(n,c,.03,trans=1,ior=1.1,coat=.8)
for n,P,c,g,w0,w1,lg in(('RampL',RAMP_L,0xffd9a0,'ramp_l',104,66,(.5,.95)),('RampR',RAMP_R,0xa0ecff,'ramp_r',104,66,(.5,.95)),('RampC',RAMP_C,0xf0f4ff,'ramp_c',118,84,(.97,))):
    M[n]=CL('clear'+n,c);M[n+'p']=mat('print'+n,0,.2,tex='hi_'+g+'.png',texalpha=True,imgem=.3,coat=.8);ramp(n,P,w0,w1,M[n],M[n+'p'],legs=lg)
# ---- wire rails: two under the ball, two beside it, hoops over the top
def rails(n,P,m,hoop=9):
    P=[tuple(p[:3]) for p in P];f=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)];k=max(2,int(math.dist(b,c)/4))
        for j in range(k):t=j/k;f.append(Vector([.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3) for q in range(3)]))
    f.append(Vector(P[-1]));o=[f[0]];left=8
    for a,b in zip(f,f[1:]):
        l=(b-a).length;dn=0
        while l-dn>=left:dn+=left;t=dn/l;o.append(a.lerp(b,t));left=8
        left-=l-dn
    pos=o;N=len(o);R_=[[] for _ in range(4)];hp=[];up=Vector((0,0,1))
    for i in range(N):
        t=(pos[min(i+1,N-1)]-pos[max(i-1,0)]).normalized();u=(up-t*up.dot(t)).normalized();w=t.cross(u);at=lambda a,b:tuple(pos[i]+w*a+u*b)
        for k,(a,b) in enumerate(((-15,-22),(15,-22),(-28,4),(28,4))):R_[k].append(at(a,b))
        if i%hoop==hoop//2:hp.append([at(30.5*math.cos(v),2-27.5*math.sin(v)) for v in [pi*q/14 for q in range(15)]])
    for k,l in enumerate(R_):tube(n+str(k),l,2.5 if k<2 else 2.2,m,res=3)
    for h in hp:tube(n+'h',h,1.9,m,res=2)
    return pos
RP={n:rails(n,RAILS[n],M[m]) for n,m in(('RailL','railL'),('RailR','railR'),('RailC','railC'))}
def near(n,x,y):return min(RP[n],key=lambda p:(p.x-x)**2+(p.y-y)**2)
def bracket(n,x,y,z0=54):
    # an arm from the top of a side wall to the rail
    p=near(n,x,y);s=1 if p.x>x else -1;tube('br',[(x,y,z0),(x,y,p.z-26),(p.x-s*14,p.y,p.z-26)],3,M['chrome']);cyl('brf',x,y,z0,z0+4,8,M['steel'],20);screw(x,y,z0+4,4)
for y in(640,900,1120):bracket('RailL',862,y)
for y in(480,700,950,1150):bracket('RailR',12,y)
for y in(960,1090):bracket('RailC',862,y)
for x in(330,437,544):p=near('RailL',x,95);tube('boxsup',[(x,p.y,TOP+3),(x,p.y,p.z-24)],2.6,M['chrome'])
for x in(330,437,544):p=near('RailR',x,262);tube('lanesup',[(x-46,p.y,0),(x-46,p.y,p.z-26),(x-20,p.y,p.z-26)],2.6,M['chrome'])
for i in range(10): # the helix is tied to the tower
    a=i*pi/2.5+.4;p=near('RailL',tx+66*math.cos(a),ty+66*math.sin(a))
    if abs(math.hypot(p.x-tx,p.y-ty)-66)<12:d=Vector((p.x-tx,p.y-ty)).normalized();tube('tie',[(tx+d.x*trr,ty+d.y*trr,p.z-22),(p.x-d.x*14,p.y-d.y*14,p.z-22)],2,M['chrome'])
# ---- flasher domes
for i,(x,y,z,c) in enumerate(FLASH):
    h=int(c[1:],16);m=M.get(c) or mat('dome'+c[1:],h,.08,trans=.5,coat=1,em=h,es=.35);M[c]=m;lathe('dbase',[(25,-3),(25,2),(22,3),(0,3)],M['chrome'],(x,y,z),40);part('dome%d'%i,at=(x,y,z));star('dome',x,y,z+2,21,m,14);part('static')
# ---- light strips, the two meters on the back wall, and the inside walls
LC=(AMBER,CYAN,VIOLET,WHITE,GREEN,0xff7a18)
for i,(sd,y) in enumerate(LEDS):
    x=W-11 if sd else 11;c=LC[(i*5+sd*2)%6];m=M.get('led%x'%c) or mat('led%x'%c,c,.3,em=c,es=1.8);M['led%x'%c]=m;part('led%d'%i,at=(x,y,88));box('led',x,y,60,6,40,4,m,.015)
for k,(x,z0,dz) in METERS.items():
    c=AMBER if k=='cap' else CYAN;m=mat('meter'+k,c,.3,em=c,es=2.4);part('static');box('meterplate',x,22,z0+dz*2.5+7,46,3,dz*6+16,M['armor'],.01)
    for i in range(6):part('meter%d'%(i+(0 if k=='cap' else 6)),at=(x,25,z0+dz*i));box('meter',x,24.5,z0+dz*i+7,32,3,14,m,.01)
part('static')
for s,x in((1,-1),(-1,W+1)):
    a,b=(0,1) if s<0 else (1,0);o_=-1 if s>0 else 1;quad('blade',[(x,0,54),(x,2162,54),(x,2162,118),(x,0,294)][::o_],M['blade'],((a,.02),(b,.02),(b,.38),(a,1))[::o_])
M['board']=mat('board',0,.4,tex='backboard.png',imgem=.5,coat=.6);quad('backboard',[(0,2,54),(W,2,54),(W,2,296),(0,2,296)],M['board']);slab('skyback',[(0,-6),(W,-6),(W,-2),(0,-2)],50,300,M['navy'],0)
box('brod',W/2,0,300,W-24,5,5,M['chrome'],.01)
# ---- cabinet
cab='cab';part(cab);z0=-430;TH=26;Y1=2290
def sidepanel(n,x,s,m):
    P=[(-120,z0),(Y1,z0+0),(Y1,108),(2160,117),(0,294),(-120,300)];v=[B(x,y,z) for y,z in P]+[B(x+s*TH,y,z) for y,z in P];N=6
    o=fixn(mesh(n,v,[tuple(range(N)),tuple(range(2*N-1,N-1,-1))]+[(i,i+N,(i+1)%N+N,(i+1)%N) for i in range(N)],m));fl=(lambda c:((-c.y*100+120)/(Y1+120),(c.z*100-z0)/(300-z0)))
    planar(o,(lambda c:(1-fl(c)[0],fl(c)[1])) if s>0 else fl);return bevel(o,.05,3)
sidepanel('cabR',W+2,1,M['sideR']);sidepanel('cabL',-2,-1,M['sideL'])
o=slab('cabfront',[(-28,Y1-26),(W+28,Y1-26),(W+28,Y1),(-28,Y1)],z0,104,M['front'],.05,uv=lambda c:((c.x*100+28)/(W+56),(c.z*100-z0)/(104-z0)));slab('cabbottom',[(-26,-118),(W+26,-118),(W+26,Y1-4),(-26,Y1-4)],z0,z0+12,M['black'],0);slab('cabback',[(-26,-120),(W+26,-120),(W+26,-100),(-26,-100)],z0,300,M['black'],0)
for s,x in((-1,-2),(1,W+2)):
    pr=[(-9*s,-14),(-9*s,4),(s*31,4),(s*31,-34)];v=[]
    for y,z in((-60,298),(0,294),(2170,117)):v+=[B(x+a,y,z+b) for a,b in pr]
    o=mesh('siderail',v,[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(2) for j in range(3)],M['armor']);sd=o.modifiers.new('s','SOLIDIFY');sd.thickness=.03;bevel(o,.03,3)
    for y in(200,900,1500,2060):z=294-y*177/2160;lathe('rs',[(0,3),(4,2.4),(6,0)],M['screw'],(0,0,0),16).matrix_world=Matrix.Translation(B(x+s*33,y,z-18))@Matrix.Rotation(s*pi/2,4,'Y')
o=slab('lockbar',roundpoly([(-36,2148),(W+36,2148),(W+36,2312),(-36,2312)],26,6),98,124,M['steel'],.09,seg=5)
yf=Y1+1
def frontbox(n,x,z,w,h,d,m,bv=.03):return box(n,x,yf+d/2-1,z,w,d,h,m,bv)
frontbox('cdframe',W/2,-190,430,430,10,M['black'],.05);frontbox('cddoor',W/2,-190,390,390,16,M['dark'],.05)
M['coin']=mat('coin',0xff2418,.2,em=0xff2810,es=2.2,coat=.6)
for k in(-1,0,1):frontbox('coinf',W/2+k*82,-100,62,92,22,M['chrome'],.04);frontbox('coin',W/2+k*82,-88,40,48,27,M['coin'],.03);frontbox('slotc',W/2+k*82,-128,5,24,25,M['hole'],0)
frontbox('cashd',W/2,-300,230,90,20,M['steel'],.03);frontbox('lock',W/2+150,-230,26,26,26,M['chrome'],.1)
def fcyl(n,x,z,r,d0,d1,m,seg=40):
    o=lathe(n,[(0,d0),(r-1.5,d0),(r,d0+1.5),(r,d1-2),(r-2,d1),(0,d1)],m,(0,0,0),seg);o.matrix_world=Matrix.Translation(B(x,yf,z))@Matrix.Rotation(pi/2,4,'X');return o
M['start']=mat('start',0x40e8ff,.25,em=0x30d0ff,es=1.8,coat=.6);fcyl('startr',110,-30,26,0,8,M['chrome']);fcyl('startb',110,-30,19,6,14,M['start'])
fcyl('knobp',898,25,34,0,7,M['chrome']);fcyl('knobr',898,25,7,5,60,M['chrome']);fcyl('knob',898,25,20,58,88,M['black'])
for s,x in((-1,-28),(1,W+28)):
    for r,d,mm in((24,6,'chrome'),(17,13,'start')):o=lathe('btn',[(0,0),(r,0),(r,d-2),(r-2,d),(0,d)],M[mm],(0,0,0),40);o.matrix_world=Matrix.Translation(B(x,2080,40))@Matrix.Rotation(s*pi/2,4,'Y')
for x,y in((-34,Y1+4),(W+34,Y1+4),(-34,-96),(W+34,-96)):
    s=-1 if x<0 else 1;f=1 if y>0 else -1;ribbon('leg',[(x-s*52,y+f*4),(x+s*3,y+f*4),(x+s*3,y-f*50)],7,-1180,-220,M['chrome'],bv=.02);cyl('foot',x-s*14,y-f*12,-1230,-1205,30,M['dark']);cyl('footr',x-s*14,y-f*12,-1206,-1150,8,M['chrome'])
    for z in(-250,-330):lathe('lb',[(0,9),(8,8),(11,5),(11,0)],M['screw'],(0,0,0),6).matrix_world=Matrix.Translation(B(x-s*22,y+f*8,z))@Matrix.Rotation(f*pi/2,4,'X')
# ---- backbox: speaker panel with the display, then the backglass
part('backbox');bx0,bx1=-110,W+110;yb0,yb1=-330,-60;zb=330;zt=1300
for n,xa,xb,m,fl in(('boxL',bx0,bx0+26,'boxL',0),('boxR',bx1-26,bx1,'boxR',1)):slab(n,[(xa,yb0),(xb,yb0),(xb,yb1),(xa,yb1)],zb,zt,M[m],.06,uv=(lambda c:((c.y*100-(-yb1))/(-yb0+yb1),(c.z*100-zb)/(zt-zb))) if fl else (lambda c:(1-(c.y*100-(-yb1))/(-yb0+yb1),(c.z*100-zb)/(zt-zb))))
slab('boxtop',[(bx0,yb0),(bx1,yb0),(bx1,yb1),(bx0,yb1)],zt-24,zt,M['black'],.05);slab('boxbot',[(bx0,yb0),(bx1,yb0),(bx1,yb1),(bx0,yb1)],zb,zb+26,M['black'],.05);slab('boxback',[(bx0,yb0),(bx1,yb0),(bx1,yb0+20),(bx0,yb0+20)],zb,zt,M['black'],0);slab('neck',[(60,-300),(W-60,-300),(W-60,-90),(60,-90)],290,zb+4,M['black'],.02)
ys=-84;sp=[(bx0+26,ys,zb+26),(bx1-26,ys,zb+26),(bx1-26,ys-14,zb+262),(bx0+26,ys-14,zb+262)];quad('speaker',sp,M['speaker'])
DM=(W/2-268,W/2+268,zb+58,zb+58+178.6)
for a,b,c_,d in((DM[0]-14,DM[1]+14,DM[2]-14,DM[2]),(DM[0]-14,DM[1]+14,DM[3],DM[3]+14),(DM[0]-14,DM[0],DM[2]-14,DM[3]+14),(DM[1],DM[1]+14,DM[2]-14,DM[3]+14)):box('dmdf',(a+b)/2,ys+3,(c_+d)/2,b-a,22,d-c_,M['chrome'],.03)
M['dmd']=mat('dmd',0,.3,tex='dmd_title_0.png',imgem=2.2,interp='Closest');part('dmd','glow');quad('dmd',[(DM[0],ys+2,DM[2]),(DM[1],ys+2,DM[2]),(DM[1],ys-4,DM[3]),(DM[0],ys-4,DM[3])],M['dmd']);part('backbox')
for s in(-1,1):
    x=W/2+s*420;z=zb+146
    for r,z_,m in((86,4,'chrome'),(78,6,'black')):o=lathe('spk',[(r-9,0),(r,0),(r,z_),(r-3,z_+4),(r-9,z_)] if m=='chrome' else [(0,-3),(r,-3),(r,0)],M[m],(0,0,0),64);o.matrix_world=Matrix.Translation(B(x,ys+1,z))@Matrix.Rotation(pi/2,4,'X')
    for k in range(-7,8):
        h=math.sqrt(max(0,76**2-(k*10)**2));tube('grille',[(x+k*10,ys+7,z-h),(x+k*10,ys+7,z+h)],1.5,M['chrome'],res=2)
M['bg']=mat('backglass',0,.06,tex='backglass.png',imgem=1.25,coat=1);quad('backglass',[(bx0+30,ys-14,zb+276),(bx1-30,ys-14,zb+276),(bx1-30,ys-60,zt-28),(bx0+30,ys-60,zt-28)],M['bg'])
for a,b in(((bx0+30,ys-12,zb+270),(bx1-30,ys-12,zb+270)),((bx0+30,ys-58,zt-26),(bx1-30,ys-58,zt-26))):tube('bgtrim',[a,b],6,M['chrome'])
part('static')
# ---- small bulbs under and around the plastics
part('static','glow')
LAMPS=[(140,650,30),(240,560,30),(140,520,30),(200,330,30),(270,240,30),(734,650,30),(634,560,30),(734,520,30),(690,330,30),(610,300,30),(350,860,30),(524,860,30),(196,1490,24),(190,1590,24),(236,1640,24),(680,1490,24),(686,1590,24),(640,1640,24),(46,1240,30),(437,330,44),(391,200,44),(483,200,44),(60,300,64),(815,300,64),(190,90,64),(700,90,64),(437,620,60)]
for x,y,z in LAMPS:lathe('bulb',[(0,8),(4,6),(5,2),(4,-3),(3,-6),(0,-6)],M['bulb'],(x,y,z),14)
part('static')
