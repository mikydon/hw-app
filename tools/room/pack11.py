# Plans: the clip, one twin loop (repeats every 16 units) and the hanger of the calendar:  ROOM_OUT=… python3 pack11.py
from PIL import Image
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def cut(i,k=10): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
for n in 'dn':
    for k,s in(('clip',(396,252)),('ring',(48,108)),('hook',(288,132))):
        i=cut(Image.open(R+f'pl_{k}_{n}.png').convert('RGBA'))
        if k=='ring': i=i.crop((160,0,224,144))
        o=O+f'pl_{k}_{n}.webp'; i.resize(s,Image.LANCZOS).save(o,quality=86,method=6); t+=os.path.getsize(o); print(k,n,os.path.getsize(o))
print(t//1024,'KB')
