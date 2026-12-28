# What stands in the open fridge (2.0.0, Calories), transparent, with its soft shadow on the glass, 760 units a metre (real sizes):
#   food.py <kind> → r/fd_<kind>.png at 3×, foot = 24 units above the picture's end; food.py shelf → r/fr_shelf.png (780 × 250, repeats sideways)
# From photos: the open Smeg FAB28 (glass shelves with a chrome strip, white walls with vents), IKEA 365+ containers, a Rogue shaker, a gable-top
# carton (70 × 70 mm), Emmentaler, a pulp egg box, a roast chicken, muffins, a sandwich, a chocolate bar, peppers and a banana bunch.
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
elif kind=='apple':
    go(150,130)
    for x,y,r in((-.03,Y+.03,.4),(.035,Y-.02,1.7)):
        o=lathe([(.012,.004),(.024,.0),(.034,.012),(.041,.034),(.042,.05),(.036,.066),(.022,.074),(.008,.068)],mat('a','#c8322c',.4),10,(x,y,0)); tint(o,['#c4302b','#cc382d','#bd2c2a','#cf4530'],.32,.4); o.rotation_euler=(.08,.1,r)
        sweep([(x,y,.066),(x+.003,y,.08),(x+.009,y,.09)],[.0022,.002,.0024],mat('s','#5a3b22',.8),5)
    prism([(0,0),(.012,.008),(.03,.008),(.042,0),(.03,-.009),(.012,-.009)],.0015,mat('l','#5a9a3a',.6),(.04,Y-.022,.08),(.5,-.35,.2)); pic(150,130)
elif kind=='banana':
    go(190,130); ms=['#f3c93a','#f7d44e','#e9bb2c']
    for i in range(4):
        a=[math.radians(200+q*(17-i*.9)) for q in range(9)]; R=.105; w=math.radians(-26+i*17); P=[(-.105+(R*math.cos(t)*1.05+.105)*math.cos(w),Y-(R*math.cos(t)*1.05+.105)*math.sin(w)*1.0,.108+R*math.sin(t)*.98+(3-i)*.007*math.sin(k/8*3.1)) for k,t in enumerate(a)] # one bunch: they fan out from the stem
        o=sweep(P,[.006,.013,.0175,.019,.0195,.019,.0175,.012,.005],mat('b','#f3c93a',.55),5); tint(o,ms,.5)
        sweep([(P[0][0]-.004,Y-.0,P[0][2]+.024),P[0]],[.007,.0062],mat('t','#9c8a2e',.7),5); blob(.0055,mat('e','#4a3520',.8),P[-1])
    blob(.014,mat('k','#6b5a2a',.8),(-.108,Y,.098),(1,1.3,.8)); pic(190,130)
elif kind=='eggs':
    go(200,150); pu=mat('p','#b9a58c',.95); W=.2; box((0,Y,.02),(W,.105,.04),pu,.012); 
    for i in range(4): box((-.075+i*.05,Y-.05,.024),(.036,.012,.04),mat('p2','#c5b299',.95),.006)
    o=box((0,Y+.078,.075),(W,.012,.1),pu,.008); o.rotation_euler=(-.28,0,0)
    for j in range(2):
        for i in range(4): e=lathe([(.004,0),(.014,.004),(.0205,.018),(.0215,.028),(.018,.043),(.009,.053),(.002,.055)],mat('e%d%d'%(i,j),random.choice(['#d99a72','#e2a982','#efd9c4','#dfa27a']),.5),9,(-.075+i*.05,Y+.026-j*.05,.026))
    pic(200,150)
