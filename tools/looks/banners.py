import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("LOOKS_OUT", "/tmp/hw-looks/")
from lib import *
W, H = 880, 326
def go(stops, k=1.0, s=40, exp=0.0): reset(W, H, s, False, exposure=exp); world(stops, k)
def fbm(x, y, o=5, s=0.0): return noise.fractal(Vector((x, y, s)), 1.0, 2.0, o)
def ridged(x, y, o=5, s=0.0):
    v, a, f = 0, .5, 1
    for i in range(o): n = 1 - abs(noise.noise(Vector((x * f, y * f, s + i * 9.1)))) * 2; v += a * max(0, n) ** 2; a *= .5; f *= 2.1
    return v
def land(fn, x0, x1, y0, y1, nx, ny, m, smooth=False, tri=True, jit=0.0, cols=None):
    V, F = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny; x += (rnd(i * 31 + j * 17) - .5) * jit * (x1 - x0) / nx; y += (rnd(i * 13 + j * 41) - .5) * jit * (y1 - y0) / ny; V.append((x, y, fn(x, y)))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F += [(a, a + 1, a + nx + 2), (a, a + nx + 2, a + nx + 1)] if (i + j) % 2 else [(a, a + 1, a + nx + 1), (a + 1, a + nx + 2, a + nx + 1)]
    me = mesh("land", V, F, None, smooth); ms = m if isinstance(m, list) else [m]
    for q in ms: me.materials.append(q)
    if cols:
        for p in me.polygons: p.material_index = cols(p.center, p.normal)
    return obj(me)
def fog(col, d, a, power=1.0):  # colour by distance: every material mixes towards the air
    for m in D.materials:
        if m.get("nofog") or not m.use_nodes: continue
        nt = m.node_tree; out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); src = out.inputs["Surface"].links[0].from_socket
        cd = nt.nodes.new("ShaderNodeCameraData"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = d; mr.inputs["To Max"].default_value = a; nt.links.new(cd.outputs["View Distance"], mr.inputs["Value"])
        e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = lin(col); mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(mr.outputs[0], mx.inputs[0]); nt.links.new(src, mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"])
def glow(name, col, s): m = mat(name, "#000000", 0, 1, emit=col, es=s, spec=0); m["nofog"] = 1; return m
def ball(p, r, m, sub=4, smooth=True): return obj(bm_mesh("ball", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1), m, smooth), Matrix.Translation(p) @ Matrix.Scale(r, 4))
def pine(m, tr, n=4, seg=7, snow=None):
    def f(bm):
        for k in range(n):
            t = k / n; r = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=.42 * (1 - t * .72), radius2=.02, depth=.52, matrix=Matrix.Translation((0, 0, .34 + t * .72)) @ Matrix.Rotation(k * .7, 4, "Z"))
            if snow:
                r = bmesh.ops.create_cone(bm, cap_ends=False, segments=seg, radius1=.3 * (1 - t * .72), radius2=.0, depth=.38, matrix=Matrix.Translation((0, 0, .425 + t * .72)) @ Matrix.Rotation(k * .7, 4, "Z"))
                for fc in {fc for v in r["verts"] for fc in v.link_faces}: fc.material_index = 1
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=5, radius1=.07, radius2=.06, depth=.3, matrix=Matrix.Translation((0, 0, .05)))
        for fc in {fc for v in r["verts"] for fc in v.link_faces}: fc.material_index = 2 if snow else 1
    me = bm_mesh("pine", f, m, False)
    if snow: me.materials.append(snow)
    me.materials.append(tr); return me
def stars_(n, y=900, m=None, spread=900, zlo=0, zhi=420):
    m = m or glow("star", "#ffffff", 3); me = bm_mesh("st", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1), m, False)
    for i in range(n): obj(me, Matrix.Translation(((rnd(i) - .5) * 2 * spread, y, zlo + rnd(i + 500) * (zhi - zlo))) @ Matrix.Scale(.5 + 1.1 * rnd(i + 900) ** 6, 4))
def desert():
    go([(0, "#7a3b22"), (.5, "#ffc27a"), (.53, "#f79a5c"), (.6, "#e06a52"), (.75, "#8a4470"), (1, "#40305e")], .8)
    def f(x, y):
        w = fbm(x * .007, y * .007, 2) * 44; u = (y * .0165 + (x + w) * .0052 + w * .012) % 1; h = (u / .72 if u < .72 else (1 - u) / .28); return (h ** 1.25) * (17 + 9 * noise.noise(Vector((x * .008, y * .01, 4)))) + fbm(x * .02, y * .02, 3) * 1.2
    m = mat("sand", "#e79a56", 0, .95, spec=.1, bump=.12, bscale=.9); land(f, -230, 230, -40, 330, 300, 260, m, True); persp((0, -62, 36), (0, 110, 24), 34); sun_from((-.75, .62, .34), 5.5, "#ffd09a", .03)
    ball((112, 470, 78), 20, glow("sun", "#fff0c4", 2)); cact = mat("cac", "#3d5a3a", 0, .8)
    for x, y, s in ((40, 20, 1.0), (62, 46, .85)):
        z = f(x, y)
        for P in ([(0, 0, -2), (0, 0, 13)], [(0, 0, 5), (3.6, 0, 5.4), (3.9, 0, 10)], [(0, 0, 7), (-3.2, 0, 7.4), (-3.5, 0, 11)]):
            P = [Vector(p) for p in P]; o = tube(P, 1.15, cact, 10); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Scale(s, 4); ball(Vector((x, y, z)) + P[-1] * s, 1.15 * s, cact, 2)
    fog("#f2a56e", (120, 420), .8)
def matterhorn(x, y, x0, y0, h, w, tw=.0):
    dx, dy = (x - x0) / w, (y - y0) / w; a = math.atan2(dy, dx) + tw; r = math.hypot(dx, dy); f = 1 - .24 * abs(cos(2 * a)) ; return h * max(0, 1 - (r * f * 1.25) ** .72)
