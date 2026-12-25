# Shared pieces for the Shop looks made in Blender (bpy as a Python module). Our own models only, no foreign files.
import bpy, bmesh, math, random
from math import sin, cos, pi, tau
from mathutils import Vector, Matrix, Euler, Quaternion, noise
D = bpy.data
def reset(w, h, samples=48, transparent=True, threads=4, exposure=0.0, look="Standard"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True
    s.cycles.max_bounces = 6; s.cycles.transparent_max_bounces = 8; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = transparent
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
    s.render.threads_mode = "FIXED"; s.render.threads = threads; s.view_settings.view_transform = look; s.view_settings.exposure = exposure
    return s
def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1.0]
def mat(name, col, metal=0.0, rough=0.4, emit=None, es=1.0, coat=0.0, sub=0.0, alpha=1.0, spec=0.5, bump=0.0, bscale=8.0, two=None, tscale=4.0):
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; I = b.inputs
    I["Base Color"].default_value = lin(col); I["Metallic"].default_value = metal; I["Roughness"].default_value = rough
    I["Coat Weight"].default_value = coat; I["Coat Roughness"].default_value = .08; I["Alpha"].default_value = alpha; I["Specular IOR Level"].default_value = spec
    if sub: I["Subsurface Weight"].default_value = sub; I["Subsurface Radius"].default_value = (1, .5, .4); I["Subsurface Scale"].default_value = .6
    if emit: I["Emission Color"].default_value = lin(emit); I["Emission Strength"].default_value = es
    if bump or two:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bscale if bump else tscale; n.inputs["Detail"].default_value = 6
        tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        if bump:
            bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], I["Normal"])
        if two:
            r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = lin(col); r.color_ramp.elements[1].color = lin(two); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
            nt.links.new(n.outputs["Fac"], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], I["Base Color"])
    return m
def gold(n="gold", r=.24, c="#f0b63a"): return mat(n, c, 1, r)
def steel(n="steel", r=.28, c="#c3cad6"): return mat(n, c, 1, r)
def world(stops, strength=1.0, axis="Z", bands=False):
    """a gradient sky (or a dark studio with soft boxes for metal)"""
    w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Generated"], sp.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -1; nt.links.new(sp.outputs[axis], mr.inputs["Value"])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) > 1: e.remove(e[-1])
    e[0].position, e[0].color = stops[0][0], lin(stops[0][1])
    for p, c in stops[1:]: x = e.new(p); x.color = lin(c)
    nt.links.new(mr.outputs[0], r.inputs["Fac"]); bg = nt.nodes["Background"]; nt.links.new(r.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = strength
    return w
def studio(k=1.0):
    # y is "up" in the picture: bright above, dark horizon, a weak floor
    return world([(0, "#2a2f3c"), (.3, "#12151d"), (.46, "#5d6880"), (.54, "#aab5ca"), (.66, "#f2f5fb"), (.8, "#ffffff"), (1, "#dfe8ff")], k, axis="Y")
def area(loc, target=(0, 0, 0), size=40, power=30000, col="#ffffff"):
    l = D.lights.new("a", "AREA"); l.energy = power; l.size = size; l.color = lin(col)[:3]; o = D.objects.new("a", l); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); link(o); return o
def sun(rot, power=3, col="#ffffff", angle=.02):
    l = D.lights.new("s", "SUN"); l.energy = power; l.color = lin(col)[:3]; l.angle = angle; o = D.objects.new("s", l); o.rotation_euler = rot; link(o); return o
def sun_from(d, power=3, col="#ffffff", angle=.02):  # d = where the sun stands
    return sun(Vector(d).to_track_quat("Z", "Y").to_euler(), power, col, angle)
def link(o): bpy.context.scene.collection.objects.link(o); return o
def ortho(width, z=300):
    c = D.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = width; c.clip_end = 2000; o = link(D.objects.new("c", c)); o.location = (0, 0, z); bpy.context.scene.camera = o; return o
def persp(loc, target, lens=35, dof=None):
    c = D.cameras.new("c"); c.lens = lens; c.clip_end = 5000; o = link(D.objects.new("c", c)); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o; return o
def mesh(name, V, F, m=None, smooth=False):
    me = D.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); me.update()
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    return me
def obj(me, M=None):
    o = link(D.objects.new(me.name, me))
    if M is not None: o.matrix_world = M
    return o
def bm_mesh(name, fn, m=None, smooth=True, angle=None):
    bm = bmesh.new(); fn(bm); me = D.meshes.new(name); bm.to_mesh(me); bm.free()
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    if angle: me.set_sharp_from_angle(angle=math.radians(angle))
    return me
