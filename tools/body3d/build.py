# The 3D person of the exercise figures (1.11.0): our own low poly model, no foreign files. First a body is sculpted from
# simple shapes that melt into each other (P), then rings of a few points are laid on it at the lines of the muscles and
# joined with flat faces. Michael (Dec 23): "the models don't look quite right, what about low poly?", grey one picked.
# Needs Python 3 with numpy.   python tools/body3d/build.py   →  src/body3d.js (points, faces, bone weights, colours)
# Axes: x = forward, y = up, z = the person's right. Metres, 1.78 m tall, rest pose: arms 55° away from the body.
import numpy as np, sys, os, base64, time
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("OUT", os.path.join(HERE, "..", "..", "src", "body3d.js"))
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

def sculpt(q, parts):  # > 0 inside the melted shapes of these parts
    q = q.copy(); q[:, 2] = np.abs(q[:, 2]); s = np.zeros(len(q))
    for p in P:
        if p["part"] in parts: s += np.exp(-np.clip(dist(p, q), -.2, .4) * p["k"])
    return np.log(s + 1e-12)
def ray(o, d, parts, mx=.24):  # how far the surface is from o along d
    r = np.arange(.002, mx, .0015); v = sculpt(o + d[None] * r[:, None], parts) > 0; k = np.argmax(~v) if (~v).any() else len(r) - 1; return r[max(0, k - 1)]
VT, VP, FC, PAIR = [], [], [], []  # points, their piece, faces, wanted colour
def ring(c, dirs, parts, piece, scale=1.0, mn=0, mx=.24):
    out = []
    for d in dirs: d = d / np.linalg.norm(d); VT.append(c + d * max(mn, ray(c, d, parts, mx)) * scale); VP.append(piece); out.append(len(VT) - 1)
    return out
def pts(ps, piece): b = len(VT); VT.extend(np.array(ps, float)); VP.extend([piece] * len(ps)); return list(range(b, b + len(ps)))
def skin(rings, closed=True, flip=None, ends=(True, True)):
    for a, b in zip(rings, rings[1:]):
        n = len(a)
        for i in range(n if closed else n - 1):
            k = (i + 1) % n; q = [a[i], a[k], b[k], b[i]]; p = [VT[x] for x in q]
            PAIR.append(len(FC))
            if np.linalg.norm(p[0] - p[2]) <= np.linalg.norm(p[1] - p[3]): FC.extend([[q[0], q[1], q[2]], [q[0], q[2], q[3]]])
            else: FC.extend([[q[0], q[1], q[3]], [q[1], q[2], q[3]]])
    if closed:
        for r, on in ((rings[0], ends[0]), (rings[-1], ends[1])):
            if on: c = pts([np.mean([VT[x] for x in r], 0)], VP[r[0]])[0]; FC.extend([[r[i], r[(i + 1) % len(r)], c] for i in range(len(r))])
cs = lambda a: np.cos(np.radians(a)); sn = lambda a: np.sin(np.radians(a))
# the trunk: rings at the lines of the muscles, half of it (the other half is mirrored later)
TA = [0, 27, 60, 92, 124, 154, 180]
def trunk(rows, parts, piece, angs, lastpt=None):
    rs = []
    for y, x in rows: rs.append(ring(V(x, y, 0), [V(cs(a), 0, sn(a)) for a in angs], parts, piece))
    return rs
tr = trunk([(.880, -.005), (.945, -.005), (1.004, -.004), (1.100, -.002), (1.205, -.006), (1.278, -.008), (1.355, -.008), (1.415, -.012)], ("torso",), 0, TA)
for i, a in enumerate(TA): VT[tr[0][i]] = V(-.005, .870, 0) + (VT[tr[0][i]] - V(-.005, .880, 0)) * V(.80, 1, .62)
nk = trunk([(1.462, -.014), (1.505, -.010), (1.560, .0)], ("neck", "torso"), 1, TA)
for rg, k, kz in ((nk[0], .96, .84), (nk[1], .92, .90), (nk[2], .90, .90), (tr[3], 1.0, .95), (tr[4], 1.02, 1.0), (tr[6], 1.05, 1.04), (tr[7], 1.0, 1.06)):  # a clear neck, the trapezius slopes down to the shoulder
    for q_ in rg: VT[q_] = VT[q_] * V(k, 1, kz)
