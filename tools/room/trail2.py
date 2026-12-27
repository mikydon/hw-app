import sys; from bl import *; from mathutils import noise; import bmesh, json
from bpy_extras.object_utils import world_to_camera_view
kind,S=sys.argv[1],float(sys.argv[2]); which={'win':'full','peak':'full','trail':'week'}.get(kind,kind); bare=kind=='trail'; W,H=int((780 if kind=='win' else 390)*S),int(844*S); NI=sys.argv[7]=='n'; random.seed(7)
reset(W,H,int(sys.argv[3]),False); 
sc=bpy.context.scene
full=which=='full'
def path(t): # 0 = the bottom … 1 = the top; swings get narrower on the way up
    a=1.75*(1-t*.62) if full else 1.18
    n=3.4 if full else 2.1
    return (a*math.sin(t*math.pi*n+.5)+(.0 if not full else .15*t), -4.6+t*(9.2 if full else 8.4))
def base(x,y):
    if full: t=(y+4.6)/9.2; h=.35*max(t,0)**1.0*3+3.6*max(t-.25,0)**1.55; h-= (abs(x)*.62)**2*(.15+max(t,0)*1.25)+2.6*max(0,y-4.75)+.9*max(0,t-.6)*max(0,abs(x-.1)-.5)
    else: h=.16*(y+4.6)+.10*max(0,abs(x)-1.5)**2
    return h
PT=[path((-.12+1.12*i/240 if kind=='peak' else i/240 if full else (-.42+1.64*i/240 if bare else -.12+1.34*i/240))) for i in range(241)] # trail: the week without stops (the app lays them, discs.py), going on under the picture
def dist(x,y): return min(math.hypot(x-a,y-b) for a,b in PT)
def hgt(x,y):
    d=dist(x,y); k=min(1,max(0,(d-.22)/.5)); n=noise.noise(Vector((x*.9,y*.9,3)))*.42+noise.noise(Vector((x*2.1,y*2.1,9)))*.17; t=(y+4.6)/9.2
    return base(x,y)+k*n*(1+.9*max(0,t if full else 0))
g=['#78b862','#82c06a','#6fb05b','#8ac673']; rock=['#9aa3b5','#a8b0c0','#8d96a9']; snow=['#f7faff','#eaf1fb']
st=.2; nx=int(13/st); ny=int(15/st); P=[];F=[]
for j in range(ny+1):
    for i in range(nx+1):
        x=-6.5+i*st+random.uniform(-.06,.06); y=-6.5+j*st+random.uniform(-.06,.06); P.append((x,y,hgt(x,y)))
for j in range(ny):
    for i in range(nx):
        a=j*(nx+1)+i; q=(a,a+1,a+nx+2,a+nx+1); F+= [(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)%2 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]
me=bpy.data.meshes.new('land'); me.from_pydata(P,[],F); ms={}
def m(c):
    if c not in ms: ms[c]=len(ms); me.materials.append(mat('l'+c,c,.95))
    return ms[c]
for p in me.polygons:
    z=p.center.z; steep=p.normal.z
    c=random.choice(g)
    if full:
        zn=z+random.uniform(-.25,.25)
        if zn>2.55: c=random.choice(snow) if steep>.45 else random.choice(rock)
        elif zn>1.75 or steep<.42: c=random.choice(rock)
    elif steep<.72: c=random.choice(g[1:3])
    p.material_index=m(c)
link(bpy.data.objects.new('land',me))
# the trail: a ribbon that lies on the land
def rib(w,col,dz):
    P=[];F=[]
    for i,(x,y) in enumerate(PT):
        a=PT[max(0,i-1)]; b=PT[min(240,i+1)]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy); nxx,nyy=-dy/L*w,dx/L*w
        for s in(-1,0,1): px,py=x+nxx*s,y+nyy*s; P.append((px,py,max(hgt(px,py),base(x,y))+dz))
        if i: n=i*3; F+=[(n-3,n-2,n+1,n),(n-2,n-1,n+2,n+1)]
    me=bpy.data.meshes.new('r'); me.from_pydata(P,[],F); me.materials.append(mat('trail'+col,col,.95)); link(bpy.data.objects.new('r',me))
