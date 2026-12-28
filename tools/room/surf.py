# Surfaces that go on for as long as a list is, and what stands or lies on them (2.0.0, part 4):
#   surf.py table|cork|fridge d|n → r/surf_*.png  a repeating tile, 780 × 780 units at 2× (the end joins the beginning)
#   surf.py shelf d|n             → r/shelf3_*.png  the wall with one shelf, 780 × 330 units; the cups are laid on it by the app
#   surf.py cup|coin 0…8 (rank), coin x (not earned yet), pin 0…3 → r/cup_*.png …  with their own shadow, transparent
import sys,os; from bl import *; import bmesh
kind,arg=sys.argv[1],sys.argv[2]; NI=arg=='n'; WL=os.environ.get('ROOM_WALL',''); SX='_'+WL if WL else ''; # ROOM_WALL=w wine red, b blue, p purple, g grey, c brown
WC={'':'#3f7f78','w':'#5b2c42' if NI else '#692a3d','b':'#2f5a85','p':'#4f4492' if NI else '#5a4a8c','g':'#4a5a75' if NI else '#56657d','c':'#4a3b34' if NI else '#5c463b'} # the shelf's wall
S=2; random.seed(7)
RANK=['#8c8279','#e0955a','#cfd8ea','#ffd23f','#6fe3d8','#3ddc84','#b77bff','#9fd8ff','#ff5c8a']
def new(P,F,ms,idx=None,loc=(0,0,0),smooth=False):
    me=bpy.data.meshes.new('m'); me.from_pydata(P,[],F); [me.materials.append(m) for m in ms]
    for i,p in enumerate(me.polygons): p.material_index=idx[i] if idx else 0; p.use_smooth=smooth
    o=link(bpy.data.objects.new('m',me)); o.location=loc; return o
def box(c,s,m,bev=.012):
    me=bpy.data.meshes.new('b'); b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=s,verts=b.verts); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('b',me)); o.location=c; me.materials.append(m)
    if bev: x=o.modifiers.new('v','BEVEL'); x.width=min(bev,min(s)*.4); x.segments=2
    return o
def lathe(prof,m,N,loc=(0,0,0),smooth=False):
    P=[];F=[]
    for r,h in prof:
        for k in range(N): a=(k+.5)/N*math.tau; P.append((r*math.cos(a),r*math.sin(a),h))
    for i in range(len(prof)-1):
        for k in range(N): a=i*N+k; b=i*N+(k+1)%N; F.append((a,b,b+N,a+N))
    F+=[tuple(range(N))[::-1],tuple((len(prof)-1)*N+k for k in range(N))]; return new(P,F,[m],None,loc,smooth)
def light(k=1): # the same light on every surface: from the top left; in the evening a lamp's
    if NI: world('#8fa0ff',.3); sun((-.6,.7,1.1),1.5*k,'#ffca94',.03)
    else: world('#ffe9d2',.8); sun((-.6,.7,1.1),2.9*k,'#ffe3bd',.03)
