# The 3D person of the exercise figures (1.11.0): our own low poly model, no foreign files. Michael (Dec 23): "what about low
# poly?" (grey picked), then "I like the low poly, but the guy should be muscular". So every ring of the body is written
# down by hand: how far the surface is from the bone in every direction, with the edges on the lines of the muscles.
# Needs Python 3 with numpy.   python tools/body3d/build.py   →  src/body3d.js (points, faces, bone weights, colours)
# Axes: x = forward, y = up, z = the person's right. Metres, 1.78 m tall, rest pose: arms 55° away from the body.
import numpy as np, os, base64
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("OUT", os.path.join(HERE, "..", "..", "src", "body3d.js"))
MUS = ["", "chest", "delt_f", "delt_s", "delt_r", "triceps", "biceps", "forearm", "lats", "upback", "lowback", "quads", "hams", "glutes", "abduct", "adduct", "calves", "tib", "abs", "obl"]
# joints (right side)
J = dict(pelvis=(0, .94, 0), spine=(-.01, 1.05, 0), chest=(-.012, 1.20, 0), neck=(-.018, 1.475, 0), head=(.004, 1.57, 0), cla=(-.01, 1.44, .03), sh=(-.015, 1.402, .190), hip=(0, .92, .092), knee=(.005, .49, .10), ankle=(-.012, .085, .105), toe=(.105, .03, .112))
AD = np.array([0, -.5736, .8192]); AF = np.array([1., 0, 0]); AO = np.array([0, .8192, .5736]); UA, FA = .285, .272  # the lengths of the bones and the girths without muscle (wrist, ankle, head, hand, foot) are those of 1113 men 175.5-180.5 cm tall in ANSUR II
J["elbow"] = tuple(np.array(J["sh"]) + AD * UA); J["wrist"] = tuple(np.array(J["elbow"]) + AD * FA)
V = lambda *a: np.array(a, float); cs = lambda a: np.cos(np.radians(a)); sn = lambda a: np.sin(np.radians(a))
S, E, W, H, K, N = (np.array(J[q]) for q in ("sh", "elbow", "wrist", "hip", "knee", "ankle"))
VT, VP, FC, FM, PAIR = [], [], [], [], []  # points, their piece, faces, muscle of the face, first half of a flat four-sided face
WEAR = []  # clothing of the face: 0 skin, 1 shorts, 2 shoe, 3 sole, 4 hair
TRUNK, NECK, HEAD, ARM, LEG, BALL, FOLD = range(7)
def pts(ps, piece): b = len(VT); VT.extend(np.array(ps, float)); VP.extend([piece] * len(ps)); return list(range(b, b + len(ps)))
def face(a, b, c, m="", w=0): FC.append([a, b, c]); FM.append(MUS.index(m)); WEAR.append(w)
def skin(rings, mus=None, wear=None, closed=True, ends=(True, True)):
    for r, (a, b) in enumerate(zip(rings, rings[1:])):
        n = len(a)
        for i in range(n if closed else n - 1):
            k = (i + 1) % n; q = [a[i], a[k], b[k], b[i]]; p = [VT[x] for x in q]; m = mus(r, i) if mus else ""; w = wear(r, i) if wear else 0; PAIR.append(len(FC))
            if isinstance(m, tuple): PAIR.pop(); face(q[0], q[1], q[3], m[0], w); face(q[1], q[2], q[3], m[1], w)  # two muscles meet on the diagonal
            elif np.linalg.norm(p[0] - p[2]) <= np.linalg.norm(p[1] - p[3]): face(q[0], q[1], q[2], m, w); face(q[0], q[2], q[3], m, w)
            else: face(q[0], q[1], q[3], m, w); face(q[1], q[2], q[3], m, w)
    if closed:
        for r, on, k in ((rings[0], ends[0], 0), (rings[-1], ends[1], len(rings) - 2)):
            if on:
                c = pts([np.mean([VT[x] for x in r], 0)], VP[r[0]])[0]
                for i in range(len(r)): face(r[i], r[(i + 1) % len(r)], c, mus(k, i) if mus else "", wear(k, i) if wear else 0)
