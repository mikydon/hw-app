import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("LOOKS_OUT", "/tmp/hw-looks/")
from lib import *
R = 48.5  # the photo's edge is at 42 (of 58)
def start(px=376, k=1.0, s=40):
    reset(px, px, s); studio(k); ortho(136); area((-40, 62, 140), power=80000, size=70); area((60, -50, 130), power=42000, size=80, col="#e2ebff"); area((0, 0, 220), power=60000, size=150)
def seat(col, es=.5, z=1):
    """a thin even ring right at the photo's edge: whatever grows around it, the eye sees one clean circle in the middle (Michael, Dec 26)"""
    ring(42.5, z, mat("seat", col, 0, .5, emit=col, es=es), z=z, prof=[(-1.2, -1), (-1.2, .5), (-.6, 1), (.6, 1), (1.2, .5), (1.2, -1)])
def rot(o, *e): o.matrix_world = o.matrix_world @ Euler(e).to_matrix().to_4x4(); return o
def iron():
    seat('#9aa5b8', .4, 3)
    m = mat("st", "#aeb7c6", 1, .34, bump=.12, bscale=.9); d = mat("dk", "#2a2f3a", 1, .45)
    ring(R, 0, m, prof=[(-5.5, 0), (-5.5, 3), (-4, 4.4), (4, 4.4), (5.5, 3), (5.5, 0)]); ring(R, 0, d, z=4.2, prof=[(-1.6, -.5), (-1.6, .5), (1.6, .5), (1.6, -.5)])
    b = bm_mesh("b", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=2.7, radius2=2.3, depth=2.4), steel("bolt", .2, "#e3e8f0"), False)
    for k in range(8): obj(b, on_ring(tau * k / 8 + pi / 8, R, 5.4, spin=k))
def laurel():
    R = 49.6; seat('#b98420')
    g = gold(); g2 = gold("g2", .33, "#d9962a"); lf = [leaf("l", g, 14.5, 3.6, 1.1, 1.3), leaf("l2", g2, 13, 3.2, 1.2, .8)]; berry = bm_mesh("be", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.45), gold("g3", .18, "#ffd36a"))
    for sd in (1, -1):
        A = [-pi / 2 + sd * (.1 + 2.62 * i / 40) for i in range(41)]; tube([(cos(a) * R, sin(a) * R, 0) for a in A], [1.15 - .7 * i / 40 for i in range(41)], g2, 8)
        for i in range(13):
            a = -pi / 2 + sd * (.2 + 2.42 * i / 12); s = 1.02 - .22 * i / 12
            for q, off in ((0, .55), (1, -.55)):  # leaves in pairs, pointing along the branch
                M = Matrix.Translation((cos(a) * R, sin(a) * R, .8 + q * .5)) @ Matrix.Rotation(a + (0 if sd > 0 else pi) + off * (.95 if q == 0 else .85) , 4, "Z") @ Matrix.Rotation(.18, 4, "X") @ Matrix.Scale(s, 4); obj(lf[(i + q) % 2], M)
            if i % 3 == 1: obj(berry, Matrix.Translation((cos(a) * (R + 1.5), sin(a) * (R + 1.5), 3.4)))
        a = -pi / 2 + sd * 2.72; obj(lf[0], Matrix.Translation((cos(a) * R, sin(a) * R, 1)) @ Matrix.Rotation(a + (0 if sd > 0 else pi), 4, "Z") @ Matrix.Scale(.8, 4))
    # the ribbon that ties it at the bottom
    r = mat("rib", "#c22f3d", 0, .45, coat=.3)
    for sd in (1, -1):
        tube([(0, -R, 4.5), (sd * 4, -R + 2.6, 6), (sd * 7.5, -R + .8, 5.5), (sd * 6.5, -R - 2, 5), (0, -R, 4.6)], (1.5, .35), r, 8); tube([(0, -R, 4), (sd * 3, -R - 4, 4), (sd * 6.5, -R - 8, 3)], (1.5, .3), r, 8)
    obj(bm_mesh("kn", lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.9), r), Matrix.Translation((0, -R, 5.3)))
