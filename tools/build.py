"""Builds 'Last Invention.vpz' (a folder table) from Visual Pinball's blank table, tools/layout.py, script/*.vbs and build/ art.
python tools/build.py [path of vpinball checkout]"""
import json,os,shutil,struct,sys,math,glob
sys.path.insert(0,'tools');from layout import *
VP=sys.argv[1] if len(sys.argv)>1 else '../vpinball'
NAME='Last Invention';SRC=VP+'/src/assets/blankTable.vpz';OUT=NAME+'.vpz'
if os.path.exists(OUT):shutil.rmtree(OUT)
shutil.copytree(SRC,OUT)
P=lambda k,n,e='json':f'{OUT}/{k}/{n}.{e}'
rd=lambda f:json.load(open(f))
def wr(f,d):json.dump(d,open(f,'w'),indent=1)
EX=VP+'/src/assets/exampleTable.vpz/parts/'
parts={os.path.basename(f)[:-5]:rd(f) for f in glob.glob(OUT+'/parts/*.json')}
T={k:rd(EX+f) for k,f in dict(light='l1.json',bumper='Bumper1.json',spinner='Spinner.json',target='sw11.json',drop='sw1.json',kicker='Kicker1.json',lane='sw9.json').items()}
T['wall']=parts['Wall37'];T['ramp']=parts['Cab Blade - Left'];T['prim']=parts['Apron - Top'];T['trig']=parts['Trigger1'];T['gi']=parts['gi1'];T['flash']=parts['AngleProtractor'];T['timer']=parts['RollingTimer'];T['flip']=parts['RightFlipper']
G='Machine';new={}
def add(n,t,**k):
    d=json.loads(json.dumps(T[t]));d.pop('name',None);g=k.pop('group',G)
    d.update(ui_locked=False,ui_visible=True,part_group=g,named_layer=g,legacy_layer=0)
    for a,v in k.items():
        assert a in d or a in('mesh',),(n,a);d[a]=v
    assert n not in new,n;new[n]=d;return d
def dp(pts,smooth=False):
    return [dict(center=dict(x=float(p[0]),y=float(p[1])),ui_locked=False,ui_visible=True,position_z=float(p[2]) if len(p)>2 else 0.0,smooth=smooth,slingshot=False,auto_texture=True,texture_coordinate=0.0) for p in pts]
def wall(n,pts,h0,h1,img='',top='Dark',side='Dark',smooth=False,**k):
    pts=[p[:2] for p in pts];a=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(pts,pts[1:]+pts[:1]))
    if a<0:pts=pts[::-1] # clockwise, as the engine expects
    return add(n,'wall',dragpoints=dp(pts,smooth),height_bottom=float(h0),height_top=float(h1),image=img,top_material=top,side_material=side,side_image='',**k)
def thick(pts,w):
    a,b=pts[0],pts[-1];l=math.hypot(b[0]-a[0],b[1]-a[1]);nx,ny=-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2
    return [(p[0]+nx,p[1]+ny) for p in pts]+[(p[0]-nx,p[1]-ny) for p in pts[::-1]]
mats=[]
def mat(n,base,**k):
    d=rd(P('materials',base));d.update(k);wr(P('materials',n),d);mats.append(n)
rgb=lambda h:int(h[5:7]+h[3:5]+h[1:3],16)
mat('Dark','Plastic',base_color=rgb('#1a1e2a'),roughness=.5);mat('Black','Plastic',base_color=rgb('#07080c'),roughness=.3)
mat('Gold','Metal',base_color=rgb('#e0b040'));mat('White','Plastic',base_color=rgb('#f2f5ff'));mat('RedRubber','Red Rubber',base_color=rgb('#ff3030'))
mat('ClearAmber','Plastic',base_color=rgb(AMBER),opacity=.42,is_opacity_active=True,roughness=.9,edge_alpha=1.0)
mat('ClearCyan','Plastic',base_color=rgb(CYAN),opacity=.42,is_opacity_active=True,roughness=.9,edge_alpha=1.0)
mat('ClearWhite','Plastic',base_color=rgb(WHITE),opacity=.38,is_opacity_active=True,roughness=.9,edge_alpha=1.0)
mat('Smoked','Plastic',base_color=rgb('#05070c'),opacity=.82,is_opacity_active=True,roughness=.2,edge_alpha=1.0)
mat('WireAmber','Metal',base_color=rgb('#ffc050'));mat('WireCyan','Metal',base_color=rgb('#60e8ff'));mat('WireWhite','Metal',base_color=rgb('#f0f4ff'))
mat('Printed','Plastic with an image',opacity=1.0);mat('Toy','Plastic',base_color=rgb('#ffffff'),glossy_color=rgb('#303030'),roughness=.6)
mat('Screen','Plastic with an image',opacity=1.0,is_opacity_active=False,glossy_color=0,clearcoat_color=0)
mat('Glass','Plastic with an image',opacity=1.0,is_opacity_active=True,glossy_color=0,clearcoat_color=0)
mat('Glow','Plastic with an image',opacity=.55,is_opacity_active=True,glossy_color=0,clearcoat_color=0)
mat('Lit','Plastic',base_color=rgb('#ffffff'),glossy_color=0,clearcoat_color=0)
# ---- images
imgs=[]
def image(n,f,alpha=-1.0):
    from PIL import Image
    im=Image.open(f);ext=f.rsplit('.',1)[1];shutil.copy(f,P('images',n,ext));wr(P('images',n),{'$type':'image','import_path':'','width':im.width,'height':im.height,'alpha_test':alpha,'opaque':im.mode=='RGB'});imgs.append(n)