# ── the trunk: half of it, 8 points a ring: middle of the front, inner and outer front, side, lat, shoulder blade, back muscle, spine ──
T = [  # y, then (x, z) eight times
    (1.010, (.083, 0), (.088, .040), (.080, .088), (.046, .132), (-.020, .138), (-.080, .102), (-.100, .050), (-.070, 0)),
    (1.036, (.086, 0), (.104, .038), (.080, .080), (.050, .126), (-.016, .130), (-.064, .092), (-.088, .043), (-.062, 0)),
    (1.070, (.080, 0), (.090, .040), (.074, .078), (.048, .122), (-.016, .128), (-.064, .092), (-.088, .043), (-.062, 0)),
    (1.104, (.088, 0), (.109, .038), (.082, .079), (.052, .124), (-.018, .134), (-.072, .102), (-.094, .043), (-.066, 0)),
    (1.140, (.082, 0), (.095, .040), (.078, .080), (.052, .131), (-.022, .148), (-.084, .112), (-.100, .044), (-.072, 0)),
    (1.176, (.092, 0), (.114, .038), (.088, .081), (.056, .141), (-.030, .165), (-.098, .122), (-.106, .045), (-.080, 0)),
    (1.214, (.086, 0), (.098, .041), (.086, .086), (.056, .150), (-.036, .180), (-.112, .130), (-.112, .046), (-.086, 0)),
    (1.240, (.094, 0), (.124, .044), (.130, .094), (.074, .158), (-.042, .190), (-.122, .134), (-.118, .048), (-.092, 0)),
    (1.292, (.104, 0), (.140, .046), (.150, .100), (.092, .168), (-.046, .196), (-.134, .134), (-.126, .050), (-.098, 0)),
    (1.350, (.100, 0), (.130, .046), (.136, .108), (.088, .172), (-.046, .194), (-.138, .128), (-.134, .052), (-.102, 0)),
    (1.404, (.078, 0), (.096, .046), (.098, .112), (.066, .176), (-.036, .190), (-.116, .134), (-.128, .054), (-.102, 0)),
    (1.446, (.050, 0), (.062, .042), (.056, .104), (.036, .158), (-.026, .176), (-.088, .130), (-.114, .056), (-.098, 0)),
    (1.482, (.030, 0), (.038, .036), (.024, .074), (.006, .102), (-.028, .112), (-.070, .090), (-.092, .048), (-.084, 0)),
]
# the lowest ring: from the front over the hip bone (high) to the buttock (low); the legs grow out of it and out of the crotch
LOW = pts([(.076, .932, 0), (.086, .930, .044), (.084, .950, .094), (.050, .968, .144), (-.028, .962, .156), (-.104, .938, .124), (-.132, .912, .066), (-.092, .925, 0)], TRUNK)
# the waist of a lean, trained man (about 780 mm around; it was 716)
WA = {1.010: 1.02, 1.036: 1.05, 1.070: 1.08, 1.104: 1.08, 1.140: 1.06, 1.176: 1.03}
tr = [LOW] + [pts([(x * (1 + (WA.get(r[0], 1) - 1) * .8), r[0], z * WA.get(r[0], 1)) for x, z in r[1:]], TRUNK) for r in T]; CM, CB = pts([(.004, .826, 0), (-.052, .842, 0)], TRUNK)
face(LOW[1], LOW[0], CM, "", 1); face(LOW[7], LOW[6], CB, "glutes", 1)
def tm(r, i):
    if r < 1: return ("", "", "abduct", "abduct", "glutes", "glutes", "glutes")[i]
    if r < 7: return ("abs", "abs", "obl", "obl", "lats" if r > 2 else "obl", "lats" if r > 3 else "lowback", "lowback")[i]
    # in front of the shoulder there is no back muscle: the trapezius ends on the collar bone, the lat goes into the armpit from behind
    # (their colour used to show between the arm and the chest and flickered when the arm moved; Michael, Dec 25)
    if i == 3 and r in (10, 11): return ""
    if i == 3 and r == 12: return ("", "upback")
    if r < 11: return ("chest", "chest", "chest", "lats", "lats", "upback" if r > 8 else "lats", "upback" if r > 7 else "lowback")[i]
    return ("", "", "", "upback", "upback", "upback", "upback")[i]
