# Shared shapes and materials for the machine. One Blender unit is 100 table units (two balls); x right, y away from the player, z up.
import bpy,bmesh,math,os
from mathutils import Vector,Matrix
HERE=os.path.dirname(os.path.abspath(__file__));TEX=HERE+'/tex/';ROOT=os.path.dirname(HERE)
S=bpy.context.scene;pi=math.pi
B=lambda x,y,z=0:(x/100,-y/100,z/100)
def srgb(h):return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in((h>>16&255)/255,(h>>8&255)/255,(h&255)/255))+(1,)
def img(f):
    p=f if os.path.isabs(f) else (TEX+f if os.path.exists(TEX+f) else ROOT+'/build/images/'+f);return bpy.data.images.load(p,check_existing=True)
def mat(n,col=0x808080,rough=.4,metal=0,em=None,es=0,tex=None,coat=0,bump=0,bscale=60,spec=.5,imgem=0,trans=0,ior=1.45,alpha=1,sss=0,interp='Linear',aniso=0,texalpha=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;I=t.nodes['Principled BSDF'].inputs
    I['Base Color'].default_value=srgb(col);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.05;I['Specular IOR Level'].default_value=spec;I['Transmission Weight'].default_value=trans;I['IOR'].default_value=ior;I['Alpha'].default_value=alpha;I['Anisotropic'].default_value=aniso
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.10,.05,.03);I['Subsurface Scale'].default_value=1
    if em is not None:I['Emission Color'].default_value=srgb(em);I['Emission Strength'].default_value=es
    if tex:
        x=t.nodes.new('ShaderNodeTexImage');x.image=img(tex);x.interpolation=interp;t.links.new(x.outputs[0],I['Base Color'])
        if imgem:t.links.new(x.outputs[0],I['Emission Color']);I['Emission Strength'].default_value=imgem
        if texalpha:t.links.new(x.outputs[1],I['Alpha'])
    if bump:
        n1=t.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=bscale;n1.inputs['Detail'].default_value=3;k=t.nodes.new('ShaderNodeBump');k.inputs['Strength'].default_value=bump;k.inputs['Distance'].default_value=.01;co=t.nodes.new('ShaderNodeNewGeometry');t.links.new(co.outputs['Position'],n1.inputs['Vector']);t.links.new(n1.outputs[0],k.inputs['Height']);t.links.new(k.outputs[0],I['Normal'])
    return m
