# The 3D person of the exercise figures (1.11.0): our own model, sculpted here from simple shapes that melt into each
# other, no foreign files. Needs Python 3.13 with bpy (Blender as a module), numpy, scikit-image.
#   python tools/body3d/build.py   →  src/body3d.js (positions, triangles, bone weights, muscle and colour of every point)
# Axes: x = forward, y = up, z = the person's right. Metres, 1.78 m tall, rest pose: arms 55° away from the body.
import numpy as np, sys, os, base64, time
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "..", "src", "body3d.js")
TARGET = int(sys.argv[1]) if len(sys.argv) > 1 else 10200
MUS = ["", "chest", "delt_f", "delt_s", "delt_r", "triceps", "biceps", "forearm", "lats", "upback", "lowback", "quads", "hams", "glutes", "abduct", "adduct", "calves", "tib", "abs", "obl"]
# joints (right side)
J = dict(pelvis=(0, .94, 0), spine=(-.01, 1.05, 0), chest=(-.012, 1.20, 0), neck=(-.018, 1.475, 0), head=(.004, 1.57, 0), cla=(-.01, 1.44, .03), sh=(-.015, 1.42, .182), hip=(0, .92, .092), knee=(.005, .49, .10), ankle=(-.012, .085, .105), toe=(.105, .03, .112))
AD = np.array([0, -.5736, .8192]); AF = np.array([1., 0, 0]); AO = np.array([0, .8192, .5736]); UA, FA = .285, .25
J["elbow"] = tuple(np.array(J["sh"]) + AD * UA); J["wrist"] = tuple(np.array(J["elbow"]) + AD * FA)
P = []  # shapes of the right half (z ≥ 0); shapes in the middle are symmetrical
def V(*a): return np.array(a, float)
def ell(c, r, mus="", part="torso", k=85, ax=None): P.append(dict(t="e", c=np.array(c, float), r=np.array(r, float), ax=np.eye(3) if ax is None else np.array(ax, float), mus=mus, part=part, k=k))
def cap(a, b, ra, rb, mus="", part="torso", k=85, flat=None): P.append(dict(t="c", a=np.array(a, float), b=np.array(b, float), ra=ra, rb=rb, mus=mus, part=part, k=k))
# torso
ell((-.008, .955, 0), (.098, .098, .150)); ell((.0, 1.07, 0), (.086, .13, .122)); ell((-.008, 1.25, 0), (.104, .17, .143)); ell((-.014, 1.365, 0), (.086, .085, .160))
ell((-.050, 1.245, .116), (.054, .135, .048), "lats", k=130); cap((-.062, 1.10, .072), (-.045, 1.30, .148), .030, .036, "lats", k=130); ell((-.086, 1.345, .060), (.036, .100, .050), "upback", k=150); ell((-.074, 1.385, .118), (.032, .046, .050), "upback", k=140); cap((-.03, 1.50, .036), (-.026, 1.452, .15), .036, .032, "upback", k=80)
cap((-.080, 1.00, .036), (-.088, 1.20, .036), .034, .031, "lowback", k=170)
ell((.062, 1.340, .080), (.040, .064, .086), "chest", k=120); ell((.046, 1.375, .118), (.038, .046, .066), "chest", k=110)
for i, y in enumerate((.985, 1.055, 1.122, 1.186)): ell((.078 + .003 * min(i, 2), y, .035), (.018, .031, .031), "abs", k=150)
ell((.028, 1.07, .104), (.060, .085, .030), "obl", k=100); ell((.035, 1.17, .108), (.055, .05, .028), "obl", k=100)
ell((-.064, .905, .072), (.078, .088, .071), "glutes", k=130); ell((-.008, .955, .132), (.052, .060, .034), "abduct", k=90)
# neck and head
cap((-.022, 1.44, 0), (.0, 1.575, 0), .063, .057, part="neck", k=75); cap((.045, 1.44, .02), (-.012, 1.58, .055), .012, .014, part="neck", k=80)
ell((.004, 1.672, 0), (.096, .100, .077), part="head", k=110); ell((.040, 1.612, 0), (.058, .060, .056), part="head", k=100); ell((.082, 1.578, 0), (.020, .018, .026), part="head", k=110)
cap((.094, 1.664, 0), (.114, 1.630, 0), .008, .0115, part="head", k=230); cap((.088, 1.682, .012), (.074, 1.684, .048), .011, .010, part="head", k=170); ell((.093, 1.603, 0), (.012, .010, .022), part="head", k=200)
ell((-.004, 1.640, .077), (.019, .030, .009), part="head", k=260); ell((.066, 1.640, .044), (.020, .018, .016), part="head", k=130)
# arm
S, E, W = (np.array(J[q]) for q in ("sh", "elbow", "wrist")); A = np.array([AD, AF, AO])
at = lambda o, d, f=0, u=0: o + AD * d + AF * f + AO * u
ell(at(S, .028, 0, .020), (.066, .046, .044), "delt_s", "arm", 130, A); ell(at(S, .034, .030, .006), (.068, .034, .041), "delt_f", "arm", 130, A); ell(at(S, .034, -.030, .006), (.066, .034, .041), "delt_r", "arm", 130, A)
cap(S, E, .043, .036, part="arm"); ell(at(S, .172, .024, .0), (.078, .036, .036), "biceps", "arm", 150, A); ell(at(S, .152, -.026, .003), (.098, .036, .040), "triceps", "arm", 150, A)
ell(at(E, 0, -.012, 0), (.03, .028, .030), "", "arm", 110, A); cap(E, W, .033, .0235, part="arm"); ell(at(E, .062, .010, .010), (.080, .036, .034), "forearm", "arm", 110, A); ell(at(E, .075, -.008, -.010), (.082, .032, .031), "forearm", "arm", 110, A)
ell(at(W, .046, .0, 0), (.050, .040, .0165), "", "hand", 200, A); ell(at(W, .012, .0, 0), (.030, .027, .019), "", "hand", 160, A)
for f, l0, l1 in ((.031, .087, .150), (.011, .092, .166), (-.0095, .090, .158), (-.0285, .083, .136)):
    m = (l0 + l1) / 2; cap(at(W, l0 - .02, f * .95, 0), at(W, m, f, -.004), .0105, .0095, "", "hand", 420); cap(at(W, m, f, -.004), at(W, l1, f * 1.02, -.016), .0095, .0080, "", "hand", 420)
