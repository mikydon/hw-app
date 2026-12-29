# The bathroom scale of Calories → About you (2.0.0), from photos of mechanical ones (Salter Doctor Style, Health o meter 160): a square plate with bowed
# sides on a black foot, a ribbed rubber mat, a big round dial in a chrome ring that reaches over the far edge. The app draws the numbers and the needle.
#   scale.py d|n → r/kc_scale_*.png   360 × 350 units (10 cm = 100), seen from the front at 62°; the dial's middle = (172, 98.5), its face 142 wide × 125 high
import sys; A=(sys.argv+['d'])[1]; sys.argv=[sys.argv[0],'none',A]; exec(open(__file__.replace('scale.py','surf.py')).read().split("if kind in('table'")[0])
u=.01; W,H=360,350; reset(W*3,H*3,40,True); G=lambda d,n: n if NI else d
body=mat('b',G('#37867a','#33666a'),.42,coat=.25); lip=mat('l',G('#4b9a8c','#437c7e'),.42,coat=.25); foot=mat('f','#1b2625',.8); mat0=mat('m',G('#27433e','#20333a'),.9); rib=mat('r',G('#345850','#2b444a'),.85); chrome=mat('c',G('#d5dcda','#a9a6a0'),.28,metal=.75); chr2=mat('c2',G('#8f9b9a','#6c6d6e'),.35,metal=.7); face=mat('fa','#14241f',.6)
DY,R=.95,.90
def outline(X,Y0,Y1,bow=.07,r=.26,n=5): # corners cut round, sides bowed out
    cx,cy=0,(Y0+Y1)/2; Y=(Y1-Y0)/2; P=[]
    for sx,sy,a0 in((1,-1,-90),(1,1,0),(-1,1,90),(-1,-1,180)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n); P.append((sx*(X-r)+r*math.cos(a),cy+sy*(Y-r)+r*math.sin(a)))
        s={(1,-1):1,(-1,1):-1}.get((sx,sy),0) # points on the long side that follows
        nx={(1,-1):[(X+bow*4*t*(1-t),cy-(Y-r)+2*(Y-r)*t) for t in(.25,.5,.75)],(1,1):[],(-1,1):[(-X-bow*4*t*(1-t),cy+(Y-r)-2*(Y-r)*t) for t in(.25,.5,.75)],(-1,-1):[(-(X-r)+2*(X-r)*t,cy-Y-bow*4*t*(1-t)) for t in(.25,.5,.75)]}[(sx,sy)]; P+=nx
    return P
def ring(k,n=40): return [(k*math.cos(i/n*math.tau),DY+k*math.sin(i/n*math.tau)) for i in range(n)]
def loft(L,ms): # L = [(outline, z)], one material for every step and the lid
    n=len(L[0][0]); P=[(x,y,z) for o,z in L for x,y in o]; F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(L)-1) for k in range(n)]+[tuple(range((len(L)-1)*n,len(L)*n))]; return new(P,F,ms,[min(i//n,len(ms)-1) for i in range(len(F)-1)]+[len(ms)-1])
def ins(d): return outline(1.5-d,-1.42+d,1.22-d,r=max(.05,.26-d*.6))
catcher(box((0,0,-.05),(12,12,.1),mat('w','#8a5e3c',.9),0))
loft([(ins(.10),0),(ins(.10),.08)],[foot,foot]); loft([(ring(R),0),(ring(R),.08)],[foot,foot])
loft([(ins(.03),.07),(ins(0),.11),(ins(0),.27),(ins(.05),.33),(ins(.12),.335)],[body,body,lip,lip,lip])
loft([(ring(R+.08),.07),(ring(R+.11),.11),(ring(R+.11),.27),(ring(R+.06),.332),(ring(R-.02),.337)],[body,body,lip,lip,lip])
o=ins(.17); loft([(o,.33),(o,.341)],[mat0,mat0])
def half(y,o): # half width of the mat at a height y
    X=[p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]) for p,q in zip(o,o[1:]+o[:1]) if (p[1]-y)*(q[1]-y)<=0 and p[1]!=q[1]]; return max(X) if X else 0
o2=ins(.2)
for i in range(40):
    y=-1.34+i*.065; h=half(y,o2); g=math.sqrt(max(0,(R+.17)**2-(y-DY)**2)) # the ribs stop at the dial
    if h<=0 or h<=g+.05: continue
    for a,b in(((-h,h),) if g==0 else ((-h,-g),(g,h))): box(((a+b)/2,y,.342),(b-a,.026,.014),rib,.005)
o=lathe([(R+.02,.33),(R+.015,.43),(R-.05,.5),(R-.12,.5),(R-.17,.45),(R-.19,.42)],chrome,48,(0,DY,0)); lathe([(R-.17,.40),(R-.19,.42),(.01,.42)],face,48,(0,DY,0))
if NI: world('#b9b4c8',.42); sun((-.6,.5,1.1),2.2,'#ffca94',.03)
else: world('#ffe9d2',.9); sun((-.6,.5,1.1),2.5,'#ffe6c4',.03)
l=bpy.data.lights.new('a','AREA'); l.energy=G(30,20); l.size=2; q=link(bpy.data.objects.new('a',l)); q.location=(-1.5,1.6,3); q.rotation_euler=(Vector((0,0,0))-q.location).to_track_quat('-Z','Y').to_euler()
cam(0,62,(.08,.2,.2),max(W,H)*u); render(f'{D}r/kc_scale_{A}.png')
