# Settings (2.0.0, part 8): a pegboard on the wall and the tools hanging on it, from photos of real ones (hardboard with rows of holes,
# hammer by its head, combination of an adjustable wrench, screwdriver and brush, each on a bent wire hook).
#   peg.py peg d|n    → r/surf_peg_*.png  a repeating tile, 780 × 780 units at 2× (30 × 30 holes)
#   peg.py tools d|n  → r/peg_tools_*.png 372 × 208 units at 3×, with their own shadow, transparent
import sys; sys.argv=[sys.argv[0]]+(sys.argv[1:]+['d'])[:2]; K,ARG=sys.argv[1],sys.argv[2]
sys.argv=[sys.argv[0],'none',ARG]; exec(open(__file__.replace('peg.py','surf.py')).read().split("if kind in('table'")[0]); kind=K
def rot(o,rx=0,ry=0,rz=0): o.rotation_euler=(rx,ry,rz); return o
def poly(Q,z0,z1,m,bev=.01): # a flat shape in the plane of the board, z0…z1 thick
    n=len(Q); P=[(x,y,z0) for x,y in Q]+[(x,y,z1) for x,y in Q]; F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    o=new(P,F,[m]); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=1; b.limit_method='ANGLE'; return o
def turn(prof,m,N,x,y,z): return rot(lathe(prof,m,N,(x,y,z)),-math.pi/2) # a turned piece along y (its start = y)
if kind=='peg':
    reset(780*S,780*S,32,False); L=780/U; m=mat('p','#c9a878' if NI else '#c3b69d',.85); n=30; d=L/n; r=.0155; A=8; P=[]; F=[]
    # one square with a round hole in it, 30 × 30 times (and a border around, so light and shadow have no edge)
    ring=[(r*math.cos((k+.5)/A*math.tau),r*math.sin((k+.5)/A*math.tau)) for k in range(A)]; sq=[(d/2,d/2*math.tan(math.pi/8)),(d/2*math.tan(math.pi/8),d/2),(-d/2*math.tan(math.pi/8),d/2),(-d/2,d/2*math.tan(math.pi/8)),(-d/2,-d/2*math.tan(math.pi/8)),(-d/2*math.tan(math.pi/8),-d/2),(d/2*math.tan(math.pi/8),-d/2),(d/2,-d/2*math.tan(math.pi/8))]; co=[(d/2,d/2),(-d/2,d/2),(-d/2,-d/2),(d/2,-d/2)]
    for j in range(-1,n+1):
        for i in range(-1,n+1):
            cx,cy=-L/2+(i+.5)*d,-L/2+(j+.5)*d; b=len(P)
            P+=[(cx+x,cy+y,0) for x,y in ring]+[(cx+x,cy+y,-.03) for x,y in ring]+[(cx+x,cy+y,0) for x,y in sq]+[(cx+x,cy+y,0) for x,y in co]
            for k in range(A): q=(k+1)%A; F.append((b+k,b+16+k,b+16+q,b+q)); F.append((b+q,b+8+q,b+8+k,b+k))
            F+=[(b+16,b+24,b+17),(b+18,b+25,b+19),(b+20,b+26,b+21),(b+22,b+27,b+23)]
    new(P,F,[m]); box((0,0,-.12),(9,9,.02),mat('h','#4b3a26',1),0)
    light(.72); cam(0,90,(0,0,0),L); o=bpy.context.scene.camera; o.rotation_euler=(0,0,0); o.location=(0,0,20); render(f'{D}r/surf_peg_{ARG}.png')
