# README picture: three moving 3D people (docs/screens/moves.webp). First: T=9000 N=165 IDS=k1,n1,row1 node tools/store/persons.mjs
from PIL import Image, ImageChops, ImageStat, ImageDraw
import glob, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
W, H, GAP, N = 300, 216, 12, 80
def loop(id):
    F = [Image.open(f).convert("RGBA") for f in sorted(glob.glob(f"{R}/store/out/persons/{id}_*.png"), key=lambda f: int(f.rsplit("_", 1)[1][:-4]))]
    s = [f.resize((106, 71)) for f in F]; dif = lambda a, b: sum(ImageStat.Stat(ImageChops.difference(a, b)).mean)
    # the repetition's length: the shift with which the whole film repeats itself
    n = len(F); best = min(range(60, n - 15), key=lambda k: sum(dif(s[i], s[i + k]) for i in range(0, n - k)) / (n - k)); print(id, "loop", best)
    return [F[round(i * best / N) % best] for i in range(N)]
ids = ("k1", "n1", "row1"); L = [loop(i) for i in ids]; out = []
mask = Image.new("L", (W * 3, H * 3), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, W * 3 - 1, H * 3 - 1), 66, fill=255); mask = mask.resize((W, H), Image.LANCZOS)
for k in range(N):
    fr = Image.new("RGBA", (W * 3 + GAP * 2, H), (0, 0, 0, 0))
    for j, l in enumerate(L):
        tile = Image.new("RGBA", (W, H), (17, 19, 24, 255)); m = l[k]; b = m.resize((W - 16, round((W - 16) * m.height / m.width)), Image.LANCZOS); tile.alpha_composite(b, (8, H - b.height - 8)); fr.paste(tile, (j * (W + GAP), 0), mask)
    out.append(fr)
p = f"{R}/docs/screens/moves.webp"; out[0].save(p, save_all=True, append_images=out[1:], duration=73, loop=0, quality=72, method=4); print(os.path.getsize(p) // 1024, "KB"); out[30].save(f"{R}/store/out/moves.png") if os.environ.get("PREVIEW") else None
