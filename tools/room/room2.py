import sys,os; from bl import *; import bmesh
which,S=sys.argv[1],float(sys.argv[2]); W,H=int(390*S),int(844*S)
reset(W,H,int(sys.argv[3]),False); bpy.context.scene.render.threads=2; bpy.context.scene.view_settings.view_transform='AgX'
night=sys.argv[4]=='n'
def box(c,s,m,bev=.012,rot=0):
    me=bpy.data.meshes.new('b'); b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=s,verts=b.verts); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('b',me)); o.location=c; o.rotation_euler=(0,0,rot); me.materials.append(m)
    if bev: x=o.modifiers.new('v','BEVEL'); x.width=min(bev,min(s)*.4); x.segments=2
    return o
def cyl(c,r,h,m,r2=None,seg=20,rot=None):
    me=bpy.data.meshes.new('c'); b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('c',me)); o.location=c; me.materials.append(m)
    if rot: o.rotation_euler=rot
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ball(c,r,m,sc=(1,1,1),sub=3):
    me=bpy.data.meshes.new('s'); b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=sub,radius=r); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('s',me)); o.location=c; o.scale=sc; me.materials.append(m)
    for p in me.polygons: p.use_smooth=sub>1
    return o
WL=os.environ.get('ROOM_WALL',''); WC={'':('#3f7f78','#4a8f86'),'w':('#672b45','#6f314d') if sys.argv[4]=='n' else ('#803248','#8d3c53')}[WL]; wall=mat('wall',WC[0],.95); wall2=mat('wall2',WC[1],.95); # ROOM_WALL=w: the wine-red wall (files end in _w); the warm lamp turns it bright red, so the evening has a deeper, cooler one
white=mat('white','#f3efe6',.6); wood=[mat('w%d'%i,c,.55) for i,c in enumerate(['#b98a5a','#c2935f','#b08150','#bb8c5c'])]; dark=mat('dark','#23282e',.5); oak=mat('oak','#d3a36c',.5); yel=mat('yel','#ffd23f',.75); red=mat('red','#e2563c',.6); green=mat('green','#5f9f4a',.7); green2=mat('green2','#4a8540',.7); gold=mat('gold','#f2b632',.25,metal=1); silver=mat('sil','#cfd6de',.25,metal=1); bronze=mat('bro','#c17a45',.3,metal=1); blue=mat('blue','#5b7fd6',.8); cream=mat('cream','#efe3cd',.9); pot=mat('pot','#e8e2d6',.6)
X0,Y1,Hh=-2.05,1.9,3.6
random.seed(4); PF=which=='profile'
y=-16.2 if PF else -9.0; i=0
while y<Y1: # floor boards along x
    x=X0-random.random()*1.5
    while x<7: L=1.1+random.random()*.9; box((x+L/2,y+.09,-.02),(L-.004,.176,.04),wood[random.randrange(4)],.003); x+=L
    y+=.18
# back wall with a window
wx0,wx1,wz0,wz1=-1.36,.2,.98,2.62
def bw(a,b,c,d): box(((a+b)/2,Y1+.06,(c+d)/2),(b-a,.12,d-c),wall,0)
bw(X0-.1,wx0,0,12); bw(wx1,8,0,12); bw(wx0,wx1,0,wz0); bw(wx0,wx1,wz1,12)
for z in (wz0-.02,wz1+.02): box(((wx0+wx1)/2,Y1+.02,z),(wx1-wx0+.16,.2,.07),white)
for x in (wx0-.03,wx1+.03,(wx0+wx1)/2): box((x,Y1+.03,(wz0+wz1)/2),(.06,.1,wz1-wz0),white)
box(((wx0+wx1)/2,Y1+.03,1.95),(wx1-wx0,.05,.035),white)
box(((wx0+wx1)/2,Y1-.06,wz0-.06),(wx1-wx0+.3,.26,.04),white)
# left wall
box((X0-.06,-7 if PF else -3.5,6),(.12,18 if PF else 11,12),wall2,0)
box((X0+.012,-3.5,.06),(.025,11,.12),white,.004); box((2,Y1-.012,.06),(8.2,.025,.12),white,.004)
# mat
box((.36,.3,.012) if PF else (.1,-.1,.012),(2.05,.72,.022),yel,.01)
# plant next to the window
px,py=(2.55,1.5) if PF else (1.75,1.45); cyl((px,py,.2),.17,.4,pot,.21)
for k in range(13):
    a=k*2.4; t=.35+.5*((k*7)%13)/13; l=ball((px+math.cos(a)*.2*(1.2-t*.5),py+math.sin(a)*.18,.55+t*.95),.13,green if k%2 else green2,(.55,1,1.5),2); l.rotation_euler=(math.sin(a)*.7,math.cos(a)*.7,a)
