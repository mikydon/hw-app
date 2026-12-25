# falling things of the profile effects: pictures of one turn next to each other (the app steps through them)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("LOOKS_OUT", "/tmp/hw-looks/")
from lib import *
PX = 72
# how many pictures one turn has: enough for a smooth turn, fewer where a half or an eighth of a turn looks the same
COUNT = dict(petal=30, maple1=30, maple2=30, maple3=30, feather=30, dumbbell=30, note1=30, note2=30, note3=30, card1=30, card2=30, rock=24, butterfly=16, heart=18, flake=18, plate1=18, plate2=18, plate3=18, plate4=18, gem1=8, gem2=8, gem3=8, lantern=8)
N = 12
def start(k=1.0): reset(PX, PX, 48); studio(k); ortho(24, 100); area((-30, 40, 50), power=18000, size=25); area((35, -15, 40), power=5000, size=30, col="#cfe0ff")
def turn(parts, name, axis=(.5, 1, .25), base=None, full=tau, extra=None, post=None):
    root = link(D.objects.new("root", None)); base = base or Matrix()
    for o in parts:
        w = o.matrix_world.copy(); o.parent = root; o.matrix_world = w
    for f in range(N):
        root.matrix_world = (post or Matrix()) @ Matrix.Rotation(full * f / N, 4, Vector(axis).normalized()) @ base
        if extra: extra(f / N)
        bpy.context.view_layer.update(); render(OUT + "s_%s_%02d.png" % (name, f))
def lath(pr, m, n=40, sharp=.6):
    V, F, k = [], [], len(pr)
    for i in range(n):
        for r, z in pr: V.append((max(r, .01) * cos(tau * i / n), max(r, .01) * sin(tau * i / n), z))
    for i in range(n): j = (i + 1) % n; F += [(i * k + q, j * k + q, j * k + q + 1, i * k + q + 1) for q in range(k - 1)]
    me = mesh("la", V, F, m, True); me.set_sharp_from_angle(angle=sharp); return me
def two(o, w=.25): s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = w; return o
def petal():
    pt = lambda t: (sin(pi * min(1, t * .72 + .1)) ** .8) * (1 if t < .9 else 1 - (t - .9) * 3); o = two(obj(leaf("p", mat("p", "#ff9fc2", 0, .55), 16, 6.6, 2.2, 1.7, pt, 11, 14, notch=.16), Matrix.Translation((0, -8, 0)))); turn([o], "petal", (.7, 1, .2))
def maple(name, c1, c2):
    P = [(0, 0), (1.1, 1.2), (4.2, .2), (3.9, 1.8), (7.6, 2.6), (6.3, 4), (8.8, 7.2), (6.6, 7), (6.2, 8.4), (3.4, 6.4), (4.3, 10.6), (2.9, 10.2), (0, 15)]; P = P + [(-x, y) for x, y in P[-2:0:-1]]; n = len(P); V = [(0, 4.2, 1.3)] + [(x, y, (-.9 if abs(x) > 5 else .2) - (.8 if y > 12 else 0)) for x, y in P]; m = mat("m", c1, 0, .5, two=c2, tscale=.13, coat=.15)
    T = Matrix.Translation((0, -5.6, 0)); o = two(obj(mesh("m", V, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], m), T), .22); st = tube([(0, 1, .6), (0, -2, .2), (.8, -5, -.4)], .3, mat("s", "#8a4a22", 0, .6), 6); st.matrix_world = T; v = mat("v", c2, 0, .6); R_ = []
    for x, y in ((0, 13), (7, 6.6), (-7, 6.6), (6, 2.7), (-6, 2.7)): t = tube([(0, 1.2, 1.0), (x * .5, 1.2 + (y - 1.2) * .5, .95), (x * .9, 1.2 + (y - 1.2) * .9, .0)], .16, v, 5); t.matrix_world = T; R_.append(t)
    turn([o, st] + R_, name, (.8, 1, .35))