for q_ in tr[1]: VT[q_] = VT[q_] * V(.97, 1, .90)
for q_ in tr[2]: VT[q_] = VT[q_] * V(.98, 1, .95)
# chest and belly: a line down the middle, the chest stands out over the ribs, two columns of the belly
for i_, d0, d1, d2 in ((3, -.004, .007, 0), (4, -.005, .006, -.004), (5, -.012, -.006, -.004), (6, -.010, .014, .010), (7, -.006, .008, .004)):
    for a_, d_x in ((0, d0), (1, d1), (2, d2)): VT[tr[i_][a_]] = VT[tr[i_][a_]] + V(d_x, 0, 0)
for i_, d0, d1 in ((4, .006, -.004), (5, .008, -.007), (6, .010, -.010), (7, .008, -.006)):  # the spine lies in a groove between the back muscles
    VT[tr[i_][-1]] = VT[tr[i_][-1]] + V(d0, 0, 0); VT[tr[i_][-2]] = VT[tr[i_][-2]] + V(d1, 0, 0)
skin(tr + nk, closed=False)
c0 = pts([V(-.005, .815, 0)], 0)[0]; FC.extend([[tr[0][i], tr[0][i + 1], c0] for i in range(len(TA) - 1)])
HA = [0, 34, 68, 102, 140, 180]
hd = trunk([(1.560, .036), (1.600, .028), (1.645, .014), (1.690, .008), (1.735, .002), (1.768, -.002)], ("head",), 2, HA)
ch = pts([V(.020, 1.556, 0)], 2)[0]; FC.extend([[hd[0][i], hd[0][i + 1], ch] for i in range(len(HA) - 1)])
for n_, rg in enumerate(hd):
    for q_ in rg: k = 1.42 if n_ > 4 else 1.13 if n_ > 2 else 1.09; VT[q_] = V(.004, VT[q_][1], 0) + (VT[q_] - V(.004, VT[q_][1], 0)) * V(k, 1, k * 1.03)
skin(hd, closed=False); tp = pts([V(-.006, 1.781, 0)], 2)[0]; FC.extend([[hd[-1][i], hd[-1][i + 1], tp] for i in range(len(HA) - 1)])
MIDDLE = len(FC); MV = len(VT)
# arm: hexagonal rings along the axis of the arm (S -> E -> W)
AN = [0, 60, 120, 180, 240, 300]
def arng(o, d, off=(0, 0), angs=AN, parts=("arm",), k=1.0, turn=0): return ring(o + AD * d + AF * off[0] + AO * off[1], [AF * cs(a + turn) + AO * sn(a + turn) for a in angs], parts, 3, k)
arm_r = [arng(S, d, k=k, turn=30) for d, k in ((-.040, .74), (-.006, 1.14), (.044, 1.20), (.105, 1.08), (.175, 1.12), (.258, 1.02))] + [arng(E, d, k=k, turn=30, parts=("arm",)) for d, k in ((.006, 1.02), (.070, 1.14), (.150, 1.06), (.252, 1.12))]
skin(arm_r)
# a ball in the shoulder: it fills the joint when the arm goes up
cb = len(VT); sr = [[S + AD * d + AF * cs(a) * q_ + AO * (sn(a) * q_ + .004) for a in AN] for d, q_ in ((-.040, .024), (-.014, .044), (.016, .046), (.046, .030))]; skin([pts(x_, 3) for x_ in sr]); BALL = (cb, len(VT))
# hand: palm, two finger blocks, thumb
def hr(d, f0, f1, t0, t1, u=0): return pts([W + AD * d + AF * f + AO * (u + t) for f, t in ((f1, t0 * .5), (f1 - .010, t0), (f0 + .010, t0), (f0, t0 * .5), (f0, t1 * .5), (f0 + .010, t1), (f1 - .010, t1), (f1, t1 * .5))], 3)
h = [hr(-.010, -.021, .022, .016, -.016), hr(.040, -.036, .036, .019, -.018), hr(.086, -.041, .040, .016, -.014), hr(.120, -.040, .039, .012, -.012, -.002), hr(.146, -.036, .036, .010, -.011, -.006), hr(.166, -.026, .028, .006, -.009, -.010)]
skin(h)
def th(d, f, r, u): return pts([W + AD * (d + a * r * .4) + AF * (f + b * r) + AO * (u + c_ * r) for a, b, c_ in ((-1, .8, .2), (0, 0, 1), (1, -.8, -.2), (0, 0, -1))], 3)
skin([th(.006, .014, .020, -.003), th(.044, .046, .020, -.009), th(.078, .062, .016, -.014), th(.094, .068, .010, -.017)])
# leg: rings along the leg, flat-topped at the hem of the shorts and the shoe
LA = [0, 45, 90, 135, 180, 225, 270, 315]
def lrng(y, k=1.0, parts=("leg",), n=LA, mx=.24):
    p = H + (K - H) * ((H[1] - y) / (H[1] - K[1])) if y >= K[1] else K + (N - K) * ((K[1] - y) / (K[1] - N[1])); return ring(p, [V(cs(a + 22.5), 0, sn(a + 22.5)) for a in n], parts, 4, k, mx=mx)
