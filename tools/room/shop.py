# What stands in the Shop (2.0.0, part 6), transparent and with its own shadow on the wall and the shelf, 195 units a metre like the shelf:
#   shop.py chest shut|open|lit + 1|2|3 (silver, golden, legendary; nothing = wooden)   260 × 270   a chest with a low arched lid, two iron straps, corner plates and a lock (from photos of old sea chests)
#   shop.py ice x             150 × 160   the flame of the streak frozen in a block of clear ice (from photos of ice cubes: worn edges, a pale heart)
#   shop.py can x             120 × 190   a 250 ml can: straight body, neck, silver rim, a bolt in front
#   shop.py box 0|1|2         170 × 160   a parcel with tape, things that are on the way (the app draws the sign on it)
#   shop.py gem x             200 × 190   a brilliant: table 57 %, crown 34.5°, pavilion 41°, sixteen sides
import sys; from bl import *; import bmesh
kind,arg=sys.argv[1],sys.argv[2]; random.seed(5); U=195.; D0=D+'r/'
def new(P,F,ms,idx=None,loc=(0,0,0)):
    me=bpy.data.meshes.new('m'); me.from_pydata(P,[],F); [me.materials.append(m) for m in ms]
    for i,p in enumerate(me.polygons): p.material_index=idx[i] if idx else 0
    b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
    o=link(bpy.data.objects.new('m',me)); o.location=loc; return o
def box(c,s,m,bev=.012,par=None):
    me=bpy.data.meshes.new('b'); b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=s,verts=b.verts); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('b',me)); o.location=c; me.materials.append(m)
    if bev: x=o.modifiers.new('v','BEVEL'); x.width=min(bev,min(s)*.4); x.segments=1
    if par: o.parent=par
    return o
def lathe(prof,m,N,loc=(0,0,0),off=.5):
    P=[(r*math.cos((k+off)/N*math.tau),r*math.sin((k+off)/N*math.tau),h) for r,h in prof for k in range(N)]
    F=[(i*N+k,i*N+(k+1)%N,(i+1)*N+(k+1)%N,(i+1)*N+k) for i in range(len(prof)-1) for k in range(N)]+[tuple(range(N))[::-1],tuple((len(prof)-1)*N+k for k in range(N))]; return new(P,F,[m],None,loc)
def stage(W,H,foot,sx=0,wall=True,wc='#3f7f78',sc='#c8955c'):
    reset(W*3,H*3,64,True)
    if wall: w=box((0,.1,0),(6,.2,6),mat('w',wc,.95),0); w.is_shadow_catcher=True
    s=box((0,-.25,-.045),(6,.5,.09),mat('o',sc,.55),0); s.is_shadow_catcher=True
    return W,H,foot,sx
def shoot(st,name,y,k=1,e=16):
    W,H,foot,sx=st; M=max(W,H); world('#ffe9d2',.7*k); sun((-.7,-1,.9),2.5*k,'#ffe6c4',.03)
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=1.5; o=link(bpy.data.objects.new('a',l)); o.location=(.9,-2.4,1.2); o.rotation_euler=(Vector((0,0,.3))-o.location).to_track_quat('-Z','Y').to_euler()
    cam(0,9,(0,y,0),M/U); c=bpy.context.scene.camera; c.data.shift_y=(H/2-foot)/M; c.data.shift_x=sx/M; render(f'{D0}{name}.png')
def glass(name,c,ior,rough=0,trans=1):
    m=mat(name,c,rough); b=m.node_tree.nodes['Principled BSDF']; b.inputs['IOR'].default_value=ior; b.inputs['Transmission Weight'].default_value=trans; return m
def glow(name,c,s): m=mat(name,c,.5); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value=s; return m
def brilliant(R,m,N=8,ms=None):
    t=.57*R; hc=(R-t)*math.tan(math.radians(34.5)); hp=R*math.tan(math.radians(41)); g=.035*R; M=2*N; P=[];F=[];q=lambda k,n,r,h: (r*math.cos(k/n*math.tau),r*math.sin(k/n*math.tau),h)
    P+=[q(k+.5,N,t,g+hc) for k in range(N)]                       # 0 the table
    P+=[q(k,N,(t+R)/2*1.03,g+hc*.52) for k in range(N)]           # N the kites' middle
    P+=[q(k,M,R,g) for k in range(M)]+[q(k,M,R,0) for k in range(M)]; a,b,c,d=0,N,2*N,2*N+M
    P+=[q(k+.5,N,R*.22,-hp*.78) for k in range(N)]; e=len(P)-N; P.append((0,0,-hp)); tip=len(P)-1; F.append(tuple(range(N)))
    for k in range(N):
        n=(k+1)%N; pr=(k-1)%N; F+=[(a+k,a+pr,b+k),(a+k,b+k,c+2*k+1),(a+k,c+2*k+1,b+n),(b+k,c+2*k,c+2*k+1),(b+n,c+2*k+1,c+(2*k+2)%M)]
        F+=[(d+2*k,d+2*k+1,e+k),(d+2*k+1,d+(2*k+2)%M,e+k),(d+2*k,e+k,e+pr),(e+pr,e+k,tip)]
    for k in range(M): F.append((c+k,c+(k+1)%M,d+(k+1)%M,d+k))
    if ms: return new(P,F,ms,[random.randrange(len(ms)) for _ in F])
    return new(P,F,[m])
