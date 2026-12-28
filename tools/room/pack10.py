# the wide room (Home, warm-up, workout, rest, stretches on their side), 480 × 360 units at 2.6, in every colour of the wall, and the stool with the mat
# under it: what differs between the two renders, with soft edges, laid over the room:  python3 pack10.py
from PIL import Image, ImageChops, ImageFilter
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; O=os.path.dirname(os.path.abspath(__file__))+'/../../room/'; t=0
def put(i,n,q):
    global t; i.save(O+n,quality=q,method=6); t+=os.path.getsize(O+n); print(n,os.path.getsize(O+n)//1024,'KB')
for n in 'dn':
    for w in ('','_w','_b','_p','_g','_c'):
        if os.path.exists(R+f's_wide_{n}{w}.png'): put(Image.open(R+f's_wide_{n}{w}.png').convert('RGB'),f'wide_{n}{w}.webp',84)
    if not os.path.exists(R+f's_widesit_{n}.png'): continue
    a,b=(Image.open(R+f's_{k}_{n}.png').convert('RGB') for k in('wide','widesit')); d=ImageChops.difference(a.filter(ImageFilter.GaussianBlur(3)),b.filter(ImageFilter.GaussianBlur(3))).convert('L').point(lambda v:255 if v>7 else 0)
    m=d.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5)); W,H=m.size; k=W/480; clear=Image.new('L',(W,H),0); clear.paste(255,(int(130*k),int(225*k),int(400*k),H)); m=ImageChops.multiply(m,clear.filter(ImageFilter.GaussianBlur(3))); b.putalpha(m); put(b,f'stool_{n}.webp',84)
print(t//1024,'KB')