# ageing: chipped edges, hairline scratches, grime in corners, dust on top, smudged gloss, worn-through spots. k: size of the features
def wear(m,edge=.5,ecol=0xb8ab96,emetal=0,scr=.4,dirt=.45,fade=.08,dust=.18,size=.05,spots=(),smudge=.16,seed=0,scol=None,grime=0x0d0906,k=8,trails=(),blot=.05):
    t=m.node_tree;P=t.nodes['Principled BSDF'];N=t.nodes.new;L=t.links.new
    def src(name):
        q=P.inputs[name];return q.links[0].from_socket if q.is_linked else q.default_value
    def put(a,v):
        if isinstance(v,(int,float)):a.default_value=v
        elif isinstance(v,bpy.types.NodeSocket):L(v,a)
        else:a.default_value=tuple(v)
    def M(op,a,b=0,c=None,cl=True):
        n=N('ShaderNodeMath');n.operation=op;n.use_clamp=cl;put(n.inputs[0],a);put(n.inputs[1],b)
        if c is not None:put(n.inputs[2],c)
        return n.outputs[0]
    def step(v,a,b):
        n=N('ShaderNodeMapRange');n.interpolation_type='SMOOTHSTEP';put(n.inputs[0],v);n.inputs[1].default_value=a;n.inputs[2].default_value=b;return n.outputs[0]
    def mix(f,a,b,mode='MIX'):
        n=N('ShaderNodeMix');n.data_type='RGBA';n.blend_type=mode;put(n.inputs[0],f);put(n.inputs[6],a);put(n.inputs[7],b);return n.outputs[2]
    g=N('ShaderNodeNewGeometry')
    def noise(sc,det=6,rough=.6,vec=None,sd=0):
        n=N('ShaderNodeTexNoise');n.noise_dimensions='4D';n.inputs['W'].default_value=seed*3.7+sd;n.inputs['Scale'].default_value=sc if vec else sc/k;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;L(vec or g.outputs['Position'],n.inputs['Vector']);return n.outputs[0]
    big,mid,fine=noise(3.2,5),noise(17,8,.7,sd=1),noise(95,5,.7,sd=2)
    def ao(d,ins):
        n=N('ShaderNodeAmbientOcclusion');n.inside=ins;n.samples=8;n.inputs['Distance'].default_value=d;return M('SUBTRACT',1,n.outputs['AO'])
    chip=M('ADD',M('MULTIPLY',mid,.55),M('MULTIPLY',fine,.45));E=0
    if edge:E=step(M('ADD',M('MULTIPLY',ao(size,True),1.5*edge,cl=False),M('SUBTRACT',chip,.5,cl=False),cl=False),.40,.47)
    if spots:
        spk=M('ADD',M('MULTIPLY',noise(48,4,.62,sd=31),.62),M('MULTIPLY',noise(150,3,.6,sd=32),.38))
        for (c,rad) in spots:
            d=N('ShaderNodeVectorMath');d.operation='DISTANCE';L(g.outputs['Position'],d.inputs[0]);d.inputs[1].default_value=c
            fall=M('SUBTRACT',1,M('DIVIDE',d.outputs['Value'],rad*1.9,cl=False));E=M('MAXIMUM',E,step(M('ADD',M('MULTIPLY',fall,.30),spk,cl=False),.665,.685))
    Q=None
    for j,(rot,sc) in enumerate((((.3,.5,.2),(2.2,60,60)),((1.1,.2,1.3),(3,85,85)),((.2,1.2,.7),(5,150,150)))):
        mp=N('ShaderNodeMapping');mp.inputs['Rotation'].default_value=rot;mp.inputs['Scale'].default_value=[c/k for c in sc];L(g.outputs['Position'],mp.inputs[0]);v=noise(1,1,.4,mp.outputs[0],j+5)
        q=M('SUBTRACT',1,M('DIVIDE',M('ABSOLUTE',M('SUBTRACT',v,.5,cl=False),cl=False),.011,cl=False));q=M('MULTIPLY',q,step(noise(4.5+j,3,sd=9+j),.50,.66));Q=q if Q is None else M('MAXIMUM',Q,q)
    Q=M('MULTIPLY',Q,scr)
    G=M('MULTIPLY',M('ADD',M('MULTIPLY',ao(.10*k*.5,False),1.5),M('MULTIPLY',step(big,.52,.74),blot)),M('MULTIPLY',M('ADD',.35,mid),dirt*1.35))
    # where balls roll again and again the clear coat dulls and darkens: lines from a to b, width w
    R=0
    for a,b,w,amt in trails:
        sep=N('ShaderNodeVectorMath');sep.operation='SUBTRACT';L(g.outputs['Position'],sep.inputs[0]);sep.inputs[1].default_value=a
        ab=Vector(b)-Vector(a);ln=ab.length;u=ab/ln;dt=N('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';L(sep.outputs[0],dt.inputs[0]);dt.inputs[1].default_value=u;s=M('MINIMUM',M('MAXIMUM',dt.outputs['Value'],0,cl=False),ln,cl=False)
        sc=N('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[0].default_value=u;L(s,sc.inputs['Scale']);d=N('ShaderNodeVectorMath');d.operation='DISTANCE';L(sep.outputs[0],d.inputs[0]);L(sc.outputs[0],d.inputs[1])
        q=M('MULTIPLY',M('SUBTRACT',1,step(d.outputs['Value'],w*.25,w)),M('MULTIPLY',amt,M('ADD',.45,M('MULTIPLY',mid,1.1,cl=False))));R=q if isinstance(R,int) else M('MAXIMUM',R,q)
    sx=N('ShaderNodeSeparateXYZ');L(g.outputs['Normal'],sx.inputs[0]);D=M('MULTIPLY',M('MULTIPLY',step(sx.outputs[2],.55,1),step(M('ADD',M('MULTIPLY',mid,.5),M('MULTIPLY',big,.5)),.36,.66)),dust)
    c=src('Base Color');c=mix(M('MULTIPLY',step(big,.35,.7),fade),c,srgb(0xb79f86));c=mix(G,c,srgb(grime));c=mix(M('MULTIPLY',Q,.55),c,srgb(scol if scol is not None else ecol));c=mix(M('MULTIPLY',R,.45),c,srgb(0x1a1210))
    if not isinstance(E,int):c=mix(E,c,mix(M('MULTIPLY',fine,.8),srgb(ecol),srgb(0x3a2c20)))
    c=mix(M('MULTIPLY',D,.22),c,srgb(0x8c8276));L(c,P.inputs['Base Color'])
    ro=src('Roughness');ro=M('ADD',ro,M('MULTIPLY',step(mid,.40,.68),smudge));ro=M('ADD',ro,M('MULTIPLY',G,.35));ro=M('ADD',ro,M('MULTIPLY',Q,.30));ro=M('ADD',ro,M('MULTIPLY',D,.22));ro=M('ADD',ro,M('MULTIPLY',R,.3))
    if not isinstance(E,int):ro=M('ADD',ro,M('MULTIPLY',E,.05 if emetal else .30))
    L(ro,P.inputs['Roughness'])
    if emetal and P.inputs['Metallic'].default_value<.9 and not isinstance(E,int):L(E,P.inputs['Metallic'])
    if P.inputs['Coat Weight'].default_value>0:
        L(M('MULTIPLY',P.inputs['Coat Weight'].default_value,M('SUBTRACT',1,M('MAXIMUM',E,M('MULTIPLY',G,.7)))),P.inputs['Coat Weight']);L(M('ADD',.04,M('ADD',M('MULTIPLY',step(mid,.42,.70),smudge*.9),M('ADD',M('MULTIPLY',Q,.45),M('ADD',M('MULTIPLY',D,.5),M('MULTIPLY',R,.35))))),P.inputs['Coat Roughness'])
    if not P.inputs['Normal'].is_linked:
        q=N('ShaderNodeBump');q.inputs['Strength'].default_value=.30;q.inputs['Distance'].default_value=.0009*k;L(M('SUBTRACT',M('MULTIPLY',noise(9,2,sd=20),.8),M('MULTIPLY',M('MAXIMUM',E,Q),.8),cl=False),q.inputs['Height']);L(q.outputs[0],P.inputs['Normal'])
    return m
# ---- objects. PART says which moving part (or 'static') new objects belong to; KIND 'solid', 'clear' or 'glow'
cur={'part':'static','kind':'solid','at':(0,0,0)}
def part(p,kind='solid',at=(0,0,0)):cur.update(part=p,kind=kind,at=at)
def obj(n,me,m=None,smooth=False):
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
    if m:me.materials.append(m)
    if smooth and hasattr(me,'polygons'):
        for p in me.polygons:p.use_smooth=True
    o['part']=cur['part'];o['kind']=cur['kind'];o['at']=cur['at'];return o
def bevel(o,w=.02,s=3,ang=.6):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=s;b.limit_method='ANGLE';b.angle_limit=ang;b.harden_normals=True
    for p in o.data.polygons:p.use_smooth=True
    return o
def mesh(n,v,f,m=None,uv=None,smooth=False):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update()
    if uv:
        l=me.uv_layers.new(name='uv')
        for i,p in enumerate(me.loops):l.data[i].uv=uv[p.vertex_index]
    return obj(n,me,m,smooth)
def fixn(o):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
def planar(o,f):
    # uv from the resting position of every corner
    l=o.data.uv_layers.get('uv') or o.data.uv_layers.new(name='uv')
    for i,p in enumerate(o.data.loops):l.data[i].uv=f(o.matrix_basis@o.data.vertices[p.vertex_index].co)
    return o
def slab(n,poly,z0,z1,m,bv=.015,side=None,uv=None,seg=2):
    # an outline in table units, made solid
    P=[B(x,y) for x,y in poly];N=len(P)
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))<0:P=P[::-1]
    v=[(x,y,z0/100) for x,y,_ in P]+[(x,y,z1/100) for x,y,_ in P];f=[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)]
    o=mesh(n,v,f,m)
    if side:
        o.data.materials.append(side)
        for p in o.data.polygons[2:]:p.material_index=1
        o.data.polygons[0].material_index=1
    if uv:planar(o,uv)
    if bv:bevel(o,bv,seg)
    return o