def chain():
    R = 47.6; seat('#7d8798')
    m = steel("c", .22, "#cfd6e2"); n = 22; W = 2 * pi * R / n
    def link(flat):
        P = []; h = W * .52; r = 2.5
        for k in range(28):
            w = tau * k / 28; y = sin(w) * r + (h if sin(w) >= 0 else -h) * .92; P.append((cos(w) * r * 1.12, y, 0) if flat else (0, y, cos(w) * r * 1.12))
        o = tube(P, 1.42, m, 12, True); me = o.data; D.objects.remove(o); return me
    L = [link(True), link(False)]
    for k in range(n): a = tau * k / n; obj(L[k % 2], Matrix.Translation((cos(a) * R, sin(a) * R, 2)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(.25 if k % 2 == 0 else .0, 4, "Y"))
def crown():
    seat('#c88f22')
    g = gold("g", .2); ring(R - .5, 0, g, prof=[(-4.6, 0), (-4.6, 2), (-3, 3.4), (-1, 2.6), (1, 2.6), (3, 3.4), (4.6, 2), (4.6, 0)])
    pearl = bm_mesh("p", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1), mat("pe", "#fff6ea", 0, .2, coat=.8))
    for k in range(40): a = tau * k / 40; obj(pearl, on_ring(a, R - .5, 3.6))
    # the crown: a band, five points with balls, leaning towards us
    T = Matrix.Translation((0, 46, 10)) @ Matrix.Rotation(.42, 4, "X"); n = 5; rr = 15.5; V, F = [], []; N = 120
    for i in range(N):
        a = tau * i / N; u = (a * n / tau) % 1; h = 5.2 + 8.3 * (1 - abs(u * 2 - 1)) ** 1.35
        for q, (r2, y) in enumerate(((rr, 0), (rr, h), (rr - 1.1, h), (rr - 1.1, 0))): V.append(((r2 + y * .16) * cos(a), y, (r2 + y * .16) * sin(a) * .62))
    for i in range(N): j = (i + 1) % N; F += [(i * 4 + q, i * 4 + (q + 1) % 4, j * 4 + (q + 1) % 4, j * 4 + q) for q in range(4)]
    me = mesh("cr", V, F, g, True); me.set_sharp_from_angle(angle=.7); obj(me, T)
    band = [((rr + .4) * cos(tau * i / 80), y, (rr + .4) * sin(tau * i / 80) * .62) for y in (0,) for i in range(80)]; o = tube(band, 1.15, g, 10, True); o.matrix_world = T; o = tube([(x * 1.03, 4.4, z * 1.03) for x, _, z in band], .75, g, 10, True); o.matrix_world = T
    rb, sp = mat("ruby", "#d3123a", .0, .06, coat=1, emit="#ff1f4b", es=.25), mat("sap", "#1f5fe0", 0, .06, coat=1, emit="#2f78ff", es=.25)
    for k in range(n):
        a = tau * (k + .5) / n; x, z = (rr + 2.3) * cos(a), (rr + 2.3) * sin(a) * .62; b = bm_mesh("b", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.75), D.materials["pe"]); obj(b, T @ Matrix.Translation((x, 14.6, z)))
    for k in range(12): a = tau * k / 12; e = bm_mesh("e", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.45), rb if k % 2 else sp); obj(e, T @ Matrix.Translation(((rr + .8) * cos(a), 2.3, (rr + .8) * sin(a) * .62)))
def gear():
    seat('#8793a8', .4, 4.6)
    m = mat("g", "#9ba6b8", 1, .3, bump=.05, bscale=1.2); d = mat("d", "#3a4150", 1, .4); n = 18; V, F, pts = [], [], []
    for k in range(n):
        for f, r in ((-.5, 48.5), (-.27, 49), (-.17, 55), (.17, 55), (.27, 49), (.5, 48.5)): a = tau * (k + f) / n; pts.append((a, r)) if f < .5 else None
    N = len(pts); inner = 42.6
    for a, r in pts:
        for rr, z in ((r, 0), (r, 5), (inner, 5), (inner, 0)): V.append((cos(a) * rr, sin(a) * rr, z))
    for i in range(N): j = (i + 1) % N; F += [(i * 4 + q, j * 4 + q, j * 4 + (q + 1) % 4, i * 4 + (q + 1) % 4) for q in range(4)]
    bevel(obj(mesh("g", V, F, m)), .5, 2); ring(45.6, 0, d, z=5, prof=[(-1, -.2), (-1, .25), (1, .25), (1, -.2)])
    c = bm_mesh("s", lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=1.5), steel("s", .15, "#eef2f8"))
    for k in range(9): obj(c, on_ring(tau * k / 9 + .17, 45.6, 5.2))