for f in sorted(glob.glob('build/images/*')):
    n=os.path.basename(f).rsplit('.',1)[0];image(n,f,128.0 if n.startswith(('dg_','ds_')) else -1.0)
has=lambda n:n in imgs
# ---- meshes
def glb(name,pos,nor,uv,idx):
    A=[b''.join(struct.pack('<3f',*p) for p in pos),b''.join(struct.pack('<3f',*p) for p in nor),b''.join(struct.pack('<2f',p[0],1-p[1]) for p in uv),struct.pack('<%dH'%len(idx),*idx)]
    A=[a+b'\0'*(-len(a)%4) for a in A];o=0;v=[]
    for a in A:v.append(dict(buffer=0,byteOffset=o,byteLength=len(a)));o+=len(a)
    f=lambda x:struct.unpack('<f',struct.pack('<f',x))[0]
    j=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(name='mesh',primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3,mode=4)])],buffers=[dict(byteLength=o)],bufferViews=v,accessors=[dict(bufferView=0,componentType=5126,count=len(pos),type='VEC3',min=[f(min(p[i] for p in pos)) for i in range(3)],max=[f(max(p[i] for p in pos)) for i in range(3)]),dict(bufferView=1,componentType=5126,count=len(pos),type='VEC3'),dict(bufferView=2,componentType=5126,count=len(pos),type='VEC2'),dict(bufferView=3,componentType=5123,count=len(idx),type='SCALAR')])).encode();j+=b' '*(-len(j)%4);b=b''.join(A)
    open(P('meshes',name,'glb'),'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(b))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(b))+b'BIN\0'+b)
U=.0254*1.0625/50
def prim(n,mesh,x,y,z,img='',m='Toy',s=1.0,rot=0.0,light=0.0,below=0.0,static=False,group=G,**k):
    return add(n,'prim',group=group,collidable=False,toy=True,hitEvent=False,image=img,material=m,mesh='meshes/%s.glb'%mesh,position=dict(x=float(x),y=float(y),z=float(z),w=0.0),size=dict(x=s,y=s,z=s,w=0.0),prim_rot1_x=0.0,prim_rot1_y=0.0,prim_rot1_z=0.0,prim_rot2_x=0.0,prim_rot2_y=0.0,prim_rot2_z=float(rot),disable_lighting_top=float(light),disable_lighting_below=float(below),static_rendering=static,display_texture=True,backfaces_enabled=True,**k)
sub=lambda a,b:[p-q for p,q in zip(a,b)];dot3=lambda a,b:sum(p*q for p,q in zip(a,b));cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def unit(a):
    l=math.sqrt(dot3(a,a)) or 1;return [v/l for v in a]
def sample(pts,step=11.0):
    # a smooth line through the points, cut into equal steps; with it the direction of 'up' for the rails
    Q=[p[:3] for p in pts];fine=[]
    for i in range(len(Q)-1):
        a,b,c,d=Q[max(i-1,0)],Q[i],Q[i+1],Q[min(i+2,len(Q)-1)];n=max(2,int(math.dist(b,c)/4))
        for k in range(n):
            t=k/n;q=[.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in range(3)]
            u0,u1=[unit(sub(e[3],e[:3])) if len(e)>3 else [0,0,1] for e in(pts[i],pts[i+1])];fine.append((q,[u0[j]*(1-t)+u1[j]*t for j in range(3)]))
    fine.append((list(Q[-1]),[0,0,1]));out=[fine[0]];left=step
    for (a,u),(b,v) in zip(fine,fine[1:]):
        l=math.dist(a,b);done=0
        while l-done>=left:
            done+=left;t=done/l;out.append(([a[j]+(b[j]-a[j])*t for j in range(3)],[u[j]+(v[j]-u[j])*t for j in range(3)]));left=step
        left-=l-done
    pos=[o[0] for o in out];up=[[0,0,1] for o in out] # rails stay level: the ball sits in them
    return pos,up
def mesh(n,tri,x0=0,y0=0,z0=0):
    # tri: position, normal, uv in table units -> the model file (x right, y up, z toward the player)
    idx={};V=[];I=[]
    for v in tri:
        k=tuple(round(c,3) for part in v for c in part)
        if k not in idx:idx[k]=len(V);V.append(v)
        I.append(idx[k])
    assert len(V)<65536,n;glb(n,[((p[0]-x0)*U,(p[2]-z0)*U,(p[1]-y0)*U) for p,_,_ in V],[(q[0],q[2],q[1]) for _,q,_ in V],[t for _,_,t in V],I)
def tube(line,r,sides=6,closed=False):
    Tr=[];fr=[];N=len(line);u=None
    for i,p in enumerate(line):
        t=unit(sub(line[(i+1)%N if closed else min(i+1,N-1)],line[(i-1)%N if closed else max(i-1,0)]))
        a=u if u else ([0,0,1] if abs(t[2])<.9 else [1,0,0]);a=unit(sub(a,[c*dot3(a,t) for c in t]));u=a;b=cross(t,a)
        fr.append([(tuple(p[j]+r*(a[j]*math.cos(w)+b[j]*math.sin(w)) for j in range(3)),tuple(a[j]*math.cos(w)+b[j]*math.sin(w) for j in range(3)),(.5,.5)) for w in [2*math.pi*k/sides for k in range(sides)]])
    for A,B in zip(fr,fr[1:]+(fr[:1] if closed else [])):
        for k in range(sides):a,b,c,d=A[k],A[(k+1)%sides],B[(k+1)%sides],B[k];Tr+=[a,b,c,a,c,d]
    return Tr
def rail(n,pts,m):
    pos,up=sample(pts);N=len(pos);R=[[] for _ in range(4)];Tr=[]
    for i in range(N):
        t=unit(sub(pos[min(i+1,N-1)],pos[max(i-1,0)]));u=unit(sub(up[i],[c*dot3(up[i],t) for c in t]));w=cross(t,u)
        at=lambda a,b:[pos[i][j]+w[j]*a+u[j]*b for j in range(3)]
        for k,(a,b) in enumerate(((-17,-24),(17,-24),(-31,2),(31,2))):R[k].append(at(a,b))
        if i%9==4:Tr+=tube([at(33*math.cos(v),2-29*math.sin(v)) for v in [math.pi*q/10 for q in range(11)]],2.4,5)
    for l in R:Tr+=tube(l,3.0)
    mesh(n,Tr);prim(n,n,0,0,0,'',m,light=.45)
def ball_mesh(n,r,half=False,nu=28,nv=14):
    Tr=[];q=lambda i,j:(lambda a,b:((r*math.sin(b)*math.cos(a),r*math.sin(b)*math.sin(a),r*math.cos(b)),(math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),math.cos(b)),(i/nu,j/nv)))(2*math.pi*i/nu,(math.pi/2 if half else math.pi)*j/nv)
    for i in range(nu):
        for j in range(nv):Tr+=[q(i,j),q(i+1,j+1),q(i+1,j),q(i,j),q(i,j+1),q(i+1,j+1)]
    mesh(n,Tr)
