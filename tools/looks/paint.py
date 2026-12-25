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
def flame(k):  # a ring of fire: tongues lean and break off outwards
    n=752; y,x=np.mgrid[0:n,0:n]; x=(x-n/2)/n*136; y=-(y-n/2)/n*136; r=np.hypot(x,y); a=np.arctan2(y,x); d=(r-43.5)
    up=.75+.45*np.clip(y/60+.35,0,1); lean=d*.018*np.cos(a); u=(a+lean+.35*(fbm(a/6.2832*14+90,r*.09+k*3,3,14,40)-.5)*np.clip(d/16,0,1))/6.2832+1
    n1=fbm(u*22,d*.075-k*2.3,5,22,10+0); n2=fbm(u*44,d*.16-k*3.1,4,44,30); h=(3+17*n1**1.3*1.55+4*n2)*up; t=d/np.maximum(h,.1)
    heat=np.clip(1.12-t,0,1)*np.clip((d+3.2)/2.6,0,1); heat*=.62+.75*n2; al=np.clip(heat*2.3,0,1)**1.15; save(ramp(np.clip(heat,0,1),[(0,"#c21a04"),(.22,"#ef3a08"),(.45,"#ff7a12"),(.68,"#ffbe3a"),(.9,"#fff0a6"),(1,"#fffbe6")]),"f_flame%d.png"%k,al,(376,376))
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
flame(0); flame(1); galaxy(); aurora()
