import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("LOOKS_OUT", "/tmp/hw-looks/")
from lib import *
R = 48.5  # the photo's edge is at 42 (of 58)
REAL = dict(iron=.95, chain=1.05, crown=1.35, thorn=.8, sun=1.35, dragon=.6, laurel=1.3, gear=1.0, plate=.25, stars=1.35, barbell=1.0, vine=.9)  # lit like photographed things: name = exposure
def start(px=376, k=1.0, s=40, first=False, n=None):
    if n in REAL: return real(REAL[n])
    reset(px, px, s); studio(k); ortho(136)
    if first: area((-70, 90, 110), power=90000, size=50); area((90, -20, 90), power=22000, size=60, col="#cfe0ff"); return
    area((-40, 62, 140), power=80000, size=70); area((60, -50, 130), power=42000, size=80, col="#e2ebff"); area((0, 0, 220), power=60000, size=150)
def real(ex, px=480, s=72):
    """light for things that must look like photographed ones (Michael, Dec 26: "I don't think these were made in Blender": the even
    light from the front had taken their shadows and reflections away). A dark studio with soft boxes above and at both sides, the
    same left and right, so the frame still looks centred."""
    reset(px, px, s, look="AgX", exposure=ex); bpy.context.scene.view_settings.look = "AgX - Medium High Contrast"; ortho(136)
    world([(0, "#07080b"), (.32, "#11141b"), (.47, "#262c38"), (.52, "#8f9bb0"), (.6, "#e9eef8"), (.68, "#4a5364"), (.8, "#1a1e27"), (.9, "#ffffff"), (1, "#ffffff")], 1.0, axis="Y")
    area((0, 120, 95), power=170000, size=70); area((-120, 20, 60), power=52000, size=36, col="#eaf1ff"); area((120, 20, 60), power=52000, size=36, col="#fff3e2"); area((0, -110, 70), power=16000, size=60, col="#cfdcff")
def worn(name, col, edge, dirt, metal=1, rough=.4, fine=1.6, deep=.25, amount=.35, er=.2, width=.55, coat=0):
    """a used surface: bright rubbed edges, dirt in the corners, small dents and spots"""
    m = mat(name, col, metal, rough, coat=coat); nt = m.node_tree; N = nt.nodes; L = nt.links; b = N["Principled BSDF"]
    bv = N.new("ShaderNodeBevel"); bv.samples = 6; bv.inputs["Radius"].default_value = width; ge = N.new("ShaderNodeNewGeometry"); dt = N.new("ShaderNodeVectorMath"); dt.operation = "DOT_PRODUCT"; L.new(bv.outputs[0], dt.inputs[0]); L.new(ge.outputs["Normal"], dt.inputs[1])
    e = N.new("ShaderNodeMapRange"); e.inputs["From Min"].default_value = .985; e.inputs["From Max"].default_value = .9; L.new(dt.outputs["Value"], e.inputs["Value"])
    ao = N.new("ShaderNodeAmbientOcclusion"); ao.inputs["Distance"].default_value = 3; ao.samples = 8; a = N.new("ShaderNodeMapRange"); a.inputs["From Min"].default_value = .8; a.inputs["From Max"].default_value = .35; L.new(ao.outputs["AO"], a.inputs["Value"])
    tc = N.new("ShaderNodeTexCoord"); n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = fine; n1.inputs["Detail"].default_value = 8; n2 = N.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = deep; n2.inputs["Detail"].default_value = 4
    for n in (n1, n2): L.new(tc.outputs["Object"], n.inputs["Vector"])
    x1 = N.new("ShaderNodeMix"); x1.data_type = "RGBA"; x1.inputs["A"].default_value = lin(col); x1.inputs["B"].default_value = lin(dirt); mx = N.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"; mx.use_clamp = True; mx.inputs[1].default_value = .45; L.new(n2.outputs["Fac"], mx.inputs[0]); L.new(a.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], x1.inputs["Factor"])
    x2 = N.new("ShaderNodeMix"); x2.data_type = "RGBA"; x2.inputs["B"].default_value = lin(edge); L.new(x1.outputs["Result"], x2.inputs["A"]); L.new(e.outputs[0], x2.inputs["Factor"]); L.new(x2.outputs["Result"], b.inputs["Base Color"])
    r = N.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value = rough + .12; r.inputs["To Max"].default_value = max(.05, rough - .1); L.new(n1.outputs["Fac"], r.inputs["Value"]); L.new(r.outputs[0], b.inputs["Roughness"])
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = amount; bp.inputs["Distance"].default_value = .5; L.new(n1.outputs["Fac"], bp.inputs["Height"]); L.new(bv.outputs[0], bp.inputs["Normal"]) if er else None; L.new(bp.outputs[0], b.inputs["Normal"])
    return m
