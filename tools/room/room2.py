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
# things that come with the level, each one a picture of its own laid over the room (ROOM_ITEM = its name): the room only catches its shadow
ITEM=os.environ.get('ROOM_ITEM',''); has=lambda n:n in ITEM.split(','); base=list(bpy.data.objects)
def rod(a,b,r,m,seg=10):
    a,b=Vector(a),Vector(b); d=b-a; o=cyl((a+b)/2,r,d.length,m,seg=seg); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def line(P,r,m):
    for a,b in zip(P,P[1:]): rod(a,b,r,m,8)
if has('cactus'): # a barrel cactus: a ball with deep ribs, pale spines on their edges, a pot
    cx,cy,cz=.04 if WD else -.3,Y1-.07,.94; terra=mat('terra','#c8683f',.8); cyl((cx,cy,cz+.05),.055,.1,terra,.075,24); cyl((cx,cy,cz+.1),.082,.025,terra,.082,24); cyl((cx,cy,cz+.112),.068,.01,mat('soil','#4a3326',1),seg=24)
    me=bpy.data.meshes.new('ca'); n,m=36,14; V=[];F=[]
    for j in range(m+1):
        t=math.pi*j/m
        for i in range(n): a=2*math.pi*i/n; r=.098*math.sin(t)**.8*(1+(.09 if i%3==0 else -.07)); V.append((r*math.cos(a),r*math.sin(a),-.112*math.cos(t)*(.86 if t>math.pi/2 else 1)))
    for j in range(m):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me.from_pydata(V,[],F); o=link(bpy.data.objects.new('ca',me)); o.location=(cx,cy,cz+.2); me.materials.append(mat('cact','#4f9a4b',.6)); sp=mat('spine','#f6edc4',.8)
    for j in range(3,m-1):
        for i in range(0,n,3): v=Vector(V[j*n+i]); ball(o.location+v*1.03,.0062,sp,sub=1)
    for k in range(7): a=k*.9; ball((cx+math.cos(a)*.022,cy+math.sin(a)*.022,cz+.306),.017,mat('fl%d'%k,'#ef6a9a',.6),(1,1,.8),2)
if has('rope'): # a speed rope on a hook: the cable in loops, two long handles that hang down
    if WD: # coiled on the floor in front of the fridge: on a wide screen the walls left and right of the window are often out of sight
        cab=mat('cable','#eef2f0',.4); hm=mat('hand','#ff8a3d',.5); qx,qy=.3,.86
        for k in range(4):
            w=.15+.014*k; line([(qx+math.cos(a)*w*(1+.05*math.sin(3*a+k)),qy+math.sin(a)*w*(1+.06*math.cos(2*a+k)),.009+.011*k) for a in [2*math.pi*i/44 for i in range(45)]],.0065,cab)
        for a0,(ex,ey),t in((-.5,(.33,-.13),-.35),(-1.5,(.16,-.27),-.75)):
            a=Vector((qx+math.cos(a0)*.19,qy+math.sin(a0)*.19,.045)); b=Vector((qx+ex,qy+ey,.02)); d=Vector((math.cos(t),math.sin(t),0)); line([tuple(a),tuple((a+b)/2+Vector((0,0,.012))),tuple(b)],.0065,cab); rod(b,b+d*.07,.016,hm,16); rod(b+d*.07,b+d*.21,.02,dark,16)
    else:
        hx,hy,hz2=X0,1.24,2.86; cyl((hx+.05,hy,hz2),.012,.1,chrome,rot=(0,math.pi/2,0)); ball((hx+.1,hy,hz2),.018,chrome); cab=mat('cable','#eef2f0',.4); hm=mat('hand','#ff8a3d',.5)
        for k in range(4):
            w,h=.17+.018*k,.36+.02*k; P=[(hx+.045+.012*k,hy+math.sin(a)*w*(.55+.45*math.sin(a/2)),hz2-h+math.cos(a)*h+.012) for a in [2*math.pi*i/40 for i in range(41)]]; line(P,.0065,cab)
        for g in(-1,1):
            b=Vector((hx+.1,hy+g*.045,hz2-.3)); line([(hx+.06,hy+g*.01,hz2+.012),(hx+.1,hy+g*.04,hz2-.1),tuple(b)],.0065,cab); cyl((b.x,b.y,b.z-.04),.017,.08,hm,.013,16); cyl((b.x,b.y,b.z-.15),.021,.14,dark,.017,16)