def cyl(n,r0,r1,h,k=24):
    Tr=[]
    for i in range(k):
        a,b=2*math.pi*i/k,2*math.pi*(i+1)/k;f=lambda w,r,z,v:((r*math.cos(w),r*math.sin(w),z),(math.cos(w),math.sin(w),0),(w/6.2832,v));Tr+=[f(a,r0,0,1),f(b,r1,h,0),f(b,r0,0,1),f(a,r0,0,1),f(a,r1,h,0),f(b,r1,h,0)]
        Tr+=[((0,0,h),(0,0,1),(.5,.5)),((r1*math.cos(a),r1*math.sin(a),h),(0,0,1),(.5,.5)),((r1*math.cos(b),r1*math.sin(b),h),(0,0,1),(.5,.5))]
    mesh(n,Tr)
# ---- strip the blank table
for n,d in list(parts.items()):
    if d.get('part_group')=='StockAssets' or n in('StockAssets','RubberWall3','ScoreText','RubberEMWheel','Decal001','SidesTop','Wall39'):
        del parts[n];os.remove(P('parts',n))
        if d.get('mesh') and os.path.exists(OUT+'/'+d['mesh']) and not any(q.get('mesh')==d['mesh'] for q in parts.values()):os.remove(OUT+'/'+d['mesh'])
new[G]={'$type':'partgroup','center':{'x':0.0,'y':0.0},'timer_enabled':False,'timer_interval':100,'ui_locked':False,'ui_visible':True,'player_mode_visibility_mask':65535,'space_reference':1}
# ---- ground, the loop, guides, posts
pl='plastics' if has('plastics') else ''
PT='Printed' if pl else 'Dark'
for n,p in(('IsleL',ISLE_L),('IsleR',ISLE_R),('WedgeL',WEDGE_L),('WedgeR',WEDGE_R)):wall(n,p,0,50,pl,top=PT,friction=.01,scatter=0.0,elasticity=.25)
wall('Island',ISLAND,0,50,pl,top=PT,elasticity=.2,friction=.01,scatter=0.0)
for n,p in(('RingN',RING_N),('RingS',RING_S)):wall(n,p,0,50,top='Gold',side='Gold',elasticity=.2,friction=.01,scatter=0.0)
for n,p in GUIDES.items():wall(n,thick(p,6),0,50,top='Gold',side='Gold')
for n,p in DIVERT.items():wall(n,p,0,50,top='White',side='White',droppable=True,elasticity=.2,friction=.01,scatter=0.0)
for n,p in GATES.items():wall(n,thick(p,5),0,50,top='White',side='White',droppable=True,elasticity=.2,scatter=0.0)
for i,(x,a,b) in enumerate(DIVIDERS):wall('Divider%d'%i,[(x-4,a+5),(x,a),(x+4,a+5),(x+4,b-5),(x,b),(x-4,b-5)],0,46,top='Gold',side='Gold')
for i,(x,y) in enumerate(POSTS):
    r=6;wall('Post%d'%i,[(x+r*math.cos(a*math.pi/5),y+r*math.sin(a*math.pi/5)) for a in range(10)],0,48,top='White',side='RedRubber',smooth=True,elasticity=.6)