def heart():
    V, F, a, b = [], [], 40, 14
    for j in range(b + 1):
        ph = pi * j / b - pi / 2
        for i in range(a): t = tau * i / a; k = cos(ph) ** .75 if abs(cos(ph)) > 1e-6 else 0; V.append((16 * sin(t) ** 3 * .56 * k, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t) + 2.5) * .56 * k, 3.6 * sin(ph)))
    for j in range(b): F += [(j * a + i, (j + 1) * a + i, (j + 1) * a + (i + 1) % a, j * a + (i + 1) % a) for i in range(a)]
    me = mesh("h", V, F, mat("h", "#f2225a", 0, .16, coat=1), True); me.flip_normals(); turn([obj(me)], "heart", (0, 1, 0), full=pi)
PR = [(2.6, -1.1), (3.4, -1.1), (4, -.5), (7.4, -.5), (8, -1.4), (9.9, -1.4), (10.4, -.9), (10.4, .9), (9.9, 1.4), (8, 1.4), (7.4, .5), (4, .5), (3.4, 1.1), (2.6, 1.1), (2.6, -1.1)]
def plate(name, c): h = lath([(1.5, -1.3), (2.7, -1.3), (2.7, 1.3), (1.5, 1.3), (1.5, -1.3)], steel("s", .2), 32); turn([obj(lath(PR, mat("p", c, 0, .42, coat=.2))), obj(h)], name, (.45, 1, 0), full=pi)
def feather():
    pf = lambda t: (min(1, .1 + t * 3.4) * (1 - max(0, t - .72) ** 1.5 * 5.4)) ** .9; m = mat("f", "#f3f6ff", 0, .7); V, F = [], []; n = 60
    for sd in (1, -1):  # barbs: thin strips at an angle, so the edge is ragged like a real feather
        for j in range(n):
            t = j / n; w = 3.3 * pf(t) * (1 + .09 * sin(j * 2.4)) * (0.55 if (j * (3 if sd > 0 else 5)) % 23 == 0 else 1); y = t * 19; b = len(V); V += [(0, y, .3), (0, y + .36, .3), (sd * w, y + .36 + w * .75, -.35 * w / 3 + .02), (sd * w, y + w * .75, -.35 * w / 3)]; F.append((b, b + 1, b + 2, b + 3))
    for i, (x, y, z) in enumerate(V): V[i] = (x + 1.5 * sin(y * .12), y, z - (y / 19) ** 2 * 2.2)
    T = Matrix.Translation((0, -10, 0)); o = obj(mesh("f", V, F, m), T); q = tube([(1.5 * sin(y * .12), y, .35 - max(0, y / 19) ** 2 * 2.2) for y in (-3.2, -1.5, 0, 4, 8, 12, 16, 19)], [.3, .3, .28, .24, .2, .16, .1, .05], mat("q", "#d9dcea", 0, .4), 6); q.matrix_world = T; turn([o, q], "feather", (.35, 1, .1), Matrix.Rotation(-.5, 4, "Z"))
def flake():
    m = mat("i", "#e6f5ff", 0, .1, coat=1, emit="#9fd4ff", es=.45); P = []
    for k in range(6):
        R_ = Matrix.Rotation(k * tau / 6, 4, "Z")
        for a, b, r in (((0, 0), (0, 10.4), .62), ((0, 3.2), (2.4, 5.2), .5), ((0, 3.2), (-2.4, 5.2), .5), ((0, 5.8), (2.9, 8.2), .48), ((0, 5.8), (-2.9, 8.2), .48), ((0, 8.3), (1.4, 9.8), .4), ((0, 8.3), (-1.4, 9.8), .4)): o = tube([(*a, 0), (*b, 0)], r, m, 6, smooth=False); o.matrix_world = R_; P.append(o)
    h = bm_mesh("h", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=2.5, radius2=2.5, depth=.9), m, False); turn(P + [obj(h)], "flake", (.5, 1, .1), full=pi)
