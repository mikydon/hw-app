import sys; from bl import *; from mathutils import noise; import bmesh
from bpy_extras.object_utils import world_to_camera_view
which=sys.argv[1]; S=2; smp=int(sys.argv[2]); random.seed(5); NI=len(sys.argv)>3 and sys.argv[3]=='n'
def setup(w,h,tr): reset(int(w*S),int(h*S),smp,tr)
def obj(me,m,loc=(0,0,0),rot=(0,0,0),smooth=False):
    o=link(bpy.data.objects.new('o',me)); o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    for p in me.polygons: p.use_smooth=smooth
    return o
def box(c,s,m,bev=.012,rot=(0,0,0),seg=3):
    me=bpy.data.meshes.new('b'); b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=s,verts=b.verts); b.to_mesh(me); b.free(); o=obj(me,m,c,rot)
    if bev: x=o.modifiers.new('v','BEVEL'); x.width=min(bev,min(s)*.45); x.segments=seg
    return o
def cyl(c,r,h,m,r2=None,seg=20,rot=(0,0,0),smooth=True):
    me=bpy.data.meshes.new('c'); b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h); b.to_mesh(me); b.free(); o=obj(me,m,c,rot)
    if smooth:
        for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ico(c,r,m,sub=1,sc=(1,1,1),smooth=False):
    me=bpy.data.meshes.new('s'); b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=sub,radius=r); b.to_mesh(me); b.free(); o=obj(me,m,c,(0,0,random.random()*6 if not smooth else 0),smooth); o.scale=sc; return o
def poly(P,F,m,loc=(0,0,0),rot=(0,0,0)):
    me=bpy.data.meshes.new('p'); me.from_pydata(P,[],F); return obj(me,m,loc,rot)
