# the pictures of part 6 for the app: what stands in the Shop
from PIL import Image, ImageChops
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def cut(i,k=14): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
for n,k in [('chest_shut',2),('chest_open',2),('chest_lit',2),*[(f'chest_{a}{t}',2) for t in(1,2,3) for a in('shut','open','lit')],('ice',2.3),('can',2.3),('box_0',2),('box_1',2),('box_2',2),('gem',2)]: # k = dots of the picture in one unit
    f=R+'sh_'+n+'.png'
    if not os.path.exists(f): print('missing',n); continue
    i=cut(Image.open(f).convert('RGBA')); i=i.resize((round(i.width*k/3),round(i.height*k/3)),Image.LANCZOS); w,h=i.size
    if n!='gem': # the soft shadow on the wall fades out before the edge of the picture
        q=9*k; a=Image.new('L',(w,1)); a.putdata([min(255,round(255*min(x,w-1-x)/q)) for x in range(w)]); b=Image.new('L',(1,h)); b.putdata([min(255,round(255*y/q)) for y in range(h)])
        i.putalpha(ImageChops.multiply(i.getchannel('A'),ImageChops.multiply(a.resize((w,h)),b.resize((w,h)))))
    o=O+'sh_'+n+'.webp'; i.save(o,quality=86,method=6); t+=os.path.getsize(o)
print(t//1024,'KB')