cap(at(W, .018, .024, -.004), at(W, .055, .052, -.012), .0145, .0115, "", "hand", 260); cap(at(W, .055, .052, -.012), at(W, .092, .062, -.018), .0112, .0090, "", "hand", 380)
# leg
H, K, N = (np.array(J[q]) for q in ("hip", "knee", "ankle"))
cap(H, K, .076, .050, part="leg"); ell((.036, .715, .099), (.050, .165, .054), "quads", "leg", 135); ell((.012, .69, .137), (.048, .155, .034), "quads", "leg", 135); ell((.034, .567, .076), (.036, .060, .030), "quads", "leg", 150)
ell((-.050, .70, .078), (.042, .155, .034), "hams", "leg", 150); ell((-.047, .69, .117), (.042, .150, .034), "hams", "leg", 150); ell((-.004, .81, .052), (.048, .095, .032), "adduct", "leg", 100)
ell((.043, .488, .10), (.018, .030, .027), "", "leg", 120); cap(K, N, .043, .029, part="leg"); ell((-.036, .385, .083), (.040, .090, .036), "calves", "leg", 140); ell((-.034, .392, .121), (.036, .082, .033), "calves", "leg", 140)
cap((.026, .43, .108), (.010, .20, .108), .021, .017, "tib", "leg", 110)
ell((-.034, .042, .105), (.038, .044, .034), "", "foot", 130); cap((-.015, .052, .105), (.09, .036, .111), .040, .034, "", "foot", 110); ell((.125, .030, .114), (.062, .027, .043), "", "foot", 130); cap((-.012, .10, .105), (-.012, .06, .105), .034, .036, "", "foot", 120)

def dist(p, q):  # signed distance (nearly) of points q (n,3) to a shape
    if p["t"] == "e":
        l = (q - p["c"]) @ p["ax"].T; k0 = np.sqrt(((l / p["r"]) ** 2).sum(-1)); k1 = np.sqrt(((l / p["r"] ** 2) ** 2).sum(-1)) + 1e-9; return k0 * (k0 - 1) / k1
    ab = p["b"] - p["a"]; t = np.clip(((q - p["a"]) @ ab) / (ab @ ab), 0, 1); return np.sqrt((((q - p["a"]) - t[..., None] * ab) ** 2).sum(-1)) - (p["ra"] + (p["rb"] - p["ra"]) * t)
def box(p):
    if p["t"] == "e": h = np.sqrt(((p["ax"] * p["r"][:, None]) ** 2).sum(0)); return p["c"] - h, p["c"] + h
    r = max(p["ra"], p["rb"]); return np.minimum(p["a"], p["b"]) - r, np.maximum(p["a"], p["b"]) + r
