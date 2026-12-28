# What stands in the open fridge (2.0.0, Calories), transparent, with its soft shadow on the glass, 760 units a metre (real sizes):
#   food.py <kind> → r/fd_<kind>.png at 3×, foot = 24 units above the picture's end; food.py shelf → r/fr_shelf.png (780 × 250, repeats sideways)
# From photos: the open Smeg FAB28 (glass shelves with a chrome strip, white walls with vents), IKEA 365+ containers (lid with four clips).
# (Single foods, a pizza, a chicken…, were here until Dec 28, 2026: in git before that.)
import sys; from bl import *; import bmesh
kind=sys.argv[1]; random.seed(7); U=760.; D0=D+'r/'; PIT=14
exec(open(os.path.dirname(os.path.abspath(__file__))+'/shop.py').read().split('def new(')[1].join(['def new(','']).split('def stage(')[0])
def pic(W,H,y=-.13,sx=0):
    M=max(W,H); world('#eef4f6',.5); sun((-.55,-.9,1.1),1.5,'#fff8ee',.12)
    l=bpy.data.lights.new('a','AREA'); l.energy=.9; l.size=.5; o=link(bpy.data.objects.new('a',l)); o.location=(.3,-.8,.5); o.rotation_euler=(Vector((0,y,.08))-o.location).to_track_quat('-Z','Y').to_euler()
    cam(0,PIT,(0,y,0),M/U); c=bpy.context.scene.camera; c.data.shift_y=(H/2-24)/M; c.data.shift_x=sx/M; render(f'{D0}fd_{kind}.png')
def go(W,H):
    reset(W*3,H*3,24,True); s=box((0,-.25,-.01),(4,1.2,.02),mat('o','#eef5f5',.4),0); s.is_shadow_catcher=True; return W,H
def blob(R,m,c=(0,0,0),sc=(1,1,1),sub=1,j=0,rot=(0,0,0)):
    b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=sub,radius=R); 
    for v in b.verts: v.co*=1+random.uniform(-j,j)
    me=bpy.data.meshes.new('i'); b.to_mesh(me); b.free(); me.materials.append(m); o=link(bpy.data.objects.new('i',me)); o.location=c; o.scale=sc; o.rotation_euler=rot; return o
def tint(o,cols,r=.6,coat=0): # every face its own shade: flat triangles like the rest of the app
    me=o.data; me.materials.clear(); [me.materials.append(mat('t%d'%i,c,r,coat=coat)) for i,c in enumerate(cols)]
    for p in me.polygons: p.material_index=random.randrange(len(cols))
    return o
def sweep(P,R,m,N=6): # a tube through points with its own radius
    V=[];n=len(P)
    for i,(p,r) in enumerate(zip(P,R)):
        t=(Vector(P[min(n-1,i+1)])-Vector(P[max(0,i-1)])).normalized(); a=t.cross(Vector((0,1,0.01))).normalized(); b=t.cross(a)
        V+=[tuple(Vector(p)+(a*math.cos(k/N*math.tau)+b*math.sin(k/N*math.tau))*r) for k in range(N)]
    F=[(i*N+k,i*N+(k+1)%N,(i+1)*N+(k+1)%N,(i+1)*N+k) for i in range(n-1) for k in range(N)]+[tuple(range(N))[::-1],tuple((n-1)*N+k for k in range(N))]; return new(V,F,[m])
def plate(R=.1,y=-.13,c='#fbfaf6',N=20): return lathe([(R*.55,0),(R*.62,.006),(R,.017),(R*.99,.021),(R*.62,.011),(.001,.011)],mat('pl',c,.35),N,(0,y,0))
def prism(poly,h,m,c,rot=(0,0,0)): n=len(poly); o=new([(x,y,0) for x,y in poly]+[(x,y,h) for x,y in poly],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],[m],None,c); o.rotation_euler=rot; return o
def clear(name,c,a=.22,r=.08): # glass and clear plastic: see-through without refraction, so the food in it keeps its shape
    m=mat(name,c,r,coat=.6); b=m.node_tree.nodes['Principled BSDF'].inputs; b['Alpha'].default_value=a; return m
