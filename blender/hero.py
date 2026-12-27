# The whole machine on a plain studio floor, with an OUT OF ORDER note taped to the glass: blender -b -P blender/hero.py -- out.png width samples
import sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from machine import *
A=sys.argv[sys.argv.index('--')+1:];OUT,WID,SPP=A[0],int(A[1]),int(A[2])
def area(n,loc,to,sz,col,e,sy=None):
    l=bpy.data.lights.new(n,'AREA');l.energy=e;l.color=srgb(col)[:3];l.size=sz
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new(n,l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def point(x,y,z,col,e,r=.06):
    l=bpy.data.lights.new('gi','POINT');l.energy=e;l.color=srgb(col)[:3];l.shadow_soft_size=r;o=bpy.data.objects.new('gi',l);S.collection.objects.link(o);o.location=B(x,y,z);o.visible_camera=False;o.visible_transmission=False;return o
for x,y,z in LAMPS:point(x,y,z,0xdfe8ff,30 if z<50 else 54)
for x,y,z,c in ((437,620,150,0xb070ff),(437,110,150,0x8060ff),(135,180,260,0xffb020),(660,302,200,0x30e0ff)):point(x,y,z,c,60,.2)
for o in S.objects:
    if o.get('part') in('divl','divr'):o.location.z-=.47
LIL=float(os.environ.get('LIL','1'))
area('key',(40,-60,60),(4.4,-10,0),40,0xffffff,90000*LIL);area('fill',(-40,-50,30),(4.4,-10,0),50,0xe8dcff,40000*LIL);area('top',(4.4,-10,70),(4.4,-10,0),60,0xffffff,32000*LIL);area('rim',(-20,40,40),(4.4,-6,4),30,0xd8c8ff,30000*LIL)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=srgb(0xb5a0f2);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
part('room');fl=mat('studio',0xb5a0f2,.6);mesh('floor',[(-900,-900,-12.3),(900,-900,-12.3),(900,900,-12.3),(-900,900,-12.3)],[(0,1,2,3)],fl)
# the glass, and the note on it
gz=lambda y:294-y*177/2160+8
quad('coverglass',[(0,40,gz(40)),(W,40,gz(40)),(W,2150,gz(2150)),(0,2150,gz(2150))],mat('cover',0xffffff,.03,trans=1,ior=1.0,alpha=.12,coat=1))
def onglass(n,cx,cy,hw,hh,a,m,dz):
    c,s=math.cos(a),math.sin(a);P=[]
    for u,v in((-hw,hh),(hw,hh),(hw,-hh),(-hw,-hh)):x=cx+u*c-v*s;y=cy+u*s+v*c;P.append((x,y,gz(y)+dz))
    return quad(n,P,m)
a=math.radians(-7);onglass('note',W/2,1330,300,140,a,mat('note',0,.75,tex='outoforder.png'),2.5)
tp=mat('tape',0xd9c9a0,.35,alpha=.8,coat=.4)
for u,v,ta in((-285,-128,.7),(285,-128,-.7),(-285,128,-.7),(285,128,.7)):
    c,s=math.cos(a),math.sin(a);onglass('tape',W/2+u*c-v*s,1330+u*s+v*c,62,20,a+ta,tp,3.4)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.25,location=B(330,1690,25));q=bpy.context.object;q.data.materials.append(M['chrome']);bpy.ops.object.shade_smooth()
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_width=36;cd.clip_end=900
p=(50,-108,56);t=(4.6,-10.5,-.2);cam.location=p;cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.lens=float(os.environ.get('LENS','118'))
R=S.render;R.engine='CYCLES';R.resolution_x=WID;R.resolution_y=int(WID*4/3);pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=d.type=='METAL'
cy=S.cycles;cy.device='GPU';cy.samples=SPP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.use_denoising=True;cy.max_bounces=10;cy.transmission_bounces=8;cy.transparent_max_bounces=12;cy.sample_clamp_indirect=6;cy.caustics_reflective=False;cy.caustics_refractive=False
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(os.environ.get('EXPO','0'));R.filepath=OUT
bpy.ops.render.render(write_still=True)