def peaks(night=False):
    go([(0, "#5b6d92"), (.5, "#ffd9b8"), (.545, "#f3b9b0"), (.62, "#9fb0dc"), (1, "#3f6bbd")], .95)
    def f(x, y): return max(matterhorn(x, y, 66, 150, 104, 92, .5), matterhorn(x, y, -78, 210, 82, 100, .2), matterhorn(x, y, -8, 260, 70, 90), matterhorn(x, y, 168, 250, 88, 110, .9)) * (.86 + .2 * ridged(x * .03, y * .03, 4)) + ridged(x * .02, y * .02, 4, 3) * 16 - 14
    rock, rk2, sn = mat("rock", "#5b6178", 0, .9), mat("rock2", "#474c63", 0, .9), mat("snow", "#f7faff", 0, .7)
    land(f, -260, 260, 40, 380, 130, 90, [rock, rk2, sn], False, jit=.7, cols=lambda c, n: 2 if (n.z > .5 and c.z > 24 + 9 * noise.noise(Vector((c.x * .05, c.y * .05, 0)))) or (c.z > 66 and n.z > .33) else (0 if rnd(int(c.x * 7 + c.y * 3)) > .45 else 1))
    pm, tr = mat("pi", "#24473f", 0, .9), mat("tr", "#3a2a20", 0, .9); p = pine(pm, tr)
    g = lambda x, y: 5 * fbm(x * .02, y * .02, 3, 8) - 4; land(g, -170, 170, -30, 80, 60, 24, mat("gr", "#3c6353", 0, .95), False, jit=.6)
    for i in range(190): x, y = (rnd(i) - .5) * 260, 6 + rnd(i + 200) * 66; obj(p, Matrix.Translation((x, y, g(x, y) - .5)) @ Matrix.Rotation(i, 4, "Z") @ Matrix.Scale(7 + 5 * rnd(i + 77), 4))
    persp((0, -66, 21), (0, 100, 28), 30); sun_from((-.8, -.25, .42), 4.6, "#ffd2a6", .02); sun_from((.5, -.7, .5), .5, "#9fb8ff"); fog("#d7c4d4", (130, 440), .6)
def snow():
    go([(0, "#22345c"), (.5, "#ffb98a"), (.54, "#d58fa5"), (.62, "#5c6fb0"), (1, "#1b2b5e")], .75)
    def f(x, y): return 7 * fbm(x * .018, y * .018, 3) + max(0, abs(x) - 62) * .28 + max(0, y - 90) * .06
    sn = mat("snow", "#eaf2ff", 0, .75, sub=.05); land(f, -230, 230, -40, 210, 110, 60, sn, True)
    mt = lambda x, y: max(matterhorn(x, y, -70, 300, 90, 120, .3), matterhorn(x, y, 40, 330, 104, 130, .8), matterhorn(x, y, 160, 300, 84, 120)) * (.85 + .25 * ridged(x * .028, y * .028, 4)) - 6
    land(mt, -330, 330, 200, 460, 110, 60, [mat("rk", "#4f5b80", 0, .9), sn], False, jit=.6, cols=lambda c, n: 1 if n.z > .42 or rnd(int(c.x * 3 + c.y)) > .8 else 0)
    p = pine(mat("pi", "#1f4a48", 0, .9), mat("tr", "#3a2a20", 0, .9), 4, 8, mat("ps", "#f4f8ff", 0, .7))
    for i in range(130):
        x, y = (rnd(i) - .5) * 300, rnd(i + 200) * 170
        if abs(x - 26) < 25 and y < 96 or abs(x) < 20 and y < 60: continue
        obj(p, Matrix.Translation((x, y, f(x, y) - .6)) @ Matrix.Rotation(i, 4, "Z") @ Matrix.Scale(11 + 7 * rnd(i + 77), 4))
    # a cabin with lit windows
    wd, rf, wn = mat("wd", "#7a4c2e", 0, .8), sn, glow("wn", "#ffc566", 5); T = Matrix.Translation((26, 60, f(26, 60) - .5)) @ Matrix.Rotation(-.45, 4, "Z")
    cube = lambda m, M: obj(bm_mesh("cu", lambda bm: bmesh.ops.create_cube(bm, size=1), m, False), T @ M)
    cube(wd, Matrix.Translation((0, 0, 4)) @ Matrix.Diagonal((15, 11, 8, 1))); obj(mesh("gb", [(-7.5, -5.5, 8), (-7.5, 5.5, 8), (-7.5, 0, 14), (7.5, -5.5, 8), (7.5, 5.5, 8), (7.5, 0, 14)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], wd), T)
    for sd in (1, -1): cube(rf, Matrix.Translation((0, sd * 3.4, 11.4)) @ Matrix.Rotation(-sd * .83, 4, "X") @ Matrix.Diagonal((17.5, 9.8, 1.4, 1)))
    for x in (-4.4, 4.4): cube(wn, Matrix.Translation((x, -5.6, 4.6)) @ Matrix.Diagonal((2.8, .3, 2.8, 1)))
    cube(mat("dr", "#4a2c1b", 0, .8), Matrix.Translation((0, -5.6, 3)) @ Matrix.Diagonal((2.8, .3, 6, 1))); cube(wd, Matrix.Translation((4.5, 1.5, 14)) @ Matrix.Diagonal((2, 2, 5, 1)))
    l = D.lights.new("p", "POINT"); l.energy = 9000; l.color = (1, .6, .25); l.shadow_soft_size = 1; o = link(D.objects.new("p", l)); o.location = T @ Vector((0, -11, 4))
    persp((0, -52, 19), (0, 90, 23), 33); sun_from((-.5, -.62, .4), 2.2, "#ffb489", .04); fog("#a58fb5", (110, 480), .5); stars_(60, 900, zlo=150, zhi=420)