def thorn():
    R = 47.8; seat('#8c2c42')
    m = mat("w", "#a83350", 0, .5, two="#6e2036", tscale=.35, bump=.25, bscale=1.1); t = mat("t", "#e7a0a8", 0, .35, coat=.4); c = bm_mesh("t", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=1.5, radius2=.05, depth=6.6), t); n = 216
    for q in range(3):
        P = [((R + 2.1 * cos(9 * tau * i / n + q * tau / 3)) * cos(tau * i / n), (R + 2.1 * cos(9 * tau * i / n + q * tau / 3)) * sin(tau * i / n), 2.1 * sin(9 * tau * i / n + q * tau / 3)) for i in range(n)]; tube(P, 1.35 - q * .1, m, 10, True)
        for k in range(9):
            i = int((k + q / 3) * n / 9) % n; p = Vector(P[i]); a = tau * i / n; out = Vector((cos(a), sin(a), 0))  + Vector((-sin(a), cos(a), 0)) * .55 + Vector((0, 0, .5))
            obj(c, Matrix.Translation(p + out.normalized() * 3.4) @ out.to_track_quat("Z", "Y").to_matrix().to_4x4())
    rose(-pi / 2, R + 1.5, 6.4, "#d81b46")
def rose(a, r, s, col):
    m = mat("ro", col, 0, .45, sub=.15, coat=.1); lf = leaf("rl", mat("gl", "#2f7d46", 0, .4, coat=.25), 9, 3, .8, 1)
    for k in range(3): obj(lf, Matrix.Translation((cos(a) * r, sin(a) * r, 3)) @ Matrix.Rotation(k * 2.1 + .6, 4, "Z"))
    for lay, (n, rr, h, op) in enumerate(((3, .28, 1.25, .15), (4, .5, 1.1, .3), (5, .78, .85, .55), (6, 1.05, .5, .85))):
        for k in range(n):
            V, F = [], []; w0 = tau * (k + lay * .37) / n; half = 1.25 * pi / n
            for j in range(9):
                t = j / 8
                for i in range(11): u = i / 10 * 2 - 1; w = w0 + u * half; rad = s * rr * (.35 + .75 * t ** (1 / (1 + op))) * (1 + .1 * abs(u)); V.append((cos(w) * rad, sin(w) * rad, s * (h * t ** (1 + op) * (1 - .22 * u * u)) - (s * .25 * op * max(0, t - .7) / .3)))
            for j in range(8):
                for i in range(10): b = j * 11 + i; F.append((b, b + 1, b + 12, b + 11))
            o = obj(mesh("p", V, F, m, True), Matrix.Translation((cos(a) * r, sin(a) * r, 4))); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .25
def blossom(M, s, mp, mc, ms):
    pt = lambda t: (sin(pi * min(1, t * .72 + .1)) ** .8) * (1 if t < .9 else 1 - (t - .9) * 3)
    if "bl" not in D.meshes: leaf("bl", mp, 1, .37, .035, -.05, pt, 9, 12, notch=.2)
    for k in range(5): obj(D.meshes["bl"], M @ Matrix.Rotation(tau * k / 5, 4, "Z") @ Matrix.Rotation(.2, 4, "X") @ Matrix.Rotation(.07, 4, "Y") @ Matrix.Scale(s, 4))
    c = D.meshes.get("bc") or bm_mesh("bc", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.15), mc); d = D.meshes.get("bd") or bm_mesh("bd", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.055), ms)
    st = D.meshes.get("bs") or bm_mesh("bs", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=5, radius1=.018, radius2=.018, depth=.42), mc)
    obj(c, M @ Matrix.Scale(s, 4) @ Matrix.Translation((0, 0, .1)))
    for k in range(10):
        w = tau * k / 10; v = Vector((cos(w) * .36, sin(w) * .36, .42)); obj(d, M @ Matrix.Scale(s, 4) @ Matrix.Translation(v)); obj(st, M @ Matrix.Scale(s, 4) @ Matrix.Translation(v * .55 + Vector((0, 0, .04))) @ v.to_track_quat("Z", "Y").to_matrix().to_4x4())
def petal():
    R = 50.8; seat('#c85f8a')
    mp = mat("pp", "#ff9dc0", 0, .55); mc = mat("pc", "#d23a78", 0, .5); ms = mat("ps", "#ffd766", 0, .4); br = mat("br", "#5b3a36", 0, .8, bump=.4, bscale=1.2); n = 160
    tube([((R + 1.2 * sin(5 * tau * i / n)) * cos(tau * i / n), (R + 1.2 * sin(5 * tau * i / n)) * sin(tau * i / n), 0) for i in range(n)], 1.5, br, 9, True)
    g = leaf("yl", mat("yl", "#a5532f", 0, .4, coat=.2), 7, 2, .7, .8)
    for k in range(20):
        a = tau * k / 20 + pi / 2; s = 8.9 if k % 2 == 0 else 7.7; blossom(on_ring(a, R, 3 + 2.4 * (k % 2), spin=rnd(k) * 6) @ Euler(((rnd(k + 20) - .5) * .4, (rnd(k + 30) - .5) * .4, 0)).to_matrix().to_4x4(), s, mp, mc, ms)
        if k % 2: obj(g, on_ring(a + .157, R + 3, 1.5, spin=(rnd(k + 40) - .5) * .8))
