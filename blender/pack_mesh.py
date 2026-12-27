# Writes the joined meshes as plain corner arrays: blender -b build/bake/scene.blend -P blender/pack_mesh.py
import bpy,os,numpy as np,json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=ROOT+'/build/pack/';os.makedirs(OUT,exist_ok=True);mats={}
def lin(m,k,d):
    P=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED']
    if not P:return d
    i=P[0].inputs[k];return d if i.is_linked else (list(i.default_value) if hasattr(i.default_value,'__len__') else i.default_value)
S=bpy.context.scene;view=bpy.context.view_layer
for o in list(S.objects):
    if o.type!='MESH':continue
    g=o.name[2:] if o.name.startswith('J_') else 'glow_'+o.name;me=o.data;me.calc_loop_triangles();n=len(me.loops);v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
    if not o.name.startswith('J_'):M=np.array(o.matrix_world);v=v@M[:3,:3].T+M[:3,3]
    li=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',li);nr=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nr)
    T=len(me.loop_triangles);tl=np.empty(T*3,np.int32);me.loop_triangles.foreach_get('loops',tl);tp=np.empty(T,np.int32);me.loop_triangles.foreach_get('polygon_index',tp);pm=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('material_index',pm)
    d=dict(pos=v[li],nrm=nr.reshape(-1,3),tri=tl.reshape(-1,3),mat=pm[tp],vert=li)
    for u in me.uv_layers:a=np.empty(n*2,np.float32);u.data.foreach_get('uv',a);d['uv_'+u.name]=a.reshape(-1,2)
    for k in('pid','emit'):
        if k in me.attributes:
            q=me.attributes[k];a=np.empty(len(q.data),np.int32);q.data.foreach_get('value',a);d[k]=a[li] if k=='pid' else a[tp]
    np.savez(OUT+'raw_%s.npz'%g,**d);mats[g]=[dict(n=m.name,metal=lin(m,'Metallic',.8),rough=lin(m,'Roughness',.4),coat=lin(m,'Coat Weight',.6),trans=lin(m,'Transmission Weight',0),es=lin(m,'Emission Strength',0),col=lin(m,'Base Color',[1,1,1,1]),ec=lin(m,'Emission Color',[0,0,0,1])) if m else None for m in me.materials];print('PACK',g,n,T)
json.dump(mats,open(OUT+'mats.json','w'))