def tor(c,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(location=c,rotation=rot,major_radius=R,minor_radius=r,major_segments=24,minor_segments=8); o=bpy.context.object; o.data.materials.append(m); return o
def tree(x,y,z,s,b=None):
    t=[mat('t%d'%i,c,.9) for i,c in enumerate(['#3f8f5b','#4a9d63','#357f52'])]; bk=mat('bark','#8a5d3b'); cyl((x,y,z+.08*s),.06*s,.25*s,bk,seg=7,smooth=False); m=random.choice(t)
    for k in range(3): cyl((x,y,z+(.36+k*.25)*s),(.33-k*.08)*s,.42*s,m,0,7,(0,0,random.random()*6),False)
def island(rx,ry,fl=1):
    g=['#78b862','#82c06a','#6fb05b','#8ac673']; P=[(0,0,0)];F=[];R=16;A=44
    for i in range(1,R+1):
        for k in range(A): a=(k+(i%2)*.5)/A*math.tau; r=i/R; P.append((r*rx*math.cos(a)+random.uniform(-.03,.03),r*ry*math.sin(a)+random.uniform(-.03,.03),-.03*r**6+noise.noise(Vector((r*3*math.cos(a),r*3*math.sin(a),1)))*.05*max(0,r-.45)))
    for k in range(A): F.append((0,1+k,1+(k+1)%A))
    for i in range(R-1):
        for k in range(A):
            a=1+i*A+k; b=1+i*A+(k+1)%A; c=a+A; d=b+A; F+=[(a,c,d),(a,d,b)] if i%2 else [(a,c,b),(b,c,d)]
    n0=1+(R-1)*A; m0=len(P)
    for k in range(A): x,y,z=P[n0+k]; P.append((x*.86,y*.86,-.26+random.uniform(-.05,.03)))
    for k in range(A): a,b,c,d=n0+k,n0+(k+1)%A,m0+k,m0+(k+1)%A; F+=[(a,c,d),(a,d,b)]
    F.append(tuple(m0+k for k in range(A))); me=bpy.data.meshes.new('t'); me.from_pydata(P,[],F)
    for i,c in enumerate(g+['#a9794f','#9a6c45','#b48559']): me.materials.append(mat('g%d'%i,c,.95))
    for p in me.polygons: p.material_index=random.randrange(4) if p.index<A+(R-1)*A*2 else 4+random.randrange(3)
    link(bpy.data.objects.new('t',me))
def cup(x,y,z,m,s,dark): # a trophy, front = -y
    prof=[(.05,0),(.05,.025),(.018,.035),(.013,.1),(.03,.125),(.06,.16),(.074,.235),(.078,.24),(.07,.24),(.05,.16),(0,.14)]; P=[];F=[];N=40
    for r,h in prof:
        for k in range(N): a=k/N*math.tau; P.append((r*s*math.cos(a),r*s*math.sin(a),h*s))
    for i in range(len(prof)-1):
        for k in range(N): a=i*N+k; b=i*N+(k+1)%N; F.append((a,b,b+N,a+N))
    me=bpy.data.meshes.new('cup'); me.from_pydata(P,[],F); obj(me,m,(x,y,z+.05*s),smooth=True); box((x,y,z+.025*s),(.12*s,.12*s,.05*s),dark,.006*s)
    for g in(-1,1): tor((x+g*.083*s,y,z+.245*s),.034*s,.0075*s,m,(math.pi/2,0,0))
def P2(c,p,w,h): q=world_to_camera_view(bpy.context.scene,c,Vector(p)); return [round(q.x*w,1),round((1-q.y)*h,1)]
def room_light():
    if NI: world('#8fa0ff',.22); l=bpy.data.lights.new('p','AREA'); l.energy=55; l.size=.5; l.color=lin('#ffc98a')[:3]; o=link(bpy.data.objects.new('p',l)); o.location=(-1.3,-1.5,1.5); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
    else: world('#ffe9d2',.75); sun((-.7,-1,.8),3.1,'#ffdcae',.03)
wallc='#3f7f78'
if which=='cal':
    setup(390,844,False); bpy.context.scene.view_settings.view_transform='AgX'; bpy.context.scene.view_settings.look='AgX - Punchy'; bpy.context.scene.view_settings.exposure=.55 if not NI else .75; box((0,.1,0),(8,.2,8),mat('w',wallc,.95),0)
    pap=mat('p','#fbf5e6',.85); back=mat('b','#c9a878',.8); wire=mat('wi','#2a2f36',.35,metal=1); W,H=1.74,2.86; top=.98
    box((0,-.012,top-H/2),(W,.012,H),back,.004)
    # the top page: its lower edge stands a little away from the wall
    P=[];F=[];n=40
    for i in range(n+1):
        t=i/n
        for j in range(21): u=j/20; k=t**3*(.03+.13*u**3); P.append(((u-.5)*W,-.03-k,top-t*H+k*.25))
    for i in range(n):
        for j in range(20): a=i*21+j; F.append((a,a+1,a+22,a+21))
    o=poly(P,F,pap); 
    for p in o.data.polygons: p.use_smooth=True
    for k in range(29):
        x=(k-14)*W/29.5
        if abs(x)>.09: tor((x,-.022,top+.005),.03,.0055,wire,(0,math.pi/2,0)); box((x,-.0335,top-.032),(.018,.004,.018),mat('hole','#6b6357'),0)
    cyl((0,-.03,top+.13),.012,.06,wire,rot=(math.pi/2,0,0)); 
    for g in(-1,1): cyl((g*.05,-.03,top+.065),.005,.16,wire,rot=(0,g*-.65,0),seg=8)
    room_light(); c=cam(0,0,(0,0,-.32),4.03); render(D+f'r/bg_cal_{"n" if NI else "d"}.png'); print('PAPER',P2(c,(-W/2,-.03,top),390,844),P2(c,(W/2,-.03,top-H),390,844))
if which=='fridge':
    setup(390,844,False); bpy.context.scene.view_settings.view_transform='AgX'; bpy.context.scene.view_settings.look='AgX - Punchy'; bpy.context.scene.view_settings.exposure=.55 if not NI else .75; mint=mat('mint','#9fd8c4',.28,coat=.6); chrome=mat('ch','#dfe5ea',.18,metal=1); dk=mat('dk','#20403a',.8)
    box((0,.5,0),(8,.2,8),mat('w',wallc,.95),0); box((.1,.3,.2),(2.2,.5,5.6),mint,.1,seg=8); box((.1,.045,1.52),(2.16,.1,1.02),mint,.1,seg=10); box((.1,.045,-.85),(2.16,.1,3.6),mint,.1,seg=10)
    for z,h in((.45,.62),): 
        cyl((-.76,-.11,z),.036,h,chrome); 
        for g in(-1,1): cyl((-.76,-.055,z+g*h*.42),.026,.1,chrome,rot=(math.pi/2,0,0))
    pap=mat('p','#fffaf0',.85); W,H=1.44,2.62; zc=-.62; P=[];F=[];n=30
    for i in range(n+1):
        t=i/n
        for j in range(21): u=j/20; k=.012+t**4*(.05+.05*(1-u)**2); P.append((.12+(u-.5)*W,-.006-k,zc+H/2-t*H))
    for i in range(n):
        for j in range(20): a=i*21+j; F.append((a,a+1,a+22,a+21))
    o=poly(P,F,pap,rot=(0,0,0)); 
    for p in o.data.polygons: p.use_smooth=True
    for x,cc in((-.42,'#e2563c'),(.62,'#ffc928')): cyl((x,-.035,zc+H/2-.075),.055,.03,mat('m'+cc,cc,.35,coat=.4),.05,28,(math.pi/2,0,0))
    room_light(); c=cam(0,0,(0,0,-.32),4.03); render(D+f'r/bg_fridge_{"n" if NI else "d"}.png'); print('PAPER',P2(c,(.12-W/2,-.03,zc+H/2),390,844),P2(c,(.12+W/2,-.03,zc-H/2),390,844))
if which in('shelf','shelf2','cup'):
    setup(390,844,which=='cup'); bpy.context.scene.view_settings.view_transform='AgX'; bpy.context.scene.view_settings.look='AgX - Punchy'; bpy.context.scene.view_settings.exposure=.55 if not NI else .75
    gold=mat('gold','#f2b632',.2,metal=1); sil=mat('sil','#cfd6de',.22,metal=1); bro=mat('bro','#c17a45',.28,metal=1); dark=mat('dark','#23282e',.5); oak=mat('oak','#d3a36c',.5)
    if 1:
        box((0,.1,0),(8,.2,8),mat('w',wallc,.95),0)
        for z in(0,.62): box((0,-.14,z-.02),(3,.28,.04),oak,.006)
        for x,m,s in((-.36,bro,.8),(.37,sil,.9)): cup(x,-.14,0,m,s,dark)
        for i,(w,h,cc) in enumerate([(.05,.3,'#5b7fd6'),(.045,.26,'#efe3cd'),(.06,.32,'#e2563c'),(.04,.28,'#ffd23f'),(.05,.25,'#5f9f4a')]): box((-.42+i*.056,-.12,.62+h/2),(w,.18,h),mat('bk%d'%i,cc,.85),.004)
        cup(.15,-.14,.62,gold,.8,dark); cup(.4,-.14,.62,bro,.75,dark)
        if which=='cup':
            for o in bpy.data.objects:
                if o.type=='MESH': o.is_holdout=True
        if which!='shelf': cup(0,-.14,0,gold,1.15,dark)
        room_light(); c=cam(0,9,(0,0,.12),2.15); render(D+f'r/bg_{which}_{"n" if NI else "d"}.png')
if which=='sign':
    setup(390,740,True); island(1.35,.75); wd=[mat('wd%d'%i,c,.8) for i,c in enumerate(['#c08a55','#b57f4b','#c9945f'])]; po=mat('po','#8a5d3b',.85); cyl((0,.05,1.5),.075,3.1,po,.068,9,smooth=False); cyl((0,.05,3.08),.07,.14,po,0,9,smooth=False); out=[]
    for i in range(4):
        z=2.70-i*.56; g=1 if i%2==0 else -1; L,h=1.62,.44; tip=.2; r=random.uniform(-1.6,1.6); X=[(-L/2,-h/2),(L/2-tip,-h/2),(L/2,0),(L/2-tip,h/2),(-L/2,h/2),(-L/2+.05,.06)]; X=[(x*g,y) for x,y in X]
        if g<0: X=X[::-1]
        n=len(X); P=[(x,-.03,y) for x,y in X]+[(x,.03,y) for x,y in X]; F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(k,k+n,(k+1)%n+n,(k+1)%n) for k in range(n)]
        o=poly(P,F,wd[i%3],(.06*g,-.06,z),(0,math.radians(r),0)); x=o.modifiers.new('v','BEVEL'); x.width=.012; x.segments=2; out.append((z,g,r))
        for q in(-1,1): ico((0,-.1,z+q*.1),.018,mat('nail','#5d6470',.4,metal=1),2)
    for x,y,s in((-1.0,.35,.8),(1.02,.3,.95),(.75,.5,.6)): tree(x,y,0,s)
    for x,y,r in((-.6,-.45,.1),(.5,-.42,.07),(-.85,-.2,.06)): ico((x,y,.03),r,mat('st','#b3bccb'))
    world('#bfe0ff',.75); sun((-.75,-.75,.8),3.4,'#fff1d6',.02); c=cam(0,10,(0,0,1.42),3.95); render(D+'r/sign.png'); json.dump([[*P2(c,(.06*g,-.09,z),390,740),g,r] for z,g,r in out],open(D+'r/sign.json','w')); print(open(D+'r/sign.json').read())
