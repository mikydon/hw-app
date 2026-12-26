# pictures made of light (fire, a galaxy, northern lights): computed, not modelled
import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(7); import os; O=os.environ.get("LOOKS_OUT","/tmp/hw-looks/")
def vn(x,y,per=None,s=0):
    g=np.random.default_rng(s).random((256,256)); xi,yi=np.floor(x).astype(int),np.floor(y).astype(int); fx,fy=x-xi,y-yi; fx,fy=fx*fx*(3-2*fx),fy*fy*(3-2*fy); m=(lambda v:v%per%256) if per else (lambda v:v%256)
    a,b,c,d=g[m(xi),yi%256],g[m(xi+1),yi%256],g[m(xi),(yi+1)%256],g[m(xi+1),(yi+1)%256]; return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
def fbm(x,y,o=5,per=None,s=0):
    v,a,t=0,.5,0
    for i in range(o): v=v+a*vn(x*2**i,y*2**i,per*2**i if per else None,s+i); t+=a; a*=.5
    return v/t
def ramp(v,st):
    p=[q[0] for q in st]; return np.stack([np.interp(v,p,[int(q[1][1+2*k:3+2*k],16) for q in st]) for k in range(3)],-1)
def save(rgb,name,a=None,size=None):
    im=Image.fromarray(np.uint8(np.clip(rgb,0,255))).convert("RGBA")
    if a is not None: im.putalpha(Image.fromarray(np.uint8(np.clip(a*255,0,255))))
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(O+name)
SEED={0:51,1:26}  # shapes with their light evenly around the photo (found by trying many: `flame_find`)
def flame(k,sd=None,n=752):  # a ring of fire: tongues lean and break off outwards
    find=sd is not None; sd=SEED[k] if sd is None else sd; k=k+sd*2; y,x=np.mgrid[0:n,0:n]; x=(x-n/2)/n*136; y=-(y-n/2)/n*136; r=np.hypot(x,y); a=np.arctan2(y,x); d=(r-43.5)
    up=.88+.2*np.clip(y/60+.35,0,1); lean=d*.018*np.cos(a); u=(a+lean+.35*(fbm(a/6.2832*14+90,r*.09+k*3,3,14,40)-.5)*np.clip(d/16,0,1))/6.2832+1
    n1=fbm(u*22,d*.075-k*2.3,5,22,10+0); n2=fbm(u*44,d*.16-k*3.1,4,44,30); h=(3+17*n1**1.3*1.55+4*n2)*up; t=d/np.maximum(h,.1)
    heat=np.clip(1.12-t,0,1)*np.clip((d+3.2)/2.6,0,1); heat*=.62+.75*n2; al=np.clip(heat*2.3,0,1)**1.15
    if find: e=np.clip(d-6,0,None)*al; q=np.array([(al*x).sum(),(al*y).sum()])/al.sum(); m=[(e*(np.cos(a-c*np.pi/4)>.92)).sum() for c in range(8)]; return np.hypot(*q)+3*np.std(m)/np.mean(m)
    save(ramp(np.clip(heat,0,1),[(0,"#c21a04"),(.22,"#ef3a08"),(.45,"#ff7a12"),(.68,"#ffbe3a"),(.9,"#fff0a6"),(1,"#fffbe6")]),"f_flame%d.png"%(k-sd*2),al,(376,376))