skin(tr, tm, lambda r, i: 1 if r < 1 else 0, closed=False)
nk = [tr[-1]] + [pts([(x + dx, y, z) for x, z in ((.046 * k, 0), (.045 * k, .020 * k), (.036 * k, .040 * k), (.014 * k, .056 * k), (-.018 * k, .062 * k), (-.048 * k, .048 * k), (-.062 * k, .024 * k), (-.060 * k, 0))], NECK) for y, k, dx in ((1.515, 1.26, -.010), (1.542, 1.16, -.002), (1.574, 1.10, .004))]
skin(nk, lambda r, i: "upback" if r < 1 and i > 2 else "", closed=False)
# ── the head ──
HR = [(1.549, .036, ((.056, 0), (.050, .026), (.024, .050), (-.020, .056), (-.062, .040), (-.070, 0))), (1.588, .020, ((.080, 0), (.070, .038), (.032, .066), (-.018, .072), (-.074, .052), (-.088, 0))), (1.628, .012, ((.090, 0), (.078, .044), (.038, .074), (-.018, .080), (-.082, .058), (-.100, 0))),
      (1.672, .006, ((.092, 0), (.082, .046), (.040, .078), (-.018, .085), (-.086, .062), (-.106, 0))), (1.722, .004, ((.088, 0), (.076, .046), (.036, .076), (-.018, .084), (-.084, .060), (-.102, 0))), (1.760, .000, ((.058, 0), (.050, .034), (.026, .054), (-.014, .060), (-.060, .044), (-.074, 0)))]
hd = [pts([(x + dx, y, z * .95) for x, z in r], HEAD) for y, dx, r in HR]
hair = lambda r, i: 4 if r == 4 or (r == 3 and i > 1) or (r == 2 and i > 2) or (r == 1 and i > 3) else 0
skin(hd, None, hair, closed=False); tp = pts([V(-.010, 1.782, 0)], HEAD)[0]; cb = pts([V(.020, 1.540, 0)], HEAD)[0]
for i in range(5): face(hd[-1][i], hd[-1][i + 1], tp, "", 4); face(hd[0][i], hd[0][i + 1], cb)
MV = len(VT)
# ── the arm: rings along the arm; 0° = where the elbow bends to (biceps), 90° = outside, 180° = triceps, 270° = inside ──
AA = [0, 45, 90, 135, 180, 225, 270, 315]
def ring(o, r, piece, ax=(AF, AO), of=(0, 0)): return pts([o + ax[0] * (cs(a) * q + of[0]) + ax[1] * (sn(a) * q + of[1]) for a, q in zip(AA, r)], piece)
AR = [(-.046, (.026, .028, .026, .028, .026, .026, .024, .026)), (-.020, (.054, .056, .052, .056, .054, .044, .036, .044)), (.020, (.070, .076, .074, .078, .070, .050, .042, .050)), (.066, (.066, .078, .083, .078, .068, .052, .043, .052)), (.112, (.054, .056, .060, .062, .066, .056, .045, .050)),
      (.152, (.069, .054, .046, .063, .072, .060, .046, .058)), (.196, (.069, .053, .042, .058, .064, .054, .044, .057)), (.240, (.050, .044, .039, .046, .048, .043, .040, .045)), (.285, (.038, .044, .043, .041, .041, .039, .041, .039)),
      (.322, (.049, .059, .055, .044, .040, .046, .052, .049)), (.366, (.052, .058, .054, .047, .043, .047, .052, .051)), (.425, (.040, .043, .040, .038, .036, .037, .039, .040)), (.485, (.033, .034, .029, .031, .031, .031, .028, .032)), (.511, (.0310, .0285, .0225, .0275, .0300, .0275, .0220, .0285)), (.534, (.0310, .0275, .0205, .0265, .0300, .0265, .0205, .0275))]