elif kind=='milk':
    go(120,205); w=.07; h=.165; wh=mat('w','#f6f7f4',.45); bl=mat('b','#2f7fc4',.45); y=Y
    box((0,y,h/2),(w,w,h),wh,.003); box((0,y,.05),(w+.0008,w+.0008,.062),bl,0); box((0,y,.095),(w+.0008,w+.0008,.006),mat('g','#7dbf4e',.5),0)
    t=.035; P=[(-w/2,y-w/2,h),(w/2,y-w/2,h),(w/2,y+w/2,h),(-w/2,y+w/2,h),(-w/2,y,h+t),(w/2,y,h+t)]; new(P,[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],[wh]); box((0,y,h+t+.009),(w,.004,.02),wh,0)
    s=lathe([(.013,0),(.013,.013),(.012,.015),(.001,.015)],mat('cap','#2f7fc4',.4),12,(0,y-.024,h+.013)); s.rotation_euler=(math.radians(45),0,0)
    prism([(0,.024)]+[(.011*math.cos(t),.011*math.sin(t)) for t in [math.radians(28-k*29.5) for k in range(9)]],.0012,mat('d2','#ffffff',.4),(0,y-w/2-.0004,.045),(math.radians(90),0,0)); bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type=='MESH' and not o.is_shadow_catcher: o.select_set(True)
    E=bpy.data.objects.new('E',None); link(E); E.location=(0,y,0); bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and not o.is_shadow_catcher: o.parent=E; o.matrix_parent_inverse=E.matrix_world.inverted()
    E.rotation_euler=(0,0,.45); pic(120,205)
elif kind=='yogurt':
    go(170,125)
    for x,y,c in((-.043,Y+.035,'#e0567a'),(.036,Y-.02,'#3f78c0')):
        o=lathe([(.027,0),(.031,.004),(.0365,.07),(.0365,.074)],mat('c'+c,'#f7f7f3',.4),16,(x,y,0)); lathe([(.0327,.018),(.0357,.054)],mat('b'+c,c,.45),16,(x,y,0),.5); lathe([(.041,.074),(.0412,.0765),(.001,.0765)],mat('l'+c,'#d9dfe2',.3,metal=.6),16,(x,y,0)); prism([(-.008,0),(.008,0),(.006,-.014),(-.006,-.014)],.0012,mat('t'+c,'#d9dfe2',.3,metal=.6),(x,y-.039,.0752))
    pic(170,125)
elif kind=='cheese':
    go(180,130); a=[(-.085,.05),(.085,.028),(.085,-.05),(-.02,-.062)]; m=mat('c','#f2cf63',.55); o=prism(a,.078,m,(0,Y,0)); rn=mat('r','#b5803a',.7)
    for x,z,y,r in((-.0,.05,-.0615,.011),(.028,.026,-.058,.014),(.05,.056,-.056,.009),(.07,.02,-.053,.008),(.012,.018,-.06,.007),(-.036,.03,-.035,.012),(-.052,.056,-.012,.010),(-.066,.022,.013,.009),(.035,.078,-.02,.012),(-.01,.078,.012,.009),(.062,.078,-.03,.008)):
        c=blob(r,m,(x,Y+y,z),(1,1,1),2); q=o.modifiers.new('h','BOOLEAN'); q.operation='DIFFERENCE'; q.object=c; q.solver='EXACT'; c.hide_render=True
    box((.0875,Y-.011,.039),(.006,.08,.0785),rn,.001); pic(180,130)
elif kind=='sandwich':
    go(200,135); plate(.105,Y); cr=mat('cr','#a8693a',.8); br=mat('br','#eed7ac',.85); gr=['#6aa83c','#82bd4a','#548f30']; to=mat('to','#d23c2c',.4); ch=mat('ch','#f5c342',.5); ha=mat('ha','#e79a8c',.5)
    for x,y,r in((-.008,Y+.028,.12),(.012,Y-.035,-.1)):
        T=[(-.066,0),(.066,0),(0,.062)]; z=.012; k=lambda s: [(px*s,(py-.02)*s+.02) for px,py in T]
        for s,h,mm in((1.03,.014,cr),(.95,.0148,br),(1.05,.004,None),(.98,.007,to),(1.02,.004,ch),(1.0,.005,ha),(1.05,.004,None),(1.03,.014,cr),(.95,.0148,br)):
            if mm is None:
                o=new([(px+random.uniform(-.004,.004),py+random.uniform(-.004,.004),z+random.uniform(-.001,.006)) for px,py in [(-.072+q*.0144,-.006) for q in range(11)]]+[(px*.8,.05-abs(px)*.4,z+.002) for px in [-.072+q*.0144 for q in range(11)]],[(q,q+1,12+q,11+q) for q in range(10)],[mat('g','#6aa83c',.6)],None,(x,y,0)); o.rotation_euler=(0,0,r); tint(o,gr,.6); z+=.005; continue
            if mm is br: prism([(px,py-.0052) for px,py in k(s)],h,mm,(x,y,z-.0144),(0,0,r)); continue # the crumb: the cut side and the top
            prism(k(s),h,mm,(x,y,z),(0,0,r)); z+=h
    pic(200,135)
