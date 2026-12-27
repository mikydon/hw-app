# the pictures of part 7 (Muscle Deck) for the app
from PIL import Image, ImageChops
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def cut(i,k=14): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
def fade(i,q): # the soft shadow fades out before the edge of the picture
    w,h=i.size; a=Image.new('L',(w,1)); a.putdata([min(255,round(255*min(x,w-1-x)/q)) for x in range(w)]); b=Image.new('L',(1,h)); b.putdata([min(255,round(255*min(y,h-1-y)/q)) for y in range(h)])
    i.putalpha(ImageChops.multiply(i.getchannel('A'),ImageChops.multiply(a.resize((w,h)),b.resize((w,h))))); return i
for c in 'dn': # the cloth of the mat without its edge (the app sews the edge itself, so it fits a mat of any size)
    f=R+'gm_mat_'+c+'.png'
    if os.path.exists(f): i=Image.open(f).convert('RGB'); m=i.width*110//780; i=i.crop((m,m,i.width-m,i.height-m)).resize((840,840),Image.LANCZOS); o=O+'gm_cloth_'+c+'.webp'; i.save(o,quality=80,method=6); t+=os.path.getsize(o); print('cloth',c,os.path.getsize(o)//1024)
for n,k,s in [('plate_0',2,3),('plate_1',2,3),('plate_2',2,3)]+[('pack_%d'%i,2,3) for i in range(4)]+[('bell',2,3)]: # k = dots of the picture in one unit, s = in the render
    f=R+'gm_'+n+'.png'
    if not os.path.exists(f): print('missing',n); continue
    i=cut(Image.open(f).convert('RGBA')); i=i.resize((round(i.width*k/s),round(i.height*k/s)),Image.LANCZOS)
    i=fade(i,7*k)
    o=O+'gm_'+n+'.webp'; i.save(o,quality=84,method=6); t+=os.path.getsize(o); print(n,os.path.getsize(o)//1024)
print(t//1024,'KB')