def note(name, c, dbl):
    m = mat("n", c, .2, .2, coat=1); h = bm_mesh("h", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1), m); H = Matrix.Rotation(.35, 4, "Z") @ Matrix.Diagonal((3.3, 2.4, 1.9, 1)); P = []
    if dbl: P = [obj(h, Matrix.Translation((-5, -7, 0)) @ H), obj(h, Matrix.Translation((4.6, -5.4, 0)) @ H), tube([(-2.2, -6.6, 0), (-2.2, 7.4, 0)], .62, m), tube([(7.4, -5, 0), (7.4, 9, 0)], .62, m), tube([(-2.7, 6.6, 0), (7.9, 8.4, 0)], (.8, 1.7), m)]
    else: P = [obj(h, Matrix.Translation((-2.4, -7, 0)) @ H), tube([(.4, -6.6, 0), (.4, 9, 0)], .62, m), tube([(.4, 9, 0), (1.4, 6, 0), (4.4, 3.6, 0), (5.2, .6, 0), (4, -1.8, 0)], [(.6, 1.2), (.6, 1.6), (.6, 1.3), (.6, .8), (.3, .2)], m)]
    turn(P, name, (0, 1, .12), Matrix.Rotation(.0, 4, "Z"), full=tau)
def gemS(name, c, e):
    V, F, n = [], [], 8
    for r, z in ((5.6, 4.6), (9.6, 1.6), (9.6, 1.0)): V += [(cos(tau * (k + (.5 if r < 6 else 0)) / n) * r, z, sin(tau * (k + (.5 if r < 6 else 0)) / n) * r) for k in range(n)]
    V.append((0, -9.6, 0)); F = [tuple(range(n))]
    for k in range(n): q = (k + 1) % n; F += [(k, n + k, q), (n + k, n + q, q) , (n + k, 2 * n + k, 2 * n + q, n + q), (2 * n + k, 3 * n, 2 * n + q)]
    me = mesh("g", V, F, mat("g", c, .75, .05, coat=1, emit=e, es=.3)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); turn([obj(me, Matrix.Translation((0, 2, 0)))], name, (0, 1, 0), full=tau / 8, post=Matrix.Rotation(.38, 4, "X"))
def dumbbell():
    b = mat("b", "#4a5468", .15, .3, coat=.6); ch = steel("c", .16); h = bm_mesh("h", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=5.4, radius2=5.4, depth=5.4), b, False); P = [tube([(-5, 0, 0), (5, 0, 0)], 1.25, ch, 14)]
    for sd in (1, -1): o = obj(h, Matrix.Translation((sd * 7, 0, 0)) @ Matrix.Rotation(pi / 2, 4, "Y")); bevel(o, .7, 2); P += [o, obj(bm_mesh("r", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=3, radius2=3, depth=.5), mat("y", "#ffcf33", 0, .4)), Matrix.Translation((sd * 9.8, 0, 0)) @ Matrix.Rotation(pi / 2, 4, "Y"))]
    turn(P, "dumbbell", (.25, 1, .5))