AR = [(d if d < .3 else .285 + (d - .285) * FA / .25, tuple(q * (1.0 if d < .1 else 1.13 if d < .26 else 1.02 if d < .3 else 1.10 if d < .44 else 1.0) for q in r)) for d, r in AR]
ar = [ring(S + AD * d, r, ARM) for d, r in AR]
def am(r, i):
    if r < 4: return ("delt_f", "delt_s", "delt_s", "delt_r", "delt_r", "", "", "delt_f")[i] if r < 3 or i in (1, 2) else ("biceps", "", "", "triceps", "triceps", "triceps", "biceps", "biceps")[i]
    if r < 8: return ("biceps", "triceps", "triceps", "triceps", "triceps", "triceps", "biceps", "biceps")[i]
    return "forearm" if r < 12 else ""
skin(ar, am, ends=(True, False))
# a ball in the shoulder fills the joint when the arm goes far away from the rest pose
skin([ring(S + AD * d, [q] * 8, BALL) for d, q in ((-.030, .020), (-.010, .036), (.018, .042), (.050, .032))], lambda r, i: "delt_s")
# the fold of the armpit (lat behind, chest muscle in front): a band between the trunk and an arm that is up. Its points are copies of
# points of the trunk and of the arm (same places, same bones), so it grows out of their edges and never cuts through them
FA_ = [(tr[12][5], 45), (tr[11][5], 90), (tr[10][5], 90), (tr[10][4], 135), (tr[10][4], 180), (tr[10][3], 225), (tr[11][3], 270), (tr[12][3], 315)]
FS = [t_ for t_, _ in FA_]; FE = [ar[4][AA.index(a)] for _, a in FA_]
FO = [pts([VT[k] for k in FS], FOLD), pts([VT[k] for k in FE], FOLD)]
skin(FO, closed=False)  # no muscle: with a colour it looked like a stain under the arm
# ── the hand: palm, four fingers, thumb (f = towards the thumb, u = the back of the hand) ──
def hp(d, f, u): return W + AD * d + AF * f + AO * u
# after photos of real hands (1.11.0, Michael, Dec 25: "look at pictures how hands and fingers work and make the hands again"): the palm has the ball
# of the thumb and of the little finger, the back is arched and the knuckles lie on a curve; every finger is round, gets thinner and has three
# parts with a joint between them, the thumb two (the joints are the bones fin1, fin2, fin3 and thb, thb2)
JF = (.088, .126, .152); T1 = (.074, .0645)
def palm(d, f1, f0, back, front):  # d = five places along the hand from the thumb's side to the little finger's side
    F = [f1 * .74 + f0 * .26 - .002, f1 * .55 + f0 * .45 + .001, f1 * .27 + f0 * .73, f1 * .06 + f0 * .94]; d = [d] * 6 if np.isscalar(d) else d
    return pts([hp(d[0], f1, .002)] + [hp(d[1 + k], F[k], back[k]) for k in range(4)] + [hp(d[5], f0, 0)] + [hp(d[4 - k], F[3 - k], -front[3 - k]) for k in range(4)], ARM)
pm = [palm(.018, .034, -.032, (.013, .018, .017, .010), (.017, .015, .015, .017)), palm(.044, .039, -.0375, (.012, .017, .0155, .009), (.018, .014, .014, .017)),
      palm(.068, .0415, -.041, (.0110, .0145, .0135, .0085), (.0155, .0145, .0145, .0145)), palm((.084, .090, .093, .089, .080, .077), .0405, -.0400, (.0085, .0092, .0086, .0066), (.0108, .0112, .0110, .0098))]
skin(pm, ends=(False, True))
# the wrist: the forearm goes over into the hand without an edge (8 points on the arm, 10 on the hand)
for i, k in ((0, 0), (1, 1), (2, 3), (3, 4), (4, 5), (5, 6), (6, 8), (7, 9)):
    a, b, c, e = ar[-1][i], ar[-1][(i + 1) % 8], pm[0][k], pm[0][(k + 1) % 10]; face(a, b, e if i not in (1, 5) else pm[0][k + 1])
    if i in (1, 5): face(a, pm[0][k + 1], c); face(b, pm[0][k + 2], pm[0][k + 1])
    else: face(a, e, c)
