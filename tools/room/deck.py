# Muscle Deck (2.0.0, part 7), 195 units a metre like the shelf and the table; made from photos of the real things:
#   deck.py mat d|n       780 × 780   a card player's mat seen from above: cloth of flat triangles, round corners, a sewn edge (the app cuts it in nine parts)
#   deck.py plate 0|1|2   120 × 120   a competition plate from above (blue 20, yellow 15, red 25 kg): raised rim, steel disc of 46 %, a hole
#   deck.py pack 0…3      150 × 190   a foil pack that stands on the shelf: a pillow with two pressed, ribbed ends (jokers, drills, gear, rare)
#   deck.py bell x        230 × 150   a hex dumbbell: bevelled rubber heads, a chrome handle thicker in the middle
import sys; src=open('shop.py').read(); exec(src[:src.index("if kind=='chest'")])
def above(W): # straight from above, light from the top left like on the table
    cam(0,90,(0,0,0),W/U); o=bpy.context.scene.camera; o.rotation_euler=(0,0,0); o.location=(0,0,20)
if kind=='mat':
    n=arg=='n'; reset(780*2,780*2,48,True); L=780/U; R=L/2-.13; cr=.3; w=box((0,0,-.05),(8,8,.1),mat('w','#765034',.6),0); w.is_shadow_catcher=True
    def rim(r,c,z,N=7): return [(sx*(r-c)+c*math.cos(a),sy*(r-c)+c*math.sin(a),z) for sx,sy,s in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for a in[math.radians(s+90*k/N) for k in range(N+1)]]
    cols=[mat('c%d'%i,c,.95) for i,c in enumerate(['#1c4d42','#1e5145','#1b4a3f','#1f5446','#1a473d'])]; e=mat('e','#15362f',.8); th=mat('t','#7fb59c',.7)
    A,B=rim(R,cr,.0),rim(R,cr,.05); I=rim(R-.105,cr-.08,.062); m=len(A); P=A+B+I; F=[(i,(i+1)%m,m+(i+1)%m,m+i) for i in range(m)]+[(m+i,m+(i+1)%m,2*m+(i+1)%m,2*m+i) for i in range(m)]; new(P,F,[e])
    # the cloth: a net of triangles, its points a little off the grid
    S=R-.1; nx=17; d=2*S/nx; pts={}; P=[];F=[];C=[]
    def inside(x,y): ax,ay=abs(x)-(S-cr+.08),abs(y)-(S-cr+.08); return ax<=0 or ay<=0 or math.hypot(ax,ay)<=cr-.06
    for j in range(nx+1):
        for i in range(nx+1):
            x,y=-S+i*d,-S+j*d; q=0<i<nx and 0<j<nx; x+=random.uniform(-.3,.3)*d*q; y+=random.uniform(-.3,.3)*d*q
            if not inside(x,y): # pull the corner points in on the round edge
                sx,sy=math.copysign(1,x),math.copysign(1,y); c=S-cr+.08; ax,ay=abs(x)-c,abs(y)-c; k=(cr-.06)/math.hypot(ax,ay); x,y=sx*(c+ax*k),sy*(c+ay*k)
            P.append((x,y,.06+(random.uniform(0,.05) if q else 0)))
    for j in range(nx):
        for i in range(nx):
            a=j*(nx+1)+i; q=(a,a+1,a+nx+2,a+nx+1); F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)%2 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]; C+=[random.randrange(5),random.randrange(5)]
    new(P,F,cols,C)
    # the seam: short stitches across the edge
    per=[]; Q=rim(R-.052,cr-.04,.062,24); Q.append(Q[0])
    for a,b in zip(Q,Q[1:]): per.append((Vector(a),Vector(b)))
    st=.062; pos=0
    for a,b in per:
        l=(b-a).length; t=(b-a).normalized() if l else None
        while l and pos<l: c=a+t*pos; o=box(tuple(c),(.018,.078,.016),th,.005); o.rotation_euler=(0,0,math.atan2(t.y,t.x)+.35); pos+=st
        pos-=l
    if n: world('#8fa0ff',.34); sun((-.6,.7,1.1),1.6,'#ffca94',.03)
    else: world('#ffe9d2',.85); sun((-.6,.7,1.1),2.9,'#ffe3bd',.03)
    above(780); render(f'{D0}gm_mat_{arg}.png')
