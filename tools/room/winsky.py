import os
from PIL import Image
import sys
D=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'
for k,a,b in(('d',(142,198,255),(233,245,255)),('n',(20,28,74),(74,84,150))):
    try: i=Image.open(D+f's_win_{k}.png').convert('RGBA')
    except Exception as e: print(e); continue
    g=Image.new('RGBA',(1,i.height)); 
    for y in range(i.height): t=min(1,y/i.height*1.6); g.putpixel((0,y),tuple(round(a[c]+(b[c]-a[c])*t) for c in range(3))+(255,))
    g=g.resize(i.size); 
    if k=='n':
        import random; random.seed(3)
        for _ in range(60): x,y=random.randrange(i.width),random.randrange(int(i.height*.4)); g.putpixel((x,y),(235,240,255,255)); g.putpixel((min(x+1,i.width-1),y),(235,240,255,255))
    g.alpha_composite(i); g.convert('RGB').save(D+f'win_{k}.png')
