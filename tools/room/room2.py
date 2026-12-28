import sys,os; from bl import *; import bmesh
which,S=sys.argv[1],float(sys.argv[2]); WD=which in('wide','widesit'); W,H=(int(480*S),int(360*S)) if WD else (int(390*S),int(844*S)) # wide = one room for everything on its side (phone, tablet, PC); widesit = the same with the stool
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
WL=os.environ.get('ROOM_WALL',''); N_=sys.argv[4]=='n'
WC={'':('#3f7f78','#4a8f86'),'w':('#672b45','#6f314d') if N_ else ('#803248','#8d3c53'),'b':('#33608f','#3b6b9d'),'p':('#4f4492','#5a4fa0') if N_ else ('#5d4a93','#6856a1'),'g':('#4a5a75','#526380') if N_ else ('#56657d','#61718a'),'c':('#40342f','#4a3d37') if N_ else ('#5c463b','#675045')}[WL]; wall=mat('wall',WC[0],.95); wall2=mat('wall2',WC[1],.95); # ROOM_WALL=w wine red, b blue, p purple, g grey, c brown (files end in _w, _b ...); the warm lamp turns it bright red, so the evening has a deeper, cooler one
white=mat('white','#f3efe6',.6); wood=[mat('w%d'%i,c,.55) for i,c in enumerate(['#b98a5a','#c2935f','#b08150','#bb8c5c'])]; dark=mat('dark','#23282e',.5); oak=mat('oak','#d3a36c',.5); yel=mat('yel','#ffd23f',.75); red=mat('red','#e2563c',.6); green=mat('green','#5f9f4a',.7); green2=mat('green2','#4a8540',.7); gold=mat('gold','#f2b632',.25,metal=1); silver=mat('sil','#cfd6de',.25,metal=1); bronze=mat('bro','#c17a45',.3,metal=1); blue=mat('blue','#5b7fd6',.8); cream=mat('cream','#efe3cd',.9); pot=mat('pot','#e8e2d6',.6)
X0,Y1,Hh=float(os.environ.get('X0','-1.7')) if WD else -2.05,1.9,3.6; YW=float(os.environ.get('YW','26'))
random.seed(4); PF=which=='profile'
y=-16.2 if PF or WD or which=='work' else -9.0; i=0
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
box((X0-.06,-7 if PF or WD or which=='work' else -3.5,6),(.12,18 if PF or WD or which=='work' else 11,12),wall2,0)
box((X0+.012,-3.5,.06),(.025,11,.12),white,.004); box((2,Y1-.012,.06),(8.2,.025,.12),white,.004)
# mat
if which=='rest': f=math.radians(-21); box((.25+math.cos(f)*.42,.55+math.sin(f)*.42,.0),(1.83,.72,.012),yel,.004,f) # under the stool and his feet, the way he sits
elif which=='widesit': f=math.radians(YW-45); box((.1+math.cos(f)*.18,-.1+math.sin(f)*.18,.0),(1.83,.72,.012),yel,.004,f)
elif which not in('work','wide'): box((.36,.3,.012) if PF else (.1,-.1,.012),(2.05,.72,.022),yel,.01) # work: the app lays the mat under the exercise itself (matOf in src/scene3d.js)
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
SH=.12; SY=.42 if WD else 0; # the shelves are above the fridge
for z in (1.35+SH,1.85+SH): box((X0+.13,-.05+SY,z),(.26,1.5,.035),oak)
cup(X0+.14,.5+SY,1.368+SH,gold,1.25); cup(X0+.14,.18+SY,1.368+SH,silver); cup(X0+.14,-.1+SY,1.368+SH,bronze)
for k,(w,h,c) in enumerate([(.05,.24,blue),(.04,.27,red),(.055,.22,cream),(.04,.25,yel)]): box((X0+.13,-.42+SY-k*.052,1.368+SH+h/2),(.17,w-.004,h),c,.003)
cup(X0+.14,-.35+SY,1.868+SH,gold); 
for k,(w,h,c) in enumerate([(.05,.25,cream),(.045,.22,green),(.05,.27,dark)]): box((X0+.13,.55+SY-k*.052,1.868+SH+h/2),(.17,w-.004,h),c,.003)
ball((X0+.14,.05+SY,1.868+SH+.09),.09,red)
for k,m in enumerate([gold,silver,gold,bronze]): medal(X0+.03,-.45+SY+k*.28,1.12+SH,m)
# the fridge under the shelf (Calories in the app is its door, so here it is the same mint one), from photos of small retro fridges (55 × 86 × 60 cm):
# a body with a grey foot, a thick door with round corners, a flat chrome handle across its upper part on the side away from the hinge; today's sheet under a magnet
mint=mat('mint','#9fd8c4',.3,coat=.6); chrome=mat('chrome','#dfe5ea',.2,metal=1); grey=mat('grey','#8f9a98',.5); fy,fw,fh=.42+SY,.56,.86
def slab(x0,x1,y,w,z0,z1,r,m,e): # a plate that stands facing +x: corners of its face have the radius r, its edges the bevel e
    P=[]; n=7
    for cy,cz,a0 in((y+w/2-r,z1-r,0),(y-w/2+r,z1-r,90),(y-w/2+r,z0+r,180),(y+w/2-r,z0+r,270)):
        for k in range(n+1): a=math.radians(a0+90*k/n); P.append((cy+math.cos(a)*r,cz+math.sin(a)*r))
    N=len(P); me=bpy.data.meshes.new('sl'); me.from_pydata([(x0,*q) for q in P]+[(x1,*q) for q in P],[],[tuple(range(N))[::-1],tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]); o=link(bpy.data.objects.new('sl',me)); me.materials.append(m)
    v=o.modifiers.new('v','BEVEL'); v.width=e; v.segments=5; v.limit_method='ANGLE'; v.angle_limit=math.radians(50)
    for f in me.polygons: f.use_smooth=len(f.vertices)==4
    return o
