# the scale of Calories → About you and the brass plate of the Showcase
from PIL import Image
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'
def cut(i,k=14): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
for n in('kc_scale_d','kc_scale_n','pf_plate'):
    f=R+n+'.png'
    if not os.path.exists(f): print('missing',n); continue
    i=cut(Image.open(f).convert('RGBA')); i.save(O+n+'.webp',quality=86,method=6); print(n,i.size,os.path.getsize(O+n+'.webp')//1024,'KB')