def spruce(x,y,h,w=.25): # a real spruce (photos: Picea abies): branches down to the ground, many layers, 3-4 m = a young one, twice as tall as a person
    t=[mat('t%d'%i,c,.9) for i,c in enumerate(['#3f8f5b','#4a9d63','#357f52','#2f7349'])]; bk=mat('bark','#8a5d3b'); cyl((x,y,h*.07),h*.022,h*.16,bk,seg=7,smooth=False); n=7
    for k in range(n):
        q=k/n; r=h*w*(1-q)**.85+h*.012; d=h*.30*(1-q*.45); z=h*(.07+q*.86); cyl((x,y,z+d/2),r,d,t[(k+int(x*7))%4],0,9,(random.uniform(-.03,.03),random.uniform(-.03,.03),random.random()*6),False)
if which=='fire':
    setup(390,390,True); island(2.02,1.35); bk=mat('bark','#8a5d3b',.9); cut=mat('cut','#e0b98a',.8); st=mat('st','#a9b2c2')
    cyl((-.62,-.05,.195),.24,.39,bk,.21,11,smooth=False); cyl((-.62,-.05,.394),.2,.012,cut,.2,11,smooth=False)
    for k in range(9): a=k/9*math.tau; ico((.58+math.cos(a)*.30,-.12+math.sin(a)*.30,.05),.085,st,1,(1,1.2,.85))
    for k in range(5): a=k/5*math.tau+.3; o=cyl((.58+math.cos(a)*.1,-.12+math.sin(a)*.1,.14),.035,.36,bk,.03,7,smooth=False); o.rotation_euler=(Vector((-math.cos(a),-math.sin(a),1.1))).to_track_quat('Z','Y').to_euler()
    for x,y,h,w in((-1.35,.55,3.75,.21),(-.35,1.0,3.1,.22),(1.42,.62,3.95,.2),(.72,1.05,2.7,.22),(1.72,-.18,.85,.3)): spruce(x,y,h,w)
    world('#ffd9c9',.7); sun((-.75,-.45,.6),2.6,'#ffcf9e',.02); l=bpy.data.lights.new('p','POINT'); l.energy=26; l.color=lin('#ff9a45')[:3]; l.shadow_soft_size=.1; o=link(bpy.data.objects.new('p',l)); o.location=(.58,-.12,.38)
    c=cam(28,16,(0,0,1.62),4.9); render(D+'r/bg_fire.png'); print('POS',P2(c,(-.62,-.05,0),390,390),P2(c,(.58,-.12,.1),390,390))