if has('ball'): # an exercise ball, 60 cm, with fine rings
    bm=mat('ball','#9a7cf0',.28,coat=.5); bx,by,br=(-.98,.42,.25) if WD else (-1.22,-.62,.3); ball((bx,by,br),br,bm,sub=5)
    for k in range(-4,5):
        z=k*.058; q=math.sqrt(br*br-z*z); bpy.ops.mesh.primitive_torus_add(location=(bx,by,br+z),major_radius=q-.0005,minor_radius=.0035,major_segments=72); bpy.context.object.data.materials.append(bm)
if has('radio'): # a boombox from the eighties, twice as wide as high: two big speakers, the cassette between them, a silver strip on top, a handle
    P=[]; sil2=mat('sil2','#c9ced1',.35,metal=.6); blk=mat('blk','#1d2226',.6); mesh_=mat('mesh','#5a5148',.9); W2,Hr,Dp=.5,.25,.13
    def pb(c,s,m,b=.004): o=box(c,s,m,b); P.append(o); return o
    def pc(x,z,r,d,m,off): o=cyl((x,-Dp/2-off,z),r,d,m,rot=(math.pi/2,0,0),seg=32); P.append(o); return o
    pb((0,0,Hr/2),(W2,Dp,Hr),sil2,.012); pb((0,-Dp/2-.002,Hr-.03),(W2-.03,.006,.036),mat('scale','#efe9d8',.6),.001); pb((.05,-Dp/2-.006,Hr-.03),(.005,.006,.03),red,0)
    for g in(-1,1): pb((g*.155,-Dp/2-.003,.098),(.17,.008,.18),blk,.004); pc(g*.155,.095,.072,.012,sil2,.004); pc(g*.155,.095,.066,.014,mesh_,.005); pc(g*.155,.095,.022,.02,blk,.006); pc(g*(.155+.066),.17,.011,.012,sil2,.005)
    pb((0,-Dp/2-.004,.14),(.105,.01,.075),blk,.004); pb((0,-Dp/2-.008,.142),(.078,.006,.045),cream,.003); pb((0,-Dp/2-.003,.055),(.1,.008,.06),sil2,.003)
    for k in range(5): pb((-.036+k*.018,-Dp/2-.009,.072),(.014,.01,.014),blk if k else red,.001)
    for g in(-1,1): pb((g*.2,0,Hr+.022),(.016,.02,.05),sil2,.003)
    pb((0,0,Hr+.05),(.416,.024,.02),blk,.006); an=cyl((.21,.04,Hr+.16),.003,.34,chrome,seg=8); an.rotation_euler=(0,.35,0); an.location=(.265,.04,Hr+.15); P.append(an)
    e=bpy.data.objects.new('e',None); link(e)
    for o in P: o.parent=e
    e.location=(X0+.27,fy,fh); e.rotation_euler=(0,0,math.radians(58))
