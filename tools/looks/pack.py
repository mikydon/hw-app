# Shop looks: the rendered pictures -> looks/*.webp (what the app loads). Run after frames.py, banners.py, sprites.py
# (Blender as a Python module: pip install bpy, Python 3.13) and paint.py (numpy, Pillow), all with the same LOOKS_OUT:
#   export LOOKS_OUT=/tmp/hw-looks/; python tools/looks/frames.py; python tools/looks/banners.py; ... ; python tools/looks/pack.py
import glob, os, re
from PIL import Image
O = os.environ.get("LOOKS_OUT", "/tmp/hw-looks/"); A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../looks"); os.makedirs(A, exist_ok=True); tot = 0
for f in glob.glob(A + "/*.webp"):  # only what was rendered stays (s_wave comes from water.py)
    if not f.endswith("s_wave.webp") and not os.path.exists(O + os.path.basename(f)[:-5] + ".png"): os.remove(f)
for f in sorted(g for g in glob.glob(O + "*.png") if not os.path.basename(g).startswith("raw_")):
    n = os.path.basename(f)[:-4]; im = Image.open(f)
    if re.match(r"f_(sun|gear)[123]$", n): im = im.rotate(90 * int(n[-1]))  # rendered turned under the same light (frames.py, turned)
    im = im.convert("RGB") if n.startswith("b_") else im.convert("RGBA"); im.save(f"{A}/{n}.webp", quality=76 if n.startswith("b_") else 84, alpha_quality=90, method=6)
    k = os.path.getsize(f"{A}/{n}.webp"); tot += k; print(n, k // 1024, "KB")
print("total", tot // 1024, "KB")