elif kind=='chicken':
    go(220,150); plate(.12,Y); sk=['#c47a2c','#d18a38','#b56a22','#dca04c']; o=blob(.062,mat('b','#c47a2c',.4),(0,Y+.005,.06),(1.28,.95,.8),2,.03); tint(o,sk,.32,.5)
    for g in(-1,1):
        o=sweep([(g*.03,Y-.03,.05),(g*.05,Y-.055,.052),(g*.062,Y-.066,.066),(g*.066,Y-.07,.088),(g*.068,Y-.072,.098)],[.026,.029,.02,.0095,.007],mat('l','#c47a2c',.4),8); tint(o,sk,.32,.5); blob(.0085,mat('bo','#f3e6cf',.6),(g*.068,Y-.072,.104),(1.2,1,1))
        o=sweep([(g*.062,Y-.005,.075),(g*.082,Y-.02,.055),(g*.07,Y-.04,.04)],[.013,.015,.009],mat('w','#c47a2c',.4),7); tint(o,sk,.32,.5)
    for i in range(9): x=-.1+i*.025; blob(.013,mat('s%d'%i,random.choice(['#6aa83c','#548f30','#82bd4a']),.6),(x,Y-.085+abs(x)*.35,.022),(1.4,1,.6),1,.2)
    for x in(-.075,.08): o=lathe([(.001,0),(.017,0),(.019,.003),(.017,.006),(.001,.006)],mat('le','#f2d13c',.45),12,(x,Y-.062,.026)); o.rotation_euler=(1.0,0,.3)
    pic(220,150)
elif kind=='fish':
    go(210,115); plate(.115,Y); sa=mat('sa','#f0824e',.45,coat=.3); A=[(-.085,.0),(-.075,.03),(-.02,.04),(.05,.032),(.088,.008),(.085,-.018),(.03,-.036),(-.045,-.034),(-.08,-.02)]
    n=len(A); P=[(x,y,.014) for x,y in A]+[(x*.97,y*.95,.032) for x,y in A]+[(x*.82,y*.6,.041) for x,y in A]; F=[tuple(range(n))[::-1],tuple(range(2*n,3*n))]+[(r*n+i,r*n+(i+1)%n,(r+1)*n+(i+1)%n,(r+1)*n+i) for r in(0,1) for i in range(n)]; o=new(P,F,[sa],None,(0,Y,0)); tint(o,['#ee7f4c','#f38d5a','#e8733f'],.42,.4)
    for i in range(5): x=-.055+i*.028; w=mat('w%d'%i,'#fbd9c2',.5); sweep([(x+.012,Y-.0335,.024),(x+.004,Y-.024,.0405),(x-.004,Y-.0,.0425),(x+.006,Y+.022,.041)],[.0016,.002,.002,.0015],w,4)
    for x,y in((-.07,-.062),(-.045,-.07)): o=lathe([(.001,0),(.018,0),(.02,.003),(.018,.006),(.001,.006)],mat('le','#f2d13c',.45),12,(x,Y+y,.03)); o.rotation_euler=(1.15,0,.25)
    for i in range(5): blob(.011,mat('d%d'%i,random.choice(['#6aa83c','#4f8a2e']),.6),(.03+i*.014,Y-.064+i*.006,.022),(1.4,1,.5),1,.25)
    pic(210,115)
