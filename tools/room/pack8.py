# the pictures of part 8 (menu, Settings, windows) for the app
from PIL import Image
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def cut(i,k=14): r,g,b,a=i.split(); a=a.point([0 if v<k else round((v-k)*255/(255-k)) for v in range(256)]); return Image.merge('RGBA',(r,g,b,a))
for c in 'dn':
    i=Image.open(R+f'surf_peg_{c}.png').convert('RGB'); o=O+f'surf_peg_{c}.webp'; i.save(o,quality=72,method=6); t+=os.path.getsize(o); print('peg',c,os.path.getsize(o)//1024)
    i=cut(Image.open(R+f'peg_tools_{c}.png').convert('RGBA')); i=i.resize((744,416),Image.LANCZOS); o=O+f'peg_tools_{c}.webp'; i.save(o,quality=84,method=6); t+=os.path.getsize(o); print('tools',c,os.path.getsize(o)//1024)
print(t//1024,'KB')