if kind=='plate':
    c=['#1f56a8','#d99a14','#b3241f'][int(arg)]; reset(120*3,120*3,64,True); w=box((0,0,-.05),(6,6,.1),mat('w','#765034',.6),0); w.is_shadow_catcher=True; m=mat('m',c,.45); s=mat('s','#cfd6dc',.32,metal=.85); k=mat('k','#1c2524',.9)
    lathe([(.262,0),(.275,.014),(.275,.062),(.26,.078),(.232,.078),(.222,.062),(.138,.062),(.132,.07),(.0001,.07)],m,22)
    lathe([(.126,.06),(.126,.082),(.118,.088),(.04,.088),(.036,.082),(.0001,.082)],s,20); lathe([(.03,.08),(.03,.0885),(.0001,.0885)],k,12)
    world('#ffe9d2',.75); sun((-.6,.7,1.1),2.2,'#ffe6c4',.03); l=bpy.data.lights.new('a','AREA'); l.energy=20; l.size=1.4; o=link(bpy.data.objects.new('a',l)); o.location=(-.7,1.1,1.9); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
    above(120); render(f'{D0}gm_plate_{arg}.png')
if kind=='pack':
    st=stage(150,190,24,8); c=[('#8a5fd6','#6c43b8'),('#f2b62a','#cf9314'),('#3f8fd8','#2a6cb0'),('#e25a9c','#b93b78')][int(arg)]; W,H,cp=.45,.68,.075; y=-.27
    ms=[mat('a',c[0],.34,metal=.45),mat('b',c[0],.42,metal=.35),mat('c',c[1],.38,metal=.45)]; rb=mat('r',c[1],.3,metal=.6); nx,ny=7,9
    def side(g): # the front (g=-1) and the back of the pillow
        P=[];F=[];C=[]
        for j in range(ny+1):
            for i in range(nx+1):
                u,v=2*i/nx-1,2*j/ny-1; q=0<i<nx and 0<j<ny; b=.085*(1-u**4)*(1-v**6)**.6; x=W/2*u*(1-.035*(1-v*v))+random.uniform(-.014,.014)*q; z=cp+(H-2*cp)*(v+1)/2+random.uniform(-.016,.016)*q; P.append((x,g*(b+random.uniform(-.009,.009)*q),z))
        for j in range(ny):
            for i in range(nx): a=j*(nx+1)+i; q=(a,a+1,a+nx+2,a+nx+1); F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)%2 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]; C+=[random.choice((0,0,1,1,2)) for _ in range(2)]
        return new(P,F,ms,C)
    parts=[side(-1),side(1)]
    for z0,z1,up in((0,cp,0),(H-cp,H,1)): # the pressed ends: fine ribs, a toothed edge
        n=30; P=[];F=[]
        for i in range(n+1):
            x=-W/2+W*i/n; f=(.007 if i%2 else -.007); t=(.012 if i%2 else 0); lo,hi=(z0+(0 if up else t*.4),z1-(t if up else 0)); P+=[(x,f-.004,lo),(x,f-.004,hi)]
        for i in range(n): a=2*i; F.append((a,a+2,a+3,a+1))
        parts.append(new(P,F,[rb]))
    for o in parts: o.location=(0,y,.0); o.rotation_euler=(-.1,0,0)
    shoot(st,f'gm_pack_{arg}',y,1,26)
if kind=='bell':
    st=stage(230,150,26,10); y=-.27; rub=mat('r','#3a4447',.62); rb2=mat('q','#465256',.62); ch=mat('c','#cfd6dc',.24,metal=.92); E=bpy.data.objects.new('e',None); link(E); R=.135; ap=R*math.cos(math.pi/6)
    for g in(-1,1): # heads: six flat sides, both ends bevelled; they lie on a flat side
        o=lathe([(R*.72,0),(R,.045),(R,.15),(R*.8,.185)],rub,6,off=0); o.rotation_euler=(0,g*math.pi/2,0); o.location=(g*.13,0,ap); o.parent=E
    o=lathe([(.031,-.14),(.027,-.115),(.033,-.05),(.0355,0),(.033,.05),(.027,.115),(.031,.14)],ch,12); o.rotation_euler=(0,math.pi/2,0); o.location=(0,0,ap); o.parent=E
    E.location=(0,y,0); E.rotation_euler=(0,0,math.radians(-24)); E.scale=(1.32,1.32,1.32); shoot(st,'gm_bell',y,1,26)