Y=-.13
if kind=='shelf':
    W,H=780,250; reset(W*2,H*2,64,False); wall=mat('w','#eef4f4',.55); z0=-.0
    box((0,.02,0),(6,.04,6),wall,0); L=W/U
    for i in range(-2,3): # the vents of the back wall, a pair on every picture
        for g in(-.2,.2):
            for j in range(3): box((i*L+g,-.002,.17-j*.012),(.13,.006,.004),mat('v','#aebfc4',.6),0)
    gl=mat('g','#d4ebea',.1,coat=.5); box((0,-.18,-.004),(6,.36,.006),gl,0); box((0,-.004,-.004),(6,.012,.02),mat('b','#f8fbfb',.5),.003)
    box((0,-.362,-.006),(6,.012,.026),mat('c','#d5dcdf',.22,metal=.75),.004); box((0,-.369,-.004),(6,.003,.007),mat('c2','#f8fbfb',.4),0)
    world('#eef5f7',.7); sun((-.45,-.7,1.2),1.15,'#fffaf0',.35); cam(0,PIT,(0,-.13,0),max(W,H)/U); c=bpy.context.scene.camera; c.data.shift_y=(H/2-86)/W; render(f'{D0}fr_shelf.png')
elif kind.startswith('box'): # a meal, whatever it was (Michael, Dec 28: one kind of box for all food): milky walls, so nothing wrong can be seen in it; the lid says when: 0 morning, 1 midday, 2 evening
    v=int(kind[3]); go(230,125); L,Wd,h=.21,.15,.052; y=Y; gl=clear('g','#f2f5f1',.86,.45); a=.012; LC=['#f0b02c','#4c9a72','#4b83c4'][v]; LD=['#d79a1f','#3f8561','#3f70aa'][v]
    def ring(z,g): r=.022; X,Q=L/2+g,Wd/2+g; return [(sx*(X-r)+r*math.cos(t),y+sy*(Q-r)+r*math.sin(t),z) for sx,sy,t0 in((1,1,0),(-1,1,1.571),(-1,-1,3.1416),(1,-1,4.712)) for t in(t0,t0+.52,t0+1.05,t0+1.571)]
    def tub(z0,z1,g0,g1,m,cap=True): A=ring(z0,g0)+ring(z1,g1); n=16; return new(A,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+([tuple(range(n))[::-1],tuple(range(n,2*n))] if cap else [tuple(range(n))[::-1]]),[m])
    tub(0,h,-a,0,gl,False); lid=mat('l',LC,.42); tub(h,h+.007,.003,.005,mat('l2',LD,.42)); tub(h+.007,h+.016,-.001,-.004,lid)
    for g in(-1,1): box((g*.066,y-Wd/2-.004,h-.001),(.036,.007,.026),lid,.002)
    tub(.004,.036,-a-.004,-.009,mat('fo','#dcc08c',.8)) # the food behind the milky wall
    f=mat('ic',LD,.6); q=y-Wd/2+.0005 # a fork and a knife on the front
    for x in(-.0215,-.015,-.0085): box((x,q,.0335),(.0034,.004,.015),f,0)
    box((-.015,q,.0252),(.0164,.004,.004),f,0); box((-.015,q,.0155),(.004,.004,.017),f,0); box((.0145,q,.0305),(.0075,.004,.021),f,.001); box((.0125,q,.0135),(.004,.004,.014),f,0)
    E=bpy.data.objects.new('E',None); link(E); E.location=(0,y,0); bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and not o.is_shadow_catcher: o.parent=E; o.matrix_parent_inverse=E.matrix_world.inverted()
    E.rotation_euler=(0,0,[.1,-.1,.07][v]); pic(230,125)