wall('OrbitGate',[(258,70),(264,70),(292,166),(284,166)],0,50,top='Gold',side='Gold',droppable=True,elasticity=.24,scatter=0.0) # the skill shot: measured in the browser game, at .24 a soft plunge drops in lane G, a middle one in P, a full one in U; at .45 a full plunge bounced past all three and left by the right orbit
wall('SeedBox',SEEDBOX,0,50,pl,top=PT,elasticity=.25)
for i,(x,y) in enumerate(SEEDPINS):wall('SeedPin%d'%i,[(x+3*math.cos(a*math.pi/4),y+3*math.sin(a*math.pi/4)) for a in range(8)],0,40,top='Gold',side='Gold',smooth=True,elasticity=.3)
wall('BackL',[(23,935),(31,935),(31,1160),(23,1160)],0,50);wall('BackR',[(843,1010),(851,1010),(851,1190),(843,1190)],0,50)
wall('UpGuide',[(851,1176),(851,1236),(829,1236)],0,50,top='Gold',side='Gold',elasticity=.2) # sends a ball coming down the wall onto the upper flipper
# kerbs above the outlanes throw balls that hug the wall back toward the inlane
# the right one rises steeply to under the upper flipper: with a flat top a ball could rest behind that flipper
for n,f,top in(('KerbL',lambda x:x,[(24,1318),(33,1322)]),('KerbR',mx,[(22,1262),(28,1290)])):wall(n,[(f(x),y) for x,y in top+[(66,1408),(66,1420),(58,1428),(24,1440)]],0,50,top='White',side='RedRubber',elasticity=.55,scatter=3.0)
# ---- ramps
def ramp(n,pts,typ,m,**k):
    d=dict(dragpoints=dp(pts,True),collidable=True,height_bottom=0.0,height_top=0.0,image='',material=m,type=typ,friction=.02,elasticity=.2,left_wall_height=62.0,right_wall_height=62.0,threshold=2.0,width_bottom=72.0,width_top=72.0,left_wall_height_visible=34.0,right_wall_height_visible=34.0,wire_distance_x=40.0,wire_distance_y=70.0,radius=6.0,hitEvent=False);d.update(k);return add(n,'ramp',**d)
ramp('RampL',RAMP_L,0,'ClearAmber',width_bottom=104.0,width_top=66.0)
ramp('RampR',RAMP_R,0,'ClearCyan',width_bottom=104.0,width_top=66.0)
ramp('RampC',RAMP_C,0,'ClearWhite',width_bottom=118.0,width_top=84.0)
RP={n:sample(RAILS[n])[0] for n in RAILS}
rail('RailL',RAILS['RailL'],'WireAmber');rail('RailR',RAILS['RailR'],'WireCyan');rail('RailC',RAILS['RailC'][FLIGHT+2:],'WireWhite')
core_at=min(range(len(RP['RailC'])),key=lambda i:math.dist(RP['RailC'][i],CORE[:3]))
open('script/2_rails.vbs','w').write("' made by tools/build.py: the rails, one point every 11 units\nConst CoreAt = %d ' the point of the third rail that is the middle of the Core\nDim RailTxt : RailTxt = Array(_\n"%core_at+', _\n'.join('	"'+' '.join('%.0f,%.0f,%.0f'%tuple(q) for q in RP[n])+'"' for n in('RailL','RailR','RailC'))+')\n')
# ---- switches
def trig(n,x,y,w=50,h=30,surf='',vis=False,**k):
    return add(n,'trig',center=dict(x=float(x),y=float(y)),dragpoints=dp([(x-w/2,y-h/2),(x-w/2,y+h/2),(x+w/2,y+h/2),(x+w/2,y-h/2)]),surface=surf,visible=vis,**k)