t0 = time.time(); h = .0040; lo = V(-.20, -.012, -.012); hi = V(.23, 1.80, .82); n = np.ceil((hi - lo) / h).astype(int); F = np.zeros(n, np.float32)
gx = [lo[i] + h * np.arange(n[i]) for i in range(3)]
for p in P:
    a, b = box(p); m = 7.5 / p["k"]; i0 = np.maximum(((a - m - lo) / h).astype(int), 0); i1 = np.minimum(((b + m - lo) / h).astype(int) + 2, n)
    for s in ((1, -1) if a[2] < .06 else (1,)):  # near the middle: the other half's shapes count too
        if s < 0: zlo = -(b[2] + m); k0, k1 = 0, min(int((-(a[2] - m) - lo[2]) / h) + 2, n[2])
        else: k0, k1 = i0[2], i1[2]
        if k1 <= k0: continue
        if s < 0 and p["t"] == "e" and p["c"][2] == 0 or s < 0 and p["t"] == "c" and p["a"][2] == 0 and p["b"][2] == 0: continue
        X, Y, Z = np.meshgrid(gx[0][i0[0]:i1[0]], gx[1][i0[1]:i1[1]], s * gx[2][k0:k1], indexing="ij"); d = dist(p, np.stack([X, Y, Z], -1)); F[i0[0]:i1[0], i0[1]:i1[1], k0:k1] += np.exp(-np.clip(d * p["k"], -12, 30)).astype(np.float32)
