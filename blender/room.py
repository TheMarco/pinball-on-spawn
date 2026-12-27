# the arcade after closing time: polished floor, a dark panelled wall, two neon tubes
from machine import *
part('room')
fl=mat('floor',0x14101c,.16,coat=.5,bump=.06,bscale=1.2);t=fl.node_tree;P=t.nodes['Principled BSDF'];g=t.nodes.new('ShaderNodeNewGeometry');ck=t.nodes.new('ShaderNodeTexChecker');ck.inputs['Scale'].default_value=.12;ck.inputs['Color1'].default_value=srgb(0x121826);ck.inputs['Color2'].default_value=srgb(0x06080e);t.links.new(g.outputs['Position'],ck.inputs[0]);t.links.new(ck.outputs[0],P.inputs['Base Color'])
wear(fl,0,scr=.4,dirt=.2,dust=.1,smudge=.25,seed=80,k=40,blot=.1)
wl=wear(mat('wall',0x101830,.5,coat=.15),.4,scr=.2,dirt=.6,seed=81,k=40)
x0,x1,y0,y1=-26,36,7.2,-90
mesh('floor',[(x0,y1,-12.3),(x1,y1,-12.3),(x1,y0,-12.3),(x0,y0,-12.3)],[(0,1,2,3)],fl)
for i in range(16):
    o=box('panel',(x0+2+i*4)*100,-y0*100-20,420,392,40,3300,wl,.12)
box('skirt',500,-y0*100+25,-1130,6200,30,200,M['black'],.1)
for z,c in((1620,0xffb020),(1700,0xb070ff),(1780,0x30e0ff)):
    m=mat('neon%x'%c,0xffffff,.3,em=c,es=9);tube('neon',[(-1500,-y0*100+34,z),(2500,-y0*100+34,z)],7,m)
part('static')
