# things that come with the level: every one is a picture of its own (room2.py home 2 24 d|n with ROOM_ITEM) that lies over the room at the same
# place in every colour of the wall. The shadow catcher leaves pale smears on glass and metal: only the thing itself and dark (shadow) pixels stay.
#   python3 pack13.py   → room/gear_<name>_<d|n>.webp + the boxes for GEAR in src/room.js (units of the 390 × 844 picture)
from PIL import Image, ImageFilter, ImageChops
import os,json,sys
WD=sys.argv[1:]==['wide']; SC=2.6 if WD else 2 # wide = the room on its side: g_w_<name>, room/gearw_<name>, units of the 480 × 360 picture
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; B={}; t=0
for k in ('cactus','rope','ball','radio','roller','gloves','barbell','lights','disco','neon'):
    P={n:R+f"g_{'w_' if WD else ''}{k}_{n}.png" for n in 'dn'}; 
    if not all(map(os.path.exists,P.values())): print('missing',k); continue
    out={}
    for n,f in P.items():
        im=Image.open(f).convert('RGBA'); 
        if im.size!=((1248,936) if WD else (780,1688)): raise SystemExit(f'{f}: {im.size}')
        a=im.getchannel('A'); solid=a.point(lambda v:255 if v>246 else 0).filter(ImageFilter.MaxFilter(3)); dark=im.convert('RGB').convert('L').point(lambda v:255 if v<46 else 0); shadow=ImageChops.multiply(a.point(lambda v:max(0,int((v-10)*.68))),dark)
        al=Image.composite(a,shadow,solid); rgb=Image.composite(im.convert('RGB'),Image.new('RGB',im.size,'#0a1512'),solid); rgb.putalpha(al); out[n]=rgb
    boxes=[out[n].getchannel('A').point(lambda v:255 if v>6 else 0).getbbox() for n in 'dn']; b=(min(x[0] for x in boxes),min(x[1] for x in boxes),max(x[2] for x in boxes),max(x[3] for x in boxes))
    for n in 'dn': g=O+f"gear{'w' if WD else ''}_{k}_{n}.webp"; out[n].crop(b).save(g,quality=86,method=6); t+=os.path.getsize(g)
    B[k]=[round(v/SC,2) for v in (b[0],b[1],b[2]-b[0],b[3]-b[1])]
print(json.dumps(B)); print(t//1024,'KB')