def crystalmesh(name, m, L, W, n=6, seed=0):
    V = [(0, -L * .12, 0)] + [(cos(tau * k / n) * W * (.8 + .4 * rnd(seed + k)), 0, sin(tau * k / n) * W) for k in range(n)] + [(cos(tau * k / n) * W * (.75 + .35 * rnd(seed + k)), L * (.68 + .1 * rnd(seed + 9 + k)), sin(tau * k / n) * W * .9) for k in range(n)] + [(W * .15, L, 0)]
    F = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + k, 1 + n + k, 1 + n + (k + 1) % n, 1 + (k + 1) % n) for k in range(n)] + [(1 + n + k, 1 + 2 * n, 1 + n + (k + 1) % n) for k in range(n)]
    return mesh(name, V, F, m)
def crystals(cols, em, base, seed=0, inner=True, es=.35):
    ms = [mat("c%d" % i, c, 0, .08, coat=1, emit=em, es=es, spec=.9) for i, c in enumerate(cols)]
    seat(em, .45); ring(R - 2, 2.3, base, b=2)
    for k in range(48):
        q = k; a = tau * k / 48 + (rnd(seed + k % 8) - .5) * .08; k = k % 8; big = k % 4 == 0; L = (12 if big else 6.5) * (.75 + .5 * rnd(seed + k + 7)); me = crystalmesh("c", ms[k % len(ms)], L, 2.1 if big else 1.5, 6, seed + k)
        out = True; obj(me, on_ring(a, R - 2 + (0 if out else 1), 1.5 + rnd(k) * 2, spin=(0 if out else pi) + (rnd(seed + k + 13) - .5) * .7, tilt=.35) @ Matrix.Scale(1 if out else .55, 4))
def ice(): crystals(["#bfeaff", "#7cc9f7", "#e8f8ff"], "#4aa8e8", mat("ib", "#9ad8fa", 0, .12, coat=1, emit="#3c96d8", es=.3), 3)
def amethyst(): crystals(["#a45cf0", "#7a35d6", "#d3a6ff"], "#7a2be2", mat("ab", "#4a4658", 0, .75, bump=.6, bscale=.7), 77, es=.45)
def obsidian(): crystals(["#1a1526", "#0f0c18", "#2b2042"], "#5b2fd0", mat("ob", "#120e1c", 0, .2, coat=1, emit="#6b3df0", es=.25), 131, es=.16)
def vine():
    R = 47.6; seat('#4b9a55')
    st = mat("st", "#7a5a34", 0, .7, bump=.3, bscale=1.4); g = [mat("g1", "#2f8f4a", 0, .38, coat=.35, two="#1f6b37", tscale=.3), mat("g2", "#5bb55a", 0, .4, coat=.3)]; n = 200
    for q in range(2): tube([((R + 1.9 * cos(6 * tau * i / n + q * pi)) * cos(tau * i / n), (R + 1.9 * cos(6 * tau * i / n + q * pi)) * sin(tau * i / n), 1.9 * sin(6 * tau * i / n + q * pi)) for i in range(n)], 1.1 - .3 * q, st, 8, True)
    def ivy(name, m):  # five lobes, like ivy
        P = [(0, 0), (2.6, -1.1), (5.6, .3), (4, 2.6), (6, 5.4), (2.9, 5.8), (0, 10)]; P = P + [(-x, y) for x, y in P[-2:0:-1]]; V = [(0, 2.6, 1.15)] + [(x, y, 0 if i % 2 else -.5) for i, (x, y) in enumerate(P)]; N = len(P)
        return mesh(name, V, [(0, 1 + i, 1 + (i + 1) % N) for i in range(N)], m)
    L = [ivy("i1", g[0]), ivy("i2", g[1])]
    for k in range(32): a = tau * k / 32; obj(L[k % 4 == 0], on_ring(a, R + 1, 2.4 + (k % 2) * 1.4, spin=(.75 if k % 2 else -.75) + (rnd(k + 8) - .5) * .3, tilt=.25, s=.92 if k % 4 == 0 else .8))
    mp = mat("wp", "#ffffff", 0, .5, sub=.15); mc = mat("wc", "#f2b632", 0, .5)
    for k, a in enumerate(pi / 4 + pi / 2 * q for q in range(4)): blossom(on_ring(a, R + 3, 6, spin=k), 5.6, mp, mc, mc)