if which=='flame':
    setup(120,160,True); 
    for r,h,cc,y in((.3,1.05,'#ff6a1f',0),(.2,.72,'#ffa52a',-.2),(.11,.42,'#ffe27a',-.35)):
        P=[(0,y,0)]; F=[]; N=8; R=[(.75,.02),(1,.22),(.82,.48),(.42,.75)]
        for i,(q,z) in enumerate(R):
            for k in range(N): a=(k+i*.5)/N*math.tau; w=1+random.uniform(-.1,.1); P.append((math.cos(a)*r*q*w+(.03 if i==3 else 0),y+math.sin(a)*r*q*w*.5,z*h))
        P.append((.05*h,y,h)); T=len(P)-1
        for k in range(N): F.append((0,1+(k+1)%N,1+k)); F.append((1+(3)*N+k,1+3*N+(k+1)%N,T))
        for i in range(3):
            for k in range(N): a=1+i*N+k; b=1+i*N+(k+1)%N; F+=[(a,b,b+N),(a,b+N,a+N)]
        o=poly(P,F,None); ms=[flat('f%s%d'%(cc,j),x) for j,x in enumerate([cc]+['#%02x%02x%02x'%tuple(min(255,int(int(cc[i:i+2],16)*f+(255-int(cc[i:i+2],16))*(f-1 if f>1 else 0))) for i in(1,3,5)) for f in(.93,1.08)])]
        for m in ms: o.data.materials.append(m)
        for p in o.data.polygons: p.material_index=random.randrange(3)
    c=cam(0,0,(0,0,.52),1.2); render(D+'r/flame.png')
