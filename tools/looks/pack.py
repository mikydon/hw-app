# Shop looks: the rendered pictures -> looks/*.webp (what the app loads). Run after frames.py, banners.py, sprites.py
# (Blender as a Python module: pip install bpy, Python 3.13) and paint.py (numpy, Pillow), all with the same LOOKS_OUT:
#   export LOOKS_OUT=/tmp/hw-looks/; python tools/looks/frames.py; python tools/looks/banners.py; ... ; python tools/looks/pack.py
import glob, os
from PIL import Image
O = os.environ.get("LOOKS_OUT", "/tmp/hw-looks/"); A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../looks"); os.makedirs(A, exist_ok=True); tot = 0; strips = {}
for f in sorted(glob.glob(O + "*.png")):
    n = os.path.basename(f)[:-4]
    if n.startswith("s_") and n[-3] == "_": strips.setdefault(n[:-3], []).append(f); continue
    im = Image.open(f); im = im.convert("RGB") if n.startswith("b_") else im.convert("RGBA"); im.save(f"{A}/{n}.webp", quality=76 if n.startswith("b_") else 82, alpha_quality=88, method=6)
for n, fs in strips.items():
    w = Image.open(fs[0]).width; s = Image.new("RGBA", (w * len(fs), w))
    for i, f in enumerate(fs): s.paste(Image.open(f).convert("RGBA"), (i * w, 0))
    s.save(f"{A}/{n}.webp", quality=74, alpha_quality=80, method=6)
for f in sorted(glob.glob(A + "/*.webp")): k = os.path.getsize(f); tot += k; print(os.path.basename(f), k // 1024, "KB", len(strips.get(os.path.basename(f)[:-5], [])) or "")
print("total", tot // 1024, "KB")