def lip(m, z=1.2):  # the round edge right at the photo, part of the frame, not a glowing line
    # as bright all around: a mirror would be black on one side, and then the photo looks as if it weren't in the middle
    m = m.copy(); b = m.node_tree.nodes["Principled BSDF"]
    for l in list(b.inputs["Roughness"].links): m.node_tree.links.remove(l)
    b.inputs["Roughness"].default_value = .58
    for l in list(b.inputs["Base Color"].links): m.node_tree.links.new(l.from_socket, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = .14
    return ring(42.6, 0, m, z=z, prof=[(-1.5, -1), (-1.5, .2), (-1, .9), (-.2, 1.15), (.7, .8), (1.3, 0), (1.3, -1)])
def seat(col, es=.5, z=1):
    """a thin even ring right at the photo's edge: whatever grows around it, the eye sees one clean circle in the middle (Michael, Dec 26)"""
    ring(42.5, z, mat("seat", col, 0, .5, emit=col, es=es), z=z, prof=[(-1.2, -1), (-1.2, .5), (-.6, 1), (.6, 1), (1.2, .5), (1.2, -1)])
def edge(col, metal=1, z=1):
    """a thin even ring right at the photo's edge: whatever grows around it, the eye sees one clean circle in the middle (Michael,
    Dec 26). A real edge of the frame's own material: before it was a glowing line, and that looked drawn."""
    return lip(worn("seat", col, "#ffffff", "#1a1510", metal, .27, 1.2, .2, .1), z)
def rot(o, *e): o.matrix_world = o.matrix_world @ Euler(e).to_matrix().to_4x4(); return o
def iron():
    """a cast flange with hex bolts (photos: ship's portholes): rough iron, steps, rubbed edges, a washer under every bolt"""
    m = worn("st", "#6a707b", "#d5dbe6", "#3a2a24", 1, .46, 1.9, .16, .5); lip(worn("li", "#8b93a1", "#eef2f8", "#2c2a2c", 1, .3, 1.2, .2, .15), 3.2)
    ring(R, 0, m, prof=[(-5, 0), (-5, 3.8), (-4.3, 4.6), (-2.9, 4.6), (-2.3, 3.6), (-2.1, 2.2), (4.6, 2.2), (5, 3.2), (6, 3.6), (7, 3.2), (7.4, 2.2), (7.4, 0)], seg=220)
    st = worn("bolt", "#a9b0bd", "#ffffff", "#2b2523", 1, .26, 1.5, .3, .12); ws = worn("wa", "#7d8490", "#dfe5ee", "#2b2523", 1, .34, 1.5, .3, .12)
    pr = [(0, 3.05), (1.2, 3.05), (2.05, 2.75), (2.05, 0)]; V, F = [], []
    for i in range(6):
        for rr, z in pr: V.append((max(rr, .01) * cos(tau * i / 6), max(rr, .01) * sin(tau * i / 6), z))
    for i in range(6): j = (i + 1) % 6; F += [(i * 4 + q, i * 4 + q + 1, j * 4 + q + 1, j * 4 + q) for q in range(3)]
    b = mesh("b", V, F, st); w = bm_mesh("w", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=2.75, radius2=2.6, depth=.7), ws, True, 40)
    for k in range(12): a = tau * k / 12 + pi / 12; obj(w, on_ring(a, R + 1.2, 2.5)); obj(b, on_ring(a, R + 1.2, 2.7, spin=rnd(k + 3) * 2))