def ribbon(n,line,w,z0,z1,m,closed=False,bv=.006):
    # a bent metal strip along a line
    P=[Vector((x/100,-y/100)) for x,y in line];N=len(P);L,R=[],[]
    for i,p in enumerate(P):
        a=P[(i-1)%N] if closed or i>0 else p;b=P[(i+1)%N] if closed or i<N-1 else p
        d1=(p-a).normalized() if (p-a).length>1e-6 else (b-p).normalized();d2=(b-p).normalized() if (b-p).length>1e-6 else d1;t=(d1+d2);t=t.normalized() if t.length>1e-4 else d1
        nn=Vector((-t.y,t.x));s=min(2,1/max(.3,nn.dot(Vector((-d1.y,d1.x)))));L.append(p+nn*w/200*s);R.append(p-nn*w/200*s)
    v=[(q.x,q.y,z/100) for z in(z0,z1) for S_ in(L,R) for q in S_];ix=lambda k,s,z:z*2*N+s*N+k%N;f=[]
    for i in range(N if closed else N-1):
        j=i+1;f+=[(ix(i,0,0),ix(j,0,0),ix(j,0,1),ix(i,0,1)),(ix(j,1,0),ix(i,1,0),ix(i,1,1),ix(j,1,1)),(ix(i,0,1),ix(j,0,1),ix(j,1,1),ix(i,1,1)),(ix(j,0,0),ix(i,0,0),ix(i,1,0),ix(j,1,0))]
    if not closed:
        for k in(0,N-1):f.append((ix(k,0,0),ix(k,1,0),ix(k,1,1),ix(k,0,1)))
    o=fixn(mesh(n,v,f,m));return bevel(o,bv,2) if bv else o
