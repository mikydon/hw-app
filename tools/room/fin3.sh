# renders every picture: ROOM_OUT = where to (default /tmp/room), PY = a Python with bpy
cd "$(dirname "$0")"; PY=${PY:-python3}; mkdir -p "${ROOM_OUT:-/tmp/room}/r" "${ROOM_OUT:-/tmp/room}/proto/img"; F="[0.05,0.24,0.43,0.62,0.81]"; K="[0.02,0.12,0.22,0.32,0.42,0.52,0.62]"
$PY trail2.py win 1.5 24 "$F" 0.52 ddfff d > lgG 2>&1 & $PY trail2.py win 1.5 24 "$F" 0.52 ddfff n > lgH 2>&1 & wait; python3 winsky.py
(for k in home rest; do $PY room2.py $k 2 40 d; $PY room2.py $k 2 40 n; done; $PY trail2.py week 2 24 "$K" 0.52 rdrdrnr n; $PY trail2.py full 2 24 "$F" 0.52 ddfff d;  $PY trail2.py full 2 24 "$F" 0.52 ddfff n) >> lgG 2>&1 &
($PY trail2.py week 2 24 "$K" 0.52 rdrdrnr d; for k in work profile; do $PY room2.py $k 2 40 d; $PY room2.py $k 2 40 n; done; $PY props2.py hist 24; $PY props2.py hist 24 n) >> lgH 2>&1 &
wait; for k in d n; do $PY way.py $k; $PY trail2.py peak 2 32 "[]" 0.52 x $k; $PY trail2.py trail 2 32 "[]" 0.52 x $k; for s in done now rest; do $PY discs.py $s $k; done; done >> lgG 2>&1
# part 4: table, cork board, fridge door, shelf, cups, medals, pins; pack4.py puts them into room/
for a in "table d" "table n" "cork d" "cork n" "fridge d" "fridge n" "shelf d" "shelf n" "coin x" "pin 0" "pin 1" "pin 2" "pin 3"; do $PY surf.py $a; done >> lgG 2>&1; for i in 0 1 2 3 4 5 6 7 8; do $PY surf.py cup $i; $PY surf.py coin $i; done >> lgH 2>&1; python3 pack4.py
grep -h "Error" lgG lgH; echo done
# part 5: the mirror room, the wall, the kettlebells
for t in d n; do $PY room2.py profile 2 40 $t; $PY surf.py wall $t; done; for i in 0 1 2 3 4 5 6 7 8; do $PY surf.py kb $i; done; python3 pack5.py