def plate():
    seat('#aab3c4', .4, 3)
    rb = mat("r", "#d1202f", 0, .55, bump=.04, bscale=2); st = steel("s", .22); wh = mat("w", "#f4f4f4", 0, .5); dk = mat("d", "#15171c", 0, .6)
    ring(R, 0, rb, prof=[(-3.4, 0), (-3.4, 2.4), (-2.8, 3), (2.2, 3), (3, 5), (6.6, 5), (7.8, 3.8), (7.8, 0)]); ring(R - 4.2, 0, st, prof=[(-1.8, 0), (-1.8, 3.4), (-1.2, 4), (.6, 4), (1, 3.4), (1, 0)]); ring(R + 7.6, 0, dk, prof=[(-.3, 0), (-.3, 3.4), (.7, 2.8), (.7, 0)])
    for a0, tx in ((pi / 2, "HW APP"), (-pi / 2, "25 KG")):
        for q, ch in enumerate(tx):
            if ch == " ": continue
            c = D.curves.new("t", "FONT"); c.body = ch; c.size = 6.6; c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = .45; c.offset = .12; c.materials.append(wh); o = link(D.objects.new("t", c)); up = a0 > 0
            a = a0 + (-1 if up else 1) * (q - (len(tx) - 1) / 2) * .118; o.matrix_world = on_ring(a, R + 4.6, 5.3, spin=0 if up else pi)
    for a0 in (0, pi): tube([((R + 4.7) * cos(a0 + (i / 20 - .5) * 1.5), (R + 4.7) * sin(a0 + (i / 20 - .5) * 1.5), 5) for i in range(21)], (.75, .5), wh, 8)
    for k in range(6): obj(bm_mesh("b", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=1.2, radius2=1.05, depth=1.2), D.materials["s"], False), on_ring(tau * k / 6 + .5, R - 1.2, 3.4))
def stars():
    seat('#c98d1c')
    g = gold("g", .2, "#ffc83d"); g2 = gold("g2", .3, "#f3a81f"); ring(R, .8, g2)
    for k in range(18):
        a = tau * k / 18 + pi / 2; s = 1.95 if k % 6 == 0 else 1.3 if k % 2 == 0 else .75; o = obj(star("s", g if k % 2 == 0 else mat("wh", "#f4f0e2", 1, .22), 5, 2.45, 1.7), on_ring(a, R + (0 if k % 2 == 0 else 1), 2.6, s=s)); bevel(o, .35, 2)
def sunf():
    seat('#d99420', .5, 2)
    g = gold("g", .22, "#ffb92e"); ring(R - 3, 0, g, prof=[(-3, 0), (-3, 2), (-1.5, 3.6), (1.5, 3.6), (3, 2), (3, 0)])
    for k in range(32):
        big = k % 2 == 0; L, W = (14, 3.9) if big else (10, 3); V = [(-W, 0, 0), (W, 0, 0), (0, L, .2), (0, 0, 2.4)]
        if not big: V = [(-W, 0, 0), (W, 0, 0), (1.6 * W, L, .2), (0, 0, 2)]
        obj(mesh("r", V, [(0, 3, 2), (3, 1, 2), (0, 2, 1)], g), on_ring(tau * k / 32, R - 1.5, .6))
    d = bm_mesh("d", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1), mat("am", "#ff7a1a", 0, .08, coat=1, emit="#ff8a2a", es=.5))
    for k in range(16): obj(d, on_ring(tau * k / 16, R - 3, 3.6))
def diamond():
    seat('#9fd8f5')
    st = steel("s", .16, "#dfe5ef"); ring(R, 0, st, prof=[(-3.8, 0), (-3.8, 2), (-3, 2.8), (3, 2.8), (3.8, 2), (3.8, 0)]); D0 = mat("di", "#dff4ff", .92, .03, coat=1, emit="#8fd6ff", es=.12); D1 = mat("d2", "#6fc6ff", .9, .03, coat=1, emit="#2f9cff", es=.18); G = [gem("g", D0, 1), gem("g2", D1, 1)]
    for k in range(24):
        a = tau * k / 24 + pi / 2; b = k % 6 == 0; s = 8 if b else 4.6; obj(G[1 if b else 0], on_ring(a, R, 4.2, spin=rnd(k) * .8) @ Euler(((rnd(k) - .5) * .5, (rnd(k + 5) - .5) * .5, 0)).to_matrix().to_4x4() @ Matrix.Scale(s, 4))
        for j in (-.13, .13): obj(D.meshes.get("pr") or bm_mesh("pr", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.95), st), on_ring(a + j, R + 3.1, 3)); obj(D.meshes["pr"], on_ring(a + j, R - 3.1, 3))