for n,(x,y) in LANES.items():trig('tLane'+n,x,y,60,26)
trig('tOrbL',67,610,84);trig('tOrbR',806,650,84)
trig('tRampLin',171,790,90,30,'RampL');trig('tRampRin',703,790,90,30,'RampR');trig('tRampCin',437,880,90,30,'RampC')
trig('tRampL',RAMP_L[-1][0]-6,RAMP_L[-1][1]+22,110,60,'RampL');trig('tRampR',RAMP_R[-1][0]+4,RAMP_R[-1][1]+26,110,60,'RampR');trig('tRampC',RAMP_C[-1][0],RAMP_C[-1][1]+12,110,40,'RampC')
trig('tLoopL',284,800,66,26);trig('tLoopR',mx(284),800,66,26)
trig('tBoost',BOOST[0],BOOST[1],30,74);trig('tSouth',C,RING[1]+RC,30,74);trig('tWest',RING[0]-RC,RING[1],74,30);trig('tEast',RING[0]+RC,RING[1],74,30)
for n,g in GATES.items(): # in the corner above each gate: a ball that comes to rest there is let through
    cx,cy=(g[0][0]+g[1][0])/2,(g[0][1]+g[1][1])/2;l=math.hypot(cx-RING[0],cy-RING[1]);trig('t'+n,cx+(cx-RING[0])/l*26,cy+(cy-RING[1])/l*26,56,44)
trig('tOutL',52,1610,54,30);trig('tOutR',820,1610,54,30)
trig('tSeed',*SEEDHIT,18,18);trig('tUp',760,1330,70,40);trig('tTop',437,90,30,90)
add('Spinner','spinner',center=dict(x=67.0,y=760.0),length=80.0,rotation=0.0,image='',damping=.985)
for k,(x,y) in DROPS.items():add('Drop'+k,'drop',position=dict(x=float(x),y=float(y),z=0.0,w=0.0),rot_z=0.0,image='target_'+k if has('target_'+k) else 'droptargetbeveled',timer_interval=600,size=dict(x=28.0,y=32.0,z=32.0,w=0.0))
for pre,grp in(('Data',DATA),('Agi',AGI)):
    for i,(k,x,y,r) in enumerate(grp):add('%s%d'%(pre,i),'target',position=dict(x=float(x),y=float(y),z=0.0,w=0.0),rot_z=float(r),target_type=4,image='',material='White',timer_interval=100)
for n in('droptargetbeveled','hittarget','spinner'):
    for f in glob.glob(VP+f'/src/assets/exampleTable.vpz/images/{n}.*'):shutil.copy(f,OUT+'/images/')
for n,(x,y) in SAUCERS.items():add(n,'kicker',center=dict(x=float(x),y=float(y)),radius=30.0,legacy_mode=True,hit_accuracy=.9,type=2,timer_interval=900)
for i in range(6):add('RK%d'%i,'kicker',center=dict(x=250.0+i*60,y=2120.0),radius=25.0,legacy_mode=True,hit_accuracy=.9,type=0,enabled=False)
add('SeedK','kicker',center=dict(x=float(SEED[0]),y=float(SEED[1])),radius=25.0,legacy_mode=True,hit_accuracy=.9,type=0,enabled=False)
add('UpFlipper','flip',center=dict(x=float(UPFLIP[0]),y=float(UPFLIP[1])),flipper_radius_max=92.0,start_angle=-142.0,end_angle=-74.0,image='',material='White',rubber_material='RedRubber',strength=2400.0)
for i,(x,y) in enumerate(BUMPERS):add('Bumper%d'%(i+1),'bumper',center=dict(x=float(x),y=float(y)),force=10.0,scatter=14.0,cap_visible=True,skirt_material='RedRubber',material='White',radius=24.0,height_scale=60.0)
# ---- lights
def shape(x,y,s,r,t):
    if s=='round':p=[(r*math.cos(a*math.pi/8),r*math.sin(a*math.pi/8)) for a in range(16)]
    else:p=[(0,-1.25),(1,.05),(.5,.05),(.5,1.15),(-.5,1.15),(-.5,.05),(-1,.05)];p=[(a*r,b*r) for a,b in p]
    c,q=math.cos(math.radians(t)),math.sin(math.radians(t));return [(x+a*c-b*q,y+a*q+b*c) for a,b in p]
for n,(x,y,s,r,t,col) in L.items():
    add('L_'+n,'light',center=dict(x=float(x),y=float(y)),dragpoints=dp(shape(x,y,s,r,t),s=='round'),color=rgb(col),color2=rgb(col),radius=float(max(60,r*2.6)),intensity=8.0 if s=='arrow' else 1.8,falloff_power=2.0,image='playfield' if has('playfield') and s!='arrow' else '',fade_speed_up=.15,fade_speed_down=.05,transmission_scale=.3)
gi=[]
for i,(x,y) in enumerate(GI):
    R=190;add('GI_%d'%i,'gi',center=dict(x=float(x),y=float(y)),dragpoints=dp([(x+R*math.cos(a*math.pi/8),y+R*math.sin(a*math.pi/8)) for a in range(16)],True),color=rgb('#cfe0ff'),color2=rgb('#ffffff'),intensity=1.7,radius=float(R),height=30.0,show_bulb_mesh=False,shadows=0,state=1.0,falloff_power=2.6);gi.append('GI_%d'%i)
