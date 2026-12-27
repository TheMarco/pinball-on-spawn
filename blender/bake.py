# Step 1: joins the machine into a few meshes with one unwrapped atlas each and saves build/bake/scene.blend + mesh.json/bin.
# blender -b -P blender/bake.py
import sys,os,time;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from machine import *
import room,numpy as np
OUT=ROOT+'/build/bake/';os.makedirs(OUT,exist_ok=True);T0=time.time()
def log(*a):print('BAKE %5.1f'%(time.time()-T0),*a,flush=True)
dg=bpy.context.evaluated_depsgraph_get()
EMIT={'bulb':70,'start':71,'coin':72,'capA':73,'capV':74,'eye':75,'latent':76,'beacon':66,'tower':67}
for i,(x,y,z,c) in enumerate(FLASH):EMIT['dome%d'%i]=60+i
SMALL='screw slot post ring bulb bb hex brod flipLcs flipRcs flipUcs flipLc flipRc flipUc bflipLc bflipLcs bflipRc bflipRcs legf dbase dome bskirt spk magnet hole led foam bbase bcap0 bcap1 bcap2 seedball mast eye beacon yokef lensfoot brf towercap meter'.split()
BIG={}
parts=['static'];groups={}
at={}
objs=[o for o in S.objects if o.type in('MESH','CURVE')]
for o in objs:
    p,k=o['part'],o['kind']
    if o.name.startswith('neon'):k='neon'
    g='pf' if o.get('pf') else 'clear' if k=='clear' else 'glow' if (k=='glow' and p!='static') else 'neon' if k=='neon' else 'room' if p in('room','cab','backbox') else 'wire' if (o.type=='CURVE' or o.get('toy') or o.name.split('.')[0] in SMALL) else 'main'
    if p[:3] in('led','dom') or p.startswith('meter'):pid='static'
    elif p in('room','cab','backbox','ramps') or k=='glow' or k=='neon':pid='static'
    else:pid=p
    if pid not in parts:parts.append(pid);at[pid]=[float(v) for v in o['at']]
    o['pid']=parts.index(pid);groups.setdefault(g,[]).append(o)
log(len(parts),'parts',{g:len(l) for g,l in groups.items()})
joined={}
for g,l in groups.items():
    if g=='glow':continue
    new=[]
    for o in l:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=False,depsgraph=dg);me.transform(o.matrix_world)
        n=len(me.vertices)
        if n==0:continue
        q=bpy.data.objects.new(o.name,me);S.collection.objects.link(q)
        if o.get('toy') and len(me.polygons)>BIG.get(o.name,5000):
            import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);bm.to_mesh(me);bm.free();me.shade_smooth()
            d=q.modifiers.new('d','DECIMATE');d.ratio=BIG.get(o.name,5000)/len(me.polygons);dg2=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(q.evaluated_get(dg2));q.modifiers.clear();q.data=m2;m2.set_sharp_from_angle(angle=.75);me=m2;n=len(me.vertices)
        for m in me.materials:pass
        e=0;p=o['part']
        if p.startswith('led'):e=1+int(p[3:])
        elif p.startswith('dome'):e=60+int(p[4:])
        elif p.startswith('meter'):e=77+int(p[5:])
        elif p.startswith('feat') and me.materials and me.materials[0].name.split('.')[0]=='feat':e=89+int(p[4:])
        a=me.attributes.new('pid','INT','POINT');a.data.foreach_set('value',np.full(n,o['pid'],np.int32))
        f=me.attributes.new('emit','INT','FACE');f.data.foreach_set('value',np.array([e or EMIT.get(me.materials[pl.material_index].name.split('.')[0],0) if me.materials else 0 for pl in me.polygons],np.int32))
        # the art uv stays under one name everywhere
        if me.uv_layers:
            u=me.uv_layers[0];u.name='uv'
        else:me.uv_layers.new(name='uv')
        for nme in[x.name for x in me.uv_layers][1:]:me.uv_layers.remove(me.uv_layers[nme])
        new.append(q)
    bpy.ops.object.select_all(action='DESELECT')
    for q in new:q.select_set(True)
    bpy.context.view_layer.objects.active=new[0];bpy.ops.object.join();j=bpy.context.object;j.name='J_'+g;joined[g]=j
    log('joined',g,len(j.data.vertices),'vertices',sum(len(p.vertices)-2 for p in j.data.polygons),'triangles',len(j.data.materials),'materials')
for o in objs:
    if o['kind']!='glow' or o['part']=='static':bpy.data.objects.remove(o)
# ---- unwrap
for g in('main','room'):
    j=joined[g];bpy.ops.object.select_all(action='DESELECT');j.select_set(True);bpy.context.view_layer.objects.active=j
    l=j.data.uv_layers.new(name='atlas');j.data.uv_layers.active=l
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0,area_weight=0,correct_aspect=True,scale_to_bounds=False);log('projected',g)
    bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale()
    # what the player sees up close gets more of the picture than undersides and far walls
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,rotate_method='AXIS_ALIGNED',margin_method='ADD',margin=.0008,shape_method='CONCAVE',scale=True);bpy.ops.object.mode_set(mode='OBJECT');log('packed',g)
    uv=np.empty(len(j.data.loops)*2,np.float32);j.data.uv_layers['atlas'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);log(g,'uv',uv.min(0),uv.max(0))
json.dump(dict(parts=parts,at=at),open(OUT+'parts.json','w'))
bpy.ops.file.pack_all() if False else None
bpy.ops.wm.save_as_mainfile(filepath=OUT+'scene.blend',compress=True);log('saved')