if which=='hist':
    Hh=1500; setup(390,Hh,False); g=['#78b862','#82c06a','#6fb05b','#8ac673']; ph=lambda y:.95*math.sin(y*1.02+.6)
    hz=lambda x,y:noise.noise(Vector((x*.7,y*.7,3)))*.28*min(1,max(0,(abs(x-ph(y))-.35))*1.6)
    nx,ny=30,190; X=lambda i:-3.4+6.8*i/nx; Y=lambda j:-13.5+27*j/ny; P=[(X(i)+random.uniform(-.06,.06),Y(j)+random.uniform(-.05,.05)) for j in range(ny+1) for i in range(nx+1)]; P=[(x,y,hz(x,y)) for x,y in P]; F=[]
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; q=(a,a+1,a+nx+2,a+nx+1); F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)%2 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]
    o=poly(P,F,None); [o.data.materials.append(mat('g%d'%i,c,.95)) for i,c in enumerate(g)]
    for p in o.data.polygons: p.material_index=random.randrange(4)
    P=[];F=[]
    for i in range(500):
        y=-13+26*i/499; x=ph(y); d=.95*1.02*math.cos(y*1.02+.6); L=math.hypot(1,d)
        for s in(-1,0,1): P.append((x+s*.23/L*1,y-s*.23*d/L,.05 if s==0 else .045))
        if i: n=i*3; F+=[(n-3,n-2,n+1,n),(n-2,n-1,n+2,n+1)]
    poly(P,F,mat('tr','#f3dcae',.95)); on=mat('on','#fbf3e2',.6,e=.55 if NI else 0); out=[]
    def glow(x,y):
        if NI: l=bpy.data.lights.new('p','POINT'); l.energy=22; l.color=lin('#ffc27a')[:3]; l.shadow_soft_size=.1; o=link(bpy.data.objects.new('p',l)); o.location=(x-.15,y-.25,.7)
    for k in range(9): y=5.75-k*1.55; x=ph(y); cyl((x,y,.09),.22,.08,on,.205,24); out.append((x,y,.14)); glow(x,y)
    n=0
    while n<95:
        x,y=random.uniform(-3,3),random.uniform(-12,12)
        if abs(x-ph(y))<.62 or any(abs(y-b)<.55 and ((x>a) == (a<0)) and abs(x-a)<2.2 for a,b,_ in out): continue
        tree(x,y,hz(x,y),random.uniform(.55,1.05)); n+=1
    for _ in range(50):
        x,y=random.uniform(-2.6,2.6),random.uniform(-12,12)
        if abs(x-ph(y))>.42: ico((x,y,hz(x,y)+.03),random.uniform(.05,.14),mat('st','#b3bccb',.9),1,(1,1.3,.7))
    (world('#6f86d8',.34),sun((-.75,-.45,.8),1.15,'#a9bcff',.03)) if NI else (world('#bfe0ff',.75),sun((-.75,-.45,.8),3.6,'#fff1d6',.02)); c=cam(0,44,(0,0,0),Hh/109.6); render(D+f'r/s_hist_{"n" if NI else "d"}.png'); json.dump([P2(c,p,390,Hh) for p in out],open(D+'r/hist.json','w')); print(open(D+'r/hist.json').read())