for n in('gi1','gi2','gi3','gi4'):parts[n]['state']=1.0;parts[n]['intensity']=1.3
# ---- the dot-matrix display: one square mesh, placed and sized by the script
glb('dot',[(0,-U,0),(U,-U,0),(U,0,0),(0,0,0)],[(0,0,1)]*4,[(0,1),(1,1),(1,0),(0,0)],[0,1,2,0,2,3])
prim('DmdFrame','dot',0,0,400,'dmdframe' if has('dmdframe') else '','Screen' if has('dmdframe') else 'Black',light=1.0);prim('DmdBack','dot',0,0,400,'dmd_title_0' if has('dmd_title_0') else '','Screen' if has('dmd_title_0') else 'Black',light=1.25)
NG,NS=96,40
for i in range(NS):prim('Vid%d'%i,'dot',0,0,400,'ds_blank' if has('ds_blank') else '','Screen',light=1.3,visible=False)
for i in range(NG):prim('Gly%d'%i,'dot',0,0,400,'dg_0w_65' if has('dg_0w_65') else '','Screen',light=1.45,visible=False)
prim('DmdMask','dot',0,0,400,'dmdmask' if has('dmdmask') else '','Glass',light=1.0,depth_bias=-500.0,visible=has('dmdmask'))
# ---- the board: a flat disc that the script turns
X,Y,R=DISC;_d=[((R*math.cos(a*math.pi/24),R*math.sin(a*math.pi/24),0),(0,0,1),(.5+.5*math.cos(a*math.pi/24),.5+.5*math.sin(a*math.pi/24))) for a in range(49)]
mesh('disc',[v for a in range(48) for v in(((0,0,0),(0,0,1),(.5,.5)),_d[a],_d[a+1])]);mat('Board','Plastic',base_color=rgb('#ffffff'),roughness=.35);prim('Disc','disc',X,Y,1.2,'disc' if has('disc') else '','Board',light=.25)
# ---- the Core: three rings, the light in the middle; the server tower; the lens
X,Y,Z,R=CORE
for i,(r,m) in enumerate(((R,'WireWhite'),(R*.8,'WireAmber'),(R*.6,'WireCyan'))):
    mesh('ring%d'%i,tube([(r*math.cos(a*math.pi/24),r*math.sin(a*math.pi/24),0) for a in range(48)],5.5,8,True));prim('Ring%d'%i,'ring%d'%i,X,Y,Z,'',m,light=.5)
ball_mesh('eye',16);mat('Eye','Plastic',base_color=rgb(RED),glossy_color=0);prim('Eye','eye',X,Y,Z,'','Eye',light=2.0)
cyl('pillar',12,8,Z-R-52);prim('Pillar','pillar',X,Y+0,50,'','Black',light=.1)
cyl('tower',TOWER[2],TOWER[2],TOWER[3]-54);prim('Tower','tower',TOWER[0],TOWER[1],54,'tower' if has('tower') else '','Printed' if has('tower') else 'Black',light=.3)
mesh('lens',tube([(LENS[3]*math.cos(a*math.pi/16),0,LENS[3]*math.sin(a*math.pi/16)) for a in range(32)],5,8,True));prim('Lens','lens',LENS[0],LENS[1],LENS[2],'','WireCyan',light=.5,rot=-20.0)
# ---- the black box: a shelf with a small playfield on it, under smoked glass
x0,y0,x1,y1,FL,TOP=BOX
wall('BoxFloor',[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],FL-10,FL,top='Black',side='Black',friction=.05,elasticity=.2,scatter=0.0)
for n,p in(('BoxW',[(x0-8,y0-8),(x0,y0-8),(x0,y1+8),(x0-8,y1+8)]),('BoxE',[(x1,y0-8),(x1+8,y0-8),(x1+8,y1+8),(x1,y1+8)]),('BoxN',[(x0,y0-8),(x1,y0-8),(x1,y0),(x0,y0)]),
              ('BoxSL',[(x0,y1),(BFLIP[0][0]-46,y1),(BFLIP[0][0]-46,y1+8),(x0,y1+8)]),('BoxSR',[(BFLIP[1][0]+46,y1),(x1,y1),(x1,y1+8),(BFLIP[1][0]+46,y1+8)]),('BoxSM',[(BFLIP[0][0]-46,y1),(BFLIP[1][0]+46,y1),(BFLIP[1][0]+46,y1+8),(BFLIP[0][0]-46,y1+8)]),
              ('BoxGL',[(x0,BFLIP[0][1]-52),(BFLIP[0][0]-2,BFLIP[0][1]-9),(BFLIP[0][0]-6,BFLIP[0][1]+4),(BFLIP[0][0]-6,y1),(x0,y1)]),('BoxGR',[(x1,BFLIP[1][1]-52),(x1,y1),(BFLIP[1][0]+6,y1),(BFLIP[1][0]+6,BFLIP[1][1]+4),(BFLIP[1][0]+2,BFLIP[1][1]-9)]),
              # the guides are solid down to the front wall (a ball got under them and lay there), and two low wedges lead a ball that passed the flippers to the drain
              ('BoxFL',[(BFLIP[0][0]-6,y1-16),(BDRAIN[0]-18,y1),(BFLIP[0][0]-6,y1)]),('BoxFR',[(BFLIP[1][0]+6,y1-16),(BFLIP[1][0]+6,y1),(BDRAIN[0]+18,y1)])):
    wall(n,p,FL-10 if n[3]!='G' else FL,FL+30,top='Gold' if n[3]=='G' else 'Black',side='Gold' if n[3]=='G' else 'Black',elasticity=.4)