def card(name, red):
    w, h = 6.4, 9; c = [(x * (w - 1.2) + cos(a) * 1.2, y * (h - 1.2) + sin(a) * 1.2) for x, y, a0 in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 3 * pi / 2)) for a in (a0 + pi / 2 * i / 5 for i in range(6))]; n = len(c); V = [(x, y, z) for z in (-.14, .14) for x, y in c]; F = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = mesh("c", V, F, mat("w", "#fbf7ee", 0, .4, coat=.2)); me.materials.append(mat("bk", "#c22f3d" if red else "#2451b8", 0, .4)); me.polygons[0].material_index = 1; col = mat("s", "#e01f3d" if red else "#14161c", 0, .4); P = [obj(me)]
    H = [(16 * sin(t) ** 3, 13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) for t in (tau * i / 40 for i in range(40))]
    def suit(x, y, s, z, fl=1):
        Q = [(x + a * s, y + (b + 2) * s * fl * (1 if red else -1), z) for a, b in H]; P.append(obj(mesh("s", Q + [(x, y, z)], [(40, i, (i + 1) % 40) for i in range(40)], col)))
        if not red: P.append(obj(mesh("st", [(x, y - 6 * s * fl, z), (x - 6 * s, y - 20 * s * fl, z), (x + 6 * s, y - 20 * s * fl, z)], [(0, 1, 2)], col)))
    suit(0, 0, .2, .2); suit(-4.5, 6.6, .075, .2); suit(4.5, -6.6, .075, .2, -1); fr = mat("fr", "#fbf7ee", 0, .5)
    for sgn in (1, -1): P.append(tube([(sgn * (w - 1.3), -(h - 1.3), -.2), (sgn * (w - 1.3), h - 1.3, -.2)], .2, fr, 4)); P.append(tube([(-(w - 1.3), sgn * (h - 1.3), -.2), (w - 1.3, sgn * (h - 1.3), -.2)], .2, fr, 4))
    turn(P, name, (.4, 1, .3))
def lantern():
    pr = [(4.6, -9), (5.4, -7), (6.9, -2), (7.6, 3), (7.2, 7), (5, 9.6), (0, 10.4)]; m = mat("l", "#ffa648", 0, .8, emit="#ff7a1a", es=1.1); nt = m.node_tree; tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = -9; mr.inputs[2].default_value = 9; r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = lin("#fff0a0"); r.color_ramp.elements[1].color = lin("#d8380c"); x = r.color_ramp.elements.new(.4); x.color = lin("#ff9a2e"); nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], nt.nodes["Principled BSDF"].inputs["Emission Color"])
    P = [obj(lath(pr, m, 28, 3), Matrix.Rotation(-pi / 2, 4, "X"))]; w = mat("w", "#a8501c", 0, .7)
    for k in range(8): a = tau * k / 8; P.append(tube([(r_ * 1.01 * cos(a), z, r_ * 1.01 * sin(a)) for r_, z in pr[:-1]], .16, w, 5))
    P.append(tube([(4.7 * cos(tau * i / 24), -9, 4.7 * sin(tau * i / 24)) for i in range(24)], .3, w, 6, True)); turn(P, "lantern", (0, 1, 0), full=tau / 8, post=Matrix.Rotation(-.12, 4, "X"))
def butterfly():
    b1 = mat("b", "#1e7dff", .55, .28, coat=.4, emit="#1763ff", es=.35); dk = mat("d", "#0d1020", 0, .5); wh = mat("w", "#f2f6ff", 0, .6)
    fw = [(0, .6), (2.4, 4.4), (6, 8.4), (9.6, 9.6), (10.6, 8.2), (9.6, 4.6), (7.6, 1.6), (4, .2)]; hw = [(0, .2), (4, .1), (7, .3), (8.2, -2.4), (7, -6), (4.4, -8), (2.2, -6.6), (.7, -3)]; ws = {1: [], -1: []}
    for sd in (1, -1):
        for P_ in (fw, hw):
            c = Vector((sum(x for x, _ in P_) / 8, sum(y for _, y in P_) / 8)); n = len(P_); In = [c.lerp(Vector(p), .8) if math.hypot(*p) > 2.6 else Vector(p) for p in P_]
            ws[sd].append(mesh("wi", [(sd * p.x, p.y, 0) for p in In], [tuple(range(n)) if sd < 0 else tuple(range(n))[::-1]], b1)); ws[sd].append(mesh("wd", [(sd * x, y, -.05) for x, y in P_], [tuple(range(n)) if sd < 0 else tuple(range(n))[::-1]], dk))
            for i in range(2, n - 1): q = c.lerp(Vector(P_[i]), .9); ws[sd].append(mesh("do", [(sd * (q.x + .33 * cos(tau * j / 8)), q.y + .33 * sin(tau * j / 8), .06) for j in range(8)], [tuple(range(8))], wh))
    body = [tube([(0, 3.4, .2), (0, 1.6, .3), (0, -1, .2), (0, -5, 0)], [.55, .8, .7, .3], dk, 10), tube([(.2, 3.4, .3), (1, 5.4, .8), (1.9, 7, 1.2)], [.12, .1, .16], dk, 5), tube([(-.2, 3.4, .3), (-1, 5.4, .8), (-1.9, 7, 1.2)], [.12, .1, .16], dk, 5)]; O = {sd: [obj(me) for me in ws[sd]] for sd in ws}; B = Matrix.Rotation(-.55, 4, "X") @ Matrix.Rotation(.25, 4, "Z")
    for o in body: o.matrix_world = B
    for f in range(N):
        a = .25 + 1.0 * (.5 - .5 * cos(tau * f / N)) - .35
        for sd in O:
            for o in O[sd]: o.matrix_world = B @ Matrix.Rotation(-sd * a, 4, "Y")
        bpy.context.view_layer.update(); render(OUT + "s_butterfly_%02d.png" % f)