def catcher(o): o.is_shadow_catcher=True
U=195. # units of the picture in one metre of these models
if kind in('table','cork','wall'): # seen from straight above / in front: x right, y up, z to the eye
    reset(780*S,780*S,32,False); L=780/U; n=0
    if kind=='table':
        # long boards from top to bottom, each with one joint in the tile; dark enough for light letters
        wood=[mat('w%d'%i,c,.6) for i,c in enumerate(['#6e4a30','#765034','#67452c','#7d5638'])]; h=L/5
        for j in range(5):
            q=random.uniform(-L/2,L/2); a,b=random.sample(range(4),2)
            for k in range(-2,3): box((-L/2+(j+.5)*h,q+(k+.5)*L,-.03),(h-.014,L-.014,.06),wood[(j+a)%4],.014)
        box((0,0,-.09),(12,16,.05),mat('gap','#24150b',1),0)
    if kind=='wall': # painted boards on the wall
        pn=[mat('p%d'%i,c,.8) for i,c in enumerate({'':['#2f6158','#32665d','#2e5e55','#346960'],'w':['#5a2636','#602a3b','#562433','#642d3f'],'b':['#274c70','#2b5278','#25486b','#30587f'],'p':['#443a72','#4a3f7a','#40376c','#4f4481'],'g':['#454f5e','#4a5564','#414b59','#505b6b'],'c':['#4a382e','#503d33','#46352c','#574338']}[WL])]; h=L/8
        for j in range(8): box((-L/2+(j+.5)*h,0,-.03),(h-.01,L*3,.06),pn[(j*3)%4],.012)
        box((0,0,-.09),(12,16,.05),mat('gap',{'':'#17332c','w':'#2b0f18','b':'#10243a','p':'#1e1838','g':'#1e242c','c':'#1f1611'}[WL],1),0)
    if kind=='cork':
        cols=[mat('c%d'%i,c,.95) for i,c in enumerate(['#9c7147','#a4794f','#966b43','#ab8157','#8d643d'])]; nx=ny=30; d=L/nx; J=[[(random.uniform(-.045,.045),random.uniform(-.045,.045),random.uniform(0,.03)) for i in range(nx+3)] for j in range(ny)]; COL=[random.choice((0,0,1,1,2,2,3,4)) for _ in range(nx*2*ny*4)]
        P=[];F=[];C=[]
        for j in range(-ny//2,ny+ny//2+1):
            for i in range(nx+3): q=J[j%ny][i]; P.append((-L/2+(i-1)*d+q[0],-L/2+j*d+q[1],q[2]))
        W=nx+3
        for jj,j in enumerate(range(-ny//2,ny+ny//2)):
            for i in range(W-1):
                a=jj*W+i; q=(a,a+1,a+W+1,a+W); F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)%2 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]; k=((j%ny)*W+i)*2; C+=[COL[k],COL[k+1]]
        new(P,F,cols,C)
    light(); cam(0,90,(0,0,0),L); o=bpy.context.scene.camera; o.rotation_euler=(0,0,0); o.location=(0,0,20); render(f'{D}r/surf_{kind}_{arg}{SX}.png')
if kind=='fridge':
    reset(780*S,330*S,32,False); m=mat('f','#8fcdb9',.5); ch=mat('c','#dfe5ea',.35,metal=.7); z=.42
    box((0,-.06,z+3.02),(5.4,.12,6),m,.05); box((0,-.06,z-3.02),(5.4,.12,6),m,.05); box((0,.1,0),(12,.1,12),mat('g','#1d3a35',1),0)
    if NI: world('#8fa0ff',.3); sun((-.6,-1.2,.9),1.6,'#ffca94',.03)
    else: world('#ffe9d2',.8); sun((-.6,-1.2,.9),2.7,'#ffe3bd',.03)
    cam(0,0,(0,0,0),780/U); render(f'{D}r/surf_fridge_{arg}.png')
if kind=='shelf':
    reset(780*S,330*S,40,False); oak=mat('oak','#c8955c',.55); box((0,.1,0),(12,.2,12),mat('w',WC[WL],.95),0); box((0,-.25,-.045),(12,.5,.09),oak,.01)
    if NI: world('#8fa0ff',.25); sun((-.6,-1,1.1),1.7,'#ffc68c',.03)
    else: world('#ffe9d2',.75); sun((-.7,-1,.9),3.1,'#ffdcae',.03)
    cam(0,9,(0,0,.52),780/U); render(f'{D}r/shelf3_{arg}{SX}.png')
if kind=='cup': # 220 × 210 units, its foot 30 units above the lower edge
    k=int(arg); reset(220*3,210*3,48,True); m=mat('m',RANK[k],.3,metal=.75); dk=mat('d','#26302f',.6); w=box((0,.1,0),(6,.2,6),mat('w',WC[WL],.95),0); catcher(w); s=box((0,-.25,-.045),(6,.5,.09),mat('o','#c8955c',.55),0); catcher(s); y=-.27; N=10
    box((0,y,.055),(.26,.2,.11),dk,.012); lathe([(.105,.11),(.105,.135),(.045,.165),(.034,.27),(.06,.3)],m,N,(0,y,0)); lathe([(.06,.3),(.15,.38),(.2,.52),(.205,.66),(.215,.675),(.185,.675),(.17,.52),(.08,.4)],m,N,(0,y,0))
    for g in(-1,1): # handles of flat pieces
        Q=[(.19,.62),(.29,.64),(.315,.56),(.27,.46),(.165,.42)]
        for a in Q[1:-1]: bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.0235); me=bpy.data.meshes.new('j'); bm.to_mesh(me); me.materials.append(m); o=link(bpy.data.objects.new('j',me)); o.location=(g*a[0],y,a[1])
        for a,b in zip(Q,Q[1:]):
            c=lathe([(.02,0),(.02,1)],m,6); v=Vector((g*(b[0]-a[0]),0,b[1]-a[1])); c.location=(g*a[0],y,a[1]); c.scale=(1,1,v.length); c.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    world('#ffe9d2',.95); sun((-.7,-1,.9),3.3,'#ffe6c4',.03); l=bpy.data.lights.new('a','AREA'); l.energy=40; l.size=1.5; o=link(bpy.data.objects.new('a',l)); o.location=(.9,-2.4,1.2); o.rotation_euler=(Vector((0,0,.4))-o.location).to_track_quat('-Z','Y').to_euler()
    cam(0,9,(0,-.27,0),220/U); c=bpy.context.scene.camera; c.data.shift_y=(105-30)/220; c.data.shift_x=20/220; render(f'{D}r/cup_{arg}.png')