def bolt():
    seat('#6d7896', .4, 2)
    g = mat("y", "#ffd23f", .6, .22, emit="#ffb700", es=.35); ring(R - 1, 0, steel("s", .25, "#59627a"), prof=[(-4.4, 0), (-4.4, 2.4), (-3.4, 3.4), (3.4, 3.4), (4.4, 2.4), (4.4, 0)]); ring(R - 1, 0, g, z=3.4, prof=[(-1, -.3), (-1, .5), (1, .5), (1, -.3)])
    P = [(1.6, 10), (-4.4, -.8), (-.6, -.8), (-2.2, -10), (4.6, 2), (.8, 2), (4, 10)]; N = len(P); V = [(x, y, z) for z in (0, 3) for x, y in P]; F = [tuple(range(N))[::-1], tuple(range(N, 2 * N))] + [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)]; me = mesh("b", V, F, g)
    for k in range(4): bevel(obj(me, on_ring(tau * k / 4 + pi / 4, R + .5, 3.6, spin=-.35, s=.98)), .5, 2)
def halo():
    seat('#e8b84a')
    g = mat("h", "#ffd97a", 1, .16, emit="#ffc23a", es=.5); ring(R - 1, 2.3, gold("g", .18, "#ffcf66"), b=2.2)
    tube([(24 * cos(tau * i / 90), 50.5 + 5.6 * sin(tau * i / 90), 10 + 10 * -sin(tau * i / 90)) for i in range(90)], 1.75, g, 12, True)
    w = mat("fe", "#ffffff", 0, .6); w2 = mat("fe2", "#e3e9f7", 0, .6); pf = lambda t: (min(1, .35 + t * 3) * (1 - max(0, t - .7) ** 1.6 * 6)) ** .8; f = [leaf("f", w, 17, 3.1, .55, 1.2, pf), leaf("f2", w2, 17, 3.1, .55, 1.2, pf)]
    for sd in (1, -1):
        for row, (n, L, r0, z0, op) in enumerate(((10, 1.12, 1.5, .5, .78), (10, .8, .8, 2.4, .62), (9, .52, 0, 4.2, .45))):
            for k in range(n):
                t = k / (n - 1); a = -1.0 + 1.25 * t; x, y = cos(a) * (R - 1 + r0), sin(a) * (R - 1 + r0); d = a + pi / 2 - op * (1.15 - .45 * t)
                obj(f[(k + row) % 2], Matrix.Translation((sd * x, y, z0 + (n - k) * .16)) @ Matrix.Rotation(sd * (d - pi / 2), 4, "Z") @ Matrix.Rotation(.08, 4, "X") @ Matrix.Scale(L * (.6 + .4 * sin(pi * (.12 + .7 * t))), 4))