if has('gloves'): # boxing gloves on a hook: they hang by the cuff, the fist curls in below, the thumb lies at the side
    gx,gz,q=(-1.13,1.95,1.12) if WD else (-1.63,2.4,1.38); cyl((gx,Y1-.03,gz),.014,.07,chrome,rot=(math.pi/2,0,0),seg=12); lea=mat('leather','#9c1d12' if night else '#d8412f',.5 if night else .32,coat=.15 if night else .45); lace=mat('lace','#f3efe6',.8)
    for g,dz in((-1,0),(1,-.07)):
        px,py,top=gx+g*.082*q,Y1-.1-(.03 if g>0 else 0),gz-.13+dz; rod((gx,Y1-.055,gz),(px,py,top),.0045,lace)
        cyl((px,py,top-.045*q),.047*q,.1*q,dark,.043*q,24); cyl((px,py,top-.1*q),.05*q,.022*q,lea,.05*q,24)
        ball((px,py,top-.185*q),.076*q,lea,(.92,.72,1.25)); ball((px,py-.012,top-.275*q),.083*q,lea,(.98,.86,.78)); ball((px-g*.07*q,py-.035,top-.19*q),.032*q,lea,(.85,.9,1.75))
if has('barbell'): # a bar with plates on the floor under the window
    qx,qy,pr=-.42,1.5,.19; hr=(0,math.pi/2,0); cyl((qx,qy,pr),.015,1.5,chrome,rot=hr)
    for g in(-1,1):
        cyl((qx+g*.68,qy,pr),.026,.3,chrome,rot=hr); cyl((qx+g*.54,qy,pr),.036,.02,chrome,rot=hr)
        for k,(r,w,m) in enumerate(((pr,.05,dark),(pr*.99,.045,dark),(pr*.7,.03,red))): cyl((qx+g*(.58+k*.052),qy,pr),r,w,m,rot=hr,seg=40); cyl((qx+g*(.58+k*.052+w/2),qy,pr),r*.62,.004,grey if k<2 else m,rot=hr,seg=40)
if has('lights'): # a string of bulbs over the window: a dark cable in three swags, a socket and a round bulb every 19 cm
    H=[(-1.5,.9),(-.86,.9),(-.24,.9),(.36,.9)] if WD else [(-1.86,3.02),(-1.12,2.98),(-.34,3.0),(.46,2.98),(1.2,3.02)]; cb=mat('cb','#22302b',.7); bulb=mat('bulb','#ffb347' if night else '#ffcf7a',.3,e=3.2 if night else 1.1)
    for (x0,z0),(x1,z1) in zip(H,H[1:]):
        cyl((x0,Y1-(.19 if WD else .02),z0),.01,.05,chrome,rot=(math.pi/2,0,0),seg=10); P=[(x0+(x1-x0)*t,Y1-(.2 if WD else .045),z0+(z1-z0)*t-(.07 if WD else .17)*4*t*(1-t)) for t in [i/16 for i in range(17)]]; line(P,.006,cb)
        for i in(2,6,10,14): p=Vector(P[i]); cyl((p.x,p.y,p.z-.022),.013,.035,cb,seg=12); ball((p.x,p.y,p.z-.066),.032,bulb,(1,1,1.12),3)
if has('roller'): # a foam roller that stands next to the fridge: a hollow tube, the foam cut into rows of blocks
    ox,oy,rr,hh=(-.27,1.12,.068,.33) if WD else (-1.02,.98,.068,.33); fo=mat('foam','#ff7f6b',.75); cyl((ox,oy,hh/2),rr*.86,hh-.01,fo,seg=32); cyl((ox,oy,hh-.004),rr*.7,.012,dark,seg=32); cyl((ox,oy,hh/2),rr*.97,.02,fo,seg=32)
    for j in range(5):
        for i in range(12):
            t=2*math.pi*(i+(.5 if j%2 else 0))/12; b=box((ox+math.cos(t)*rr*.93,oy+math.sin(t)*rr*.93,.04+j*.0625),(.02,.028,.05),fo,.005); b.rotation_euler=(0,0,t)
    for z in(.012,hh-.012): bpy.ops.mesh.primitive_torus_add(location=(ox,oy,z),major_radius=rr*.88,minor_radius=.011,major_segments=40); bpy.context.object.data.materials.append(fo)
