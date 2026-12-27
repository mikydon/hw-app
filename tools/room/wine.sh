#!/bin/sh
# the wine-red wall (Settings, "Wall"): the four rooms, the painted boards and the shelf's wall again with ROOM_WALL=w, then into room/*_w.webp
cd "$(dirname "$0")"; PY=${PY:-python3}; export ROOM_WALL=w; O=${ROOM_OUT:-/tmp/room}
(for k in home rest; do for t in d n; do $PY room2.py $k 2 40 $t; done; done; $PY surf.py wall d; $PY surf.py wall n) > "$O/lgW1" 2>&1 &
(for k in work profile; do for t in d n; do $PY room2.py $k 2 40 $t; done; done; $PY surf.py shelf d; $PY surf.py shelf n) > "$O/lgW2" 2>&1 &
wait; grep -h Error "$O/lgW1" "$O/lgW2"
$PY - <<'P'
from PIL import Image
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; t=0
for a,b,q in [(f's_{k}_{n}_w',f'{k}_{n}_w',84 if k=='profile' else 86) for k in('home','work','rest','profile') for n in 'dn']+[(f'surf_wall_{n}_w',)*2+(70,) for n in 'dn']+[(f'shelf3_{n}_w',)*2+(80,) for n in 'dn']:
    o=f'../../room/{b}.webp'; Image.open(R+a+'.png').convert('RGB').save(o,quality=q,method=6); t+=os.path.getsize(o)
print(t//1024,'KB')
P