if kind=='kb': # a competition kettlebell in the colour of the rank, from photos: 21 cm wide, 28 cm high, flat foot, painted horns, steel handle, a round mark in front; 170 × 190 units, its foot 24 units above the lower edge
    k=int(arg); reset(170*3,190*3,48,True); m=mat('m',RANK[k],.38,metal=.25); st=mat('s','#c3cad2',.28,metal=.9); w=box((0,.1,0),(6,.2,6),mat('w',WC[WL],.95),0); catcher(w); s=box((0,-.25,-.045),(6,.5,.09),mat('o','#c8955c',.55),0); catcher(s); y=-.26; Z=2.35; r=.105*Z; cz=.098*Z
    prof=[(r*math.cos(a),cz+r*math.sin(a)) for a in [math.radians(v) for v in(-69,-48,-26,-4,20,44,66,82)]]; lathe([(prof[0][0]-.01,.0)]+prof,m,14,(0,y,0))
    def tube(Q,t,mm,N=8): # a bent bar: rings across the way
        P=[];F=[]
        for i,q in enumerate(Q):
            a=Vector(Q[max(0,i-1)]); b=Vector(Q[min(len(Q)-1,i+1)]); d=(b-a).normalized(); n=Vector((0,1,0)); u=d.cross(n).normalized()
            for j in range(N): v=(j+.5)/N*math.tau; P.append(tuple(Vector(q)+(u*math.cos(v)+n*math.sin(v))*t[i]))
        for i in range(len(Q)-1):
            for j in range(N): a=i*N+j; b=i*N+(j+1)%N; F.append((a,b,b+N,a+N))
        F+=[tuple(range(N))[::-1],tuple((len(Q)-1)*N+j for j in range(N))]; return new(P,F,[mm])
    X=.0765*Z; t=.0175*Z; H=.262*Z
    for g in(-1,1): tube([(g*X*.94,y,.125*Z),(g*X*1.02,y,.17*Z),(g*X*1.02,y,.208*Z)],[t*1.75,t*1.3,t*1.06],m)
    A=[(X*1.02,.206),(X*1.0,.228),(X*.86,.249),(X*.6,.26),(X*.25,.2635)]; tube([(-a,y,b*Z) for a,b in A]+[(a,y,b*Z) for a,b in A[::-1]],[t]*10,st)
    q=lathe([(.043*Z,0),(.043*Z,.012),(.038*Z,.02),(.0001,.02)],mat('d','#efe6cf',.6),16); q.rotation_euler=(math.pi/2,0,0); q.location=(0,y-r*.985+.004,cz)
    world('#ffe9d2',.62); sun((-.7,-1,.9),2.2,'#ffe6c4',.03); l=bpy.data.lights.new('a','AREA'); l.energy=16; l.size=1.5; o=link(bpy.data.objects.new('a',l)); o.location=(.9,-2.4,1.2); o.rotation_euler=(Vector((0,0,.3))-o.location).to_track_quat('-Z','Y').to_euler()
    cam(0,9,(0,y,0),190/U); c=bpy.context.scene.camera; c.data.shift_y=(95-24)/190; c.data.shift_x=10/190; render(f'{D}r/kb_{arg}.png')
if kind in('coin','pin'):
    reset(120*3,120*3,48,True); w=box((0,0,-.05),(6,6,.1),mat('w','#a9774a',.6),0); catcher(w)
    if kind=='coin':
        x=arg=='x'; c='#7d6a55' if x else RANK[int(arg)]; m=mat('m',c,.75 if x else .34,metal=0 if x else .6); i=mat('i',c,.8 if x else .5,metal=0 if x else .5); lathe([(.235,0),(.25,.015),(.25,.05),(.225,.07),(.2,.07),(.19,.055),(.0001,.055)],m,14)
    else:
        c=['#e2563c','#ffc928','#5b7fd6','#fbf3e2'][int(arg)]; m=mat('m',c,.4); lathe([(.1,0),(.105,.02),(.09,.05),(.05,.06),(.045,.11),(.075,.13),(.07,.15),(.0001,.155)],m,12)
    world('#ffe9d2',.95); sun((-.6,.7,1.1),2.8,'#ffe6c4',.03); l=bpy.data.lights.new('a','AREA'); l.energy=22; l.size=1.4; o=link(bpy.data.objects.new('a',l)); o.location=(-.7,1.1,1.9); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
    cam(0,90,(0,0,0),120/U); o=bpy.context.scene.camera; o.rotation_euler=(0,0,0); o.location=(0,0,20); render(f'{D}r/{kind}_{arg}.png')