ball_mesh('dome',10,True);glb_led=None
for i,(x,y) in enumerate(FEATURES):
    a=math.atan2(y-BHOLE[1],x-BHOLE[0]);c,q=math.cos(a),math.sin(a);p=lambda u,v:(x+c*u-q*v,y+q*u+c*v)
    wall('Feat%d'%i,[p(-4,-15),p(-4,15),p(4,15),p(4,-15)],FL,FL+24,top='White',side='White',elasticity=.8);mat('Feat%d'%i,'Plastic',base_color=rgb(VIOLET),glossy_color=0);prim('FeatG%d'%i,'dome',x-c*2,y-q*2,FL+22,'','Feat%d'%i,light=1.6)
for i,(x,y) in enumerate(BBUMP):add('BoxB%d'%i,'bumper',center=dict(x=float(x),y=float(y)),force=5.0,radius=14.0,height_scale=26.0,ring_drop_offset=13.0,cap_visible=False,skirt_material='RedRubber',material='White',surface='BoxFloor')
for n,p,e,rr in(('BoxIn',BIN,False,11),('BoxHole',BHOLE,False,14),('BoxDrain',BDRAIN,True,20)):add(n,'kicker',center=dict(x=float(p[0]),y=float(p[1])),radius=float(rr),legacy_mode=True,hit_accuracy=.9,type=0,enabled=e,surface='BoxFloor',hit_height=25.0)
for n,p,a,b in(('BFlipL',BFLIP[0],118.0,64.0),('BFlipR',BFLIP[1],-118.0,-64.0)):add(n,'flip',center=dict(x=float(p[0]),y=float(p[1])),flipper_radius_max=44.0,base_radius=8.0,end_radius=5.0,height=24.0,rubber_thickness=2.0,rubber_height=5.0,rubber_width=14.0,mass=.5,start_angle=a,end_angle=b,image='',material='White',rubber_material='RedRubber',strength=520.0,surface='BoxFloor')
mesh('lid',[(p,(0,0,1),(u,v)) for a,b,c,d in[(((x0-8,y0-8,TOP),0,0),((x1+8,y0-8,TOP),1,0),((x1+8,y1+8,TOP),1,1),((x0-8,y1+8,TOP),0,1))] for p,u,v in(a,b,c,a,c,d)]+[(p,(0,1,0),(u,v)) for a,b,c,d in[(((x0-8,y1+8,TOP),0,0),((x1+8,y1+8,TOP),1,0),((x1+8,y1+8,FL+30),1,1),((x0-8,y1+8,FL+30),0,1))] for p,u,v in(a,b,c,a,c,d)])
prim('BoxLid','lid',0,0,0,'','Smoked',light=.0)
# ---- flashers: a dome, and light on the ground
ball_mesh('flasher',21,True)
for i,(x,y,z,c) in enumerate(FLASH):
    mat('Dome%d'%i,'Plastic',base_color=rgb(c),roughness=.8);prim('Dome%d'%i,'flasher',x,y,z,'','Dome%d'%i,light=.25)
    add('FlashL%d'%i,'gi',center=dict(x=float(x),y=float(y)),dragpoints=dp([(x+430*math.cos(a*math.pi/8),y+430*math.sin(a*math.pi/8)) for a in range(16)],True),color=rgb(c),color2=rgb(c),intensity=22.0,radius=430.0,height=float(z+20),show_bulb_mesh=False,shadows=0,state=0.0,falloff_power=2.2,fade_speed_up=4.0,fade_speed_down=.9)
# ---- light strips on both walls, and the two meters on the back wall
mesh('led',[(p,(0,0,1),(.5,.5)) for a,b,c,d in(((-6,-21,8),(6,-21,8),(6,21,8),(-6,21,8)),((-6,-21,0),(-6,-21,8),(-6,21,8),(-6,21,0)),((6,-21,8),(6,-21,0),(6,21,0),(6,21,8)),((-6,21,8),(6,21,8),(6,21,0),(-6,21,0))) for p in(a,c,b,a,d,c)])
for c in range(10):mat('Led%d'%c,'Plastic',base_color=rgb(['#101218',AMBER,CYAN,WHITE,RED,GREEN,VIOLET,'#ff7a18','#2040ff','#603000'][c]),glossy_color=0,clearcoat_color=0)
for i,(sd,y) in enumerate(LEDS):prim('Led%d'%i,'led',W-11 if sd else 11,y,88,'','Led0',light=1.6)
mesh('lamp',[(p,(0,1,0),(.5,.5)) for a,b,c,d in[((-16,0,0),(16,0,0),(16,0,14),(-16,0,14))] for p in(a,b,c,a,c,d)])
for k,(x,z0,dz) in METERS.items():
    for i in range(6):prim('M%s%d'%(k,i),'lamp',x,25,z0+dz*i,'','Led0',light=1.8)
