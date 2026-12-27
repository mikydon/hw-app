# the endless trail of the history: way.py d|n → r/way_d.png, 780 × 938 units at 2×. It repeats: the end joins the beginning, so
# the app can lay it under a list of any length. The stones are laid by the app (discs.py); x of the trail = wayX in src/room.js.
import sys; from bl import *; from mathutils import noise; import bmesh
NI=sys.argv[1]=='n'; S=2; W,H=780,938; random.seed(11); U=844/7.7; K=math.sin(math.radians(44)); LY=H/(U*K); w=4*math.pi/LY; reset(W*S,H*S,32,False)
ph=lambda y:.95*math.sin(y*w+.6)
def n2(x,y,f,z): a=y/LY*math.tau; R=LY*f/math.tau; return noise.noise(Vector((x*f+z,math.cos(a)*R,math.sin(a)*R)))
hz=lambda x,y:(n2(x,y,.7,3)*.28+n2(x,y,1.6,9)*.1)*min(1,max(0,abs(x-ph(y))-.35)*1.6)
g=['#78b862','#82c06a','#6fb05b','#8ac673']; nx=44; ny=52; dx=9/nx; dy=LY/ny; J=[[(random.uniform(-.07,.07),random.uniform(-.07,.07)) for i in range(nx+1)] for j in range(ny)]; COL=[random.randrange(4) for _ in range(nx*ny*2)]
P=[];F=[];C=[]; A,B=-ny,2*ny
for j in range(A,B+1):
    for i in range(nx+1): q=J[j%ny][i]; x=-4.5+i*dx+q[0]; y=-LY/2+j*dy+q[1]; P.append((x,y,hz(x,y)))
for j in range(A,B):
    for i in range(nx):
        a=(j-A)*(nx+1)+i; q=(a,a+1,a+nx+2,a+nx+1); F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)%2 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]; k=((j%ny)*nx+i)*2; C+=[COL[k],COL[k+1]]
me=bpy.data.meshes.new('l'); me.from_pydata(P,[],F); [me.materials.append(mat('g%d'%i,c,.95)) for i,c in enumerate(g)]
for p,c in zip(me.polygons,C): p.material_index=c
link(bpy.data.objects.new('l',me)); P=[];F=[]; N=1200
for i in range(N+1):
    y=-1.5*LY+3*LY*i/N; x=ph(y); d=.95*w*math.cos(y*w+.6); L=math.hypot(1,d)
    for s in(-1,0,1): P.append((x+s*.235/L,y-s*.235*d/L,.05 if s==0 else .045))
    if i: n=i*3; F+=[(n-3,n-2,n+1,n),(n-2,n-1,n+2,n+1)]
me=bpy.data.meshes.new('t'); me.from_pydata(P,[],F); me.materials.append(mat('tr','#f3dcae',.95)); link(bpy.data.objects.new('t',me))
tr=[mat('t%d'%i,c,.9) for i,c in enumerate(['#3f8f5b','#4a9d63','#357f52'])]; bark=mat('bark','#8a5d3b'); st=mat('st','#b3bccb',.9)
def cone(x,y,z,r,h,m,rot,seg=7):
    me=bpy.data.meshes.new('c'); b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=0 if m!=bark else r,depth=h); b.to_mesh(me); b.free(); me.materials.append(m)
    for k in(-1,0,1): o=link(bpy.data.objects.new('c',me)); o.location=(x,y+k*LY,z); o.rotation_euler=(0,0,rot)
stones=[LY/2-(i+.5)*LY/8 for i in range(8)]; T=[]; n=0
near=lambda a,b:abs((a-b+LY/2)%LY-LY/2)
while n<46:
    x,y=random.uniform(-4.3,4.3),random.uniform(-LY/2,LY/2)
    if abs(x-ph(y))<.62 or any(math.hypot(x-a,near(y,b))<.5 for a,b in T): continue
    
    # the labels of the workouts stand beside the stones, on the inner side: no tree there, nor just under a stone
    if any((near(y,b)<.62 and (x>ph(b))==(ph(b)<0) and abs(x-ph(b))<2.3) or (abs(x-ph(b))<.75 and -1.25<((y-b+LY/2)%LY-LY/2)<.1) for b in stones): continue
    s=random.uniform(.6,1.05); z=hz(x,y); m=random.choice(tr); cone(x,y,z+.08*s,.06*s,.25*s,bark,0)
    for k in range(3): cone(x,y,z+(.36+k*.25)*s,(.33-k*.08)*s,.42*s,m,random.random()*6)
    T.append((x,y)); n+=1
for _ in range(26):
    x,y=random.uniform(-4.2,4.2),random.uniform(-LY/2,LY/2)
    if abs(x-ph(y))<.42: continue
    me=bpy.data.meshes.new('s'); b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=1,radius=random.uniform(.05,.14)); b.to_mesh(me); b.free(); me.materials.append(st); r=random.random()*6
    for k in(-1,0,1): o=link(bpy.data.objects.new('s',me)); o.location=(x,y+k*LY,hz(x,y)+.03); o.scale=(1,1.3,.7); o.rotation_euler=(0,0,r)
(world('#6f86d8',.34),sun((-.75,-.45,.8),1.15,'#a9bcff',.03)) if NI else (world('#bfe0ff',.75),sun((-.75,-.45,.8),3.6,'#fff1d6',.02))
cam(0,44,(0,0,0),H/U); print('LY',LY,'w',w); render(f'{D}r/way_{"n" if NI else "d"}.png')