if kind=='chest':
    T=int(arg[-1]) if arg[-1].isdigit() else 0; full=arg; arg=arg.rstrip('0123'); st=stage(260,270,26,8,arg=='shut'); op=arg!='shut'; W,DE,HB,y=.92,.37,.32,-.265; WC=[['#8a5a34','#7c4f2d','#95643b'],['#3f6f96','#376388','#487ba4'],['#9c2f38','#8a2731','#ab3944'],['#3a2b5e','#312350','#46346f']][T]; wd=[mat('w%d'%i,c,[.6,.5,.45,.28][T],coat=[0,.1,.3,.6][T]) for i,c in enumerate(WC)]
    ir=mat('i',['#3d4a4d','#cfd8de','#f0b52c','#7fe0ff'][T],[.42,.3,.28,.22][T],metal=[.7,.75,.8,.35][T]); go=mat('g',['#ffc928','#f4f7f9','#ffe08a','#ffd23f'][T],.3,metal=[.6,.7,.6,.6][T]); dark=mat('k','#2a180d',.9)
    for j in range(3): box((0,y,.03+HB/3*(j+.5)),(W,DE,HB/3-.008),wd[j],.012) if not op else None
    if op: # hollow: four walls, a floor and what is in it
        for j in range(3):
            z=.03+HB/3*(j+.5); h=HB/3-.008; box((0,y-DE/2+.02,z),(W,.04,h),wd[j],.01); box((0,y+DE/2-.02,z),(W,.04,h),wd[j],.01)
            for g in(-1,1): box((g*(W/2-.02),y,z),(.04,DE,h),wd[j],.01)
        box((0,y,.12),(W-.06,DE-.06,.1),dark,0)
    box((0,y,.018),(W+.03,DE+.03,.036),wd[1],.012)
    E=bpy.data.objects.new('lid',None); link(E); E.location=(0,y+DE/2,.03+HB)
    N=7; dl=DE+.05; rise=.15; arc=[(-dl/2-.0+dl*i/N, rise*math.sin(math.pi*(i/N))**.75) for i in range(N+1)]; ww=W+.04
    def arch(x0,x1,o,m,idx=None,lo=0.):
        A=[(yy*(1+o/(dl/2)),zz+.045+o) for yy,zz in arc]; A=[(A[0][0],lo)]+A+[(A[-1][0],lo)]; n=len(A); P=[(x,a-DE/2,b) for x in(x0,x1) for a,b in A]; F=[(i,i+1,n+i+1,n+i) for i in range(n-1)]+[tuple(range(n)),tuple(range(n,2*n))]
        o2=new(P,F,m if isinstance(m,list) else [m],idx); o2.parent=E; return o2
    arch(-ww/2,ww/2,0,wd,[1,0,2,0,1,2,0,1,1,1,1])
    if op: arch(-ww/2+.05,ww/2-.05,-.03,dark,None,-.003)
    for g in(-1,1):
        arch(g*.27-.032,g*.27+.032,.012,ir,None,.004); box((g*.27,y-DE/2-.006,.03+HB/2),(.064,.022,HB),ir,.006)
        for z in(.1,.27): box((g*.27,y-DE/2-.02,z),(.024,.014,.024),go,.006)
        for zz in(.075,.31): box((g*(W/2-.045),y-DE/2-.004,zz),(.1,.02,.07),ir,.006)
    if T: # from photos of a banded sea chest and a dower chest: iron along the edges, a round lock plate, feet
        for g in(-1,1): arch(g*ww/2-.022,g*ww/2+.022,.014,ir,None,.004); box((g*(W/2-.004),y-DE/2-.004,.03+HB/2),(.05,.022,HB),ir,.006)
        box((0,y-DE/2-.006,.052),(W,.02,.04),ir,.006); [box((g*(W/2-.05),y-DE/2+.03,.0),(.12,.1,.05),ir,.014) for g in(-1,1)]
        o=lathe([(.115,0),(.115,.02),(.098,.032),(.001,.032)],ir,10,(0,y-DE/2-.004,.03+HB-.06)); o.rotation_euler=(math.pi/2,0,0)
    if T>1: arch(-.036,.036,.016,ir,None,.004) # a third strap over the lid
    if T==3: # crystals grew on it
        cr=[glow('c%d'%i,q,.5) for i,q in enumerate(['#8a5cf0','#a987ff','#6b3fd8','#c9b4ff'])]
        for x,yy,h,r,a1,a2 in((-.41,-.1,.2,.045,.1,-.35),(-.35,-.14,.13,.034,.2,-.1),(-.46,-.05,.12,.03,.1,-.7),(.42,-.1,.17,.042,.1,.4),(.36,-.13,.1,.03,.25,.1),(.47,-.02,.1,.026,0,.8)):
            o=new([(r*math.cos(q/5*math.tau),r*math.sin(q/5*math.tau),z) for z in(-.05,h*.7) for q in range(5)]+[(r*.2,0,h)],[(q,(q+1)%5,5+(q+1)%5,5+q) for q in range(5)]+[(5+q,5+(q+1)%5,10) for q in range(5)],cr,[q%4 for q in range(10)]); o.parent=E; o.location=(x,yy-DE/2,.045+rise*.72); o.rotation_euler=(a1,a2,.4)
    if op: box((0,y-DE/2-.012,.03+HB-.07),(.15,.03,.13),go,.012); box((0,y-DE/2-.03,.03+HB-.075),(.022,.012,.05),dark,0)
    else: box((0,y-DE/2-.02,.03+HB-.055),(.15,.04,.15),go,.014); box((0,y-DE/2-.042,.03+HB-.07),(.022,.012,.05),dark,0); box((0,y-DE/2-.034,.03+HB+.035),(.09,.035,.07),go,.012)
    if op:
        E.rotation_euler=(-math.radians(68),0,0); lit=arg=='lit'; ms=[glow('g%d'%i,c,.35) for i,c in enumerate(['#4fb7f2','#8ed8ff','#2f8fd6','#c9efff'])]
        for i in range(0 if lit else 34):
            r=random.uniform(.045,.07); o=brilliant(r,None,6,ms); x=random.uniform(-.38,.38); o.location=(x,y+random.uniform(-.11,.11),.24+.13*math.cos(x/.4*1.35)+random.uniform(-.03,.02)); o.rotation_euler=(random.uniform(-.9,.9),random.uniform(-.9,.9),random.uniform(0,3))
        l=bpy.data.lights.new('p','POINT'); l.energy=16 if lit else 5; l.color=(1,.72,.25) if lit else (.6,.85,1); l.shadow_soft_size=.1; o=link(bpy.data.objects.new('p',l)); o.location=(0,y,.6)
        if lit: box((0,y,.2),(W-.06,DE-.06,.02),glow('gl','#ffd23f',2.2),0)
        if lit: [box((0,y+g*(DE/2-.047),.19),(W-.08,.012,.3),wd[1],0) for g in(-1,1)]; [box((g*(W/2-.047),y,.19),(.012,DE-.08,.3),wd[1],0) for g in(-1,1)] # no light between the boards
    shoot(st,'sh_chest_'+full,y)