lg = [lrng(y, k, ('leg', 'torso'), mx=.092) for y, k in ((.965, .80), (.925, 1.03), (.865, 1.06))] + [lrng(y, k) for y, k in ( (.765, 1.04), (.672, 1.03), (.668, .97), (.600, 1.0), (.530, 1.02), (.486, 1.04), (.440, 1.02), (.385, 1.12), (.270, 1.06), (.120, 1.08), (.075, 1.0))]
skin(lg)
def fr(x, w0, w1, h, z=.108, top=.55): return pts([V(x, 0, z - w0), V(x, .022, z - w0 - .003), V(x, h, z - w0 * top), V(x, h, z + w1 * top), V(x, .022, z + w1 + .003), V(x, 0, z + w1)], 4)
skin([fr(-.074, .020, .020, .050), fr(-.058, .032, .032, .098), fr(.022, .036, .038, .108), fr(.055, .040, .044, .070), fr(.108, .044, .050, .048, .112), fr(.158, .036, .044, .036, .116), fr(.186, .018, .026, .022, .116)])
# mirror the other side
v = np.array(VT); piece = np.array(VP); f = np.array(FC); n0 = len(v); mv = v.copy(); mv[:, 2] *= -1; mp = np.arange(n0) + n0; mid = np.abs(v[:, 2]) < 1e-6; mp[mid] = np.arange(n0)[mid]
pr = np.zeros(len(f), int); pr[PAIR] = 1; pr = np.concatenate([pr, pr]); f = np.concatenate([f, mp[f][:, ::-1]]); isb = np.zeros(2 * n0, bool); isb[BALL[0]:BALL[1]] = True; isb[n0 + BALL[0]:n0 + BALL[1]] = True; keep = np.unique(f); isb = isb[keep]; re_ = -np.ones(2 * n0, int); re_[keep] = np.arange(len(keep)); v = np.concatenate([v, mv])[keep]; piece = np.concatenate([piece, piece])[keep]; f = re_[f]
ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); bad = np.where(~ok)[0]; pr[bad] = 0; pr[bad[bad > 0] - 1] = 0; f = f[ok]; pr = pr[ok]
# every closed piece faces outwards
par = list(range(len(v)))
def root(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for a, b, c_ in f: par[root(a)] = root(b); par[root(b)] = root(c_)
comp = np.array([root(a) for a in f[:, 0]])
for k in np.unique(comp):
    m = comp == k; c = v[f[m]] - v[f[m]].mean((0, 1))
    if (np.cross(c[:, 0], c[:, 1]) * c[:, 2]).sum() < 0: f[m] = f[m][:, ::-1]
q = v.copy(); left = q[:, 2] < 0; q[left, 2] *= -1
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
BONES = ["pelvis", "spine", "chest", "neck", "head"] + [b + s for s in "RL" for b in ("cla", "armH", "armI", "arm", "armE", "elbH", "fore", "foreT", "hand", "fin1", "fin2", "hipH", "thigh", "kneeH", "shin", "foot", "toe")]
B = {b: i for i, b in enumerate(BONES)}; W8 = np.zeros((len(v), len(BONES)))
pw = np.eye(5)[piece]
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
side = np.where(left, "L", "R"); cl = np.where((piece == 0) & (y > 1.33), .7 * sm(q[:, 2], .06, .14), np.where((piece == 1) & (y < 1.48), .55 * sm(q[:, 2], .03, .09), 0))
for g, ws in enumerate(T + [arm, leg]):
    for b, w in ws.items():
        if b in B: W8[:, B[b]] += pw[:, g] * w
        else:
            for s in "RL": k = side == s; W8[k, B[b + s]] += (pw[:, g] * w)[k]
for s_ in "RL": k = isb & (side == s_); W8[k] = 0; W8[k, B["armI" + s_]] = 1
W8 *= (1 - cl)[:, None]
for s_ in "RL": k = side == s_; W8[k, B["cla" + s_]] += cl[k]
idx = np.argsort(-W8, 1)[:, :4]; w4 = np.take_along_axis(W8, idx, 1); w4 /= w4.sum(1, keepdims=True); wq = np.round(w4 * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
# every face has one colour: the muscle in its middle, or a piece of clothing (0 body, 1 shorts, 2 shoe, 3 sole, 4 hair)
mi = np.array([MUS.index(p["mus"]) for p in P]); fq = v[f].mean(1); fq[:, 2] = np.abs(fq[:, 2]); X, Y, Z = fq.T; pc = piece[f].max(1); own = np.array([{"torso": 0, "neck": 1, "head": 2, "arm": 3, "hand": 3, "leg": 4, "foot": 4}[p["part"]] for p in P])
d_ = np.stack([dist(p, fq) for p in P], 1); d_ = np.where((own[None] == pc[:, None]) | ((own[None] == 0) & (pc[:, None] == 1)), d_, 9)
FD = np.stack([np.min(np.where(mi == k, d_, 9), 1) for k in range(len(MUS))], 1); FD[:, 0] += .016; fm = FD.argmin(1); fm[(pc == 2) | (pc == 1) & (Y > 1.50)] = 0
# the trunk by its rings and directions: [low, high, from, to angle (0 = front, 180 = back), muscle]
ang = np.degrees(np.arctan2(Z, X + .006)); 
for lo_, hi_, a0, a1, m_ in ((1.0, 1.206, 0, 56, "abs"), (1.206, 1.279, 0, 32, "abs"), (1.0, 1.206, 56, 95, "obl"), (1.206, 1.279, 32, 80, "obl"), (1.279, 1.414, 0, 80, "chest"), (1.0, 1.206, 95, 181, "lowback"), (1.10, 1.279, 95, 156, "lats"), (1.206, 1.279, 156, 181, "lowback"), (1.279, 1.356, 80, 128, "lats"), (1.279, 1.356, 128, 181, "upback"), (1.356, 1.50, 98, 181, "upback"), (.5, 1.0, 98, 181, "glutes"), (.5, 1.0, 50, 98, "abduct"), (.5, 1.0, 0, 50, "")):
    fm[(pc < 2) & (Y > lo_) & (Y <= hi_) & (ang >= a0) & (ang < a1)] = MUS.index(m_)
bf_ = isb[f].all(1); fm[bf_] = MUS.index("delt_s")
hand_ = (pc == 3) & (((fq - W) @ AD) > .0); fm[hand_] = 0; fm[(pc == 4) & (Y < .11)] = 0
fcol = np.zeros(len(f), int); fcol[((pc == 0) & (Y < 1.004)) | ((pc == 4) & (Y > .667))] = 1; fcol[(pc == 4) & (Y < .098)] = 2; fcol[(pc == 4) & (Y < .012)] = 3
fcol[(pc == 2) & ((Y > 1.735) | ((Y > 1.69) & (X < .062)) | ((Y > 1.645) & (X < .020)) | ((Y > 1.60) & (X < -.030)))] = 4
k_ = np.where(pr == 1)[0]; fm[k_ + 1] = fm[k_]; fcol[k_ + 1] = fcol[k_]
print("faces", len(f), "points", len(v), {MUS[k]: int((fm == k).sum()) for k in range(len(MUS))}, np.bincount(fcol))
o3 = np.concatenate([np.frombuffer(np.round(v * 10000).astype("<i2").tobytes(), np.uint8), np.frombuffer(f.astype("<u2").tobytes(), np.uint8), idx.astype(np.uint8).ravel(), wq.astype(np.uint8).ravel(), np.stack([fm, fcol + 16 * pr], 1).astype(np.uint8).ravel()])
r = lambda t: "[" + ", ".join(f"{x:.4g}" for x in t) + "]"
open(OUT, "w").write("// Made by tools/body3d/build.py (our own model): don't edit by hand.\nexport const BODY = {\n  n: %d, t: %d,\n  bones: %s,\n  mus: %s,\n  joints: { %s },\n  data: \"%s\",\n};\n" % (len(v), len(f), str(BONES).replace("'", '"'), str(MUS).replace("'", '"'), ", ".join(f"{k}: {r(x)}" for k, x in J.items()), base64.b64encode(o3.tobytes()).decode()))
print("body3d.js", os.path.getsize(OUT) // 1024, "KB", "feet at", round(v[:, 1].min(), 4), "top", round(v[:, 1].max(), 3))