for f, d0, ln, a in ((.0308, .076, .179, 2.4), (.0104, .080, .190, .4), (-.0101, .077, .183, -1.6), (-.0302, .068, .166, -4.6)):
    def q(d, w, t, u): c = f + (d - .088) * np.tan(np.radians(a)); return pts([hp(d, c + w, u), hp(d, c + w * .55, u + t), hp(d, c - w * .55, u + t), hp(d, c - w, u), hp(d, c - w * .55, u - t), hp(d, c + w * .55, u - t)], ARM)
    s_ = .90 if f < -.02 else 1.0; e_ = ln - JF[2]
    skin([q(d0, .0098 * s_, .0085 * s_, 0), q(.092, .0101 * s_, .0106 * s_, -.0012), q(JF[1] - .006, .0099 * s_, .0094 * s_, -.0025), q(JF[1] + .005, .0100 * s_, .0094 * s_, -.0028), q(JF[2] - .004, .0094 * s_, .0084 * s_, -.0036), q(JF[2] + .004, .0092 * s_, .0080 * s_, -.0040), q(JF[2] + e_ * .72, .0080 * s_, .0066 * s_, -.0055), q(ln, .0040 * s_, .0032 * s_, -.0072)])
def th(d, f, r, u, g=1.0): x = V(.62, .785); return pts([W + AD * (d - x[1] * a * r) + AF * (f + x[0] * a * r) + AO * (u + b * r * g) for a, b in ((1, 0), (.55, .88), (-.55, .88), (-1, 0), (-.55, -.88), (.55, -.88))], ARM)
TB0 = len(VT); skin([th(.002, .012, .0185, -.004), th(.034, .038, .0165, -.007), th(.058, .0535, .0128, -.011), th(.070, .0615, .0122, -.0125, .92), th(.078, .067, .0120, -.0133, .90), th(.092, .0755, .0105, -.0145, .82), th(.103, .082, .0050, -.0155, .8)]); TB1 = len(VT)
# ── the leg: 0° = front, 90° = outside, 180° = back, 270° = inside ──
def lc(y): return H + (K - H) * ((H[1] - y) / (H[1] - K[1])) if y >= K[1] else K + (N - K) * ((K[1] - y) / (K[1] - N[1]))
LR = [(.872, (.098, .100, .096, .110, .126, .106, .080, .088)), (.832, (.102, .106, .100, .102, .112, .098, .078, .090)), (.775, (.102, .106, .098, .088, .096, .090, .074, .088)), (.715, (.100, .104, .094, .084, .094, .088, .070, .086)), (.664, (.092, .096, .088, .082, .092, .086, .068, .084)),
      (.660, (.084, .088, .080, .075, .085, .079, .062, .077)), (.600, (.075, .084, .074, .068, .078, .072, .062, .086)), (.548, (.060, .072, .060, .056, .062, .058, .058, .082)), (.512, (.054, .054, .050, .048, .048, .048, .052, .062)), (.478, (.056, .049, .049, .048, .044, .048, .049, .050)), (.440, (.047, .046, .049, .052, .050, .052, .049, .046)),
      (.385, (.043, .048, .058, .073, .070, .076, .062, .046)), (.325, (.041, .045, .053, .066, .064, .071, .059, .043)), (.262, (.037, .039, .041, .046, .046, .049, .043, .038)), (.180, (.036, .036, .034, .037, .040, .037, .034, .036)), (.118, (.037, .036, .034, .037, .042, .037, .034, .036)), (.072, (.035, .035, .034, .036, .038, .036, .034, .035))]