# ---- existing parts, repainted
def tweak(n,**k):
    if n in parts:
        for a,v in k.items():assert a in parts[n],(n,a);parts[n][a]=v
for n in('Wall30','Wall31'):tweak(n,image=pl or 'aluminum',top_material=PT,side_material='Dark',side_image='')
for n in('Wall5','Wall7'):tweak(n,image='',top_material='Gold',side_material='Gold',side_image='')
if has('apron'):tweak('Apron - Top',image='apron',material='Printed')
for a,b in(('VRCab','cabinet'),('VRBackbox','backbox'),('VRBackglass','backglass'),('VRStartButton','cabinet')):
    if has(b):tweak(a,image=b)
tweak('RightFlipper',image=parts['LeftFlipper']['image'])
for n in('LeftFlipper','RightFlipper'):tweak(n,image='',material='White',rubber_material='RedRubber',strength=2600.0)
tweak('BallRelease',enabled=False);tweak('Gate',rotation=-60.0)
for i,(n,t,e) in enumerate((('GameTimer',100,True),('AnimTimer',16,True),('BotTimer',10,False),('FrameTimer',-1,True),('GmTimer',33,False))):add(n,'timer',center=dict(x=1050.0,y=100.0+100*i),timer_interval=t,timer_enabled=e)
for n,d in parts.items():wr(P('parts',n),d)
for n,d in new.items():wr(P('parts',n),d)
# ---- collections
def coll(n,l):
    f=P('collections',n);d=rd(f) if os.path.exists(f) else dict(rd(P('collections','Rubbers')),parts=[]);d['parts']=[x for x in d.get('parts',[]) if x in parts]+l
    if n in('Glyphs','VidSprites','Leds','Meters'):d.update({k:False for k in d if 'group' in k}) # grouped parts would be drawn as one frozen mesh
    wr(f,d);return n
cs=[os.path.basename(f)[:-5] for f in glob.glob(OUT+'/collections/*.json')]
for c in cs:coll(c,[])
coll('GI',gi);coll('Targets',['Data%d'%i for i in range(4)]+['Agi%d'%i for i in range(3)]+['Drop'+k for k in DROPS]);coll('Posts',['Post%d'%i for i in range(len(POSTS))])
coll('Metals_Medium',['IsleL','IsleR','WedgeL','WedgeR','Island','RingN','RingS']+list(GUIDES))
for n,l in(('Inserts',['L_'+n for n in L]),('Leds',['Led%d'%i for i in range(len(LEDS))]),('Meters',['M%s%d'%(k,i) for k in METERS for i in range(6)]),('Glyphs',['Gly%d'%i for i in range(NG)]),('VidSprites',['Vid%d'%i for i in range(NS)])):coll(n,l);cs.append(n)
# ---- table
snd=[]
for f in glob.glob('build/sounds/*'):
    n,e=os.path.basename(f).rsplit('.',1);shutil.copy(f,P('sounds',n,e));wr(P('sounds',n),{'$type':'sound','import_path':'','output_target':'backglass','volume_offset':0,'left_right_offset':0,'rear_front_offset':0});snd.append(n)
t=rd(OUT+'/table.json')
order=[p for p in t['parts'] if p in parts]+[n for n in new if n not in parts]
t.update(parts=order,materials=t['materials']+mats,collections=cs,table_name=NAME,author='aianddesign',table_version='0.3',release_date='2026-12-26',web_site='',description='A pinball machine about the race to artificial superintelligence.',rules=open('RULES.md').read() if os.path.exists('RULES.md') else '',playfield_reflection_strength=35,global_emission_scale=.55,bloom_strength=1.3)
if has('playfield'):t['image']='playfield'
if has('backdrop'):t['backdrop_image_0']='backdrop'
t['desktop_view'].update(fov=60.0,vertical_ofs=14.5,inclination=35.0,layback=0.0);t['env_emission_scale']=3.2
wr(OUT+'/table.json',t)
m=rd(OUT+'/manifest.json');m.update(name=NAME,author='aianddesign',version='0.3');wr(OUT+'/manifest.json',m)
vb=''.join(open(f).read() for f in sorted(glob.glob('script/[0-9]_*.vbs')))
if vb:open(OUT+'/script.vbs','w').write(vb)
os.makedirs('cache/'+NAME,exist_ok=True)
open('cache/%s/used_textures.xml'%NAME,'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<textures>\n'+''.join('    <texture linear="false" age="0">%s</texture>\n'%n for n in imgs)+'</textures>\n')
print(len(order),'parts',len(imgs),'images',len(snd),'sounds')