cyl((px,py,.6),.015,.5,green2)
# shelf with trophies on the left wall
def cup(x,y,z,m,s=1):
    cyl((x,y,z+.02*s),.055*s,.04*s,dark); cyl((x,y,z+.07*s),.014*s,.07*s,m); cyl((x,y,z+.165*s),.035*s,.13*s,m,.075*s,28); 
    for g in(-1,1):
        bpy.ops.mesh.primitive_torus_add(location=(x,y+g*.075*s,z+.175*s),rotation=(0,math.pi/2,0),major_radius=.034*s,minor_radius=.008*s); bpy.context.object.data.materials.append(m)
def medal(x,y,z,m): box((x,y,z+.085),(.012,.035,.09),red,0); cyl((x+.004,y,z),.05,.016,m,rot=(0,math.pi/2,0),seg=28)
for z in (1.35,1.85): box((X0+.13,-.05,z),(.26,1.5,.035),oak)
cup(X0+.14,.5,1.368,gold,1.25); cup(X0+.14,.18,1.368,silver); cup(X0+.14,-.1,1.368,bronze)
for k,(w,h,c) in enumerate([(.05,.24,blue),(.04,.27,red),(.055,.22,cream),(.04,.25,yel)]): box((X0+.13,-.42-k*.052,1.368+h/2),(.17,w-.004,h),c,.003)
cup(X0+.14,-.35,1.868,gold); 
for k,(w,h,c) in enumerate([(.05,.25,cream),(.045,.22,green),(.05,.27,dark)]): box((X0+.13,.55-k*.052,1.868+h/2),(.17,w-.004,h),c,.003)
ball((X0+.14,.05,1.868+.09),.09,red)
for k,m in enumerate([gold,silver,gold,bronze]): medal(X0+.03,-.45+k*.28,1.12,m)
# cupboard under the shelf + kettlebell, dumbbells
box((X0+.24,.15,.3),(.46,1.3,.52),oak,.015); 
for g in(-.16,.46): box((X0+.475,g,.3),(.015,.6,.44),cream,.006); box((X0+.49,g+.2*(1 if g<0 else -1),.3),(.02,.03,.1),dark,.004)
ball((X0+.24,.5,.56+.11),.1,dark,(1,1,.95)); 
bpy.ops.mesh.primitive_torus_add(location=(X0+.24,.5,.56+.235),rotation=(math.pi/2,0,0),major_radius=.06,minor_radius=.014); bpy.context.object.data.materials.append(dark)
def db(x,y,z,c,r=0):
    for g in(-1,1): cyl((x+math.cos(r)*.1*g,y+math.sin(r)*.1*g,z),.06,.08,c,rot=(0,math.pi/2,r),seg=6)
    cyl((x,y,z),.014,.2,silver,rot=(0,math.pi/2,r))
db(*((-.62,1.55,.055,blue,.1) if PF else (1.35,.55,.055,blue,.5))); db(*((-.3,1.6,.055,blue,-.1) if PF else (1.62,.75,.055,blue,.35)))
cyl((-1.72,1.45,.02),.15,.03,dark); cyl((-1.72,1.45,.78),.014,1.5,dark); lampm=mat('lamp','#ffe3ae',.8,e=2.2 if night else .35); cyl((-1.72,1.45,1.62),.2,.26,lampm,.13,28)
LOOK={'skin':'#c9d2e6','wear':'#2f3e74','shoe':'#f2f4f8','sole':'#8b97b5','hair':'#2b3350','hotwear':'#a8503a'}
if which=='home':  T=(-.45,.2,1.0); wd=6.5; yaw,pit=31,19
if which=='work':  T=(.52,.0,.12); wd=4.5; yaw,pit=30,15
if which=='profile': T=(.98,.9,.98); wd=5.9; yaw,pit=24,9 # he stands with his back to a mirror on the wall (one glass 1.62 × 2.13 m in a thin oak frame), so his front and his back are seen at once
if not night:
    world('#ffe9d2',.62); sun((.1,1.0,.95),8.5,'#ffc27a',.012); 