elif kind in('salad','soup','pasta'):
    go(200,130); y=Y; R=.092; lathe([(.036,0),(.04,.004),(.07,.03),(R,.066),(R*.975,.066),(.066,.034),(.03,.012),(.001,.012)],mat('bo',{'salad':'#f7f4ec','soup':'#4d86b8','pasta':'#f4c64a'}[kind],.35),18,(0,y,0))
    if kind=='salad':
        for i in range(34):
            a=random.uniform(0,6.28); r=.074*random.random()**.55; o=new([(0,0,0),(.024,.012,.008),(.046,0,.004),(.024,-.013,.009),(.024,0,0)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],[mat('l','#6aa83c',.6)],None,(r*math.cos(a),y+r*math.sin(a),.062+.026*(1-r/.074)+random.uniform(0,.008))); tint(o,['#6aa83c','#82bd4a','#548f30','#9bcf62'],.6); o.rotation_euler=(random.uniform(-.7,.7),random.uniform(-.8,.3),random.uniform(0,6.3))
        for i in range(7): a=i*.9+.4; r=.02+.045*(i%2); blob(.0135,mat('t%d'%i,'#d8402f',.3,coat=.5),(r*math.cos(a),y+r*math.sin(a),.092-r*.25))
        for i in range(5): a=i*1.25; r=.045; o=lathe([(.001,0),(.014,0),(.0155,.002),(.014,.004),(.001,.004)],mat('cu%d'%i,'#d9ecb0',.5),10,(r*math.cos(a),y+r*math.sin(a),.09)); o.rotation_euler=(random.uniform(.4,1),random.uniform(-.4,.4),0)
    elif kind=='soup':
        lathe([(.001,.058),(.0825,.058),(.079,.054)],mat('so','#d9742c',.25,coat=.5),18,(0,y,0))
        for i in range(12): a=i*2.4; r=.068*((i+.5)/12)**.5; blob(.009,mat('v%d'%i,['#e9a13a','#6aa83c','#f3dfae'][i%3],.5),(r*math.cos(a),y+r*math.sin(a),.06),(1.2,1,.6))
    else:
        for i in range(16): a=i*2.4; r=.058*((i+.5)/16)**.5; q=[random.uniform(-1,1) for _ in range(3)]; sweep([(r*math.cos(a)+.032*math.cos(t+q[0])*.9,y+r*math.sin(a)*.9+.03*math.sin(t+q[0]),.064+.02*(1-r/.058)+.008*math.sin(2*t+q[1])) for t in [k*.7 for k in range(9)]],[.0038]*9,mat('n%d'%i,random.choice(['#f3d58a','#ecc873','#f7e0a3']),.5),5)
        o=blob(.034,mat('sa','#c43c26',.35,coat=.4),(0,y,.09),(1.2,1.1,.42),2,.1); tint(o,['#c43c26','#d24a2e','#ac311f'],.35,.4); blob(.01,mat('ba','#4f8a2e',.6),(.004,y-.008,.107),(1.6,1,.4)); blob(.009,mat('bb','#6aa83c',.6),(-.012,y,.106),(1.5,1,.4))
    pic(200,130)
elif kind=='pizza':
    go(230,120); plate(.135,Y,N=24); 
    for g,a0 in((-1,.0),(1,.0)):
        for q in range(2): pass
    N=8; R=.12
    for k in range(N):
        if k==6: continue
        a0,a1=k/N*math.tau+.03,(k+1)/N*math.tau-.03; am=(a0+a1)/2; c=(.004*math.cos(am),Y+.004*math.sin(am),.018); arc=[a0+(a1-a0)*i/3 for i in range(4)]
        prism([(0,0)]+[(R*math.cos(t),R*math.sin(t)) for t in arc],.008,mat('d','#d9a557',.7),c); prism([(.004*math.cos(am),.004*math.sin(am))]+[(R*.86*math.cos(t),R*.86*math.sin(t)) for t in arc],.0035,mat('ch%d'%k,random.choice(['#f4cd62','#f0c04e','#f7d678']),.45),(c[0],c[1],.026))
        sweep([(c[0]+R*.93*math.cos(t),c[1]+R*.93*math.sin(t),.028) for t in arc],[.009,.0105,.0105,.009],mat('cr%d'%k,random.choice(['#c98a42','#d2964e']),.7),7)
        for rr,da in((.052,.0),(.084,-.2),(.088,.2)): lathe([(.001,0),(.0125,0),(.0125,.003),(.001,.0035)],mat('s','#c23a2a',.4),9,(c[0]+rr*math.cos(am+da),c[1]+rr*math.sin(am+da),.0295))
        blob(.007,mat('b','#4f8a2e',.6),(c[0]+.07*math.cos(am),c[1]+.07*math.sin(am),.032),(1.6,1,.35))
    pic(230,120)