def flame_find(k): print(k,sorted((float(flame(k,s,188)),s) for s in range(60))[:4])
def galaxy():
    W,H=1760,652; y,x=np.mgrid[0:H,0:W]; X=(x-W*.69)/H; Y=(y-H*.47)/H; c,s=np.cos(-.32),np.sin(-.32); X,Y=X*c-Y*s,(X*s+Y*c)/.46; r=np.hypot(X,Y)+1e-4; a=np.arctan2(Y,X)
    n=fbm(X*6+50,Y*6+50,6,None,3); n2=fbm(X*15+50,Y*15+50,5,None,9); ph=2*(a+3.1*np.log(r+.06))+ (n-.5)*2.6; arm=(.5+.5*np.cos(ph))**2.1; disk=np.exp(-r*2.5); core=np.exp(-(r/.12)**1.15)*1.5+np.exp(-r*8)*.55
    dust=(.5+.5*np.cos(ph-.9))**7*np.clip(1.4-r,0,1)*np.clip(r*5,0,1); L=disk*(.16+1.25*arm*(.35+1.1*n2)); im=np.zeros((H,W,3))+np.array([7,5,20])
    neb=fbm(x/W*5,y/H*3,6,None,21); im+=np.clip(neb-.45,0,1)[...,None]*np.array([90,40,150])*1.3+np.clip(fbm(x/W*5+9,y/H*3,6,None,27)-.5,0,1)[...,None]*np.array([30,80,170])*1.3
    im+=(L*(1-.75*dust))[...,None]*np.array([150,170,255])*1.35+(L*np.clip(n2-.5,0,1)*3*arm)[...,None]*np.array([255,90,170])+(core*(1-.35*dust))[...,None]*np.array([255,222,170])
    st=np.zeros((H,W))
    for i in range(1500):
        px,py=rng.integers(3,W-3),rng.integers(3,H-3); st[py,px]=rng.random()**5*2.2+.25
    S=Image.fromarray(np.uint8(np.clip(st,0,1)*255)); g=np.asarray(S.filter(ImageFilter.GaussianBlur(1.1)),float)*3.4+np.asarray(S.filter(ImageFilter.GaussianBlur(4)),float)*4; save(im+g[...,None]*np.array([.95,.97,1]),"b_galaxy.png",None,(880,326))
def aurora():
    W,H=1760,652; y,x=np.mgrid[0:H,0:W]; u,v=x/W,y/H; im=ramp(v,[(0,"#050a22"),(.55,"#0b2440"),(.8,"#123c50"),(1,"#1a4a55")])
    st=np.zeros((H,W))
    for i in range(700): st[rng.integers(0,int(H*.75)),rng.integers(0,W)]=rng.random()**4
    im+=np.asarray(Image.fromarray(np.uint8(st*255)).filter(ImageFilter.GaussianBlur(1.1)),float)[...,None]*4
    for k,(b,am,hh,c1,c2,g) in enumerate(((.56,.13,.5,"#3dffb0","#7a5cff",1.0),(.44,.1,.42,"#48f0ff","#c04cff",.6),(.64,.07,.3,"#8dff9a","#2fd0ff",.6))):
        xx=u*3.2+k*5; base=b+am*np.sin(xx*1.7+k)+.05*np.sin(xx*4.1+k*2); fold=u*46+7*np.sin(xx*1.7+k+.6); ray=.35+.95*fbm(fold,v*.7+k*9,4,None,50+k)**1.6*1.6; t=(base-v)/(hh*(.55+.9*fbm(u*9+k*3,np.zeros_like(u)+k,3,None,70+k)))
        I=np.where(t>0,np.exp(-t*2.6)*np.clip(1-t,0,1)**.6,np.exp(t*34))*ray*g*(.35+.9*fbm(u*3.1+k*7,np.zeros_like(u)+k*3,3,None,90+k)); im+=I[...,None]*ramp(np.clip(t*1.25,0,1),[(0,c1),(.45,c1),(1,c2)])*1.15
    L=Image.new("L",(W,H),0)
    for q,(yb,amp,col) in enumerate(((.8,.16,(12,40,58)),(.88,.1,(7,24,38)))):
        h=yb-amp*(fbm(u[0]*7+q*20,np.zeros(W)+q,6,None,120+q)-.35); m=np.clip((v-h[None])*H/2,0,1)[...,None]; sn=np.clip((.045-(v-h[None]))*30,0,1)[...,None]*(fbm(u*40,v*30,4,None,130+q)>.5)[...,None]*(1-q); im=im*(1-m)+m*(np.array(col)+sn*np.array([90,170,170]))
    h=.945-.05*fbm(u[0]*160,np.zeros(W),2,None,200)-.075*np.abs(((u[0]*75+fbm(u[0]*30,np.zeros(W),2,None,210)*3)%1)-.5)*2; m=np.clip((v-h[None])*H/1.5,0,1)[...,None]; im=im*(1-m)+m*np.array([3,12,20]); save(im,"b_aurora.png",None,(880,326))