box((X0+.27,fy,.045),(.46,fw-.03,.09),grey,.006); slab(X0+.02,X0+.49,fy,fw-.015,.07,fh-.012,.045,mint,.012); slab(X0+.497,X0+.6,fy,fw,.06,fh,.075,mint,.03)
hz=fh-.27; box((X0+.632,fy-.12,hz),(.014,.2,.026),chrome,.006); box((X0+.612,fy-.2,hz),(.05,.03,.034),chrome,.006)
box((X0+.603,fy+.05,.38),(.004,.24,.25),cream,0); cyl((X0+.61,fy+.05,.485),.018,.014,red,rot=(0,math.pi/2,0)); 
for k,(l,c) in enumerate(((.17,dark),(.12,green2),(.15,grey))): box((X0+.606,fy+.05-(.17-l)/2,.44-k*.045),(.002,l,.016 if k else .026),c,0)
# the kettlebell on the floor by the lamp
kx,ky=X0+(.95 if WD else .77),1.0; ball((kx,ky,.095),.1,dark,(1,1,.95)); 
bpy.ops.mesh.primitive_torus_add(location=(kx,ky,.22),rotation=(math.pi/2,0,.6),major_radius=.06,minor_radius=.014); bpy.context.object.data.materials.append(dark)
def db(x,y,z,c,r=0):
    for g in(-1,1): cyl((x+math.cos(r)*.1*g,y+math.sin(r)*.1*g,z),.06,.08,c,rot=(0,math.pi/2,r),seg=6)
    cyl((x,y,z),.014,.2,silver,rot=(0,math.pi/2,r))
db(*((-.62,1.55,.055,blue,.1) if PF else (1.35,.55,.055,blue,.5))); db(*((-.3,1.6,.055,blue,-.1) if PF else (1.62,.75,.055,blue,.35)))
LX=X0+.33; cyl((LX,1.45,.02),.15,.03,dark); cyl((LX,1.45,.78),.014,1.5,dark); lampm=mat('lamp','#ffe3ae',.8,e=2.2 if night else .35); cyl((LX,1.45,1.62),.2,.26,lampm,.13,28)
LOOK={'skin':'#c9d2e6','wear':'#2f3e74','shoe':'#f2f4f8','sole':'#8b97b5','hair':'#2b3350','hotwear':'#a8503a'}
if which=='home':  T=(-.45,.2,1.0); wd=6.5; yaw,pit=31,19
if which=='work':  T=(.1,-.1,.14); wd=6.5; yaw,pit=30,15 # far enough for every exercise and machine, so the person has one size (Michael, Dec 28)
if WD: T=(.1,-.1,.022+1.1/math.cos(math.radians(15))); wd=4.8; yaw,pit=YW,15 # he stands in the middle, 1.1 m under the middle of the picture
if which=='profile': T=(.98,.9,.98); wd=5.9; yaw,pit=24,9 # he stands with his back to a mirror on the wall (one glass 1.62 × 2.13 m in a thin oak frame), so his front and his back are seen at once
if not night:
    world('#ffe9d2',.62); sun((.1,1.0,.95),8.5,'#ffc27a',.012); 