if has('disco'): # a mirror ball on a chain: small flat mirrors in rows, a cap on top
    dx,dy,dz,dr=(.42,1.2,2.02,.14) if WD else (-1.2,.7,3.02,.15); mir=[mat('mi%d'%i,c,.12,metal=.85,e=.25 if night else .1) for i,c in enumerate(('#dfe8ef','#b9c9da','#f3efe2','#9fb4cc','#e8d3ef'))]; ball((dx,dy,dz),dr*.97,mat('dk','#39424c',.5)); cyl((dx,dy,dz+dr+.012),.028,.04,chrome,seg=16); rod((dx,dy,dz+dr),(dx,dy,dz+2.2),.004,chrome); rnd=__import__('random').Random(4); m=11
    for j in range(m):
        t=math.pi*(j+.5)/m; n=max(5,round(2*math.pi*math.sin(t)*dr/.041))
        for i in range(n):
            a=2*math.pi*(i+.5*(j%2))/n; d=Vector((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t))); q=box(Vector((dx,dy,dz))+d*dr,(.036,.036,.006),rnd.choice(mir),.001); q.rotation_euler=(d+Vector((rnd.uniform(-.05,.05),)*3)).to_track_quat('Z','Y').to_euler()
if has('neon'): # a neon sign: a dumbbell drawn with one glass tube, two layers of plates, on small holders
    ny,nz,k=(-.02,.62,.6) if WD else (.5,2.98,.62); on=(lambda a,z:(a,Y1-.05,z)) if WD else (lambda a,z:(X0+.05,a,z)); gl=mat('neon','#ff5fa2',.3,e=11 if night else 3.2); g2=mat('neon2','#ffd23f',.3,e=9 if night else 2.8)
    def tube(P,m,r=.0105): line([on(ny+y*k,nz+z*k) for y,z in P],r,m); [ball(on(ny+y*k,nz+z*k),r,m,sub=2) for y,z in P]
    def rr2(y,z,w,h,c=.03): return [(y-w+c,z-h),(y+w-c,z-h),(y+w,z-h+c),(y+w,z+h-c),(y+w-c,z+h),(y-w+c,z+h),(y-w,z+h-c),(y-w,z-h+c),(y-w+c,z-h)]
    for g in(-1,1): tube(rr2(g*.21,0,.045,.17),gl); tube(rr2(g*.33,0,.04,.115),gl); tube([(g*.395,0),(g*.44,0)],g2)
    tube([(-.145,.03),(.145,.03)],g2); tube([(-.145,-.03),(.145,-.03)],g2)
    for y,z in((-.21,.17),(.21,.17),(-.21,-.17),(.21,-.17)): cyl((ny+y*k,Y1-.025,nz+z*k) if WD else (X0+.025,ny+y*k,nz+z*k),.008,.05,chrome,rot=(math.pi/2,0,0) if WD else (0,math.pi/2,0),seg=10)
mine=[o for o in bpy.data.objects if o not in base]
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
if ITEM and not os.environ.get('ROOM_TEST'):
    from bpy_extras.object_utils import world_to_camera_view as wcv
    S_=bpy.context.scene; S_.render.film_transparent=True; o=bpy.data.objects['view']; o.hide_render=True
    for o in bpy.data.objects:
        if o.type=='MESH' and o not in mine: o.is_shadow_catcher=True
    bpy.context.view_layer.update(); Q=[wcv(S_,c,o.matrix_world@v.co) for o in mine if o.type=='MESH' for v in o.data.vertices]; m0,m1=70/390,60/844
    S_.render.use_border=True; S_.render.border_min_x=max(0,min(q.x for q in Q)-m0); S_.render.border_max_x=min(1,max(q.x for q in Q)+m0); S_.render.border_min_y=max(0,min(q.y for q in Q)-m1); S_.render.border_max_y=min(1,max(q.y for q in Q)+.02)
    render(f"{D}r/g_{'w_' if WD else ''}{ITEM}_{sys.argv[4]}.png")
else: render(f"{D}r/{'t' if ITEM else 's'}_{which}_{sys.argv[4]}{'_'+WL if WL else ''}.png")