def sunset():  # thin clouds lit from below and the sun's path on the water, over the sea made by banners.py (no palms: Michael, Dec 26)
    f=O+"raw_sunset.png"
    if not os.path.exists(f): print("run banners.py sunset first"); return
    im=np.asarray(Image.open(f).convert("RGB"),float); H,W=im.shape[:2]; y,x=np.mgrid[0:H,0:W]; u,v=x/W,y/H; hz=.651; sx=.5925
    d=(hz-v)/hz; n=fbm(u*5+3+v*2,v*26+fbm(u*4,v*3,3,None,8)*3,6,None,41); n2=fbm(u*22+9,v*60,4,None,55); c=np.clip((n+.16*(n2-.5)-.5)*5.2,0,1)*np.clip(d*7-.25,0,1)*np.clip(1.25-d*.5,0,1)*.85
    up=fbm(u*5+3+v*2,(v+.012)*26+fbm(u*4,(v+.012)*3,3,None,8)*3,6,None,41); lit=np.clip((n-up)*9+.5,0,1); near=np.exp(-((u-sx)/.3)**2-(d/.45)**2)
    col=ramp(np.clip(lit*.75+near*.5,0,1),[(0,"#8f3f7d"),(.45,"#e8607a"),(.75,"#ffa070"),(1,"#ffe9a6")]); sky=(v<hz)[...,None]; im=np.where(sky,im*(1-c[...,None])+col*c[...,None],im)
    g=np.exp(-((u-sx)/.24)**2-((v-hz+.05)/.2)**2)*.35*(v<hz); im+=g[...,None]*np.array([255,190,90])
    w=(v-hz)/(1-hz); st=fbm(u*26,np.sqrt(np.clip(w,0,1))*62,4,None,77); p=np.clip((st-.47)*7,0,1)*np.exp(-((u-sx)/(.035+.085*np.clip(w,0,1)))**2)*(v>hz)*np.clip(1.15-w*.55,0,1); im=im*(1-p[...,None])+p[...,None]*np.array([255,222,140]); save(im,"b_sunset.png")
def storm(k):  # a bank of storm clouds along the top edge: soft puffs as a height field, lit from above; k = 1 the front one, 0 the lower one behind it
    W,H=1500,330; y,x=np.mgrid[0:H,0:W].astype(float); r0=np.random.default_rng(40+k); wx=(fbm(x/70,y/70,5,None,300+k)-.5)*54+(fbm(x/19,y/19,3,None,310+k)-.5)*15; wy=(fbm(x/70+40,y/70,5,None,320+k)-.5)*54+(fbm(x/19+40,y/19,3,None,330+k)-.5)*15; X,Y=x+wx,y+wy; z=np.full((H,W),-40.0)
    P=[(i*46-20+r0.random()*26,20+r0.random()*46,62+r0.random()*26) for i in range(35)]+([(i*88+r0.random()*50,92+r0.random()*26,44+r0.random()*20) for i in range(18)] if k else [(c+r0.random()*q*190-95*q,120+r0.random()*62,40+r0.random()*30) for c,q in ((60,.9),(410,1.0),(930,.8),(1390,1.1)) for _ in range(9)])
    for px,py,r in P: d2=((X-px)/1.18)**2+(Y-py)**2; z=np.maximum(z,np.sqrt(np.maximum(r*r-d2,0))*.9+np.where(d2<r*r,0,-(np.sqrt(d2)-r))-(py*.1))
    al=np.clip((z+4+20*(fbm(x/26,y/26,4,None,350+k)-.5))/19,0,1); al=al*al*(3-2*al); g=np.exp(-(np.arange(-10,11)/3.2)**2/2); g/=g.sum(); Z=np.apply_along_axis(lambda q:np.convolve(np.pad(q,10,"edge"),g,"valid"),0,np.apply_along_axis(lambda q:np.convolve(np.pad(q,10,"edge"),g,"valid"),1,z)); gy,gx=np.gradient(Z); n=np.sqrt(gx**2+gy**2+1); L=np.clip((-gx*.22+gy*.8+.5)/n,0,1)
    L=np.clip(L*.95+.25*(fbm(x/40,y/40,5,None,360+k)-.5),0,1)*np.clip(1.15-y/H*.55,0,1); col=ramp(L,[(0,"#2b3558"),(.3,"#52608f"),(.6,"#8c9bc8"),(1,"#d6e0f8")] if k else [(0,"#222b4a"),(.35,"#424f7c"),(.7,"#6b7aa8"),(1,"#a3b1d8")])
    save(col,"s_storm%d.png"%(2-k),al*(1 if k else .92),(900,198))
def storm1(): storm(1)
def storm2(): storm(0)
import sys
for n in (sys.argv[1:] or ["flame0","flame1","galaxy","aurora","sunset","storm1","storm2"]): flame(int(n[-1])) if n.startswith("flame") else globals()[n]()