elif kind=='cake':
    go(180,130)
    for x,y,c1,c2,c3 in((-.045,Y+.03,'#6b3f26','#5a3018',['#7a4626','#6b3a1e','#8a5230']),(.04,Y-.02,'#d9a066','#e8b7c6',['#f08fae','#f6a6c0','#e87f9f'])):
        N=20; P=[((.024 if h<.01 else .033)*(1+(.05 if k%2 else -.03))*math.cos(k/N*math.tau),(.024 if h<.01 else .033)*(1+(.05 if k%2 else -.03))*math.sin(k/N*math.tau),h) for h in(0,.042) for k in range(N)]; new(P,[(k,(k+1)%N,N+(k+1)%N,N+k) for k in range(N)]+[tuple(range(N,2*N))],[mat('cu',c2,.7)],None,(x,y,0))
        for i,(r,z) in enumerate(((.037,.048),(.029,.061),(.019,.073),(.009,.083))): o=blob(r,mat('i',c3[0],.4),(x,y,z),(1,1,.42 if i<3 else 1),2,.05); tint(o,c3,.6)
        blob(.0085,mat('ch','#c8322c',.3,coat=.5),(x,y,.095))
    pic(180,130)
elif kind=='choc':
    go(170,150); br=['#5d3420','#6b3d26','#50301d']; E=bpy.data.objects.new('E',None); link(E); E.location=(0,Y+.0,.0); p=[]
    o=box((0,0,.075),(.076,.007,.15),mat('b','#5d3420',.35),.001); p.append(o)
    for j in range(6):
        for i in range(3): o=box((-.0245+i*.0245,-.0055,.012+j*.0252),(.0215,.006,.0215),mat('q%d%d'%(i,j),random.choice(br),.3,coat=.3),.0035); p.append(o)
    p.append(box((0,-.001,.036),(.081,.0185,.076),mat('w','#c8322c',.45),.002)); p.append(box((0,-.0012,.036),(.0814,.019,.022),mat('w2','#f3c93a',.45),0)); p.append(box((0,-.001,.0775),(.0805,.0175,.01),mat('fo','#dfe4e6',.25,metal=.8),.002))
    for o in p: o.parent=E
    E.rotation_euler=(-.2,0,.28); pic(170,150)
elif kind=='juice':
    go(170,200); m=clear('g','#f6fbfb',.1); lathe([(.028,0),(.034,.004),(.036,.02),(.036,.1),(.031,.118),(.018,.142),(.0165,.158),(.0165,.166)],m,16,(-.02,Y+.01,0)); lathe([(.026,.004),(.0322,.007),(.0342,.02),(.0342,.1),(.0292,.117),(.02,.133),(.001,.133)],mat('j','#ee8208',.5),16,(-.02,Y+.01,0)); lathe([(.0195,.162),(.0195,.184),(.018,.186),(.001,.186)],mat('c','#f7f7f3',.4),14,(-.02,Y+.01,0)); lathe([(.0366,.045),(.0366,.085)],mat('lb','#fff6dc',.6),16,(-.02,Y+.01,0)); blob(.012,mat('lo','#f28c14',.5),(-.02,Y+.01-.0365,.065),(1,.06,1))
    o=blob(.033,mat('o','#f28c14',.5),(.05,Y-.02,.0325),(1,1,.97),2,.012); tint(o,['#f28c14','#f69a2a','#ea7f0c'],.5); blob(.004,mat('s','#5a7a2a',.7),(.05,Y-.024,.065)); pic(170,200)