rib(.17 if full else .235,'#f3dcae',.035)
def cone(c,r,h,mt,seg=7,r2=0):
    me=bpy.data.meshes.new('c'); b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r2,depth=h); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('c',me)); o.location=c; o.rotation_euler=(0,0,random.random()*6); me.materials.append(mt); return o
tr=[mat('t%d'%i,c,.9) for i,c in enumerate(['#3f8f5b','#4a9d63','#357f52'])]; bark=mat('bark','#8a5d3b'); stone=mat('stone','#b3bccb',.9)
n=0
while n<(75 if full else 60):
    x,y=random.uniform(-5.5,5.5),random.uniform(-5.8,6); d=dist(x,y); z=hgt(x,y)
    if d<(.42 if full else .62) or (full and z>1.55): continue
    s=random.uniform(.6,1.15)*(.62 if full else .95); mt=random.choice(tr); cone((x,y,z+.08*s),.06*s,.25*s,bark)
    for k in range(3): cone((x,y,z+(.36+k*.25)*s),(.33-k*.08)*s,.42*s,mt)
    n+=1
for _ in range(38):
    x,y=random.uniform(-4.5,4.5),random.uniform(-5.5,6)
    if dist(x,y)<.4: continue
    me=bpy.data.meshes.new('s'); b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=1,radius=random.uniform(.06,.17)); b.to_mesh(me); b.free(); o=link(bpy.data.objects.new('s',me)); o.location=(x,y,hgt(x,y)+.03); o.scale=(1,1.3,.7); o.rotation_euler=(0,0,random.random()*6); me.materials.append(stone)
# stops: done ones are green stones with a flag, the next ones white
LOOK={'skin':'#c9d2e6','wear':'#2f4fd0','shoe':'#ffffff','sole':'#8b97b5','hair':'#2b3350','hotwear':'#2f4fd0'}
stops=json.loads(sys.argv[4]); now=float(sys.argv[5]); out={}
on=mat('on','#fbf3e2',.6,e=.55 if NI else 0); off=mat('off','#ffffff',.7); hot=mat('hot','#ffd23f',.6,e=1.1 if NI else 0); flagm=mat('flag','#ff5d3a',.6,e=.5 if NI else 0)
def ground(t): x,y=path(t); return x,y,base(x,y)+.04
for k,t in enumerate(stops):
    x,y,z=ground(t); ty=sys.argv[6][k]; r=(.13 if full else .21)*(.42 if ty=='r' else 1)
    if NI and ty in 'dn':
        l=bpy.data.lights.new('p','POINT'); l.energy=(9 if full else 26); l.color=lin('#ffc27a')[:3]; l.shadow_soft_size=.1; o=link(bpy.data.objects.new('p',l)); o.location=(x-.15,y-.25,z+.6)
    cone((x,y,z+.03),r,.07 if ty!='r' else .03,{'d':on,'n':hot,'r':off,'f':off}[ty],22,r*.94); out['s%d'%k]=(x,y,z+.07)
x,y,z=ground(now); sz=.62 if full else 1.02
out['foot']=(x,y,z+.07);  out['man']=(x,y,z+.07+1.75*sz)
if full: # a flag on the summit
    x,y=path(1); z=base(x,y); cone((x,y,z+.45),.022,.9,mat('pole','#ffffff'),8,.022); me=bpy.data.meshes.new('fl'); me.from_pydata([(x,y,z+.9),(x+.5,y,z+.74),(x,y,z+.56)],[],[(0,1,2)]); me.materials.append(flagm); link(bpy.data.objects.new('fl',me)); out['top']=(x,y,z+.95)
(world('#6f86d8',.34),sun((-.75,-.45,.8),1.15,'#a9bcff',.03)) if NI else (world('#bfe0ff',.75),sun((-.75,-.45,.8),3.6,'#fff1d6',.02))
if full: c=cam(0,24,(0.0,0,.75),12.4)
else: c=cam(0,44,(0,-1.75,.75),7.7)
# sky
sk=bpy.data.worlds['w']; 
bpy.context.view_layer.update()
res={k:[round(v*q) for v,q in zip((lambda p:(p.x,1-p.y))(world_to_camera_view(sc,c,Vector(p))),(390,844))] for k,p in out.items()}
sc.render.film_transparent=True; render(f'{D}r/s_{kind}_{"n" if NI else "d"}.png')
