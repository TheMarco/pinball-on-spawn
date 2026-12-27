# Step 2: one bake per run. blender -b build/bake/scene.blend -P blender/light.py -- group pass size samples
#  albedo, rough        the worn surfaces
#  room, gi, flash0-2, sun, led, box    light alone (needs albedo first)
import bpy,sys,os,math,time,json,numpy as np
from mathutils import Vector
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/tools']
from layout import *
G,PASS,SIZE,SPP=sys.argv[sys.argv.index('--')+1:][:4];SIZE=int(SIZE);SPP=int(SPP);ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=ROOT+'/build/bake/'
S=bpy.context.scene;R=S.render;R.engine='CYCLES';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=d.type=='METAL'
cy=S.cycles;cy.device='GPU';cy.samples=SPP;cy.use_adaptive_sampling=False;cy.use_denoising=False;cy.max_bounces=6;cy.diffuse_bounces=5;cy.sample_clamp_indirect=8;cy.caustics_reflective=False;cy.caustics_refractive=False
ENV=PASS.startswith('env');NAME=PASS;PASS=PASS[3:] if ENV else PASS
B=lambda x,y,z=0:(x/100,-y/100,z/100)
def srgb(h):return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in((h>>16&255)/255,(h>>8&255)/255,(h&255)/255))
J={g:bpy.data.objects.get('J_'+g) for g in('pf','main','wire','room','clear','neon')};T0=time.time()
VERT=G=='wire'
o=J[G];me=o.data;layer='uv' if G=='pf' else 'atlas';
if not VERT:me.uv_layers.active=me.uv_layers[layer];me.uv_layers[layer].active_render=True
else:ca=me.color_attributes.new('bake','FLOAT_COLOR','CORNER');me.color_attributes.active_color=ca
w,h=(SIZE,int(SIZE*H/W/8+.5)*8) if G=='pf' else (SIZE,SIZE)
I=bpy.data.images.new('bake',w,h,float_buffer=True,alpha=True);I.colorspace_settings.name='Linear Rec.709' if 'Linear Rec.709' in [] else I.colorspace_settings.name
def target(ob):
    if VERT:return
    for m in ob.data.materials:
        n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=I;m.node_tree.nodes.active=n;n.select=True
def go(kind,**k):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type=kind,margin=6,margin_type='EXTEND',use_clear=True,target='VERTEX_COLORS' if VERT else 'IMAGE_TEXTURES',**k)
def save(a):
    np.save(OUT+'%s_%s.npy'%(G,PASS),a.astype(np.float16));print('LIGHT %5.1f'%(time.time()-T0),G,PASS,a.shape,'mean',a[...,:3].mean(),'max',a.max(),flush=True)
def pixels():
    if VERT:
        a=np.empty(len(me.loops)*4,np.float32);me.color_attributes['bake'].data.foreach_get('color',a);return a.reshape(1,-1,4)
    a=np.empty(w*h*4,np.float32);I.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1]
if PASS in('albedo','rough'):
    # the art keeps its own layout while the result lands in the atlas
    for m in me.materials:
        t=m.node_tree
        for n in list(t.nodes):
            if n.type=='TEX_IMAGE' and not n.inputs['Vector'].is_linked:u=t.nodes.new('ShaderNodeUVMap');u.uv_map='uv';t.links.new(u.outputs[0],n.inputs['Vector'])
            if n.type=='TEX_COORD':
                for l in list(n.outputs['UV'].links):u=t.nodes.new('ShaderNodeUVMap');u.uv_map='uv';t.links.new(u.outputs[0],l.to_socket)
    # the colour of a metal counts too, so every surface is baked as if it glowed in its own colour
    for m in me.materials:
        t=m.node_tree;P=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0];q=P.inputs['Base Color' if PASS=='albedo' else 'Roughness'];out=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0];e=t.nodes.new('ShaderNodeEmission')
        if q.is_linked:t.links.new(q.links[0].from_socket,e.inputs[0])
        elif PASS=='albedo':e.inputs[0].default_value=q.default_value
        else:e.inputs[0].default_value=(q.default_value,)*3+(1,)
        t.links.new(e.outputs[0],out.inputs[0])
    for k in('clear','neon'):J[k].hide_render=True
    target(o);go('EMIT');save(pixels())