LR = [(y, tuple(q * (1.05 if .56 < y < .80 else 1.12 if .24 < y < .42 else 1.0) for q in r)) for y, r in LR]
SK = {.872: .040, .832: .022}  # the upper rings are lower on the inside, like the crease of the groin
lg = [[LOW[2], LOW[3], LOW[4], LOW[5], LOW[6], CB, CM, LOW[1]]] + [ring(lc(y), r, LEG, (V(1, 0, 0), V(0, 0, 1))) for y, r in LR]
for q_, (y, r) in zip(lg[1:], LR):
    for k_, a in zip(q_, AA): VT[k_][1] += SK.get(y, 0) * sn(a)
# the hip: how much every ring follows the pelvis, the half-way bone and the thigh (front, …, back, …, inside)
HW = {}
for k_, w_ in zip(LOW, ((1, 0), (.80, .20), (.75, .25), (.60, .40), (.55, .45), (.60, .40), (.70, .30), (1, 0))): HW[k_] = (*w_, 0)
for q_, W_ in ((lg[1], ((.10, .70, .20), (.10, .65, .25), (.05, .60, .35), (.10, .65, .25), (.15, .70, .15), (.35, .50, .15), (.40, .40, .20), (.25, .60, .15))), (lg[2], ((0, .30, .70), (0, .25, .75), (0, .20, .80), (0, .30, .70), (0, .40, .60), (.10, .35, .55), (.10, .30, .60), (0, .35, .65)))):
    for k_, w_ in zip(q_, W_): HW[k_] = w_
def lm(r, i):
    if r < 2: return ("", "abduct", "glutes", "glutes", "glutes", "adduct", "adduct", "")[i]
    if r < 9: return ("quads", "quads", "hams", "hams", "hams", "hams" if r > 3 else "adduct", "adduct" if r < 6 else "quads", "quads")[i]
    if r < 10: return ""
    return ("tib", "tib", "calves", "calves", "calves", "calves", "calves", "tib")[i] if r < 15 else ""
