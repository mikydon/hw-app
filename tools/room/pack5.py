# the pictures of part 5 for the app: the room with the mirror, the painted wall, the kettlebells of the ranks
from PIL import Image, ImageChops
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def cut(i,k=14): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
for n,q in [(f's_profile_{k}',84) for k in 'dn']+[(f'surf_wall_{k}',70) for k in 'dn']+[(f'kb_{k}',86) for k in range(9)]:
    f=R+n+'.png'
    if not os.path.exists(f): print('missing',n); continue
    i=Image.open(f)
    if n[:2]=='kb': # its soft shadow fades out before the edge of the picture
        i=cut(i.convert('RGBA')).resize((374,418),Image.LANCZOS); w,h=i.size; a=Image.new('L',(w,1)); a.putdata([min(255,round(255*min(x,w-1-x)/36)) for x in range(w)]); b=Image.new('L',(1,h)); b.putdata([min(255,round(255*y/36)) for y in range(h)])
        i.putalpha(ImageChops.multiply(i.getchannel('A'),ImageChops.multiply(a.resize((w,h)),b.resize((w,h)))))
    else: i=i.convert('RGB')
    o=O+n.replace('s_profile','profile')+'.webp'; i.save(o,quality=q,method=6); t+=os.path.getsize(o)
print(t//1024,'KB')