if kind=='ice':
    st=stage(150,160,24,8,True,'#bfe3f2','#d8eef8'); y=-.26; a=.46; h=.5; b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.subdivide_edges(b,edges=b.edges,cuts=3,use_grid_fill=True)
    for v in b.verts: # worn edges, faces not quite flat
        p=v.co*2; n=sum(1 for t in p if abs(t)>.99); k=1-.045*max(0,n-1); v.co=Vector((p.x*a/2*k,p.y*a/2*.86*k,p.z*h/2*k))+Vector([random.uniform(-.011,.011) for _ in range(3)])*(1 if n<3 else .3)
    bmesh.ops.triangulate(b,faces=b.faces); me=bpy.data.meshes.new('ice'); b.to_mesh(me); b.free(); me.materials.append(glass('ice','#c4ecff',1.09,.04)); o=link(bpy.data.objects.new('ice',me)); o.location=(0,y,h/2+.004); o.rotation_euler=(0,0,.42); o.visible_shadow=True
    def flame(s,c,e,yy): # a flat-sided drop with three tongues
        Q=[(0,-.0),(.1,.02),(.145,.1),(.125,.18),(.085,.22),(.07,.29),(.03,.235),(.005,.385),(-.055,.27),(-.075,.3),(-.12,.2),(-.14,.1),(-.1,.02)]; n=len(Q); cx,cz=0,.12; P=[(x*s,0,(z)*s) for x,z in Q]+[(cx,-.055*s,cz*s),(cx,.055*s,cz*s)]; F=[(i,(i+1)%n,n) for i in range(n)]+[((i+1)%n,i,n+1) for i in range(n)]; f=new(P,F,[glow('f'+c,c,e),glow('f2'+c,c,e*.72)],[i%2 for i in range(n)]*2); f.location=(0,yy,.075+(1-s)*.03)
    flame(.94,'#ff7a1a',.75,y); flame(.52,'#ffd23f',.95,y-.075)
    # the pale heart behind the flame, facets of light blue
    q=9; hm=[glow('h%d'%i,c,.42) for i,c in enumerate(['#a9dcf6','#c6ebfd','#93cfee','#dcf4ff'])]; P=[(a*.485*math.cos(k/q*math.tau+.3)*1.0,.0,h*.485*math.sin(k/q*math.tau+.3)) for k in range(q)]; P=[(max(-a*.44,min(a*.44,x*1.25)),0,max(-h*.44,min(h*.44,z*1.25))) for x,_,z in P]+[(.03,.0,-.02)]; new(P,[(k,(k+1)%q,q) for k in range(q)],hm,[random.randrange(4) for _ in range(q)],(0,y+.13,h/2+.004)).rotation_euler=(0,0,.42)
    bpy.context.scene.cycles.transmission_bounces=10; shoot(st,'sh_ice',y,1.05,22)