def ocean():
    go([(0, "#0a3a5e"), (.5, "#ffe0ae"), (.53, "#ffc48c"), (.6, "#8cc3e8"), (1, "#2a74c8")], 1.0)
    m = mat("sea", "#0b4f78", 0, .09, spec=.6, coat=.3); rn = [(cos(a) * .9, sin(a) * .9, l, A, rnd(i + 3) * 6) for i, (a, l, A) in enumerate(((1.35, 38, 1.5), (1.8, 23, .85), (1.1, 13, .45), (2.1, 8, .26), (.8, 5, .15), (1.6, 3.1, .09)))]
    def f(x, y): return sum(A * (1 - abs(sin((x * a + y * b) * pi / l + p + .7 * noise.noise(Vector((x * .02, y * .02, 0))))) * 1.6) for a, b, l, A, p in rn)
    land(f, -260, 260, -50, 90, 420, 230, m, True); land(lambda x, y: .4 * f(x, y), -900, 900, 90, 900, 300, 200, m, True); ball((150, 880, 62), 34, glow("sun", "#fff4cf", 5)); sun_from((.17, .98, .1), 3, "#ffdba0", .05)
    isl = mat("is", "#2f5d56", 0, .9); land(lambda x, y: matterhorn(x, y, -190, 560, 70, 150) * (.8 + .3 * ridged(x * .02, y * .02, 4)) - 6, -400, 30, 470, 680, 70, 40, isl, False, jit=.5)
    sl = mat("sail", "#ffffff", 0, .8, emit="#ffe9cf", es=.25); hull = mat("hull", "#7a3b26", 0, .5); T = Matrix.Translation((62, 175, 0)) @ Matrix.Rotation(.35, 4, "Z") @ Matrix.Scale(1.15, 4)
    V, F = [], []
    for i in range(11): t = i / 10 * 2 - 1; w = 3.4 * (1 - abs(t) ** 2.4); V += [(t * 13, -w, 3.4 + t * t), (t * 11, 0, -1.5), (t * 13, w, 3.4 + t * t)]
    for i in range(10): F += [(i * 3 + q, i * 3 + 3 + q, i * 3 + 4 + q, i * 3 + 1 + q) for q in (0, 1)] + [(i * 3 + 2, i * 3 + 5, i * 3 + 3, i * 3)]
    obj(mesh("h", V, F, hull), T); o = tube([(1, 0, 3), (1, 0, 31)], .35, hull, 8); o.matrix_world = T
    obj(mesh("s1", [(0, 0, 6), (-10, 1.2, 6), (.6, 0, 30), (-4.4, 2.6, 15)], [(0, 3, 2), (0, 1, 3), (1, 2, 3)], sl), T); obj(mesh("s2", [(2, 0, 6), (12.4, .6, 5), (1.6, 0, 27), (5.4, 2, 13)], [(0, 1, 3), (1, 2, 3), (0, 3, 2)], sl), T)
    persp((0, -38, 14), (0, 150, 17), 32); fog("#f6cfa6", (260, 900), .75)
def forest():
    go([(0, "#17302a"), (.5, "#f6e7b4"), (.56, "#b9d7b0"), (.7, "#6fae9a"), (1, "#2f7a72")], .9); g = lambda x, y: 8 * fbm(x * .015, y * .015, 3, 2) + (y > 60) * (y - 60) * .12; land(g, -260, 260, -30, 320, 90, 60, mat("gr", "#355f3f", 0, .95, spec=.1), False, jit=.6)
    P = [pine(mat("p%d" % i, c, 0, .9, spec=.15), mat("tr%d" % i, "#4a3222", 0, .9), 5, 8) for i, c in enumerate(("#2c6b49", "#1f5a44", "#3f7f4c"))]
    for i in range(360):
        x, y = (rnd(i) - .5) * 420, 26 + rnd(i + 400) ** .8 * 280
        if abs(x - 10 - y * .1) < 17 - y * .03: continue
        obj(P[i % 3], Matrix.Translation((x, y, g(x, y) - 1)) @ Matrix.Rotation(i, 4, "Z") @ Matrix.Diagonal((1, 1, 1.25, 1)) @ Matrix.Scale(17 + 13 * rnd(i + 77), 4))
    ball((52, 700, 150), 30, glow("sun", "#fff7d2", 1.7)); sun_from((.25, .85, .42), 4.2, "#ffedb8", .03); persp((0, -45, 15), (0, 90, 23), 33); fog("#cfe3b4", (85, 330), .8)
def moon():
    go([(0, "#0a1230"), (.5, "#3a4f92"), (.6, "#1d2a63"), (1, "#070b20")], .7); T = Matrix.Translation((92, 300, 74)); n = 7
    me = bm_mesh("m", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1)); C = []
    for i in range(170): z = rnd(i) * 2 - 1; a = rnd(i + 300) * tau; q = math.sqrt(1 - z * z); C.append((Vector((q * cos(a), q * sin(a), z)), .02 + .15 * rnd(i + 700) ** 4))
    for v in me.vertices:
        p = v.co.normalized(); h = 0
        for c, r in C:
            d = (p - c).length / r
            if d < 1.35: h += r * (-.22 * (1 - d * d) if d < .95 else .1 * max(0, 1 - abs(d - 1.05) / .3))
        v.co = p * (1 + h + .004 * fbm(p.x * 6, p.y * 6, 3, p.z * 6))
    mm = mat("mo", "#fff3d6", 0, .95, two="#a8a08f", tscale=1.4, spec=0, emit="#fff0cc", es=.16); me.materials.append(mm); obj(me, T @ Matrix.Scale(40, 4)); sun_from((-.62, -.75, .35), 3.6, "#fff4de"); stars_(150, 900, zlo=-40, zhi=430)
    cl = mat("cl", "#7f93d6", 0, 1, spec=0, sub=.0, emit="#2f3f86", es=.35); b = bm_mesh("cb", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1), cl)
    for i in range(210): x = (rnd(i) - .5) * 520; y = 120 + rnd(i + 300) * 200; obj(b, Matrix.Translation((x, y, -24 + 10 * noise.noise(Vector((x * .02, y * .02, 1))) + rnd(i + 9) * 8)) @ Matrix.Diagonal((1.5, 1.1, .85, 1)) @ Matrix.Scale(12 + 16 * rnd(i + 600), 4))
    persp((0, -60, 24), (0, 200, 42), 36); mm["nofog"] = 1; fog("#3d50a0", (180, 420), .6)
