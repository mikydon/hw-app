# the pictures of part 4 for the app: the empty edge of a shadow is cleaned, sizes for a phone at 2–3×
from PIL import Image
import os,sys
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def cut(i,k=14): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
J=[(f'surf_{k}_{n}',None,72) for k in('table','cork','fridge') for n in 'dn']+[(f'shelf3_{n}',None,80) for n in 'dn']+[(f'cup_{k}',(440,420),86) for k in range(9)]+[(f'coin_{k}',(240,240),84) for k in list(range(9))+['x']]+[(f'pin_{k}',(132,132),86) for k in range(4)]
for n,s,q in J:
    f=R+n+'.png'
    if not os.path.exists(f): print('missing',n); continue
    i=Image.open(f); i=cut(i.convert('RGBA')) if s else i.convert('RGB')
    if n.startswith('surf_cork'): # calmer, and always the same light, so papers and words stand out
        from PIL import ImageStat
        m=ImageStat.Stat(i).mean; to=(209,168,122) if n.endswith('d') else (92,66,56)
        i=Image.merge('RGB',[c.point([max(0,min(255,round(w+(v-a)*.5*w/a))) for v in range(256)]) for c,a,w in zip(i.split(),m,to)])
    if s: i=i.resize(s,Image.LANCZOS)
    if n.startswith('cup'): # the soft shadow fades out before the edge of the picture
        from PIL import ImageChops
        w,h=i.size; f=Image.new('L',(w,1)); f.putdata([min(255,round(255*min(x,w-1-x)/40)) for x in range(w)]); g=Image.new('L',(1,h)); g.putdata([min(255,round(255*y/40)) for y in range(h)])
        i.putalpha(ImageChops.multiply(i.getchannel('A'),ImageChops.multiply(f.resize((w,h)),g.resize((w,h)))))
    i.save(O+n+'.webp',quality=q,method=6); t+=os.path.getsize(O+n+'.webp')
print(t//1024,'KB')
