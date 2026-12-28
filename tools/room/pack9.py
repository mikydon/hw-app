# the pictures of the open fridge for the app (Calories): foods and the glass shelf that repeats both ways (780 × 370 units)
from PIL import Image, ImageChops
import os,sys
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0; K=1.7
for f in sorted(os.listdir(R)):
    if not f.startswith('fd_') or not f.endswith('.png'): continue
    i=Image.open(R+f).convert('RGBA'); i=i.resize((round(i.width*K/3),round(i.height*K/3)),Image.LANCZOS); w,h=i.size; r,g,b,a=i.split(); a=a.point([0 if v<8 else round((v-8)*255/247) for v in range(256)])
    q=8*K; m=Image.new('L',(w,1)); m.putdata([min(255,round(255*min(x,w-1-x)/q)) for x in range(w)]); a=ImageChops.multiply(a,m.resize((w,h))) # the shadow fades out before the edge
    i=Image.merge('RGBA',(r,g,b,a)); i.save(O+f[:-4]+'.webp',quality=84,method=6); t+=os.path.getsize(O+f[:-4]+'.webp'); print(f[:-4],round(w/K),round(h/K))
if os.path.exists(R+'fr_shelf.png'):
    i=Image.open(R+'fr_shelf.png').convert('RGB').point(lambda v: min(255,round(v*1.08))); W,H,A=780,370,40; s=i.resize((W,250),Image.LANCZOS); o=Image.new('RGB',(W,H)); top=[s.crop((0,0,W,1)).resize((1,1),Image.BOX).getpixel((0,0)) for _ in(0,)][0]; low=s.crop((0,246,W,250)).resize((1,1),Image.BOX).getpixel((0,0))
    for y in range(A+250,H): k=((y-A-250)/(H-A-250))**.75; o.paste(tuple(round(a+(b-a)*k) for a,b in zip(low,top)),(0,y,W,y+1))
    m=Image.new('L',(1,250)); m.putdata([min(255,round(y*255/10)) for y in range(250)]); o.paste(Image.new('RGB',(W,A+250),top),(0,0)); o.paste(s,(0,A),m.resize((W,250)))
    o.save(O+'fr_shelf.webp',quality=88,method=6); t+=os.path.getsize(O+'fr_shelf.webp'); print('top','#%02x%02x%02x'%top)
print(t//1024,'KB')
