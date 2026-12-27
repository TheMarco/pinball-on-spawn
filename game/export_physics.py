"""Every solid shape of the table as plain numbers for the browser game: python game/export_physics.py spawn/game/tabledata.js
Read from the built table (Last Invention.vpz/parts) and tools/layout.py, so the browser plays the same shapes as Visual Pinball."""
import json,sys,math,glob,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[ROOT+'/tools'];import layout as LY
VP=ROOT+'/Last Invention.vpz/';TB={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob(VP+'parts/*.json')}
def curve(pts,closed=True,n=8): # as blender/lib.py
    N=len(pts);o=[]
    for i in range(N if closed else N-1):
        a,b,c,d=[pts[j%N] if closed else pts[max(0,min(N-1,j))] for j in(i-1,i,i+1,i+2)];o.append(tuple(b[:-1]))
        if not(b[-1] or c[-1]):continue
        a2=a if b[-1] else b;d2=d if c[-1] else c
        for k in range(1,n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a2[j])*t+(2*a2[j]-5*b[j]+4*c[j]-d2[j])*t*t+(3*b[j]-a2[j]-3*c[j]+d2[j])*t**3) for j in range(len(b)-1)))
    if not closed:o.append(tuple(pts[-1][:-1]))
    return o
R=lambda v,n=2:round(float(v),n);low=lambda s:s.lower()
dp=lambda d:[(p['center']['x'],p['center']['y'],p.get('smooth',False)) for p in d.get('dragpoints',[])]
sets={}
for f in glob.glob(VP+'collections/*.json'):
    c=low(os.path.basename(f)[:-5])
    if c in('pins','targets','metals_thin','metals_medium','metals2','gates','rubbers','posts'):
        for p in json.load(open(f)).get('parts',json.load(open(f)).get('items',[])):sets[p]=c
FL=LY.BOX[4];on=lambda d:FL if d.get('surface')=='BoxFloor' else 0
walls=[];trig=[];kick=[];bump=[];flip=[];ramp=[]
for n,d in sorted(TB.items()):
    t=d.get('$type')
    if t=='surface' and d['collidable']:
        P=curve(dp(d));sl=[i*8 if False else i for i,p in enumerate(d['dragpoints']) if p.get('slingshot')]
        w=dict(n=low(n),p=[R(v) for q in P for v in q],z0=R(d['height_bottom']),z1=R(d['height_top']),e=R(d['elasticity'],3),ef=R(d['elasticity_falloff'],3),mu=R(d['friction'],3),sc=R(d['scatter']))
        if d['droppable']:w['drop']=1
        if sl:w.update(sling=sl[0],force=R(d['slingshot_force']),z0=20,z1=39)
        if n in sets:w['set']=sets[n]
        walls.append(w)
    if t=='rubber' and d['collidable']:walls.append(dict(n=low(n),p=[R(v) for q in curve(dp(d),True,4) for v in q],z0=20,z1=39,r=d['thickness']/2,e=R(d['elasticity'],3),ef=R(d['elasticity_falloff'],3),mu=R(d['friction'],3),sc=0,set='rubbers'))
    if t=='hittarget':
        x,y=d['position']['x'],d['position']['y'];a=math.radians(d['rot_z']);c,s=math.cos(a),math.sin(a);dr=n.startswith('Drop');w,h=(d['size']['x']*(.734 if dr else .625),5)
        walls.append(dict(n=low(n),p=[R(v) for u,q in((-w,-h),(w,-h),(w,h),(-w,h)) for v in(x+u*c-q*s,y+u*s+q*c)],z0=0,z1=52,e=R(d['elasticity'],3),ef=.5,mu=R(d['friction'],3),sc=5,set='targets',tgt=2,**(dict(drop=1) if dr else {})))
    if t=='trigger':
        x,y=d['center']['x'],d['center']['y'];P=[q[:2] for q in dp(d)] or [(x-d['radius'],y-d['radius']),(x-d['radius'],y+d['radius']),(x+d['radius'],y+d['radius']),(x+d['radius'],y-d['radius'])]
        trig.append(dict(n=low(n),p=[R(v) for q in P for v in q],c=[R(x),R(y)],s=low(d.get('surface') or '')))
    if t=='kicker':kick.append(dict(n=low(n),c=[R(d['center']['x']),R(d['center']['y'])],r=d['radius'],on=bool(d['enabled']),h=d['hit_height'],z=on(d)))
    if t=='bumper':bump.append(dict(n=low(n),c=[R(d['center']['x']),R(d['center']['y'])],r=d['radius'],f=d['force'],z0=on(d),z1=on(d)+(26 if on(d) else 90)))
    if t=='flipper':flip.append(dict(n=low(n),c=[R(d['center']['x']),R(d['center']['y'])],a0=d['start_angle'],a1=d['end_angle'],r0=R(d['base_radius']),r1=R(d['end_radius']),len=d['flipper_radius_max'],m=d['mass'],str=d['strength'],ret=d['return'],e=.88,ef=.15,mu=.9,z0=on(d),z1=on(d)+(d['height'] if on(d) else 50)))
for n,P in(('rampl',LY.RAMP_L),('rampr',LY.RAMP_R),('rampc',LY.RAMP_C)):
    d=TB['Ramp'+n[-1].upper()];w0,w1=d['width_bottom'],d['width_top'];Q=curve([(*p,1) for p in P],False,8);L=[0]
    for a,b in zip(Q,Q[1:]):L.append(L[-1]+math.dist(a[:2],b[:2]))
    ramp.append(dict(n=n,open=1 if n=='rampc' else 0,p=[R(v) for q,l in zip(Q,L) for v in(*q,w0+(w1-w0)*l/L[-1])]))
g=TB['Gate'];s=TB['Spinner']
o=dict(size=[LY.W,LY.H],mid=LY.C,lane=round(2*LY.C-6),walls=walls,trig=trig,kick=kick,bump=bump,flip=flip,ramp=ramp,gate=dict(c=[R(g['center']['x']),R(g['center']['y'])],len=g['length'],rot=g['rotation']),spin=dict(c=[s['center']['x'],s['center']['y']],len=s['length']),
 lights={'l_'+low(k):[R(v[0]),R(v[1]),v[2],v[3],v[4],v[5]] for k,v in LY.L.items()},core=list(LY.CORE),box=list(LY.BOX),flash=[list(f) for f in LY.FLASH],leds=len(LY.LEDS))
open(sys.argv[1],'w').write('// made by game/export_physics.py\nexport default '+json.dumps(o,separators=(',',':'))+';\n');print({k:len(v) for k,v in o.items() if hasattr(v,'__len__')},os.path.getsize(sys.argv[1]),'sets',len(sets))