from skimage.measure import marching_cubes
D = np.log(F + 1e-9); D[:, gx[1] < .003, :] = np.minimum(D[:, gx[1] < .003, :], -4)  # flat soles
z0 = int(round(-lo[2] / h)); full = np.concatenate([D[:, :, z0 + 1:][:, :, ::-1], D[:, :, z0:]], 2)
vs, fs, _, _ = marching_cubes(np.pad(full, 1, constant_values=-9), 0.0); vs = (vs - 1) * h + np.array([lo[0], lo[1], -(full.shape[2] // 2) * h])
import bpy
me = bpy.data.meshes.new("b"); me.from_pydata(vs.tolist(), [], fs.tolist()); o = bpy.data.objects.new("b", me); bpy.context.scene.collection.objects.link(o)
m = o.modifiers.new("s", "SMOOTH"); m.factor = .5; m.iterations = 3
m = o.modifiers.new("d", "DECIMATE"); m.ratio = min(1, TARGET * 2 / len(fs)); m.use_symmetry = True; m.symmetry_axis = "Z"
ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me2 = bpy.data.meshes.new_from_object(ev); me2.calc_loop_triangles()
v = np.empty(len(me2.vertices) * 3); me2.vertices.foreach_get("co", v); v = v.reshape(-1, 3); f = np.empty(len(me2.loop_triangles) * 3, int); me2.loop_triangles.foreach_get("vertices", f); f = f.reshape(-1, 3)
c = v[f]; vol = (np.cross(c[:, 0], c[:, 1]) * c[:, 2]).sum() / 6
if vol < 0: f = f[:, ::-1]
print("points", len(v), "triangles", len(f), "volume", abs(round(vol * 1000)), "l", round(time.time() - t0, 1), "s")
# ── what every point belongs to ──
q = v.copy(); left = q[:, 2] < 0; q[left, 2] *= -1
DD = np.stack([dist(p, q) for p in P], 1)
parts = ["torso", "neck", "head", "arm", "hand", "leg", "foot"]
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
BONES = ["pelvis", "spine", "chest", "neck", "head"] + [b + s for s in "RL" for b in ("cla", "armH", "armI", "arm", "armE", "elbH", "fore", "foreT", "hand", "fin1", "fin2", "hipH", "thigh", "kneeH", "shin", "foot", "toe")]
B = {b: i for i, b in enumerate(BONES)}; W8 = np.zeros((len(v), len(BONES)))
pw = np.stack([np.exp(-np.maximum(DD[:, [i for i, p in enumerate(P) if p["part"] in g]].min(1), -.012) * 60) for g in (("torso",), ("neck",), ("head",), ("arm", "hand"), ("leg", "foot"))], 1); pw = pw ** 1.6; pw /= pw.sum(1, keepdims=True)
def chain(cuts, x):  # cuts: [(bone, end, half width of the blend)…], the last bone has no end
    w = {}; left_ = np.ones(len(x))
    for b, e, bl in cuts[:-1]: s = sm(x, e - bl, e + bl); w[b] = left_ * (1 - s); left_ = left_ * s
    w[cuts[-1][0]] = left_; return w
y = q[:, 1]
T = [chain([("pelvis", 1.0, .06), ("spine", 1.13, .08), ("chest", 9, 1)], y), chain([("chest", 1.47, .035), ("neck", 1.56, .03), ("head", 9, 1)], y), chain([("neck", 1.545, .02), ("head", 9, 1)], y)]
sa = (q - S) @ AD; r_in = (q - S) @ AO
arm = chain([("cla", -.030, .035), ("armH", .012, .032), ("armI", .056, .034), ("arm", .165, .06), ("armE", UA - .032, .03), ("elbH", UA + .032, .03), ("fore", UA + FA * .45, .08), ("foreT", UA + FA - .005, .025), ("hand", UA + FA + .088, .010), ("fin1", UA + FA + .122, .009), ("fin2", 9, 1)], sa)
th = (q - W) @ AF > .042  # the thumb does not curl with the fingers
for b in ("fin1", "fin2"): arm["hand"] = arm["hand"] + np.where(th, arm[b], 0); arm[b] = np.where(th, 0, arm[b])
hd = K - H; hl = np.linalg.norm(hd); sl = (q - H) @ (hd / hl); sd = N - K; sl2 = hl + (q - K) @ (sd / np.linalg.norm(sd)); x = np.where(sl < hl, sl, np.maximum(sl2, hl))
leg = chain([("pelvis", -.005, .06), ("hipH", .085, .055), ("thigh", hl - .040, .038), ("kneeH", hl + .040, .038), ("shin", 9, 1)], x)
sh = leg.pop("shin"); an = sm(y, .115, .075); bf = sm(q[:, 0], .075, .115); leg["shin"] = sh * (1 - an); leg["foot"] = sh * an * (1 - bf); leg["toe"] = sh * an * bf
side = np.where(left, "L", "R")
for g, ws in enumerate(T + [arm, leg]):
    for b, w in ws.items():
        if b in B: W8[:, B[b]] += pw[:, g] * w
        else:
            for s in "RL": k = side == s; W8[k, B[b + s]] += (pw[:, g] * w)[k]
nb = [[] for _ in v]
for a, b, c_ in f: nb[a] += [b, c_]; nb[b] += [a, c_]; nb[c_] += [a, b]
hand = pw[:, 3] * (sa > UA + FA - .01) > .5
for _ in range(3): W2 = np.stack([W8[n].mean(0) for n in nb]); W8 = np.where(hand[:, None], W8, .5 * W8 + .5 * W2)
idx = np.argsort(-W8, 1)[:, :4]; w4 = np.take_along_axis(W8, idx, 1); w4 /= w4.sum(1, keepdims=True); wq = np.round(w4 * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
# muscle: the nearest shape that has one (a little favoured); its strength fades toward the edges
mi = np.array([MUS.index(p["mus"]) for p in P]); best = np.zeros(len(v), int); st = np.zeros(len(v)); dm = np.stack([np.min(np.where(mi == k, DD, 9), 1) for k in range(len(MUS))], 1); dm[:, 0] += .006
o2 = np.argsort(dm, 1); best = o2[:, 0]; gap = np.take_along_axis(dm, o2[:, 1:2], 1)[:, 0] - dm.min(1); st = np.where(best > 0, .45 + .55 * sm(gap, 0, .010), 0)
# colour: 0 body, 1 shorts, 2 shoe, 3 sole, 4 hair
col = np.zeros(len(v), int); legish = pw[:, 4] + pw[:, 0] > .6; col[legish & (y < 1.005) & (y > .655)] = 1; col[(pw[:, 4] > .5) & (y < .098)] = 2; col[(pw[:, 4] > .5) & (y < .020)] = 3
hx = q[:, 0]; col[(y > 1.60) & (pw[:, 2] > .4) & (y > 1.722 - np.clip((.058 - hx), 0, .075) * 1.25) & ~((q[:, 2] > .080) & (y < 1.67))] = 4
nr = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); [np.add.at(nr, f[:, i], fn) for i in range(3)]; nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-9
v = v + nr * np.select([col == 1, col == 4], [.0035, .005], 0)[:, None]
# ── pack: int16 positions (0.1 mm), uint16 triangles, 4 bones + 4 weights, muscle + strength + colour ──
o3 = np.concatenate([(np.round(v * 10000)).astype("<i2").tobytes() and np.frombuffer(np.round(v * 10000).astype("<i2").tobytes(), np.uint8), np.frombuffer(f.astype("<u2").tobytes(), np.uint8), idx.astype(np.uint8).ravel(), wq.astype(np.uint8).ravel(), np.stack([best, np.round(st * 255), col], 1).astype(np.uint8).ravel()])
r = lambda t: "[" + ", ".join(f"{x:.4g}" for x in t) + "]"
open(OUT, "w").write("// Made by tools/body3d/build.py (our own model): don't edit by hand.\nexport const BODY = {\n  n: %d, t: %d,\n  bones: %s,\n  mus: %s,\n  joints: { %s },\n  data: \"%s\",\n};\n" % (len(v), len(f), str(BONES).replace("'", '"'), str(MUS).replace("'", '"'), ", ".join(f"{k}: {r(x)}" for k, x in J.items()), base64.b64encode(o3.tobytes()).decode()))
print("body3d.js", os.path.getsize(OUT) // 1024, "KB", "feet at", round(v[:, 1].min(), 4), "top", round(v[:, 1].max(), 3))