else:
    # light only: all worn materials are replaced by their baked colour, plain and matte
    wa=np.load(OUT+'wire_albedo.npy').astype(np.float32).ravel();wc=J['wire'].data.color_attributes.new('base','FLOAT_COLOR','CORNER');wc.data.foreach_set('color',wa);m=bpy.data.materials.new('plainw');m.use_nodes=True;t=m.node_tree;t.nodes.clear();x=t.nodes.new('ShaderNodeVertexColor');x.layer_name='base';d=t.nodes.new('ShaderNodeBsdfDiffuse');out=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(x.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],out.inputs[0]);k=J['wire'].data;k.materials.clear();k.materials.append(m);k.polygons.foreach_set('material_index',np.zeros(len(k.polygons),np.int32))
    if VERT:me.color_attributes.active_color=me.color_attributes['bake']
    for g in('pf','main','room'):
        a=np.load(OUT+g+'_albedo.npy').astype(np.float32)
        if a.shape[1]>2048:a=a[::2,::2]
        im=bpy.data.images.new('a'+g,a.shape[1],a.shape[0],float_buffer=True);im.pixels.foreach_set(a[::-1].ravel());m=bpy.data.materials.new('plain'+g);m.use_nodes=True;t=m.node_tree;t.nodes.clear()
        u=t.nodes.new('ShaderNodeUVMap');u.uv_map='uv' if g=='pf' else 'atlas';x=t.nodes.new('ShaderNodeTexImage');x.image=im;d=t.nodes.new('ShaderNodeBsdfDiffuse');out=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(u.outputs[0],x.inputs[0]);t.links.new(x.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],out.inputs[0])
        k=J[g].data;k.materials.clear();k.materials.append(m);k.polygons.foreach_set('material_index',np.zeros(len(k.polygons),np.int32))
    if G=='pf' and not ENV: # no flippers in the light on the wood: the game draws their shade where they are
        import bmesh;ids=[i for i,n in enumerate(json.load(open(OUT+'parts.json'))['parts']) if n in('flipL','flipR','flipU','divl','divr')]
        for g in('main','wire'):
            bm=bmesh.new();bm.from_mesh(J[g].data);l=bm.verts.layers.int['pid'];bmesh.ops.delete(bm,geom=[v for v in bm.verts if v[l] in ids],context='VERTS');bm.to_mesh(J[g].data);bm.free()
    J['clear'].hide_render=True;J['neon'].hide_render=PASS!='room'
    for q in S.objects:
        if q.get('kind')=='glow':q.hide_render=True
    for q in list(S.objects):
        if q.type=='LIGHT':bpy.data.objects.remove(q)
    def area(loc,to,sz,col,e,sy=None):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=srgb(col);l.size=sz
        if sy:l.shape='RECTANGLE';l.size_y=sy
        a=bpy.data.objects.new('l',l);S.collection.objects.link(a);a.location=loc;a.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    def point(x,y,z,col,e,r=.06):
        l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=srgb(col);l.shadow_soft_size=r;a=bpy.data.objects.new('p',l);S.collection.objects.link(a);a.location=B(x,y,z)
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[1].default_value=0
    if PASS=='room':
        bg.inputs[0].default_value=(.012,.016,.045,1);bg.inputs[1].default_value=1
        area((4.7,-24,22),(4.7,-11,0),9,0xffe2c4,5200);area((-16,-6,14),(4,-10,0),5,0xffa030,1300,12);area((26,-6,14),(5,-10,0),5,0x40c8ff,1300,12);area((4.7,-9,26),(4.7,-9.1,0),4,0xfff0e0,3600,14);area((4.7,-12,9),(4.6,-5.5,.6),1.2,0xffe8d0,240);area((-12,-40,12),(4,-23,-4),4,0xffd8b8,1500);area((-20,-12,8),(0,-12,-2),4,0xffc8d8,900,10);area((29,-12,8),(9,-12,-2),4,0xc8d8ff,900,10)
    LAMPS=[(140,650,30),(240,560,30),(140,520,30),(200,330,30),(270,240,30),(734,650,30),(634,560,30),(734,520,30),(690,330,30),(610,300,30),(350,860,30),(524,860,30),(196,1490,24),(190,1590,24),(236,1640,24),(680,1490,24),(686,1590,24),(640,1640,24),(46,1240,30),(437,330,44),(391,200,44),(483,200,44),(60,300,64),(815,300,64),(190,90,64),(700,90,64),(437,620,60)]
    if PASS=='gi':
        for x,y,z in LAMPS:point(x,y,z,0xdfe8ff,30 if z<50 else 54)
        for x,y in((90,1560),(782,1560),(262,1720),(612,1720)):point(x,y,40,0xdfe8ff,18)
        for x,y in BUMPERS:point(x,y,52,0xffa050,14,.3)
    if PASS.startswith('flash'):
        for i in((0,1),(2,3),(4,5))[int(PASS[-1])]:x,y,z,c=FLASH[i];point(x,y,z+34,0xffffff,420,.15)
    if PASS=='sun':point(CORE[0],CORE[1],CORE[2],0xffffff,300,.16);point(CORE[0],CORE[1],70,0xffffff,60,.3)
    if PASS=='led':
        for x,a in((11,1),(W-11,-1)):area(B(x+a*4,930,62),B(C,930,20),.12,0xffffff,330,15.6)
    if PASS=='box':
        area(B(W/2,-60,900),B(W/2,900,0),9,0xffc0d8,1500,3.6);area(B(W/2,22,125),B(W/2,900,40),9,0xffffff,150,1.2)
    if ENV: # everything seen from the middle of the table, for chrome and the ball
        cd=bpy.data.cameras.new('c');cd.type='PANO'
        try:cd.panorama_type='EQUIRECTANGULAR'
        except Exception:cd.cycles.panorama_type='EQUIRECTANGULAR'
        cd.clip_start=.01;ca=bpy.data.objects.new('c',cd);S.collection.objects.link(ca);ca.location=B(437,1050,190);ca.rotation_euler=(math.pi/2,0,0);S.camera=ca
        for q in S.objects:
            if q.type=='LIGHT':q.visible_camera=True
        R.resolution_x=SIZE;R.resolution_y=SIZE//2;R.resolution_percentage=100;cy.use_denoising=True;R.image_settings.file_format='OPEN_EXR';R.image_settings.color_mode='RGB';R.filepath=OUT+NAME+'.exr';bpy.ops.render.render(write_still=True)
        im=bpy.data.images.load(OUT+NAME+'.exr');w,h=im.size;a=np.empty(w*h*im.channels,np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,-1)[::-1];np.save(OUT+NAME+'.npy',a.astype(np.float16));print('LIGHT',NAME,a.shape,a.mean(),a.max());sys.exit()
    target(o);go('DIFFUSE',pass_filter={'DIRECT','INDIRECT'});a=pixels()
    # denoise with the renderer's own filter, through the compositor-free python binding when there is one
    save(a)