def gym():
    go([(0, "#30343f"), (1, "#8a94ac")], .75); fl = mat("fl", "#23262d", 0, .7, bump=.2, bscale=6); wl = mat("wl", "#3a4152", 0, .85); st = mat("st", "#20232b", .6, .4); ch = steel("ch", .2); wd = mat("wdn", "#a87448", 0, .5, two="#8b5c36", tscale=.12)
    C = lambda m, x, y, z, a, b, c, rz=0: obj(bm_mesh("cu", lambda bm: bmesh.ops.create_cube(bm, size=1), m, False), Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, "Z") @ Matrix.Diagonal((a, b, c, 1)))
    C(fl, 0, 100, -1, 700, 400, 2); C(wl, 0, 160, 70, 700, 2, 170); C(wd, 0, 158.6, 11, 700, 1, 22); C(wd, -20, 60, .4, 74, 62, 1)
    pr = [(0, -1.6), (11, -1.6), (11.5, -1), (11.5, 1), (11, 1.6), (8.4, 1.6), (7.8, .9), (3.4, .9), (3, 1.6), (0, 1.6)]
    def disc(c, r, w=1.0):
        m = D.materials.get("pc" + c) or mat("pc" + c, c, 0, .5); V, F, N, n = [], [], 48, len(pr)
        for i in range(N):
            for rr, z in pr: V.append((max(.01, rr) * cos(tau * i / N) * r / 11.5, max(.01, rr) * sin(tau * i / N) * r / 11.5, z * w))
        for i in range(N): j = (i + 1) % N; F += [(i * n + q, j * n + q, j * n + q + 1, i * n + q + 1) for q in range(n - 1)]
        me = mesh("d", V, F, m, True); me.set_sharp_from_angle(angle=.6); return me
    ax = Matrix.Rotation(pi / 2, 4, "Y")
    for x in (-52, 12):  # the rack
        for y in (56, 84): C(st, x, y, 46, 4, 4, 92)
        C(st, x, 70, 90, 4, 26, 4); C(st, x, 70, 2, 4, 40, 4)
    for y in (56, 84): C(st, -20, y, 90, 68, 4, 4)
    for x in (-52, 12): C(ch, x, 52, 57, 3, 5, 1.4)
    o = tube([(-88, 51, 60), (48, 51, 60)], 1.15, ch, 14); X = [("#d1202f", 11.5, 1.25), ("#1f63d6", 11.5, 1.0), ("#f2b91d", 9, .8)]
    for sd in (1, -1):
        x = 38
        for c, r, w in X: obj(disc(c, r * 1.32, w), Matrix.Translation((-20 + sd * (x + 1.6 * w), 51, 60)) @ ax @ (Matrix.Rotation(pi, 4, "X") if sd < 0 else Matrix())); x += 3.4 * w
        o = tube([(-20 + sd * 36, 51, 60), (-20 + sd * 66, 51, 60)], 1.7, ch, 14)
    for z in (14, 34):  # dumbbells
        C(st, 122, 104, z - 5, 118, 14, 2.4)
        for k in range(7):
            x = 74 + k * 16; r = 4.6 + (.7 * (k % 4)); hx = mat("rb", "#191b20", 0, .55) if "rb" not in D.materials else D.materials["rb"]; cc = ("#d1202f", "#1f63d6", "#f2b91d", "#22a35a")[(k + z) % 4]
            for q in (-5.4, 5.4): obj(bm_mesh("dh", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r, depth=5.4), hx, False), Matrix.Translation((x, 102 + q, z + 1)) @ Matrix.Rotation(pi / 2, 4, "X")); 
            obj(bm_mesh("dc", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=r * .55, radius2=r * .55, depth=.6), D.materials.get("pc" + cc) or mat("pc" + cc, cc, 0, .5)), Matrix.Translation((x, 93.8, z + 1)) @ Matrix.Rotation(pi / 2, 4, "X")); tube([(x, 98, z + 1), (x, 106, z + 1)], 1.1, ch, 10)
    for x in (66, 180): C(st, x, 104, 22, 4, 12, 44)
    for k, (c, x) in enumerate((("#1f63d6", 78), ("#d1202f", 101))): obj(disc(c, 15, 1.2), Matrix.Translation((x, 62 - k * 6, 15)) @ Matrix.Rotation(pi / 2 - .16, 4, "X") @ Matrix.Rotation(.3 * k, 4, "Z"))
    kb = mat("kb", "#17191e", .2, .45); 
    for x, s in ((-96, 1.0), (-116, .8)): ball((x, 60, 8 * s), 8 * s, kb, 4); tube([(x + s * 6.4 * cos(pi * i / 16) * 1.0, 60, s * (13 + 9 * sin(pi * i / 16) ** .7)) for i in range(17)], 1.6 * s, kb, 10)
    lp = glow("lamp", "#fff3d8", 9)
    for x in (-120, -20, 80, 180): C(lp, x, 100, 122, 62, 5, 1.6); area((x, 88, 120), (x, 70, 0), 40, 190000, "#ffe9c8")
    area((-10, -60, 90), (-10, 60, 40), 80, 330000, "#cfdcff"); persp((14, -92, 52), (14, 70, 50), 30)
