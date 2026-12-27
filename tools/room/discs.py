import sys; from bl import *; import bmesh
# the stones of the trail (the app lays them where you trained): done, now, rest; the same camera and sun as trail2.py week, 60 x 60 units, day / night
kind,NI=sys.argv[1],sys.argv[2]=='n'; S=6; sc=reset(60*S,60*S,64,True); r={'done':.21,'now':.23,'rest':.095}[kind]; h=.07 if kind!='rest' else .035
def disc(r,h,z,m,b=.012):
    me=bpy.data.meshes.new('c'); q=bmesh.new(); bmesh.ops.create_cone(q,cap_ends=True,segments=22,radius1=r,radius2=r*.94,depth=h); q.to_mesh(me); q.free(); o=link(bpy.data.objects.new('c',me)); o.location=(0,0,z+h/2); me.materials.append(m); return o
c={'done':'#fbf3e2','now':'#ffd23f','rest':'#ffffff'}[kind]; disc(r,h,0,mat('d',c,.65,e=(1.05 if kind=='now' else .85 if kind=='done' else .25) if NI else 0))
bpy.ops.mesh.primitive_plane_add(size=6); p=bpy.context.object; p.is_shadow_catcher=True; p.data.materials.append(mat('g','#f3dcae'))
(world('#6f86d8',.34),sun((-.75,-.45,.8),1.15,'#a9bcff',.03)) if NI else (world('#bfe0ff',.75),sun((-.75,-.45,.8),3.6,'#fff1d6',.02))
cam(0,44,(0,0,.03),7.7*60/844); render(f'{D}r/stone_{kind}_{"n" if NI else "d"}.png')
