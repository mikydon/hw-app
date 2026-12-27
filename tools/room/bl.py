import os
# pose → Blender: python bl.py job.json
import bpy, json, sys, math, random
from mathutils import Vector
D=os.environ.get('ROOM_OUT','/tmp/room')+'/'
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1.0]
def reset(w,h,s=32,tr=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=s; S.cycles.use_denoising=True
    S.render.resolution_x,S.render.resolution_y=w,h; S.render.film_transparent=tr; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'; S.render.threads_mode='FIXED'; S.render.threads=2; return S
def mat(n,c,r=.7,e=0,metal=0,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value=lin(c); b['Roughness'].default_value=r; b['Metallic'].default_value=metal; b['Coat Weight'].default_value=coat
    if e: b['Emission Color'].default_value=lin(c); b['Emission Strength'].default_value=e
    return m
def flat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=lin(c); t.links.new(e.outputs[0],o.inputs[0]); return m
def normalmat():
    m=bpy.data.materials.new('nrm'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); g=t.nodes.new('ShaderNodeNewGeometry'); v=t.nodes.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,.5,.5); v.inputs[2].default_value=(.5,.5,.5); t.links.new(g.outputs['Normal'],v.inputs[0]); t.links.new(v.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],o.inputs[0]); return m
KN=['skin','wear','shoe','sole','hair']
def link(o): bpy.context.scene.collection.objects.link(o); return o
def person(name,look,mus={},make=mat,loc=(0,0,0),rot=0,smooth=False,scale=1,things=True):
    j=json.load(open(D+'mesh/'+name+'.json')); v=j['v']; P=[(v[i],-v[i+2],v[i+1]) for i in range(0,len(v),3)]; F=[tuple(j['f'][i:i+3]) for i in range(0,len(j['f']),3)]
    me=bpy.data.meshes.new(name); me.from_pydata(P,[],F); ms={}
    for i,p in enumerate(me.polygons):
        k=KN[min(j['a'][i*2+1]&15,4)]; m=j['mus'][j['a'][i*2]]; c=look[k]
        if m in mus and k in('skin','wear'): c=mus[m] if k=='skin' else look.get('hotwear',mus[m])
        if c not in ms: ms[c]=len(ms); me.materials.append(make(k+c,c))
        p.material_index=ms[c]; p.use_smooth=smooth
    o=link(bpy.data.objects.new(name,me)); o.location=loc; o.rotation_euler=(0,0,rot); o.scale=(scale,)*3; L=[o]
    if things and j['th']:
        t=j['th']; P=[];F=[];C=[]
        for i in range(0,len(t),27):
            n=len(P)
            for k in range(3): q=i+k*9; P.append((t[q],-t[q+2],t[q+1]))
            F.append((n,n+1,n+2)); C.append('#%02x%02x%02x'%tuple(int(max(0,min(1,x))*255) for x in t[i+6:i+9]))
        me=bpy.data.meshes.new('th'); me.from_pydata(P,[],F); ms={}
        for i,p in enumerate(me.polygons):
            c=look.get('things') or C[i]
            if c not in ms: ms[c]=len(ms); me.materials.append(make('t'+c,c))
            p.material_index=ms[c]
        q=link(bpy.data.objects.new('th',me)); q.location=loc; q.rotation_euler=(0,0,rot); q.scale=(scale,)*3; L.append(q)
    return L
def cam(yaw,pitch,target,width,lens=None,dist=20,roll=0):
    a,p=math.radians(yaw),math.radians(pitch); d=Vector((math.sin(a)*math.cos(p),-math.cos(a)*math.cos(p),math.sin(p))); c=bpy.data.cameras.new('c'); c.clip_end=500
    if lens: c.lens=lens
    else: c.type='ORTHO'; c.ortho_scale=width
    o=link(bpy.data.objects.new('c',c)); o.location=Vector(target)+d*dist; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    if roll: o.rotation_euler.rotate_axis('Z',math.radians(roll))
    bpy.context.scene.camera=o; return o
def sun(d,pw=4,col='#ffffff',ang=.01):
    l=bpy.data.lights.new('s','SUN'); l.energy=pw; l.color=lin(col)[:3]; l.angle=ang; o=link(bpy.data.objects.new('s',l)); o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); return o
def world(c,k):
    w=bpy.data.worlds.new('w'); w.use_nodes=True; b=w.node_tree.nodes['Background'].inputs; b[0].default_value=lin(c); b[1].default_value=k; bpy.context.scene.world=w
def render(f): bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
