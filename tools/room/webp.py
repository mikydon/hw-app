from PIL import Image
import os
D=os.environ.get('ROOM_OUT','/tmp/room')+'/'; M={'trail_week':'bg_trail_week','trail_full':'bg_trail_full','tile':'bg_tile','fire':'bg_fire','hist':'bg_hist','sign':'sign','flame':'flame'}
for n in('home','work','rest','profile','cal','fridge','shelf','shelf2','cup'):
    for k in 'dn': M[f'{n}_{k}']=f'bg_{n}_{k}'
for n in('home','work','rest','profile','week','full','hist'):
    for k in 'dn': M[f's_{n}_{k}']=f's_{n}_{k}'
# the summary's trail and the stones on it (trail2.py trail, discs.py); the stones are drawn 60 units wide = 180 px
for k in 'dn': M[f'trail_{k}']=f's_trail_{k}'
# the mountain of the levels and the endless trail of the history (way.py)
for k in 'dn': M[f'peak_{k}']=f's_peak_{k}'; M[f'way_{k}']=f'way_{k}'
for n in('done','now','rest'):
    for k in 'dn': M[f'stone_{n}_{k}']=f'stone_{n}_{k}'
t=0
for o,i in M.items():
    p=f'{D}r/{i}.png'
    if not os.path.exists(p): print('MISSING',i); continue
    im=Image.open(p); im=im if im.mode=='RGBA' and im.getextrema()[3][0]<255 else im.convert('RGB'); 
    if o.startswith('stone_'): im=im.resize((180,180),Image.LANCZOS)
    if o in('cal_n','fridge_n'): r,g,b=im.split(); im=Image.merge('RGB',[c.point([min(255,round(v*k)) for v in range(256)]) for c,k in((r,1.32),(g,1.3),(b,1.1))])
    if o in('cal_d','fridge_d'): im=im.point([min(255,round(255*min(1,(v/255)*1.17)**.97)) for v in range(256)]*3)
    q=f'{D}proto/img/{o}.webp'; im.save(q,quality=78 if o.startswith('way_') else 86,method=6); t+=os.path.getsize(q)
print(t)