elif kind=='shake':
    go(130,205); lathe([(.034,0),(.037,.003),(.0445,.13),(.0445,.142)],clear('g','#dfe8ec',.34),18,(0,Y,0)); lathe([(.032,.004),(.0352,.006),(.0415,.105),(.001,.105)],mat('p','#c9986a',.5),18,(0,Y,0)); lathe([(.0475,.138),(.0482,.142),(.0482,.166),(.046,.17),(.03,.176),(.001,.176)],mat('l','#22272b',.45),18,(0,Y,0))
    lathe([(.0115,0),(.0115,.017),(.001,.017)],mat('l2','#22272b',.45),12,(.02,Y-.014,.172)); box((-.006,Y-.004,.181),(.052,.017,.008),mat('l3','#c8322c',.4),.002); sweep([(-.03,Y+.004,.172),(-.034,Y+.004,.186),(-.022,Y+.004,.197),(-.008,Y+.004,.19),(-.004,Y+.004,.176)],[.0036]*5,mat('l4','#22272b',.45),6)
    for j in range(5): box((-.0,Y-.0385-.0062*(.03+j*.018)/.13*1.08-.0004,.03+j*.018),(.012,.0014,.0016),mat('m','#ffffff',.5),0)
    pic(130,205)
elif kind=='mug':
    go(150,115); w=mat('m','#f7f4ec',.35); lathe([(.026,0),(.036,.004),(.039,.02),(.04,.084),(.0375,.085),(.036,.07),(.001,.07)],w,18,(-.008,Y,0)); lathe([(.001,.076),(.037,.076)],mat('c','#6a4028',.7),18,(-.008,Y,0)); sweep([(.028,Y,.07),(.05,Y,.07),(.062,Y,.055),(.06,Y,.034),(.046,Y,.021),(.028,Y,.018)],[.006,.0062,.0062,.0062,.0062,.006],w,8); lathe([(.0402,.028),(.0406,.05)],mat('st','#2f8f5b',.45),18,(-.008,Y,0)); pic(150,115)
elif kind=='burger':
    go(180,130); plate(.095,Y); bu=['#d0893c','#d9964a','#c67d30']; z=.011
    o=lathe([(.044,z),(.054,z+.005),(.054,z+.014),(.05,z+.018),(.001,z+.018)],mat('b','#d0893c',.55),16,(0,Y,0)); tint(o,bu,.55)
    def frill(z,R,c,h): N=22; o=new([((R*(.72 if q==0 else 1+random.uniform(-.05,.08)))*math.cos(k/N*math.tau),Y+(R*(.72 if q==0 else 1+random.uniform(-.05,.08)))*math.sin(k/N*math.tau),z+(0 if q==0 else random.uniform(-h,h))) for q in(0,1) for k in range(N)],[(k,(k+1)%N,N+(k+1)%N,N+k) for k in range(N)],[mat('f','#6aa83c',.6)]); return tint(o,c,.6)
    frill(z+.021,.058,['#6aa83c','#82bd4a','#548f30'],.005); o=lathe([(.05,z+.02),(.055,z+.026),(.054,z+.036),(.048,z+.041),(.001,z+.041)],mat('m','#5a3018',.7),14,(0,Y,0)); tint(o,['#5a3018','#673a20','#4c2812'],.7)
    o=box((0,Y,z+.0425),(.092,.092,.003),mat('c','#f5b92e',.4),0); o.rotation_euler=(0,0,.62); lathe([(.001,z+.044),(.048,z+.044),(.048,z+.051),(.001,z+.051)],mat('t','#d23c2c',.35),14,(0,Y,0))
    o=lathe([(.052,z+.052),(.0555,z+.059),(.052,z+.074),(.04,z+.088),(.022,z+.096),(.001,z+.098)],mat('b2','#d0893c',.5),16,(0,Y,0)); tint(o,bu,.45,.3)
    for i in range(20): a=i*2.4; r=.043*((i+.5)/20)**.5; blob(.0026,mat('se','#f8ecc9',.6),(r*math.cos(a),Y+r*math.sin(a),z+.0985-r*r*9),(1.5,1,.7))
    pic(180,130)