def rock():
    m = mat("r", "#3a2a28", 0, .85, emit="#ff4d12", es=.0, two="#6a4030", tscale=.2, bump=.6, bscale=.5); me = bm_mesh("r", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=8.6), m, False)
    for v in me.vertices: v.co *= 1 + .26 * noise.noise(v.co * .19) - .16 * max(0, noise.noise(v.co * .3 + Vector((5, 5, 5)))) * 2
    hot = D.lights.new("p", "POINT"); hot.energy = 9000; hot.color = (1, .4, .08); o = link(D.objects.new("p", hot)); o.location = (-14, -16, 14); turn([obj(me)], "rock", (.4, 1, .3))
def cloud():
    reset(240, 110, 48); world([(0, "#8fa0c8"), (.5, "#dfe8f8"), (1, "#ffffff")], .8); ortho(48, 100); sun_from((-.5, .8, .6), 2.6); m = mat("c", "#ffffff", 0, 1, spec=0); b = bm_mesh("b", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1), m)
    for x, y, r in ((-16, -4, 4.6), (-10, -1, 6.6), (-3, 2, 8), (5, 1, 7.4), (12, -2, 5.8), (17.5, -5, 3.8), (-5, -5, 5), (3, -5.4, 5), (9, -5.4, 4.4), (-12, -5.6, 4)): obj(b, Matrix.Translation((x, y, rnd(x) * 4)) @ Matrix.Scale(r, 4))
    render(OUT + "s_cloud.png")
FN = dict(cloud=cloud, petal=petal, maple1=lambda: maple("maple1", "#ff8a1f", "#d9430f"), maple2=lambda: maple("maple2", "#d22a1e", "#8f1420"), maple3=lambda: maple("maple3", "#ffc93a", "#e8821a"), heart=heart, plate1=lambda: plate("plate1", "#e0232f"), plate2=lambda: plate("plate2", "#1f63e0"), plate3=lambda: plate("plate3", "#ffc21f"), plate4=lambda: plate("plate4", "#1fae5f"), feather=feather, flake=flake, note1=lambda: note("note1", "#ffd23f", True), note2=lambda: note("note2", "#ff7ab6", False), note3=lambda: note("note3", "#6fc3ff", True), gem1=lambda: gemS("gem1", "#6fd0ff", "#1f9bff"), gem2=lambda: gemS("gem2", "#ff7ab8", "#ff2f86"), gem3=lambda: gemS("gem3", "#6ff0b4", "#12c27a"), dumbbell=dumbbell, card1=lambda: card("card1", True), card2=lambda: card("card2", False), lantern=lantern, butterfly=butterfly, rock=rock)
if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if x in FN]
    for n in (a or FN):
        N = COUNT.get(n, 12)
        try: start(); FN[n]()
        except Exception as e:
            import traceback; print("ERR", n); traceback.print_exc()