if kind=='can':
    st=stage(120,190,24,8); y=-.25; r=.148; body=mat('b','#ffc928',.3,metal=.35); si=mat('s','#d5dbe0',.28,metal=.85); ink=mat('k','#14302a',.5); N=10
    lathe([(r*.8,0),(r*.98,.035)],si,N,(0,y,0),0); lathe([(r*.98,.035),(r,.05),(r,.56),(r*.99,.575)],body,N,(0,y,0),0); lathe([(r*1.004,.075),(r*1.004,.105)],ink,N,(0,y,0),0); lathe([(r*1.004,.515),(r*1.004,.535)],ink,N,(0,y,0),0); lathe([(r*.99,.575),(r*.8,.64),(r*.83,.65),(r*.83,.665),(r*.77,.665),(r*.75,.652)],si,N,(0,y,0),0)
    t=box((.0,y-.02,.672),(.05,.11,.012),si,.006)
    B=[(.02,.17),(-.075,-.02),(-.012,-.02),(-.03,-.17),(.075,.035),(.008,.035)]; s=1.12; f=r*math.cos(math.pi/N); P=[]
    def front(x): # lies on the faces of the can
        a=math.asin(max(-1,min(1,x/r))); k=(a+math.pi/N)//(2*math.pi/N); c=k*2*math.pi/N; return -(f-x*math.sin(c))/math.cos(c)
    b=bmesh.new(); V=[b.verts.new((x*s,0,z*s)) for x,z in B]; [b.faces.new([V[k] for k in t]) for t in((0,1,2),(0,2,5),(2,4,5),(2,3,4))]
    for x in(-1,1): bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(x*r*math.sin(math.pi/N),0,0),plane_no=(1,0,0)) # cut where the can turns to its next side
    for v in b.verts: v.co.y=front(v.co.x)-.004
    me=bpy.data.meshes.new('bolt'); b.to_mesh(me); b.free(); me.materials.append(ink); link(bpy.data.objects.new('bolt',me)).location=(0,y,.31); shoot(st,'sh_can',y,1.05,22)
if kind=='box':
    i=int(arg); st=stage(170,160,24,8); y=-.255; c=['#c99a63','#c08f58','#d0a26d'][i]; m=mat('c',c,.85); m2=mat('c2','#b58650',.85); tp=mat('t',['#ffc928','#e8dcc0','#8fcdb9'][i],.5); W,DE,H=[(.6,.4,.44),(.54,.4,.5),(.62,.4,.38)][i]; a=[-.1,.09,-.06][i]
    E=bpy.data.objects.new('e',None); link(E); E.location=(0,y,0); E.rotation_euler=(0,0,a); box((0,0,H/2),(W,DE,H),m,.012,E)
    for g in(-1,1): box((0,g*DE*.25,H+.004),(W-.006,DE/2-.008,.01),m2,.003,E)
    box((0,0,H+.011),(.085,DE+.012,.006),tp,0,E); box((0,-DE/2-.004,H-.05),(.085,.006,.11),tp,0,E); shoot(st,'sh_box_'+arg,y)
if kind=='gem':
    st=stage(200,190,24,0,False); [setattr(o,'hide_render',True) for o in bpy.data.objects]; ms=[mat('g%d'%i,c,.12) for i,c in enumerate(['#4fb7f2','#74caf8','#2f8fd6','#a9e1ff','#3aa3e6','#d8f4ff'])]; o=brilliant(.45,None,8,ms); o.location=(0,-.26,.45); o.rotation_euler=(math.radians(5),math.radians(-8),.2); shoot(st,'sh_gem',-.26,1.15,30)