elif kind=='jar':
    go(130,165); lathe([(.036,0),(.041,.004),(.042,.095),(.036,.108),(.034,.114)],clear('g','#eef8f8',.2),18,(0,Y,0)); lathe([(.034,.004),(.0392,.006),(.0398,.078),(.001,.084)],mat('o','#d9b98a',.8),18,(0,Y,0)); lathe([(.0375,.108),(.0385,.111),(.0385,.128),(.036,.131),(.001,.131)],mat('l','#c9d0d3',.3,metal=.8),18,(0,Y,0))
    for i in range(110): a=random.uniform(3.5,5.95); z=random.uniform(.008,.076); blob(.0052,mat('f%d'%(i%4),['#ecd6ad','#c9a26c','#8a5a34','#f3e4c4'][i%4],.8),(.0385*math.cos(a),Y+.0385*math.sin(a),z),(1,.5,.7),1,0,(random.random(),random.random(),a))
    pic(130,165)
elif kind.startswith('box'):
    v=int(kind[3]); go(230,125); L,Wd,h=.21,.15,.052; y=Y; gl=clear('g','#dff0f0',.2); a=.012
    def ring(z,g): r=.022; X,Q=L/2+g,Wd/2+g; return [(sx*(X-r)+r*math.cos(t),y+sy*(Q-r)+r*math.sin(t),z) for sx,sy,t0 in((1,1,0),(-1,1,1.571),(-1,-1,3.1416),(1,-1,4.712)) for t in(t0,t0+.52,t0+1.05,t0+1.571)]
    def tub(z0,z1,g0,g1,m,cap=True): A=ring(z0,g0)+ring(z1,g1); n=16; return new(A,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+([tuple(range(n))[::-1],tuple(range(n,2*n))] if cap else [tuple(range(n))[::-1]]),[m])
    tub(0,h,-a,0,gl,False); lid=mat('l','#8fa9bd',.4); tub(h,h+.005,.002,.004,lid); tub(h+.005,h+.013,-.002,-.004,mat('l2','#e8eff2',.4)); 
    for g in(-1,1): box((g*.055,y-Wd/2-.004,h-.002),(.044,.007,.024),mat('cl','#e8eff2',.4),.002)
    fill=[(['#f3e6c4','#fbf2da','#e9d8ae'],['#6aa83c','#548f30','#82bd4a'],['#d9742c','#e58a3a']),(['#f3d58a','#ecc873'],['#c43c26','#d24a2e'],['#6aa83c','#548f30']),(['#8a4d2a','#9c5c34','#7a4022'],['#f3e6c4','#fbf2da'],['#d8402f','#6aa83c'])][v]
    for s in range(3):
        base=fill[s][0]; x0=-L/2+.014+(L-.028)*[0,.36,.7][s]; x1=-L/2+.014+(L-.028)*[.36,.7,1][s]; box(((x0+x1)/2,y,.019),(x1-x0,Wd-.032,.03),mat('fb%d'%s,base,.7),.003)
        for i in range(70): o=blob(random.uniform(.0065,.0105),mat('p%d%d'%(s,i%len(fill[s])),fill[s][i%len(fill[s])],.55),(random.uniform(x0+.004,x1-.004),y+(random.uniform(-.055,.05) if i%3 else -.0575),random.uniform(.034,.043) if i%3 else random.uniform(.008,.04)),(1.2,.7 if i%3==0 else 1,.85),1,.12)
    E=bpy.data.objects.new('E',None); link(E); E.location=(0,y,0); bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and not o.is_shadow_catcher: o.parent=E; o.matrix_parent_inverse=E.matrix_world.inverted()
    E.rotation_euler=(0,0,[.12,-.12,.08][v]); pic(230,125)
