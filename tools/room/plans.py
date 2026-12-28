# Plans (2.0.0): what holds the paper on the wall, from photos of real ones, 100 units = 1 in these models, seen from the front:
#   plans.py clip d|n → r/pl_clip_*.png 132 × 84 units  the steel clip of a clipboard: a wide jaw with a turned lip that holds the paper, the spring's barrel,
#                       a narrower lever with a round hole, a nail through it
#   plans.py ring d|n → r/pl_ring_*.png 96 × 36         twin loops of a wire bound calendar, one every 16 units, through square holes near the edge
#   plans.py hook d|n → r/pl_hook_*.png 96 × 44         the hanger in the middle: a wire with an arch, over a nail
import sys; sys.argv=[sys.argv[0]]+(sys.argv[1:]+['d'])[:2]; K,ARG=sys.argv[1],sys.argv[2]
sys.argv=[sys.argv[0],'none',ARG]; exec(open(__file__.replace('plans.py','surf.py')).read().split("if kind in('table'")[0]); kind=K
u=.01
def slab(rows,m,th=.012): # a bent sheet: rows of (half width, y, z) from the bottom up, flat between them
    P=[];F=[]
    for w,y,z in rows: P+=[(-w*u,y*u,z*u),(w*u,y*u,z*u)]
    for i in range(len(rows)-1): a=2*i; F.append((a,a+1,a+3,a+2))
    o=new(P,F,[m]); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; s.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.006; b.segments=1; b.limit_method='ANGLE'; return o
def rod(a,b,r,m,N=8): # a round bar between two points
    a,b=Vector(a),Vector(b); o=lathe([(r,0),(r,(b-a).length)],m,N,a); o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); return o
def wire(P,r,m,N=6):
    c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=1; s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for q,p in zip(s.points,P): q.co=(*p,1)
    o=link(bpy.data.objects.new('w',c)); c.materials.append(m); return o
W,H=dict(clip=(132,84),ring=(96,36),hook=(96,44))[kind]; reset(W*4,H*4,64,True); catcher(box((0,0,-.03),(8,8,.06),mat('w','#c9b48e',.9),0))
G=lambda d,n: n if NI else d
st=mat('st',G('#93a7b1','#8d8f8e'),.42,metal=.12); dk=mat('dk',G('#5d6f79','#55585a'),.5,metal=.1); nail=mat('n','#2c3839',.5,metal=.2); wr=mat('wr',G('#9fb0b8','#9a9a96'),.38,metal=.25); hole=mat('h','#4a3a28',1)
if kind=='clip':
    slab([(52,-37,5),(54,-32,11),(50,-20,13),(44,-8,14)],st); slab([(52,-37,5),(51,-39,8)],dk) # the jaw and its lip
    rod((-.38,-.035,.12),(.38,-.035,.12),.068,dk,10); [rod((s*.38,-.035,.12),(s*.43,-.035,.12),.085,st,10) for s in(-1,1)] # the barrel of the spring, its round ends
    o=slab([(36,-3,18),(35,8,20),(27,20,22),(18,31,23)],st) # the lever, narrower to its end
    lathe([(.062,0),(.062,.012)],dk,12,(0,.17,.215)); lathe([(.046,0),(.046,.016)],mat('in','#2a3331',.9),12,(0,.17,.215)); lathe([(.034,0),(.034,.05),(.022,.062)],nail,8,(0,.185,.22))
if kind=='ring':
    for i in range(-4,5):
        x=i*.16
        box((x,-.085,.001),(.07,.05,.004),hole,0)
        for s in(-1,1): wire([(x+s*.02,-.085+.0,.0)]+[(x+s*.02,math.sin(a)*.085,.01+max(0,math.cos(a)*.085)) for a in [math.radians(d) for d in range(-75,91,15)]],.0105,wr)
if kind=='hook':
    A=[(-.42,-.09,.03),(-.17,-.09,.03)]+[(-.13*math.cos(a),-.05+.15*math.sin(a),.05) for a in [math.radians(d) for d in range(0,181,20)]]+[(.17,-.09,.03),(.42,-.09,.03)]; wire(A,.0125,dk)
    lathe([(.036,0),(.036,.09),(.022,.105)],nail,8,(0,.065,0))
if NI: world('#b9b4c8',.42); sun((-.6,.7,1.1),2.2,'#ffca94',.03)
else: world('#ffe9d2',.95); sun((-.6,.7,1.1),2.5,'#ffe6c4',.03)
l=bpy.data.lights.new('a','AREA'); l.energy=9 if not NI else 7; l.size=1.4; o=link(bpy.data.objects.new('a',l)); o.location=(-.7,.9,1.8); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
cam(0,90,(0,0,0),W*u); o=bpy.context.scene.camera; o.rotation_euler=(0,0,0); o.location=(0,0,20); render(f'{D}r/pl_{kind}_{ARG}.png')
