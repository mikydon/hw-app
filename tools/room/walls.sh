#!/bin/sh
# the other colours of the wall (Settings, "Wall"): the four rooms and the wide one, the painted boards and the shelf's wall again with ROOM_WALL=w wine red,
# b blue, p purple, g grey, c brown, then into room/*_<colour>.webp:  sh walls.sh b p g c
cd "$(dirname "$0")"; PY=${PY:-python3}; O=${ROOM_OUT:-/tmp/room}
for w in "$@"; do export ROOM_WALL=$w
(for k in home rest; do for t in d n; do $PY room2.py $k 2 40 $t; done; done; $PY surf.py wall d; $PY surf.py wall n) > "$O/lg1$w" 2>&1 &
(for k in work profile; do for t in d n; do $PY room2.py $k 2 40 $t; done; done; for t in d n; do $PY room2.py wide 2.6 40 $t; done; $PY surf.py shelf d; $PY surf.py shelf n) > "$O/lg2$w" 2>&1 &
wait; grep -h Error "$O/lg1$w" "$O/lg2$w"
$PY - <<'P'
from PIL import Image
import os
R=os.environ.get('ROOM_OUT','/tmp/room')+'/r/'; w=os.environ['ROOM_WALL']; t=0
for a,b,q in [(f's_{k}_{n}_{w}',f'{k}_{n}_{w}',84 if k=='profile' else 86) for k in('home','work','rest','profile','wide') for n in 'dn']+[(f'surf_wall_{n}_{w}',)*2+(70,) for n in 'dn']+[(f'shelf3_{n}_{w}',)*2+(80,) for n in 'dn']:
    o=f'../../room/{b}.webp'; Image.open(R+a+'.png').convert('RGB').save(o,quality=q,method=6); t+=os.path.getsize(o)
print(w,t//1024,'KB')
P
done