def city():
    go([(0, "#120d2a"), (.5, "#ff9a6a"), (.54, "#c25a86"), (.63, "#4b2f7c"), (1, "#0e1238")], .55); m = D.materials.new("b"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin("#1a2040"); b.inputs["Roughness"].default_value = .35
    tc = nt.nodes.new("ShaderNodeNewGeometry"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Position"], sp.inputs[0])
    def M(op, a, b_=None):
        n = nt.nodes.new("ShaderNodeMath"); n.operation = op
        for i, v in enumerate((a, b_)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    xy = M("ADD", sp.outputs[0], sp.outputs[1]); u, v = M("DIVIDE", xy, 2.3), M("DIVIDE", sp.outputs[2], 3.1); fu, fv = M("FRACT", u), M("FRACT", v); cb = nt.nodes.new("ShaderNodeCombineXYZ"); nt.links.new(M("FLOOR", u), cb.inputs[0]); nt.links.new(M("FLOOR", v), cb.inputs[1]); nt.links.new(M("FLOOR", M("DIVIDE", sp.outputs[1], 14)), cb.inputs[2])
    wn = nt.nodes.new("ShaderNodeTexWhiteNoise"); nt.links.new(cb.outputs[0], wn.inputs["Vector"]); on = M("MULTIPLY", M("MULTIPLY", M("GREATER_THAN", fu, .42), M("GREATER_THAN", fv, .5)), M("GREATER_THAN", wn.outputs["Value"], .66)); nz = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Normal"], nz.inputs[0]); on = M("MULTIPLY", on, M("LESS_THAN", nz.outputs[2], .5))
    r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = lin("#ff9d4d"); r.color_ramp.elements[0].position = .66; r.color_ramp.elements[1].color = lin("#bfe0ff"); x = r.color_ramp.elements.new(.86); x.color = lin("#ffe2a0"); nt.links.new(wn.outputs["Value"], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Emission Color"]); nt.links.new(M("MULTIPLY", on, 1.25), b.inputs["Emission Strength"])
    cu = bm_mesh("cu", lambda bm: bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((0, 0, .5))), m, False); red = glow("rd", "#ff3a3a", 9)
    for row in range(8):
        y = 40 + row * 34; x = -260 - rnd(row) * 20
        while x < 260:
            w = 13 + 15 * rnd(x + row * 7); h = (9 + 40 * rnd(x * 1.7 + row) ** 2.2) * (1 + row * .11)
            if row < 2: h *= .62
            obj(cu, Matrix.Translation((x + w / 2, y, 0)) @ Matrix.Diagonal((w, 20, h, 1)))
            if rnd(x + row) > .5: obj(cu, Matrix.Translation((x + w / 2, y, h)) @ Matrix.Diagonal((w * .55, 11, h * .22, 1)))
            if h > 58: tube([(x + w / 2, y, h), (x + w / 2, y, h + 26)], .35, m, 6); ball((x + w / 2, y, h + 26), .9, red, 2)
            x += w + 1.5 + 5 * rnd(x + 3)
    wt = mat("wt", "#0c1230", 0, .06, spec=1, bump=.12, bscale=.35); obj(mesh("w", [(-500, -80, .2), (500, -80, .2), (500, 29, .2), (-500, 29, .2)], [(0, 1, 2, 3)], wt)); sun_from((.4, .6, .3), .8, "#ff9a7a"); persp((0, -66, 24), (0, 120, 33), 32); fog("#b0618a", (110, 400), .78); ball((150, 800, 190), 24, glow("mo", "#fff0cf", 1.6)); stars_(70, 900, zlo=200, zhi=460)
def lava():
    go([(0, "#200806"), (.5, "#ff7a30"), (.56, "#8a2a1c"), (.7, "#3a1216"), (1, "#14070c")], .55)
    def f(x, y):
        r = math.hypot(x - 62, y - 230) / 150; h = 96 * max(0, 1 - r) ** 1.45; h = min(h, 66 - 9 * max(0, 1 - r / .17)); return h + 6 * ridged(x * .03, y * .03, 4) * (1 if r > .2 else .3) - 3
    m = D.materials.new("lv"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin("#1d1517"); b.inputs["Roughness"].default_value = .75; tc = nt.nodes.new("ShaderNodeNewGeometry"); v = nt.nodes.new("ShaderNodeTexVoronoi"); v.feature = "DISTANCE_TO_EDGE"; v.inputs["Scale"].default_value = .06; ns = nt.nodes.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = .05; ns.inputs["Detail"].default_value = 5
    a = nt.nodes.new("ShaderNodeVectorMath"); a.operation = "SCALE"; a.inputs["Scale"].default_value = 26; ad = nt.nodes.new("ShaderNodeVectorMath"); nt.links.new(tc.outputs["Position"], ns.inputs["Vector"]); nt.links.new(ns.outputs["Color"], a.inputs[0]); nt.links.new(a.outputs[0], ad.inputs[0]); nt.links.new(tc.outputs["Position"], ad.inputs[1]); nt.links.new(ad.outputs[0], v.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = lin("#ffd75a"); e[1].position = .13; e[1].color = (0, 0, 0, 1); x = e.new(.045); x.color = lin("#ff5312"); x = e.new(.085); x.color = lin("#7a1405"); nt.links.new(v.outputs["Distance"], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1.9
    land(f, -260, 260, -40, 360, 200, 150, m, False, jit=.6); hot = glow("hot", "#ff8a2a", 7); ball((62, 230, 56), 15, hot, 3)
    for k, (dx, w) in enumerate(((-.55, 2.6), (.12, 3.2), (.75, 2))):  # rivers down the cone
        P = []
        for i in range(40): t = .1 + i / 39 * .8; a_ = -pi / 2 + dx + .07 * sin(i * .3 + k); x, y = 62 + cos(a_) * 150 * t, 230 + sin(a_) * 150 * t; P.append((x, y, f(x, y) + .9))
        tube(P, [(w * (1 - .3 * i / 39), 1) for i in range(40)], hot, 8)
    sm = mat("sm", "#3a2224", 0, 1, spec=0, emit="#7a2412", es=.25); bb = bm_mesh("sb", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1), sm)
    for i in range(60): t = rnd(i) ** .8; obj(bb, Matrix.Translation((62 + t * 70 + (rnd(i + 90) - .5) * 26 * (.4 + t), 236 + (rnd(i + 50) - .5) * 24, 72 + t * 74 + (rnd(i + 20) - .5) * 14)) @ Matrix.Scale(7 + 15 * t * (.6 + .6 * rnd(i + 200)), 4))
    l = D.lights.new("p", "POINT"); l.energy = 700000; l.color = (1, .35, .1); l.shadow_soft_size = 10; o = link(D.objects.new("p", l)); o.location = (62, 205, 88); sun_from((-.6, -.3, .5), .7, "#8a90ff"); persp((0, -66, 27), (0, 120, 34), 32); fog("#5a1a14", (160, 420), .5)
    sp = ball((0, 0, 0), .1, hot, 2)
    for i in range(70): ball((62 + (rnd(i) - .5) * 110, 200 + rnd(i + 5) * 40, 64 + rnd(i + 44) ** 1.6 * 60), .35 + .55 * rnd(i + 80), hot, 1)
def sakura(night=False):
    from frames import blossom
    go([(0, "#141a3c"), (.5, "#5a5fae"), (.6, "#2f3a86"), (.78, "#182055"), (1, "#0c1236")] if night else [(0, "#7a5a86"), (.5, "#ffe1d4"), (.6, "#f9b9c8"), (.78, "#b79ad8"), (1, "#7f8fd8")], 1.0); mt = lambda x, y: matterhorn(x, y, 70, 420, 108, 190, .1) * (.94 + .08 * ridged(x * .03, y * .03, 3)) - 6
    if night: ball((92, 560, 158), 34, glow("mo", "#fff1cf", 1.15)); stars_(110, 900, zlo=60, zhi=420)
    else: land(mt, -240, 380, 240, 600, 120, 60, [mat("fj", "#6f78ae", 0, .95, spec=0), mat("fs", "#ffffff", 0, .9, spec=0)], False, jit=.5, cols=lambda c, n: 1 if c.z > 62 + 9 * noise.noise(Vector((c.x * .07, c.y * .07, 2))) else 0)
    land(lambda x, y: 6 * fbm(x * .015, y * .015, 3) - 6 + max(0, y - 150) * .03, -260, 260, 60, 260, 60, 30, mat("hl", "#9a6f9c", 0, .95, spec=0), False, jit=.6); wood = mat("w", "#4a2f2c", 0, .85, bump=.5, bscale=1.2); mp, mc, ms = mat("pp", "#ffb0cb", 0, .6), mat("pc", "#d23a78", 0, .5), mat("ps", "#ffd766", 0, .4); mp2 = mat("pp2", "#ffd3e0", 0, .6); k = [0]
    def br(p, d, L, r, dep):
        P = [Vector(p)]; q = Vector(d).normalized()
        for i in range(7): q = (q + Vector(((rnd(k[0]) - .5) * .5, (rnd(k[0] + 1) - .5) * .3, (rnd(k[0] + 2) - .5) * .5 - .03))).normalized(); k[0] += 3; P.append(P[-1] + q * L / 7)
        tube(P, [r * (1 - .6 * i / 7) for i in range(8)], wood, 8)
        if dep:
            for i in (2, 4, 5, 7): br(P[i], q + Vector(((rnd(k[0]) - .5) * 1.7, (rnd(k[0] + 5) - .5) * .5, (rnd(k[0] + 9) - .5) * 1.8)), L * .5, r * .5, dep - 1)
        if dep < 2:
            for i in range(1, 8):
                for z in range(2 if dep else 3):
                    k[0] += 1; o = Vector((rnd(k[0]) - .5, -.6 * rnd(k[0] + 4), rnd(k[0] + 8) - .5)) * 3.2; e = Euler((pi / 2 + (rnd(k[0] + 3) - .5) * 1.5, 0, (rnd(k[0] + 7) - .5) * 1.5)); blossom(Matrix.Translation(P[i] + o) @ e.to_matrix().to_4x4() @ Matrix.Rotation(rnd(k[0]) * 6, 4, "Z"), 1.75 + rnd(k[0] + 2), mp, mc, ms)
    br((-58, 6, 43), (1, 0, -.12), 52, 1.7, 2); br((66, 10, 47), (-1, 0, -.22), 40, 1.5, 2); sun_from((-.5, -.6, .6), 2.8, "#fff0e0"); pet = leaf("fp", mp, 1.9, .9, .3, .5)
    for i in range(26): obj(pet, Matrix.Translation(((rnd(i) - .5) * 110, 4 + rnd(i + 9) * 30, 6 + rnd(i + 30) * 34)) @ Euler((rnd(i) * 6, rnd(i + 1) * 6, rnd(i + 2) * 6)).to_matrix().to_4x4())
    persp((0, -58, 23), (0, 60, 27), 34); fog("#4a4f9c" if night else "#f3c3cf", (180, 620), .66)
def storm():
    go([(0, "#141a2a"), (.5, "#8fa3c8"), (.56, "#55648a"), (.7, "#2a3350"), (1, "#141a2c")], .55); cl = mat("cl", "#5d6a8c", 0, 1, spec=0); b = bm_mesh("cb", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1), cl)
    for v in b.vertices: v.co *= 1 + .16 * fbm(v.co.x * 2.2, v.co.y * 2.2, 4, v.co.z * 2.2)
    for i in range(260): x = (rnd(i) - .5) * 560; y = 110 + rnd(i + 300) * 220; obj(b, Matrix.Translation((x, y, 86 + 16 * noise.noise(Vector((x * .016, y * .016, 1))) + rnd(i + 9) * 16)) @ Euler((i, i * 2, i * 3)).to_matrix().to_4x4() @ Matrix.Scale(14 + 17 * rnd(i + 600), 4))
    land(lambda x, y: 12 * ridged(x * .012, y * .012, 4) - 10, -300, 300, 20, 330, 120, 60, mat("gr", "#2b3446", 0, .9), False, jit=.6); bm_ = glow("bt", "#e6eeff", 26)
    def bolt(p, end, r, dep, s):
        P = [Vector(p)]; n = 15
        for i in range(1, n + 1): t = i / n; q = Vector(p).lerp(Vector(end), t); P.append(q + Vector(((rnd(s + i) - .5) * 11, 0, (rnd(s + i + 50) - .5) * 4)) * (1 if i < n else 0))
        tube(P, [r * (1 - .55 * i / n) for i in range(n + 1)], bm_, 6)
        if dep:
            for i in (4, 7, 10): sd = 1 if rnd(s + i * 3) > .5 else -1; bolt(P[i], P[i] + Vector((sd * 26, 0, -26)), r * .45, 0, s + i * 9)
    bolt((74, 175, 76), (56, 175, 0), .85, 1, 3); bolt((-120, 260, 80), (-104, 260, 0), .6, 1, 40)
    for p, e in (((72, 160, 62), 260000), ((-116, 240, 66), 160000), ((60, 150, 14), 60000)): l = D.lights.new("p", "POINT"); l.energy = e; l.color = (.72, .8, 1); l.shadow_soft_size = 6; o = link(D.objects.new("p", l)); o.location = p
    sun_from((-.3, -.6, .5), .8, "#9fb4e8"); persp((0, -60, 24), (0, 130, 40), 32); fog("#6b7ba2", (160, 440), .55)
def sunset():
    go([(0, "#5a2a55"), (.5, "#fff0a8"), (.515, "#ffc26a"), (.55, "#ff8a5c"), (.62, "#e85a78"), (.75, "#8a4a9c"), (1, "#3a2f78")], 1.0); m = mat("sea", "#5a2f5e", 0, .16, spec=.8, bump=.5, bscale=.35); f = lambda x, y: .32 * sin(y * .42 + 1.6 * noise.noise(Vector((x * .035, y * .06, 0)))) + .16 * sin(y * 1.1 + x * .05 + 2 * noise.noise(Vector((x * .08, y * .1, 5)))); land(f, -160, 160, -50, 160, 260, 320, m, True); land(lambda x, y: .5 * sin(y * .2 + 2 * noise.noise(Vector((x * .02, y * .03, 0)))), -900, 900, 160, 900, 120, 500, m)
    ball((96, 880, 30), 42, glow("sun", "#fff0b0", 1.7)); pm = mat("pal", "#2a1830", 0, .9, spec=0); sun_from((.11, .98, .06), 1.6, "#ffb27a", .05)
    land(lambda x, y: 7 * max(0, 1 - math.hypot((x - 60) / 40, (y - 100) / 20)) ** .7 - 1.2, 10, 110, 76, 126, 50, 24, pm, True)
    for x, y, h, b in ((58, 100, 30, -7), (70, 103, 23, 6)):
        P = [Vector((x + b * (i / 10) ** 1.8, y, 4 + h * i / 10)) for i in range(11)]; tube(P, [1.05 - .5 * i / 10 for i in range(11)], pm, 8); lf = leaf("pl", pm, 15, 1.9, 1.6, 2.6)
        for k in range(9): a = tau * k / 9 + x; obj(lf, Matrix.Translation(P[-1]) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(.28, 4, "X"))
    cl = mat("cl", "#ff9c8a", 0, 1, spec=0, emit="#ff7a7a", es=.3); b = bm_mesh("cb", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1), cl)
    for q, (cx, cz, n) in enumerate(((-190, 120, 26), (60, 150, 20), (260, 112, 18))):
        for i in range(n): obj(b, Matrix.Translation((cx + (rnd(i + q * 40) - .5) * 150, 640, cz + rnd(i + q * 60) * 10)) @ Matrix.Diagonal((2.2, 1, .55, 1)) @ Matrix.Scale(9 + 9 * rnd(i + q * 80), 4))
    persp((0, -44, 11), (0, 150, 21), 32)
# new
def planet():
    go([(0, "#05030f"), (.5, "#140b33"), (1, "#070416")], .8); stars_(230, 900, zlo=-240, zhi=330)
    m = D.materials.new("pl"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = .9; b.inputs["Specular IOR Level"].default_value = 0; tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); ns = nt.nodes.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 2.2; ns.inputs["Detail"].default_value = 5; mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.7, .7, 4); nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], ns.inputs["Vector"]); nt.links.new(tc.outputs["Object"], sp.inputs[0])
    ad = nt.nodes.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; nt.links.new(ns.outputs["Fac"], ad.inputs[0]); ad.inputs[1].default_value = .16; nt.links.new(sp.outputs[2], ad.inputs[2]); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -.95; mr.inputs["From Max"].default_value = 1.1; nt.links.new(ad.outputs[0], mr.inputs[0]); r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = lin("#c9785a"); e[1].color = lin("#e8b98a")
    for p, c in ((.18, "#e6a86e"), (.3, "#f3cf9a"), (.38, "#c97f58"), (.46, "#f7deb4"), (.56, "#e3a06a"), (.64, "#f4d3a2"), (.74, "#b96a52"), (.84, "#eec08c")): x = e.new(p); x.color = lin(c)
    nt.links.new(mr.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"]); T = Matrix.Translation((84, 260, 44)) @ Euler((.42, -.32, 0)).to_matrix().to_4x4(); obj(bm_mesh("s", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1), m), T @ Matrix.Scale(48, 4))
    for i, (a, c, col, al) in enumerate(((62, 72, "#a88a72", .5), (73, 92, "#e9cfa8", .95), (92.6, 97, "#c9a681", .8), (99.5, 112, "#d9bd98", .85), (113, 118, "#a58a78", .5))):
        V, F, N = [], [], 200
        for k in range(N): w = tau * k / N; V += [(cos(w) * a, sin(w) * a, 0), (cos(w) * c, sin(w) * c, 0)]
        for k in range(N): j = (k + 1) % N; F.append((k * 2, k * 2 + 1, j * 2 + 1, j * 2))
        obj(mesh("r", V, F, mat("ri%d" % i, col, 0, .9, alpha=al, spec=0, emit=col, es=.08)), T)
    ball((-128, 330, 96), 13, mat("m1", "#9fb7e8", 0, .9, two="#6f86c2", tscale=1.6), 5); ball((-60, 280, -30), 6, mat("m2", "#e88aa8", 0, .9, two="#a85a86", tscale=1.6), 4); sun_from((-.72, -.6, .42), 4.4, "#fff2df"); persp((0, -60, 24), (0, 200, 32), 36)
    nb = mat("nb", "#000000", 0, 1, emit="#6a35d0", es=.0)
def isles():
    go([(0, "#ffe3c2"), (.42, "#ffe9d2"), (.55, "#bfe3f7"), (.75, "#6cb6ea"), (1, "#2f7fd0")], 1.0); gr, dt, rk, wt = mat("gr", "#5fae4a", 0, .95, spec=.1), mat("dt", "#8a5f3e", 0, .95, spec=.1), mat("rk", "#7a7486", 0, .95, spec=.1), mat("wt", "#c9efff", 0, .2, emit="#a9e4ff", es=.6)
    trk, lv = mat("tk", "#6b452c", 0, .9), [mat("l1", "#3f9450", 0, .95, spec=.1), mat("l2", "#7cc05a", 0, .95, spec=.1), mat("l3", "#ff9d5c", 0, .95, spec=.1)]; pn = pine(lv[0], trk, 3, 7)
    def isle(x, y, z, r, s, trees, fall=False):
        V, F, N = [], [], 22; lay = [(0, .9), (.98, .55), (1.05, -.6), (.86, -3), (.62, -7), (.36, -11.5), (.12, -15.5)]
        for q, (rr, zz) in enumerate(lay):
            for k in range(N): w = tau * k / N; j = 1 + .2 * noise.noise(Vector((cos(w) * 1.3 + s, sin(w) * 1.3, q * .35))); V.append((cos(w) * rr * r * j, sin(w) * rr * r * j * .8, (zz * (1.0 if zz > 0 else r / 15) + (noise.noise(Vector((cos(w) * 2, sin(w) * 2 + s, zz))) * 1.4 if q > 1 else 0))))
        for q in range(len(lay) - 1):
            for k in range(N): a, b = q * N + k, q * N + (k + 1) % N; F.append((a, a + N, b + N, b))
        me = mesh("i", V, F); [me.materials.append(m) for m in (gr, dt, rk)]
        for i, p in enumerate(me.polygons): p.material_index = 0 if i < 2 * N else 1 if i < 3 * N + (i % 3 == 0) * N else 2
        T = Matrix.Translation((x, y, z)); obj(me, T)
        for i in range(trees):
            a, d = rnd(i + s * 7) * tau, rnd(i + s * 11) ** .5 * .78; p = T @ Vector((cos(a) * d * r, sin(a) * d * r * .75, .5))
            if rnd(i + s) > .45: obj(pn, Matrix.Translation(p) @ Matrix.Scale(r * (.36 + .22 * rnd(i + 5 + s)), 4))
            else:
                h = r * (.2 + .1 * rnd(i + s + 2)); tube([p, p + Vector((0, 0, h))], r * .025, trk, 6)
                for z2 in range(3): o = obj(bm_mesh("cr", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1), lv[1 + (i + s) % 2], False), Matrix.Translation(p + Vector(((rnd(i + z2) - .5) * r * .16, 0, h + z2 * r * .06))) @ Matrix.Scale(r * (.15 - .025 * z2), 4))
        if fall:
            P = [(x - r * .1, y - r * .3, z + .9), (x - r * .22, y - r * .82, z + .6), (x - r * .24, y - r * .95, z - 4), (x - r * .24, y - r * .97, z - r * 1.15)]; tube(P, [(r * .06, .3), (r * .09, .3), (r * .09, .3), (r * .12, .3)], wt, 8, smooth=True)
            for i in range(14): ball((x - r * .24 + (rnd(i) - .5) * r * .4, y - r * .95, z - r * (1.05 + .25 * rnd(i + 3))), r * (.05 + .05 * rnd(i + 8)), D.materials.get("fm") or mat("fm", "#ffffff", 0, 1, emit="#e8f8ff", es=.4), 2)
    isle(60, 92, 34, 30, 1, 17, True); isle(-46, 122, 52, 21, 2, 9); isle(4, 190, 78, 22, 3, 8, True); isle(150, 190, 72, 24, 4, 9); isle(-140, 190, 40, 27, 5, 11); isle(-6, 66, 14, 8, 6, 3)
    cl = mat("cl", "#ffffff", 0, 1, spec=0, emit="#ffe9dc", es=.25); b = bm_mesh("cb", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1), cl)
    for i in range(170): x = (rnd(i) - .5) * 640; y = 150 + rnd(i + 300) * 260; obj(b, Matrix.Translation((x, y, -26 + rnd(i + 9) * 12)) @ Matrix.Diagonal((1.5, 1, .7, 1)) @ Matrix.Scale(12 + 17 * rnd(i + 600), 4))
    sun_from((-.6, -.55, .7), 3.6, "#fff0d6"); persp((0, -48, 38), (0, 120, 41), 31); fog("#e4f0fa", (140, 460), .72)