# new ones
def barbell():
    seat('#7f8aa0', .4)
    st = mat("k", "#b9c1ce", 1, .3); sm = steel("s", .16, "#e2e7ef"); n = 260; A0 = .62
    P = [((R - 1) * cos(-pi / 2 + A0 + (tau - 2 * A0) * i / n), (R - 1) * sin(-pi / 2 + A0 + (tau - 2 * A0) * i / n), 5) for i in range(n + 1)]; tube(P, 1.75, sm, 14)
    # knurling: fine crossed grooves on two stretches
    for a0, a1 in ((.1, .95), (pi - .95, pi - .1)):
        for q in (1, -1):
            for s in range(5): tube([((R - 1 + 1.75 * cos(w)) * cos(a0 + (a1 - a0) * i / 90), (R - 1 + 1.75 * cos(w)) * sin(a0 + (a1 - a0) * i / 90), 5 + 1.75 * sin(w)) for i in range(91) for w in (q * i * .42 + s * tau / 5,)], .2, st, 5)
    cs = [("#d1202f", 9.2, 3), ("#1f63d6", 8.3, 2.5), ("#f2b91d", 7.2, 2.1), ("#22a35a", 5.8, 1.8)]
    for sd in (1, -1):
        s0 = A0 + .02
        obj(bm_mesh("co", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=3, radius2=3, depth=1.6), sm), on_ring(-pi / 2 + sd * (s0 + .03), R - 1, 5) @ Matrix.Rotation(pi / 2, 4, "X"))
        t = s0 - .02
        for c, r, w in cs:
            t -= (w / 2 + .15) / (R - 1); m = mat("p" + c, c, 0, .5); M = on_ring(-pi / 2 + sd * t, R - 1, 5) @ Matrix.Rotation(pi / 2, 4, "Y")
            pr = [(0, -w / 2), (r - .7, -w / 2), (r, -w / 2 + .6), (r, w / 2 - .6), (r - .7, w / 2), (r * .62, w / 2), (r * .55, w / 2 - .5), (r * .3, w / 2 - .5), (0, w / 2)]; V, F = [], []; N = 48
            for i in range(N):
                for q, (rr, z) in enumerate(pr): V.append((max(rr, .01) * cos(tau * i / N), max(rr, .01) * sin(tau * i / N), z))
            for i in range(N): j = (i + 1) % N; F += [(i * 9 + q, j * 9 + q, j * 9 + q + 1, i * 9 + q + 1) for q in range(8)]
            me = mesh("pl", V, F, m, True); me.set_sharp_from_angle(angle=.6); obj(me, on_ring(-pi / 2 + sd * t, R - 1, 5) @ Matrix.Rotation(pi / 2, 4, "Y")); t -= (w / 2 + .15) / (R - 1)
        obj(bm_mesh("sl", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=30, radius1=2.3, radius2=2.3, depth=3.4), sm), on_ring(-pi / 2 + sd * (t - .035), R - 1, 5) @ Matrix.Rotation(pi / 2, 4, "Y"))