skin(lg, lm, lambda r, i: 1 if r < 6 else 2 if r > 15 else 0, ends=(False, True))
def fr(x, w0, w1, h, z=.108, top=.55): return pts([V(x, 0, z - w0), V(x, .022, z - w0 - .003), V(x, h, z - w0 * top), V(x, h, z + w1 * top), V(x, .022, z + w1 + .003), V(x, 0, z + w1)], LEG)
skin([fr(-.080, .021, .021, .050), fr(-.058, .032, .032, .098), fr(.022, .036, .038, .108), fr(.055, .040, .044, .070), fr(.108, .044, .050, .048, .112), fr(.166, .036, .044, .036, .116), fr(.200, .018, .026, .022, .116)], None, lambda r, i: 3 if i == 5 else 2)
# mirror the other side
v = np.array(VT); piece = np.array(VP); f = np.array(FC); n0 = len(v); mv = v.copy(); mv[:, 2] *= -1; mp = np.arange(n0) + n0; mid = np.abs(v[:, 2]) < 1e-6; mp[mid] = np.arange(n0)[mid]
pr = np.zeros(len(f), int); pr[PAIR] = 1; pr = np.concatenate([pr, pr]); f = np.concatenate([f, mp[f][:, ::-1]]); tb = np.zeros(2 * n0, bool); tb[TB0:TB1] = True; tb[n0 + TB0:n0 + TB1] = True; keep = np.unique(f); THB = tb[keep]; ft = np.zeros(2 * n0, bool); ft[FO[1]] = True; ft[n0:] = ft[:n0]; FT = ft[keep]; re_ = -np.ones(2 * n0, int); re_[keep] = np.arange(len(keep)); v = np.concatenate([v, mv])[keep]; piece = np.concatenate([piece, piece])[keep]; f = re_[f]
ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); bad = np.where(~ok)[0]; pr[bad] = 0; pr[bad[bad > 0] - 1] = 0; f = f[ok]; pr = pr[ok]
# every closed piece faces outwards
par = list(range(len(v)))
def root(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for a, b, c_ in f: par[root(a)] = root(b); par[root(b)] = root(c_)
comp = np.array([root(a) for a in f[:, 0]])
# neighbours first agree with each other (they run along their common edge in opposite directions), then the whole piece
ed = {}
for n_, t_ in enumerate(f):
    for k_ in range(3): ed.setdefault(frozenset((t_[k_], t_[(k_ + 1) % 3])), []).append(n_)
way = lambda t_, u_, w_: any(t_[k_] == u_ and t_[(k_ + 1) % 3] == w_ for k_ in range(3)); done = np.zeros(len(f), bool)
for n0_ in range(len(f)):
    if done[n0_]: continue
    done[n0_] = True; todo = [n0_]
    while todo:
        n_ = todo.pop(); t_ = f[n_]
        for k_ in range(3):
            u_, w_ = t_[k_], t_[(k_ + 1) % 3]; l_ = ed[frozenset((u_, w_))]
            if len(l_) == 2:
                m_ = l_[0] if l_[1] == n_ else l_[1]
                if not done[m_]: done[m_] = True; f[m_] = f[m_][::-1] if way(f[m_], u_, w_) else f[m_]; todo.append(m_)
for k in np.unique(comp):
    m = comp == k; c = v[f[m]] - v[f[m]].mean((0, 1))
    if piece[f[m][0, 0]] == FOLD: # outwards when the arm is up: there the ring on the arm is above the ring on the ribs
        g_ = np.unique(f[m]); u = v.copy(); k_ = g_[FT[g_]]; z_ = np.sign(v[g_][:, 2].sum()); r_ = V(1, 1, z_) * v[k_] - S; u[k_] = np.stack([-r_ @ AO, 1.5 + r_ @ AD, z_ * (.15 - r_[:, 0])], 1); c = u[f[m]] - u[g_].mean(0)
    if (np.cross(c[:, 0], c[:, 1]) * c[:, 2]).sum() < 0: f[m] = f[m][:, ::-1]
q = v.copy(); left = q[:, 2] < 0; q[left, 2] *= -1
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
BONES = ["pelvis", "spine", "chest", "neck", "head"] + [b + s for s in "RL" for b in ("cla", "armH", "armI", "arm", "armE", "elbH", "fore", "foreT", "hand", "fin1", "fin2", "fin3", "thb", "thb2", "hipH", "thigh", "kneeH", "shin", "foot", "toe")]
B = {b: i for i, b in enumerate(BONES)}; W8 = np.zeros((len(v), len(BONES)))
pw = np.eye(7)[piece]
def chain(cuts, x):  # cuts: [(bone, end, half width of the blend)…], the last bone has no end
    w = {}; left_ = np.ones(len(x))
    for b, e, bl in cuts[:-1]: s = sm(x, e - bl, e + bl); w[b] = left_ * (1 - s); left_ = left_ * s
    w[cuts[-1][0]] = left_; return w
y = q[:, 1]
TW = [chain([("pelvis", 1.0, .06), ("spine", 1.13, .08), ("chest", 9, 1)], y), chain([("chest", 1.47, .035), ("neck", 1.56, .03), ("head", 9, 1)], y), chain([("neck", 1.545, .02), ("head", 9, 1)], y)]
sa = (q - S) @ AD; r_in = (q - S) @ AO
arm = chain([("cla", -.030, .035), ("armH", .012, .032), ("armI", .056, .034), ("arm", .165, .06), ("armE", UA - .032, .03), ("elbH", UA + .032, .03), ("fore", UA + FA * .45, .08), ("foreT", UA + FA - .005, .025), ("hand", UA + FA + .088, .010), ("fin1", UA + FA + JF[1], .005), ("fin2", UA + FA + JF[2], .004), ("fin3", 9, 1)], sa)
# the thumb bends by itself, not with the fingers
tm_ = np.where(THB, 1.0 * sm(sa - UA - FA, .012, .040), 0)
for b in ("fin1", "fin2", "fin3"): arm["hand"] = arm["hand"] + np.where(THB, arm[b], 0); arm[b] = np.where(THB, 0, arm[b])
tq = np.where(THB, sm(((q - W) @ AD - T1[0]) * .785 + (q[:, 0] - W[0] - T1[1]) * .62, -.006, .006), 0)
arm["thb"] = arm["hand"] * tm_ * (1 - tq); arm["thb2"] = arm["hand"] * tm_ * tq; arm["hand"] = arm["hand"] * (1 - tm_)
hd = K - H; hl = np.linalg.norm(hd); sl = (q - H) @ (hd / hl); sd = N - K; sl2 = hl + (q - K) @ (sd / np.linalg.norm(sd)); x = np.where(sl < hl, sl, np.maximum(sl2, hl))
leg = chain([("pelvis", -.005, .06), ("hipH", .085, .055), ("thigh", hl - .040, .038), ("kneeH", hl + .040, .038), ("shin", 9, 1)], x)
sh = leg.pop("shin"); an = sm(y, .115, .075); bf = sm(q[:, 0], .075, .115); leg["shin"] = sh * (1 - an); leg["foot"] = sh * an * (1 - bf); leg["toe"] = sh * an * bf
side = np.where(left, "L", "R"); cl = np.where((piece == 0) & (y > 1.33), .7 * sm(q[:, 2], .06, .14), np.where((piece == 1) & (y < 1.48), .55 * sm(q[:, 2], .03, .09), 0))
for g, ws in enumerate(TW + [arm, leg]):
    for b, w in ws.items():
        if b in B: W8[:, B[b]] += pw[:, g] * w
        else:
            for s in "RL": k = side == s; W8[k, B[b + s]] += (pw[:, g] * w)[k]
for k_, w_ in HW.items():
    for s_, kk in ((("R", k_), ("L", mp[k_])) if mp[k_] != k_ else (("R", k_),)):
        x_ = re_[kk]; W8[x_] = 0; W8[x_, B["pelvis"]] = w_[0]; W8[x_, B["hipH" + s_]] = w_[1]; W8[x_, B["thigh" + s_]] = w_[2]
for s_ in "RL":  # the ball in the shoulder
    for pc_, bn in ((BALL, "armI"),): k = (piece == pc_) & (side == s_); W8[k] = 0; W8[k, B[bn + s_]] = 1
W8 *= (1 - cl)[:, None]
for s_ in "RL": k = side == s_; W8[k, B["cla" + s_]] += cl[k]
for k_, w_ in zip(FO[0] + FO[1], FS + FE):  # the folds follow the bones of the points they are copies of
    for a_, b_ in ((k_, w_), (mp[k_], mp[w_])): W8[re_[a_]] = W8[re_[b_]]
idx = np.argsort(-W8, 1)[:, :4]; w4 = np.take_along_axis(W8, idx, 1); w4 /= w4.sum(1, keepdims=True); wq = np.round(w4 * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
fm, fcol = np.concatenate([FM, FM])[ok], np.concatenate([WEAR, WEAR])[ok]  # every face knows its muscle and what it wears
print("faces", len(f), "points", len(v), {MUS[k]: int((fm == k).sum()) for k in range(len(MUS))}, np.bincount(fcol))
o3 = np.concatenate([np.frombuffer(np.round(v * 10000).astype("<i2").tobytes(), np.uint8), np.frombuffer(f.astype("<u2").tobytes(), np.uint8), idx.astype(np.uint8).ravel(), wq.astype(np.uint8).ravel(), np.stack([fm, fcol + 16 * pr + 32 * (piece[f[:, 0]] == FOLD)], 1).astype(np.uint8).ravel()])
r = lambda t: "[" + ", ".join(f"{x:.4g}" for x in t) + "]"
open(OUT, "w").write("// Made by tools/body3d/build.py (our own model): don't edit by hand.\nexport const BODY = {\n  n: %d, t: %d,\n  bones: %s,\n  mus: %s,\n  joints: { %s },\n  data: \"%s\",\n};\n" % (len(v), len(f), str(BONES).replace("'", '"'), str(MUS).replace("'", '"'), ", ".join(f"{k}: {r(x)}" for k, x in J.items()), base64.b64encode(o3.tobytes()).decode()))
print("body3d.js", os.path.getsize(OUT) // 1024, "KB", "feet at", round(v[:, 1].min(), 4), "top", round(v[:, 1].max(), 3))