def laurel():
    R = 49.6; edge('#b98420')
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
    """welded steel chain (photo: US Cargo Control, stainless proof coil): thick short links, every second one turned the other way, a weld on each"""
    R = 51; d = 2.05; n = 24; p = tau * R / n; lip(worn("li", "#767e8c", "#eef2f8", "#17181c", 1, .28, 1.2, .2, .1), .6)
    m = worn("c", "#c3c9d3", "#ffffff", "#2a2d33", 1, .15, 1.1, .3, .05, er=0)
    P = []; rad = []; h = (p - 2 * d) / 2 + .75; r = 3.2  # the middle line of a link: two straights, two half circles
    for k in range(16): P.append((r, -h + 2 * h * k / 16, 0))
    for k in range(16): w = pi * k / 16; P.append((cos(w) * r, h + sin(w) * r, 0))
    for k in range(16): P.append((-r, h - 2 * h * k / 16, 0))
    for k in range(16): w = pi + pi * k / 16; P.append((cos(w) * r, -h + sin(w) * r, 0))
    rad = [d * (1 + (.13 * math.exp(-((k - 8) / 1.3) ** 2) if k < 16 else 0)) for k in range(64)]
    o = tube(P, rad, m, 18, True); me = o.data; D.objects.remove(o)
    for k in range(n): a = tau * k / n; obj(me, Matrix.Translation((cos(a) * R, sin(a) * R, 4)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(.62 if k % 2 else -.95, 4, "Y"))
def fleur(M, m, k=1.0):
    """a fleur-de-lis standing on the band: a leaf in the middle, two that bend out and down, a clasp"""
    P = [([(0, 0, 0), (0, 2.4, 0), (0, 5, .3), (0, 7.6, .3), (0, 10.4, 0)], [(.7, .5), (1.2, .8), (2.1, 1), (1.4, .7), (.1, .1)])]
    for q in (1, -1): P.append(([(q * .5, 0, 0), (q * .9, 2.6, 0), (q * 2.2, 5.2, .2), (q * 4, 6.1, .3), (q * 5.2, 4.9, .3), (q * 4.9, 3.5, .3)], [(.5, .5), (.7, .7), (1.15, .9), (1.15, .8), (.9, .7), (.55, .5)]))
    P.append(([(-1.9, 2.5, .5), (0, 2.5, 1), (1.9, 2.5, .5)], [.55, .6, .55]))
    for a, b in P: o = tube(a, b, m, 12); o.matrix_world = M @ Matrix.Scale(k, 4)
def crown():
    """a gold ring with beaded edges and a real king's crown (photo: a jewelled metal crown): lilies, pearls, big cut stones in settings"""
    g = worn("g", "#ffb521", "#ffe08a", "#a05a08", 1, .17, .9, .2, .06); gd = worn("gd", "#f09c18", "#ffd978", "#8a4a06", 1, .27, 2.4, .2, .4); lip(g, 2.2)
    ring(R, 0, g, prof=[(-4.6, 0), (-4.6, 2.2), (-3.6, 3.2), (-2.6, 2.4), (2.6, 2.4), (3.6, 3.2), (4.8, 2.4), (5.2, 1), (5.2, 0)], seg=220); ring(R, 0, gd, z=2, prof=[(-2.5, 0), (-1.6, .9), (0, 1.25), (1.6, .9), (2.5, 0)], seg=220)
    be = bm_mesh("be", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.62), g)
    for k in range(150): a = tau * k / 150; obj(be, on_ring(a, R + 3.6, 3.3)); obj(be, on_ring(a, R - 3.5, 3.2, s=.92))
    lf = leaf("sl", g, 4.4, 1.15, .5, .4)  # a carved row of leaves along the middle
    for k in range(64):
        a = tau * k / 64
        for q in (1, -1): obj(lf, on_ring(a, R, 3.2, spin=-pi / 2 + q * .55, tilt=.1))
    pe = mat("pe", "#fff3e4", 0, .16, coat=1, sub=.2); pm = bm_mesh("p", lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.65), pe)
    T = Matrix.Translation((0, 46.2, 11)) @ Matrix.Rotation(.36, 4, "X"); rr = 15.2; sq = .6; N = 96
    pt = lambda a, r, y: (r * cos(a), y, r * sin(a) * sq)
    def band(y0, y1, r, th, m, V=None):
        V, F = [], []
        for i in range(N): a = tau * i / N; V += [pt(a, r, y0), pt(a, r + .3, y1), pt(a, r + .3 - th, y1), pt(a, r - th, y0)]
        for i in range(N): j = (i + 1) % N; F += [(i * 4 + q, i * 4 + (q + 1) % 4, j * 4 + (q + 1) % 4, j * 4 + q) for q in range(4)]
        me = mesh("bd", V, F, m, True); me.set_sharp_from_angle(angle=.7); obj(me, T)
    band(0, 5.6, rr, 1, gd)
    for y in (0, 5.4): o = tube([pt(tau * i / N, rr + .35, y) for i in range(N)], .72, g, 10, True); o.matrix_world = T
    vel = mat("ve", "#7d1426", 0, .9, bump=.3, bscale=1.6); band(1, 5, rr - 1.2, .4, vel)
    ru, sa, em = [mat(n, c, .1, .04, coat=1, emit=e, es=.22, spec=1) for n, c, e in (("ru", "#d0102c", "#ff2038"), ("sa", "#1746d8", "#2f6bff"), ("em", "#0c8f4c", "#19d67c"))]
    def stone(m): return bm_mesh("s" + m.name, lambda bm: (bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=1), None)[1], m, False)
    ST = [stone(ru), stone(sa), stone(em)]
    for k in range(10):
        a = pi / 2 + tau * k / 10; out = Matrix.Rotation(pi / 2 - a, 4, "Y"); at = Matrix.Translation(pt(a, rr + .5, 2.8)) @ out  # z = outwards
        big = k % 2 == 0; o = obj(ST[(k // 2) % 3] if big else pm, T @ at @ Matrix.Translation((0, 0, .5)) @ (Matrix.Diagonal((1.75, 2.1, 1.3, 1)) if big else Matrix.Scale(.7, 4)))
        if big: q = tube([(2.05 * cos(tau * i / 24), 2.4 * sin(tau * i / 24), .35) for i in range(24)], .42, g, 8, True); q.matrix_world = T @ at
        M = T @ Matrix.Translation(pt(a, rr - .2, 5.4)) @ out @ Matrix.Rotation(.1, 4, "X")
        if big: fleur(M, g, 1.02)
        else: o = tube([(0, 0, 0), (0, 2, 0), (0, 4.4, 0)], [1, .6, .5], g, 10); o.matrix_world = M; obj(pm, M @ Matrix.Translation((0, 5.6, 0)))
def gear():
    edge('#8b93a1', z=4.4)
    m = worn("g", "#8f97a5", "#eef2f8", "#33292a", 1, .36, 1.7, .16, .35); d = worn("d", "#3a4150", "#8d97a8", "#17181c", 1, .4); n = 18; V, F, pts = [], [], []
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
    """branches of a thorn bush wound around each other (photos: crowns of real thorn vine): bark, three thicknesses, long thorns that
    grow wide out of the branch, in every direction but evenly spread, dark tips"""
    R = 49.2; bark = worn("w", "#7a3b3c", "#c98a78", "#2a1214", 0, .62, 1.5, .22, .9, width=.4); lip(worn("li", "#5a2a2e", "#b06f66", "#1d0c0e", 0, .5, 1.4, .2, .5), .6)
    t = mat("t", "#8a4a42", 0, .42, coat=.25); nt = t.node_tree; tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = lin("#6e3434"); e[1].color = lin("#3a1216"); x = e.new(.35); x.color = lin("#d9a184"); x = e.new(.75); x.color = lin("#e9c3a0")
    dv = nt.nodes.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[1].default_value = 10; nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], dv.inputs[0]); nt.links.new(dv.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
    def spine(name, L, bend):
        n = 12; o = tube([(bend * (i / n) ** 2, 0, L * i / n - .6) for i in range(n + 1)], [max(.05, 1.75 * (1 - i / n) ** 3.2 + .72 * (1 - i / n) ** .8) for i in range(n + 1)], t, 10, name=name); me = o.data; D.objects.remove(o); return me
    SP = [spine("s%d" % i, L, b) for i, (L, b) in enumerate(((10, 1), (8.2, -.8), (6.4, .7), (9.2, -1.2)))]; n = 300
    for q, (th, am, f) in enumerate(((1.75, 2.3, 5), (1.45, 2.6, 7), (1.05, 3, 8))):
        def at(i): w = tau * i / n; u = f * w + q * 2.1; return Vector(((R + am * cos(u) + .5 * sin(3 * w + q)) * cos(w), (R + am * cos(u) + .5 * sin(3 * w + q)) * sin(w), 2 + am * .8 * sin(u)))
        P = [at(i) for i in range(n)]; tube(P, [th * (1 + .16 * sin(23 * tau * i / n + q) * sin(9 * tau * i / n)) for i in range(n)], bark, 14, True)
        m = 14 - q * 2
        for k in range(m):
            i = int((k + q * .37) * n / m) % n; a = tau * i / n; ot = Vector((cos(a), sin(a), 0)); tg = Vector((-sin(a), cos(a), 0)); sd = 1 if k % 2 else -1
            if abs((a + pi / 2 + pi) % tau - pi) < .16: continue  # the rose sits here
            d = (ot * (1 if k % 4 else .55) + tg * sd * (.45 + .35 * rnd(k + 7 * q)) + Vector((0, 0, .35 + .5 * rnd(k + q * 13)))).normalized(); obj(SP[(k + q) % 4], Matrix.Translation(P[i] + d * th * .5) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(rnd(k) * 6, 4, "Z") @ Matrix.Scale(1 - q * .1, 4))
    rose(-pi / 2, R + 1.2, 6.8, "#c8102e")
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
# Michael, Dec 26: "the flower was nicer before": bigger blossoms, scattered, no ring at the photo, the first light
def petal():
    mp = mat("pp", "#ff9dc0", 0, .55); mc = mat("pc", "#d23a78", 0, .5); ms = mat("ps", "#ffd766", 0, .4); br = mat("br", "#5b3a36", 0, .8, bump=.4, bscale=1.2); n = 160
    tube([((R + 1.2 * sin(5 * tau * i / n)) * cos(tau * i / n), (R + 1.2 * sin(5 * tau * i / n)) * sin(tau * i / n), 0) for i in range(n)], 1.5, br, 9, True)
    g = leaf("yl", mat("yl", "#a5532f", 0, .4, coat=.2), 7, 2, .7, .8)
    for k in range(19):
        a = tau * k / 19 + rnd(k) * .1; s = 8.2 + rnd(k + 9) * 2.6; blossom(on_ring(a, R + (rnd(k + 3) - .5) * 5, 3 + rnd(k + 5) * 3, spin=rnd(k) * 6) @ Euler(((rnd(k + 20) - .5) * .8, (rnd(k + 30) - .5) * .8, 0)).to_matrix().to_4x4(), s, mp, mc, ms)
        if k % 2: obj(g, on_ring(a + .18, R + 2, 1.5, spin=(rnd(k + 40) - .5) * 2.4))
    c = bpy.context.scene.camera; c.location.x -= 1.2; c.location.y += .36  # the scattered wreath as a whole sits in the photo's middle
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
    R = 47.6; edge('#3f7f48', 0)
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
    edge('#aab3c4', z=3)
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
    edge('#c98d1c')
    g = gold("g", .2, "#ffc83d"); g2 = gold("g2", .3, "#f3a81f"); ring(R, .8, g2)
    for k in range(18):
        a = tau * k / 18 + pi / 2; s = 1.95 if k % 6 == 0 else 1.3 if k % 2 == 0 else .75; o = obj(star("s", g if k % 2 == 0 else mat("wh", "#f4f0e2", 1, .22), 5, 2.45, 1.7), on_ring(a, R + (0 if k % 2 == 0 else 1), 2.6, s=s)); bevel(o, .35, 2)
def sunf():
    
    g = worn("g", "#ffb01c", "#ffe08a", "#a85c08", 1, .2, .8, .2, .1); lip(g, 1.6); ring(R - 3, 0, g, prof=[(-3, 0), (-3, 2), (-1.5, 3.6), (1.5, 3.6), (3, 2), (3, 0)])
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
    edge('#7f8aa0')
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
    Q = [43.7 + r for r in rad]; lip(worn("li", "#0f5a3c", "#6fd8a4", "#04160f", .6, .3, 1.2, .2, .1), .4); tube([(q * cos(a), q * sin(a), 3) for q, a in zip(Q, A)], rad, g, 16)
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
def turned(n):
    """sun and gear go round on the profile, but their light must stay above them (Michael wants real things): pictures 1-3 are the
    thing turned by 90, 180, 270 degrees under the same light and pack.py turns the picture back; the app fades from one to the next"""
    top = [o for o in D.objects if o.type not in ("LIGHT", "CAMERA") and not o.parent]
    e = D.objects.new("turn", None); bpy.context.scene.collection.objects.link(e)
    for o in top: o.parent = e
    for k in (1, 2, 3):
        e.rotation_euler.z = -k * pi / 2; render(OUT + "f_%s%d.png" % (n, k))
if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    for n in (a or FN):
        try: start(first=n == "petal", n=n); FN[n](); render(OUT + "f_%s.png" % n); turned(n) if n in ("sun", "gear") else None
        except Exception as e:
            import traceback; print("ERR", n); traceback.print_exc()
