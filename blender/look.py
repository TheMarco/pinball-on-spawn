# Test pictures: blender -b -P blender/look.py -- out.png view width samples
import sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from machine import *
A=sys.argv[sys.argv.index('--')+1:];OUT,VIEW,WID,SPP=A[0],A[1],int(A[2]),int(A[3])
def area(n,loc,to,sz,col,e,sy=None):
    l=bpy.data.lights.new(n,'AREA');l.energy=e;l.color=srgb(col)[:3];l.size=sz
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new(n,l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def point(x,y,z,col,e,r=.06):
    l=bpy.data.lights.new('gi','POINT');l.energy=e;l.color=srgb(col)[:3];l.shadow_soft_size=r;o=bpy.data.objects.new('gi',l);S.collection.objects.link(o);o.location=B(x,y,z);o.visible_camera=False;o.visible_transmission=False;return o
for x,y,z in LAMPS:point(x,y,z,0xdfe8ff,30 if z<50 else 54)
for x,y,z,c in ((437,620,150,0xb070ff),(437,110,150,0x8060ff),(135,180,260,0xffb020),(660,302,200,0x30e0ff)):point(x,y,z,c,60,.2)
area('key',(4.7,-24,22),(4.7,-11,0),9,0xffe2c4,5200);area('rimL',(-16,-6,14),(4,-10,0),5,0xffa030,1100,12);area('rimR',(26,-6,14),(5,-10,0),5,0x40c8ff,1100,12);area('top',(4.7,-9,26),(4.7,-9.1,0),4,0xfff0e0,3600,14);area('toys',(4.7,-12,9),(4.6,-5.5,.6),1.2,0xffe8d0,240)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.012,.016,.045,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
import room
for o in S.objects: # the diverters rest under the floor
    if o.get('part') in('divl','divr'):o.location.z-=.47
if VIEW in('cab','save'):area('side',(-17,-34,3),(-1,-12,-4),9,0xffd9c0,2600,5);area('front',(8,-46,3),(5,-22,-4),7,0xc8b4ff,1500,4)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_width=36;cd.clip_end=400
VW={'low':((4.76,-24.5,8.2),(4.6,-13.2,0),34,16/9),'mid':((4.76,-20.0,8.6),(4.6,-9.0,.2),34,16/9),'top':((4.76,-14.5,8.4),(4.6,-4.2,.7),34,16/9),'all':((4.76,-33,20),(4.76,-10.6,0),42,10/14),'cab':((-20.5,-55,12),(5.6,-10,-2.2),50,3/4),'macro':((5.6,-19.6,2.4),(3.2,-13.6,.3),50,16/9),'sling':((3.4,-19.2,3.0),(1.9,-15.0,.4),55,16/9),'back':((6.4,-9.6,4.2),(4.2,-3.0,1.2),40,16/9),'core':((4.4,-11.4,4.6),(4.37,-6.2,1.5),50,16/9),'box':((4.4,-6.6,4.4),(4.37,-1.2,1.3),45,16/9)}
for bx,by in((330,1690),): # a ball
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.25,location=B(bx,by,25));q=bpy.context.object;q.name='ball';q.data.materials.append(M['chrome']);bpy.ops.object.shade_smooth()
SAVE=VIEW=='save'
if SAVE: # the model as a file of its own, one camera per view, pictures inside
    for n,(p,t,ln,ar) in VW.items():
        c=bpy.data.cameras.new('view '+n);c.lens=ln;c.clip_end=400;o=bpy.data.objects.new('view '+n,c);S.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    VIEW='low'
p,t,ln,ar=VW[VIEW];cam.location=p;cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.lens=ln
R=S.render;R.engine='CYCLES';R.resolution_x=WID;R.resolution_y=int(WID/ar);pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=d.type=='METAL'
cy=S.cycles;cy.device='GPU';cy.samples=SPP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.use_denoising=True;cy.max_bounces=10;cy.transmission_bounces=8;cy.transparent_max_bounces=12;cy.sample_clamp_indirect=6;cy.caustics_reflective=False;cy.caustics_refractive=False
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.2;R.filepath=OUT
if SAVE:
    C={}
    for o in list(S.objects):
        k=o.get('part','lights and cameras') if o.type in('MESH','CURVE') else 'lights and cameras'
        if k not in C:C[k]=bpy.data.collections.new(k);S.collection.children.link(C[k])
        for c in list(o.users_collection):c.objects.unlink(o)
        C[k].objects.link(o)
    cy.samples=256;R.resolution_x=2560;R.resolution_y=1440;bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=OUT,compress=True);print('SAVED',OUT);sys.exit()
ds=[o for o in S.objects if o.type in('MESH','CURVE')];print('OBJECTS',len(ds),flush=True);bpy.ops.render.render(write_still=True)