else:
    world('#8fa0ff',.16); sun((.5,1,.9),.9,'#8fa8ff',.02)
    l=bpy.data.lights.new('p','POINT'); l.energy=95; l.color=lin('#ffc27a')[:3]; l.shadow_soft_size=.12; o=link(bpy.data.objects.new('p',l)); o.location=(LX+.06,1.3,1.95)
    l=bpy.data.lights.new('a','AREA'); l.energy=130; l.size=1.6; l.color=lin('#ffd9ad')[:3]; o=link(bpy.data.objects.new('a',l)); o.location=(1.6,-2.4,3.1); o.rotation_euler=(Vector((-.3,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
if not night: l=bpy.data.lights.new('a','AREA'); l.energy=70; l.size=3; l.color=lin('#fff2e2')[:3]; o=link(bpy.data.objects.new('a',l)); o.location=(2.5,-4,3.2); o.rotation_euler=(Vector((0,0,.8))-o.location).to_track_quat('-Z','Y').to_euler()

if which=='profile':
    l=bpy.data.lights.new('pf','AREA'); l.energy=70 if night else 170; l.size=3; l.color=lin('#ffd9ad' if night else '#fff2e2')[:3]; o=link(bpy.data.objects.new('pf',l)); o.location=(1.4,-3.2,3); o.rotation_euler=(Vector((.9,1.9,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
    gl=mat('glass','#dfe9e6',.0,metal=1); x0,x1,z0,z1=MIR=(.36,1.98,.13,2.28); box(((x0+x1)/2,Y1-.012,(z0+z1)/2),(x1-x0,.012,z1-z0),gl,0)
    for x in(x0-.02,x1+.02): box((x,Y1-.02,(z0+z1)/2),(.045,.04,z1-z0+.085),oak,.006)
    for z in(z0-.02,z1+.02): box(((x0+x1)/2,Y1-.02,z),(x1-x0+.085,.04,.045),oak,.006)
if which in('rest','widesit'):
    sx,sy=(.1-math.cos(f)*.24,-.1-math.sin(f)*.24) if WD else (.25,.55)
    for dx in(-.13,.13):
        for dy in(-.13,.13): cyl((sx+dx,sy+dy,.18),.018,.36,oak)
    cyl((sx,sy,.375),.2,.05,oak,.2,32)
    if not WD: T=(.05,.5,1.02); wd=4.6; yaw,pit=24,9
# the bottle is in his hand (the app draws it: src/drink3d.js)
c=cam(yaw,pit,T,wd)
# outside the window: the hill with the trail (its own render) on a board that faces the camera
im=bpy.data.images.load(D+f'r/win_{sys.argv[4]}.png'); m=flat('view','#ffffff'); t=m.node_tree; q=t.nodes.new('ShaderNodeTexImage'); q.image=im; q.extension='EXTEND'; e=t.nodes['Emission']; t.links.new(q.outputs[0],e.inputs[0]); e.inputs[1].default_value=.95 if night else 1.75
bpy.context.view_layer.update(); M=c.matrix_world.to_3x3(); R,U,V=M@Vector((1,0,0)),M@Vector((0,1,0)),-(M@Vector((0,0,1)))
hw={'home':2.9,'work':2.9,'rest':3.1,'profile':2.9}.get(which,2.9); hh=hw*844/780; px={'home':-.5,'work':-.6,'rest':-.72,'profile':-.55}.get(which,-.6); pk=Vector((px,Y1,2.36)); u0=.5-(161-195)/780*-1; C=pk+V*5; tl=C-R*hw*((390+161-195)/780)+U*hh*(84/844)
P=[tl,tl+R*hw,tl+R*hw-U*hh,tl-U*hh]; me=bpy.data.meshes.new('view'); me.from_pydata([tuple(v) for v in P],[],[(0,1,2,3)]); uv=me.uv_layers.new(); 
for k,(a,b) in enumerate([(0,1),(1,1),(1,0),(0,0)]): uv.data[k].uv=(a,b)
me.materials.append(m); o=link(bpy.data.objects.new('view',me)); o.visible_shadow=False; o.visible_diffuse=False; o.visible_glossy=False
if not night: b=flat('fill','#ffe2b0'); 
render(f"{D}r/s_{which}_{sys.argv[4]}{'_'+WL if WL else ''}.png")