def lathe(n,prof,m,at=(0,0,0),seg=48,flute=0,fdepth=0):
    # profile (radius, height) in table units; flute: number of ridges
    v,f=[],[];K=len(prof)
    for i in range(seg):
        a=2*pi*i/seg;q=1+(fdepth*math.cos(flute*a) if flute else 0)
        for r,z in prof:v.append(((at[0]+r*q*math.cos(a))/100,(-at[1]+r*q*math.sin(a))/100,(at[2]+z)/100))
    for i in range(seg):
        for j in range(K-1):a,b=i*K,((i+1)%seg)*K;f.append((a+j,b+j,b+j+1,a+j+1))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=obj(n,me,m,True)
    e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=.75;return o
def cyl(n,x,y,z0,z1,r,m,seg=32,bv=1.0,r2=None):
    r2=r if r2 is None else r2;return lathe(n,[(0,z0),(r-bv,z0),(r,z0+bv),(r2,z1-bv),(r2-bv,z1),(0,z1)],m,(x,y,0),seg)
def tube(n,pts,r,m,cyc=False,res=4,bu=False):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r/100;cu.bevel_resolution=res;cu.use_fill_caps=True;s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*(q if bu else B(*q)),1)
    s.use_cyclic_u=cyc;s.use_smooth=True;return obj(n,cu,m)
def box(n,x,y,z,sx,sy,sz,m,bv=.02,rot=0):
    a,b,c=sx/200,sy/200,sz/200;v=[(i*a,j*b,k*c) for i in(-1,1) for j in(-1,1) for k in(-1,1)];o=mesh(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=B(x,y,z);o.rotation_euler=(0,0,rot)
    return bevel(o,bv) if bv else o
def quad(n,P,m,uv=((0,0),(1,0),(1,1),(0,1))):return mesh(n,[B(*p) for p in P],[(0,1,2,3)],m,uv)
def curve(pts,closed=True,n=8):
    # Visual Pinball outline: corners stay sharp, smooth points are rounded with a spline. pts: x, y, smooth
    N=len(pts);o=[]
    for i in range(N if closed else N-1):
        a,b,c,d=[pts[j%N] if closed else pts[max(0,min(N-1,j))] for j in(i-1,i,i+1,i+2)];o.append((b[0],b[1]))
        if not(b[2] or c[2]):continue
        a2=a if b[2] else b;d2=d if c[2] else c
        for k in range(1,n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a2[j])*t+(2*a2[j]-5*b[j]+4*c[j]-d2[j])*t*t+(3*b[j]-a2[j]-3*c[j]+d2[j])*t**3) for j in(0,1)))
    if not closed:o.append(tuple(pts[-1][:2]))
    return o
def grow(P,d):
    # push an outline out (or in) by d table units
    N=len(P);s=1 if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))>0 else -1;o=[]
    for i in range(N):
        a,b,c=[Vector(P[j%N][:2]) for j in(i-1,i,i+1)];u=(b-a).normalized();w=(c-b).normalized();n1=Vector((u.y,-u.x))*s;n2=Vector((w.y,-w.x))*s;q=n1+n2;q=q.normalized() if q.length>.2 else n1;o.append(tuple(b+q*d*min(1.8,1/max(.35,q.dot(n1)))))
    return o
def roundpoly(P,r=6,k=5):
    out=[];N=len(P)
    for i in range(N):
        a,b,c=Vector(P[i-1]),Vector(P[i]),Vector(P[(i+1)%N]);u=(a-b);w=(c-b);d=min(r,u.length*.45,w.length*.45);p,q=b+u.normalized()*d,b+w.normalized()*d
        for j in range(k+1):t=j/k;v=(1-t)**2*p+2*t*(1-t)*b+t*t*q;out.append((v.x,v.y))
    return out