def cave():
    go([(0, "#0a0618"), (1, "#1c1038")], .35); rk = mat("rk", "#33285a", 0, .85, spec=.2)
    def tun(a, y): R_ = 62 * (1 - .35 * y / 260); d = 1 + .34 * noise.noise(Vector((cos(a) * 1.7, sin(a) * 1.7, y * .03))) + .13 * noise.noise(Vector((cos(a) * 5, sin(a) * 5, y * .09))); return (cos(a) * R_ * 1.75 * d, y, 34 + sin(a) * R_ * d * .8)
    V, F, n, L = [], [], 90, 80
    for j in range(L):
        for i in range(n): V.append(tun(tau * i / n, -60 + j * 4.2))
    for j in range(L - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F += [(a, b, b + n), (a, b + n, a + n)]
    obj(mesh("t", V, F, rk)); from frames import crystalmesh
    cs = [("#b06bff", "#8a3dff"), ("#5fd0ff", "#1f9bff"), ("#ff7ad0", "#ff3da8")]; ms = [mat("k%d" % i, c, 0, .08, coat=1, emit=e, es=.55) for i, (c, e) in enumerate(cs)]
    for g in range(46):
        a = (-pi / 2 + (rnd(g) - .5) * 2.7) if g % 4 else pi / 2 + (rnd(g) - .5) * 1.6; y = -6 + rnd(g + 40) * 180; p = Vector(tun(a, y)); c = Vector((0, y, 34)); inn = (c - p).normalized(); mi = (g * 7) % 3
        if g % 5 == 0: l = D.lights.new("p", "POINT"); l.energy = 26000; l.color = lin(cs[mi][1])[:3]; l.shadow_soft_size = 4; o = link(D.objects.new("p", l)); o.location = p + inn * 14
        for q in range(8): d = (inn + Vector(((rnd(g * 9 + q) - .5) * 1.1, (rnd(g * 9 + q + 3) - .5) * .8, (rnd(g * 9 + q + 6) - .5) * 1.1))).normalized(); s = (1 if q == 0 else .35 + .4 * rnd(g + q)) * (17 + 13 * rnd(g + 70)); obj(crystalmesh("c", ms[mi], s, s * .1, 6, g + q), Matrix.Translation(p - inn * 1 + d.cross(Vector((0, 1, 0))) * (q - 3) * 1.3) @ d.to_track_quat("Y", "Z").to_matrix().to_4x4())
    end = glow("en", "#8fb8ff", 1.0); obj(mesh("e", [(-260, 282, -90), (260, 282, -90), (260, 282, 190), (-260, 282, 190)], [(0, 1, 2, 3)], end)); l = D.lights.new("p", "POINT"); l.energy = 500000; l.color = (.6, .8, 1); l.shadow_soft_size = 12; o = link(D.objects.new("p", l)); o.location = (6, 225, 36); wt = mat("wt", "#160e38", 0, .04, spec=1); obj(mesh("w", [(-200, -70, 1), (200, -70, 1), (200, 280, 1), (-200, 280, 1)], [(0, 1, 2, 3)], wt)); persp((0, -52, 25), (0, 120, 31), 27)
FN = dict(desert=desert, peaks=peaks, snow=snow, ocean=ocean, forest=forest, moon=moon, gym=gym, city=city, lava=lava, sakura=sakura, cherry=lambda: sakura(True), storm=storm, sunset=sunset, planet=planet, isles=isles, cave=cave)
if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if x in FN]
    for n in (a or FN):
        try: FN[n](); render(OUT + "b_%s.png" % n)
        except Exception as e:
            import traceback; print("ERR", n); traceback.print_exc()