else:
    world('#8fa0ff',.16); sun((.5,1,.9),.9,'#8fa8ff',.02)
    l=bpy.data.lights.new('p','POINT'); l.energy=95; l.color=lin('#ffc27a')[:3]; l.shadow_soft_size=.12; o=link(bpy.data.objects.new('p',l)); o.location=(-1.66,1.3,1.95)
    l=bpy.data.lights.new('a','AREA'); l.energy=130; l.size=1.6; l.color=lin('#ffd9ad')[:3]; o=link(bpy.data.objects.new('a',l)); o.location=(1.6,-2.4,3.1); o.rotation_euler=(Vector((-.3,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
if not night: l=bpy.data.lights.new('a','AREA'); l.energy=70; l.size=3; l.color=lin('#fff2e2')[:3]; o=link(bpy.data.objects.new('a',l)); o.location=(2.5,-4,3.2); o.rotation_euler=(Vector((0,0,.8))-o.location).to_track_quat('-Z','Y').to_euler()

if which=='profile':
    l=bpy.data.lights.new('pf','AREA'); l.energy=70 if night else 170; l.size=3; l.color=lin('#ffd9ad' if night else '#fff2e2')[:3]; o=link(bpy.data.objects.new('pf',l)); o.location=(1.4,-3.2,3); o.rotation_euler=(Vector((.9,1.9,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
    gl=mat('glass','#dfe9e6',.0,metal=1); x0,x1,z0,z1=MIR=(.36,1.98,.13,2.28); box(((x0+x1)/2,Y1-.012,(z0+z1)/2),(x1-x0,.012,z1-z0),gl,0)
    for x in(x0-.02,x1+.02): box((x,Y1-.02,(z0+z1)/2),(.045,.04,z1-z0+.085),oak,.006)
    for z in(z0-.02,z1+.02): box(((x0+x1)/2,Y1-.02,z),(x1-x0+.085,.04,.045),oak,.006)
if which=='rest':
    sx,sy=.25,.55
    for dx in(-.13,.13):
        for dy in(-.13,.13): cyl((sx+dx,sy+dy,.18),.018,.36,oak)
    cyl((sx,sy,.375),.2,.05,oak,.2,32); T=(.05,.5,1.02); wd=4.6; yaw,pit=24,9
    cyl((sx+.62,sy+.12,.13),.045,.26,blue,.045,20); cyl((sx+.62,sy+.12,.28),.022,.05,white,.022,16)
c=cam(yaw,pit,T,wd)
# outside the window: the hill with the trail (its own render) on a board that faces the camera
im=bpy.data.images.load(D+f'r/win_{sys.argv[4]}.png'); m=flat('view','#ffffff'); t=m.node_tree; q=t.nodes.new('ShaderNodeTexImage'); q.image=im; q.extension='EXTEND'; e=t.nodes['Emission']; t.links.new(q.outputs[0],e.inputs[0]); e.inputs[1].default_value=.95 if night else 1.75
bpy.context.view_layer.update(); M=c.matrix_world.to_3x3(); R,U,V=M@Vector((1,0,0)),M@Vector((0,1,0)),-(M@Vector((0,0,1)))
hw={'home':2.9,'work':2.9,'rest':3.1,'profile':2.9}[which]; hh=hw*844/780; px={'home':-.5,'work':-.6,'rest':-.72,'profile':-.55}[which]; pk=Vector((px,Y1,2.0 if which=='work' else 2.36)); u0=.5-(161-195)/780*-1; C=pk+V*5; tl=C-R*hw*((390+161-195)/780)+U*hh*(84/844)
P=[tl,tl+R*hw,tl+R*hw-U*hh,tl-U*hh]; me=bpy.data.meshes.new('view'); me.from_pydata([tuple(v) for v in P],[],[(0,1,2,3)]); uv=me.uv_layers.new(); 
for k,(a,b) in enumerate([(0,1),(1,1),(1,0),(0,0)]): uv.data[k].uv=(a,b)
me.materials.append(m); o=link(bpy.data.objects.new('view',me)); o.visible_shadow=False; o.visible_diffuse=False; o.visible_glossy=False
if not night: b=flat('fill','#ffe2b0'); 
render(f"{D}r/s_{which}_{sys.argv[4]}{'_'+WL if WL else ''}.png")