def tube(P, R, m, seg=10, closed=False, name="tube", smooth=True, caps=True, twist=0):
    """a round (or flat: R = (a, b)) bar along points P"""
    P = [Vector(p) for p in P]; n = len(P); V, F = [], []; up = None
    for i, p in enumerate(P):
        t = (P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]); t.normalize()
        if up is None: up = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
        up = (up - t * up.dot(t)).normalized(); sd = t.cross(up)
        r = R[i] if isinstance(R, list) else R; a, b = r if isinstance(r, tuple) else (r, r)
        for k in range(seg): w = tau * k / seg + twist * i; V.append(p + sd * cos(w) * a + up * sin(w) * b)
    for i in range(n if closed else n - 1):
        for k in range(seg): j = (i + 1) % n; F.append((i * seg + k, i * seg + (k + 1) % seg, j * seg + (k + 1) % seg, j * seg + k))
    if not closed and caps: F += [tuple(range(seg))[::-1], tuple((n - 1) * seg + k for k in range(seg))]
    return obj(mesh(name, V, F, m, smooth))
def ring(r, a, m, z=0, b=None, seg=160, sides=14, prof=None):
    """a torus around the photo; prof = own cross-section [(dr, dz)…]"""
    pr = prof or [(cos(tau * k / sides) * a, sin(tau * k / sides) * (b or a)) for k in range(sides)]; n = len(pr); V, F = [], []
    for i in range(seg):
        w = tau * i / seg
        for dr, dz in pr: V.append((cos(w) * (r + dr), sin(w) * (r + dr), z + dz))
    for i in range(seg):
        for k in range(n): j = (i + 1) % seg; F.append((i * n + k, j * n + k, j * n + (k + 1) % n, i * n + (k + 1) % n))
    me = mesh("ring", V, F, m, True)
    if prof: me.set_sharp_from_angle(angle=math.radians(35))
    return obj(me)
def on_ring(w, r, z=0, spin=0, tilt=0, s=1.0):
    """place a thing on the ring at angle w: its y looks outwards, z to the camera"""
    return Matrix.Translation((cos(w) * r, sin(w) * r, z)) @ Matrix.Rotation(w - pi / 2 + spin, 4, "Z") @ Matrix.Rotation(tilt, 4, "X") @ Matrix.Scale(s, 4)
def leaf(name, m, L=10, W=4, fold=.8, curl=1.2, pts=None, nx=7, ny=14, notch=0):
    """a leaf along +y from 0 to L; pts(t) = half width 0..1; folded along the middle, the tip bends"""
    pts = pts or (lambda t: sin(pi * t ** .8) ** .8 * (1 - t * .15)); V, F = [], []
    for j in range(ny + 1):
        t = j / ny; hw = W * max(pts(t), .012)
        for i in range(nx):
            u = i / (nx - 1) * 2 - 1; yy = t * L - (notch * (1 - abs(u)) * L * t ** 8 if notch else 0)
            V.append((u * hw, yy, abs(u) ** 1.3 * fold * hw / W * 2 - curl * t * t * 2))
    for j in range(ny):
        for i in range(nx - 1): a = j * nx + i; F.append((a, a + 1, a + nx + 1, a + nx))
    return mesh(name, V, F, m, True)
def star(name, m, R=5, r=2.3, h=1.4, n=5):
    V = [(0, 0, h), (0, 0, -h)] + [(cos(pi / 2 + pi * k / n) * (R if k % 2 == 0 else r), sin(pi / 2 + pi * k / n) * (R if k % 2 == 0 else r), 0) for k in range(2 * n)]
    F = [(0, 2 + k, 2 + (k + 1) % (2 * n)) for k in range(2 * n)] + [(1, 2 + (k + 1) % (2 * n), 2 + k) for k in range(2 * n)]
    return mesh(name, V, F, m)
def gem(name, m, R=5, n=8):
    """a brilliant seen from above, table to the camera"""
    V, F = [], []
    lay = [(.55, .42, 0), (.86, .2, .5), (1, 0, 0), (0, -.85, 0)]
    for rr, z, ph in lay[:3]:
        for k in range(n): w = tau * (k + ph) / n; V.append((cos(w) * rr * R, sin(w) * rr * R, z * R))
    V.append((0, 0, -.85 * R)); F.append(tuple(range(n)))
    for k in range(n):
        q = (k + 1) % n; F += [(k, n + k, q), (q, n + k, n + q), (n + k, 2 * n + q, n + q), (n + k, 2 * n + k, 2 * n + q), (2 * n + q, 2 * n + k, 3 * n)]
    return mesh(name, V, F, m)
def bevel(o, w=.4, seg=2):
    b = o.modifiers.new("b", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"; return o
def render(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
def rnd(i): x = sin(i * 127.1 + 11.7) * 43758.5453; return x - math.floor(x)