def magma():
    seat('#7a2a12', .6)
    m = D.materials.new("m"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; tc = nt.nodes.new("ShaderNodeTexCoord"); v = nt.nodes.new("ShaderNodeTexVoronoi"); v.feature = "DISTANCE_TO_EDGE"; v.inputs["Scale"].default_value = .17
    ns = nt.nodes.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = .25; mx = nt.nodes.new("ShaderNodeMixRGB"); mx.inputs[0].default_value = .06; mp = nt.nodes.new("ShaderNodeVectorMath"); mp.operation = "SCALE"; mp.inputs["Scale"].default_value = 60
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"]); nt.links.new(ns.outputs["Color"], mp.inputs[0]); nt.links.new(tc.outputs["Object"], mx.inputs[1]); nt.links.new(mp.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], v.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = lin("#ffe27a"); e[1].position = .16; e[1].color = (0, 0, 0, 1); x = e.new(.05); x.color = lin("#ff5a12"); x = e.new(.1); x.color = lin("#8a1606")
    nt.links.new(v.outputs["Distance"], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 2.4; b.inputs["Base Color"].default_value = lin("#241c1c"); b.inputs["Roughness"].default_value = .8
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .9; bp.inputs["Distance"].default_value = 2; nt.links.new(v.outputs["Distance"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    n, sd = 220, 26; V, F = [], []
    for i in range(n):
        a = tau * i / n
        for k in range(sd): w = tau * k / sd; d = 1 + .28 * noise.noise(Vector((cos(a) * 7, sin(a) * 7, w * 1.1 if w < pi else (tau - w) * 1.1))); V.append(((R + cos(w) * 5.4 * d) * cos(a), (R + cos(w) * 5.4 * d) * sin(a), sin(w) * 4.6 * d))
    for i in range(n):
        for k in range(sd): j = (i + 1) % n; F.append((i * sd + k, j * sd + k, j * sd + (k + 1) % sd, i * sd + (k + 1) % sd))
    obj(mesh("mg", V, F, m, True))
def dragon():
    """a dragon that bites its tail: a body that gets thinner, rows of scales, back spikes, a head with horns"""
    g = mat("dg", "#1fae6b", .55, .3, coat=.5, two="#0c6b4d", tscale=.12); bl = mat("db", "#e8c66a", .5, .35); hn = mat("hn", "#f6e6b8", .2, .3, coat=.4); ey = mat("ey", "#ffdf3d", 0, .1, emit="#ffb400", es=2); n = 300; a0 = pi / 2 - .1
    A = [a0 - (tau - .3) * i / n for i in range(n + 1)]; rad = [5.0 * (1 - .82 * (i / n) ** 1.7) * (.86 + .14 * min(1, i / 30)) for i in range(n + 1)]
    Q = [43.7 + r for r in rad]; seat('#157a4c'); tube([(q * cos(a), q * sin(a), 3) for q, a in zip(Q, A)], rad, g, 16)
    sc = mesh("sc", [(-1, 0, 0), (0, -1.5, .35), (1, 0, 0), (0, .5, .7), (0, .6, 0)], [(0, 1, 3), (1, 2, 3), (2, 4, 3), (4, 0, 3)], g); sp = mesh("sp", [(-.55, 0, 0), (.55, 0, 0), (0, -1.6, 2.6), (0, 1.4, 0)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)], bl)
    i = 6
    while i < n - 6:
        a, r = A[i], rad[i]; tg = Vector((sin(a), -cos(a), 0)); ot = Vector((cos(a), sin(a), 0)); c = Vector((Q[i] * cos(a), Q[i] * sin(a), 3)); s = r * .42; row = int((i / 3)) % 2
        for q in range(-3, 4):
            w = pi / 2 + (q + row * .5) * .42; nn = ot * cos(w) + Vector((0, 0, 1)) * sin(w)
            if nn.z < -.1: continue
            X = nn.cross(tg).normalized(); M = Matrix((X, -tg, nn)).transposed().to_4x4(); M.translation = c + nn * r * .93; obj(sc, M @ Matrix.Scale(s, 4))
        M = Matrix((Vector((0, 0, 1)), -tg, ot)).transposed().to_4x4(); M.translation = c + ot * r * .9 + Vector((0, 0, .6)); obj(sp, M @ Matrix.Scale(r * .5, 4)); i += max(2, int(r * .72))
    # head, looking along the ring at the tail's tip
    a = A[0] + .02; H = Matrix.Translation(((R + .8) * cos(a), (R + .8) * sin(a), 4.4)) @ Matrix.Rotation(a + pi / 2, 4, "Z") @ Matrix.Scale(1.75, 4)  # x = forwards, y = inwards/outwards
    def blob(P, m): return tube(P[0], P[1], m, 14)
    for M in [H]:
        o = blob(([(-3, 0, 0), (0, 0, .5), (3, 0, .9), (6, 0, .5), (9, 0, .1), (11.4, 0, -.2)], [(3.4, 3.1), (4.3, 3.7), (4, 3.2), (2.9, 2.2), (2.7, 1.8), (1.4, 1)]), g); o.matrix_world = M
        o = blob(([(1, 0, -2), (4, 0, -3.3), (8, 0, -3.9), (10.4, 0, -3.9)], [(3, 1.4), (2.8, 1.2), (2, .9), (1, .6)]), g); o.matrix_world = M @ Matrix.Rotation(.14, 4, "Y")
        for sd in (1, -1):
            o = tube([(.5, sd * 2.6, 2.6), (-3, sd * 4.2, 4.2), (-7.5, sd * 5.2, 5), (-11, sd * 4.6, 6.6)], [1.15, .95, .6, .12], hn, 10); o.matrix_world = M; o = tube([(-.5, sd * 3.8, .6), (-3.6, sd * 6, .8), (-6, sd * 7, 1.6)], [.9, .6, .1], hn, 8); o.matrix_world = M
            e = obj(bm_mesh("e", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.95), ey), M @ Matrix.Translation((4.1, sd * 2.6, 2.7))); obj(bm_mesh("pu", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.5), mat("bk", "#0a0a0a", 0, .2)), M @ Matrix.Translation((4.35, sd * 2.75, 3.35)) @ Matrix.Diagonal((.5, 1, .7, 1)))
            o = tube([(2.4, sd * 1.9, 3.7), (4.6, sd * 3.1, 3.7), (6.4, sd * 2.7, 2.6)], [.55, .6, .2], g, 8); o.matrix_world = M; obj(bm_mesh("nz", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.42), D.materials["bk"]), M @ Matrix.Translation((10.4, sd * 1.1, 1.1)))
            for x in (6.4, 8, 9.6): obj(bm_mesh("th", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.42, radius2=.03, depth=1.7), hn), M @ Matrix.Translation((x, sd * (2.9 - .2 * (x - 5)), -1.6)) @ Matrix.Rotation(pi, 4, "X"))
FN = dict(iron=iron, laurel=laurel, chain=chain, crown=crown, gear=gear, thorn=thorn, petal=petal, ice=ice, amethyst=amethyst, obsidian=obsidian, vine=vine, plate=plate, stars=stars, sun=sunf, diamond=diamond, bolt=bolt, halo=halo, barbell=barbell, magma=magma, dragon=dragon)
if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    for n in (a or FN):
        try: start(); FN[n](); render(OUT + "f_%s.png" % n)
        except Exception as e:
            import traceback; print("ERR", n); traceback.print_exc()