if kind=='tools':
    W,H=372,208; reset(W*3,H*3,56,True); catcher(box((0,0,-.03),(8,8,.06),mat('w','#c9a878' if NI else '#c3b69d',.85),0))
    wood=mat('wd','#d59a55',.55); st=mat('st','#c9c2b0' if NI else '#b9c3cb',.32,metal=.85); dk=mat('dk','#2c3a38',.55); yl=mat('yl','#ffc928',.45); rd=mat('rd','#d9543a',.5); br=mat('br','#4a3524',.9); wire=mat('wi','#8f9aa2',.35,metal=.8)
    def hook(x,y,l=.13): turn([(.011,0),(.011,.1)],wire,6,x,y-.05,.012); lathe([(.011,0),(.011,l)],wire,6,(x,y,0)); turn([(.011,0),(.011,.05)],wire,6,x,y,l)
    Y=.40 # the row of hooks
    # claw hammer: hangs by its head on two hooks; round face on the left, split claw on the right, a wooden handle that gets wider
    x=-.66; [hook(x+g*.075,Y-.02,.13) for g in(-1,1)]
    h=lathe([(.03,0),(.03,.04),(.04,.06),(.052,.09),(.075,.42),(.076,.62),(.06,.74),(.058,.8),(.04,.815)],wood,8,(x,Y+.06,.12)); rot(h,math.pi/2); h.scale=(1,.72,1)
    c=lathe([(.066,0),(.072,.012),(.072,.05),(.05,.075),(.05,.12)],st,10,(x-.21,Y+.075,.12)); rot(c,0,math.pi/2); poly([(x-.095,Y+.12),(x-.05,Y+.145),(x+.05,Y+.145),(x+.12,Y+.125),(x+.2,Y+.06),(x+.245,Y-.03),(x+.215,Y-.035),(x+.15,Y+.02),(x+.07,Y+.045),(x+.045,Y+.005),(x-.045,Y+.005),(x-.05,Y+.035),(x-.095,Y+.035)],.065,.175,st,.014)
    # adjustable wrench: hangs by the hole at the end of its handle, the jaws down
    x=-.2; hook(x,Y+.06); poly([(x-.045,Y+.1),(x-.02,Y+.125),(x+.02,Y+.125),(x+.045,Y+.1),(x+.05,Y+.03),(x+.036,Y-.1),(x+.042,Y-.4),(x+.075,Y-.47),(x+.12,Y-.53),(x+.115,Y-.63),(x+.06,Y-.72),(x+.02,Y-.7),(x+.045,Y-.6),(x-.03,Y-.565),(x-.075,Y-.49),(x-.042,Y-.4),(x-.036,Y-.1),(x-.05,Y+.03)],.03,.085,st,.012); poly([(x-.085,Y-.52),(x-.04,Y-.575),(x-.012,Y-.61),(x-.05,Y-.715),(x-.095,Y-.68),(x-.115,Y-.6)],.03,.085,st,.012); poly([(x-.018,Y-.12),(x+.018,Y-.12),(x+.02,Y-.38),(x-.02,Y-.38)],.086,.09,dk,0); lathe([(.03,0),(.03,.004)],dk,10,(x,Y+.06,.086)); q=lathe([(.026,0),(.026,.06)],dk,8,(x-.055,Y-.475,.06)); rot(q,0,math.pi/2,.6)
    # screwdriver: in a ring, the handle up; six flat sides, a yellow cap
    x=.22; Y=.27; hook(x-.05,Y-.17,.1); hook(x+.05,Y-.17,.1); g=turn([(.03,0),(.05,.03),(.054,.1),(.045,.2),(.058,.27),(.05,.33)],dk,6,x,Y-.15,.1); turn([(.05,0),(.045,.03),(.02,.045)],yl,6,x,Y+.18,.1); turn([(.036,0),(.036,.03)],yl,6,x,Y-.18,.1); turn([(.014,0),(.016,.02),(.016,.36)],st,8,x,Y-.54,.1); poly([(x-.02,Y-.57),(x+.02,Y-.57),(x+.016,Y-.5),(x-.016,Y-.5)],.094,.106,st,0); poly([(x-.09,Y-.165),(x+.09,Y-.165),(x+.09,Y-.185),(x-.09,Y-.185)],.09,.11,wire,.004)
    # flat brush: hangs by the hole in its handle, bristles down
    x=.62; Y=.4; hook(x,Y+.08); poly([(x-.03,Y+.13),(x,Y+.145),(x+.03,Y+.13),(x+.045,Y+.02),(x+.03,Y-.14),(x+.045,Y-.24),(x+.1,Y-.3),(x-.1,Y-.3),(x-.045,Y-.24),(x-.03,Y-.14),(x-.045,Y+.02)],.03,.1,rd,.018); poly([(x-.12,Y-.29),(x+.12,Y-.29),(x+.12,Y-.42),(x-.12,Y-.42)],.02,.11,st,.008); poly([(x-.112,Y-.41),(x+.112,Y-.41),(x+.125,Y-.66),(x+.07,Y-.69),(x+.02,Y-.665),(x-.05,Y-.7),(x-.125,Y-.665)],.03,.1,br,.012); lathe([(.016,0),(.016,.004)],dk,10,(x,Y+.08,.1))
    if NI: world('#8fa0ff',.35); sun((-.6,.7,1.1),1.7,'#ffca94',.03)
    else: world('#ffe9d2',.8); sun((-.6,.7,1.1),2.4,'#ffe6c4',.03)
    l=bpy.data.lights.new('a','AREA'); l.energy=15 if not NI else 12; l.size=1.6; o=link(bpy.data.objects.new('a',l)); o.location=(-.9,1.1,2.2); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
    cam(0,90,(0,0,0),W/U); o=bpy.context.scene.camera; o.rotation_euler=(0,0,0); o.location=(0,.06,20); render(f'{D}r/peg_tools_{ARG}.png')
