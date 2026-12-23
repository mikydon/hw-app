// The 3D person of the exercise figures (1.11.0). One hidden WebGL canvas draws every figure and copies it into the
// figure's own canvas, so ten figures on a screen need one graphics context. The model is src/body3d.js (made by
// tools/body3d/build.py), the poses are src/poses3d.js. Without WebGL the 2D figures (Stick) stay.
// Axes: x = to the right of the picture and the person's front, y = up, z = towards the viewer and the person's right.
import { BODY } from "./body3d.js";

// ── small vector/matrix maths (matrices: 9 numbers, columns) ──
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const D = Math.PI / 180, I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const app = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const mm = (a, b) => [...app(a, [b[0], b[1], b[2]]), ...app(a, [b[3], b[4], b[5]]), ...app(a, [b[6], b[7], b[8]])];
const T3 = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const rot = (ax, deg) => { const [x, y, z] = ax, c = Math.cos(deg * D), s = Math.sin(deg * D), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c]; };
const RX = a => rot([1, 0, 0], a), RY = a => rot([0, 1, 0], a), RZ = a => rot([0, 0, 1], a);
// part k of the way from rotation a to b
function part(a, b, k) {
  const r = mm(b, T3(a)), c = Math.max(-1, Math.min(1, (r[0] + r[4] + r[8] - 1) / 2)), an = Math.acos(c) / D; if (an < 0.05) return a;
  let ax = [r[5] - r[7], r[6] - r[2], r[1] - r[3]]; if (len(ax) < 1e-4) return a; return mm(rot(nrm(ax), an * k), a);
}
// the frame whose first axis is a and whose second axis is as near b as possible
const frame = (a, b) => { const x = nrm(a); let y = sub(b, mul(x, dot(b, x))); if (len(y) < 1e-4) y = cross(x, [0.3, 0.9, 0.31]); y = nrm(y); return [...x, ...y, ...cross(x, y)]; };
const turn = (a0, b0, a1, b1) => mm(frame(a1, b1), T3(frame(a0, b0)));

const J = BODY.joints, mz = v => [v[0], v[1], -v[2]], JS = s => k => (s ? mz(J[k]) : J[k]);
const UA = len(sub(J.elbow, J.sh)), FA = len(sub(J.wrist, J.elbow)), TH = len(sub(J.knee, J.hip)), SH = len(sub(J.ankle, J.knee));
export const LEN = { UA, FA, TH, SH, hipY: J.hip[1], ank: J.ankle[1], sh: J.sh[1] - J.hip[1], palm: 0.075 };
// joint between o and e; pole = the way the joint points
function ik3(o, e, l1, l2, pole) {
  let d = sub(e, o), L = len(d); const mx = (l1 + l2) * 0.9995; if (L > mx) { d = mul(d, mx / L); L = mx; }
  const n = nrm(d), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); let p = sub(pole, mul(n, dot(pole, n))); p = len(p) < 1e-3 ? [0, 0, 0] : nrm(p);
  return { mid: add(o, add(mul(n, x), mul(p, h))), end: add(o, d), p };
}
const AD = nrm(sub(J.elbow, J.sh)), BI = Object.fromEntries(BODY.bones.map((b, i) => [b, i]));

// ── a pose (numbers only, so two poses can be mixed) → the place and turn of every bone ──
// hip [x, y, z], tor = lean of the trunk (0 = upright, 90 = face down, -90 = on the back), bend = how much the back curls
// (+) or arches (-), side = lean to the person's right, twist = chest turned to the right, yaw = the whole person turned,
// roll = the whole person rolled around the spine, hd / hy = head nod / turn. Arms and legs: see limb below.
export function solve(p) {
  const M = new Array(BODY.bones.length), set = (b, R, at, rest) => { M[BI[b]] = { R, t: sub(at, app(R, rest)) }; };
  const b = p.bend || 0, root = mm(RY(-(p.yaw || 0)), mm(RZ(-p.tor), RY(-(p.roll || 0))));
  const cur = k => mm(RX((p.side || 0) * k), mm(RY(-(p.twist || 0) * (k + 0.5)), RZ(-b * k)));
  const Rp = mm(root, cur(-0.5)), Rs = mm(root, cur(0)), Rc = mm(root, cur(0.5)), HC = [0, J.hip[1], 0], hip = p.hip.length > 2 ? p.hip : [p.hip[0], p.hip[1], 0];
  const go = (R, from, a, c) => add(from, app(R, sub(c, a)));
  const sp = go(Rp, hip, HC, J.spine), ch = go(Rs, sp, J.spine, J.chest), ne = go(Rc, ch, J.chest, J.neck), hr = mm(RY(-(p.hy || 0)), RZ(-(p.hd || 0))), Rh = mm(Rc, hr), Rn = part(Rc, Rh, 0.5), he = go(Rn, ne, J.neck, J.head);
  set("pelvis", Rp, hip, HC); set("spine", Rs, sp, J.spine); set("chest", Rc, ch, J.chest); set("neck", Rn, ne, J.neck); set("head", Rh, he, J.head);
  const out = { M, hip, chest: ch, neck: ne, head: add(he, app(Rh, [0.004, 0.10, 0])), top: add(he, app(Rh, [0, 0.21, 0])), Rc, Rp, sh: [], el: [], wr: [], pal: [], gr: [], hi: [], kn: [], an: [], toe: [], tip: [], Rh: [] };
  for (const s of [0, 1]) {
    const S = s ? "L" : "R", g = JS(s), sg = s ? -1 : 1, a = p.arms ? p.arms[s] : p.arm, dn = nrm(sub(g("elbow"), g("sh"))), cla = go(Rc, ch, J.chest, g("cla"));
    // free arm: up = raised forward (90 = level, 180 = overhead), out = away from the side, el = bend of the elbow, tw = turn
    // of the upper arm (+ = the forearm swings outwards); from the trunk (or from the world with `w`)
    const Rb = a.w ? RY(-(p.yaw || 0)) : Rc, W = a.to; let u, v, f, sh, Rcl = Rc;
    const fk = () => { const o = (a.out || 0) * sg, B = mm(Rb, mm(RZ(a.up || 0), RX(-o))), t = -(a.tw || 0) * sg; u = app(B, [0, -1, 0]); f = app(mm(B, RY(t)), [1, 0, 0]); const e = (a.el || 0) * D; if (a.el <= 20 && !a.grip && !a.palm) { // a straight arm turns only as much as a shoulder does by itself
      const Lu = app(T3(Rcl), u), sx = cross(dn, Lu), R0 = len(sx) < 1e-4 ? Rcl : mm(Rcl, rot(nrm(sx), Math.acos(Math.max(-1, Math.min(1, dot(dn, Lu)))) / D)), x = app(R0, [1, 0, 0]), t = Math.atan2(dot(cross(x, f), u), dot(x, f)); f = app(rot(u, 55 * Math.sin(t)), x); }
      v = add(mul(u, Math.cos(e)), mul(f, Math.sin(e))); };
    for (let n = 0; n < 3; n++) {
      sh = add(cla, app(Rcl, sub(g("sh"), g("cla"))));
      if (W) { const q = ik3(sh, W, UA, FA, a.pole[3] ? app(Rc, a.pole) : a.pole); u = nrm(sub(q.mid, sh)); v = nrm(sub(q.end, q.mid)); f = q.p; f = nrm(sub(mul(f, -1), mul(u, -dot(f, u)))); } else fk();
      // the shoulder blade helps: up when the arm goes up, forward when it reaches forward
      const l = app(T3(Rc), u), lift = Math.max(0, l[1] + 0.25) * 26 + (a.sg || 0), fw = Math.max(-0.6, Math.min(1, l[0])) * 11 + (a.pr || 0); Rcl = mm(Rc, mm(RY(-fw * sg), RX(-lift * sg)));
    }
    set("cla" + S, Rcl, cla, g("cla"));
    const el = add(sh, mul(u, UA)), wr = add(el, mul(v, FA)), Ra = turn(dn, [1, 0, 0], u, f), Lu = app(T3(Rcl), u), sx = cross(dn, Lu), Rsw = len(sx) < 1e-4 ? Rcl : mm(Rcl, rot(nrm(sx), Math.acos(Math.max(-1, Math.min(1, dot(dn, Lu)))) / D)), f2 = nrm(sub(mul(f, dot(u, v)), mul(u, dot(f, v)))), Rf0 = turn(dn, [1, 0, 0], v, f2);
    // the hand: dir = the way the fingers point, palm = the way the palm faces (world); without them it follows the forearm, rot turns it
    const n0 = [0, -AD[2], AD[1] * sg], pr = a.rot || 0, base = mm(rot(v, -pr * sg), Rf0); let Rha;
    if (a.palm) Rha = turn(dn, n0, a.dir || v, a.palm); else { Rha = base; if (a.fl) Rha = mm(rot(nrm(cross(app(base, dn), app(base, n0))), a.fl), base); }
    const qh = quat(mm(Rha, T3(Rf0))); let ph = 2 * Math.atan2(dot(qh, v), qh[3]) / D; if (ph > 180) ph -= 360; if (ph < -180) ph += 360; // how much the hand is turned around the forearm
    const Rf = mm(rot(v, ph * 0.12), Rf0), Rft = mm(rot(v, ph * 0.62), Rf0), k = -(a.grip || 0), ax = nrm(cross(dn, n0)), F1 = add(g("wrist"), mul(dn, 0.088)), F2 = add(g("wrist"), mul(dn, 0.122));
    // the arm swings from the shoulder in thirds and turns around its own axis along the way to the elbow, so nothing is pinched
    const tw = (() => { const x = app(Rsw, [1, 0, 0]); return Math.atan2(dot(cross(x, f), u), dot(x, f)) / D; })(), ax0 = app(T3(Rsw), u), part2 = (k, q) => mm(part(Rcl, Rsw, k), rot(ax0, tw * q));
    set("armH" + S, part2(0.33, 0.12), sh, g("sh")); set("armI" + S, part2(0.68, 0.34), sh, g("sh")); set("arm" + S, part2(1, 0.62), sh, g("sh")); set("armE" + S, Ra, sh, g("sh")); set("elbH" + S, part(Ra, Rf, 0.5), el, g("elbow")); set("fore" + S, Rf, el, g("elbow")); set("foreT" + S, Rft, el, g("elbow")); set("hand" + S, Rha, wr, g("wrist"));
    const R1 = mm(Rha, rot(ax, -k * 95)), R2 = mm(Rha, rot(ax, -k * 205)), k1 = go(Rha, wr, g("wrist"), F1), k2 = go(R1, k1, F1, F2); set("fin1" + S, R1, k1, F1); set("fin2" + S, R2, k2, F2);
    const h = app(Rha, dn), pl = app(Rha, n0); out.sh.push(sh); out.el.push(el); out.wr.push(wr); out.pal.push(add(wr, mul(h, 0.075))); out.gr.push(add(wr, add(mul(h, 0.088), mul(pl, 0.030)))); out.Rh.push([h, pl, cross(h, pl)]);
    // legs
    const q = p.legs ? p.legs[s] : p.leg, hp = go(Rp, hip, HC, g("hip")), t0 = nrm(sub(g("knee"), g("hip"))), s0 = nrm(sub(g("ankle"), g("knee"))); let t, sd, kf;
    if (q.to) { const r = ik3(hp, q.to, TH, SH, q.pole[3] ? app(Rp, q.pole) : q.pole); t = nrm(sub(r.mid, hp)); sd = nrm(sub(r.end, r.mid)); kf = r.p; if (len(kf) < 0.5) kf = q.pole; }
    else { const B = mm(q.w ? RY(-(p.yaw || 0)) : Rp, mm(RZ(q.up || 0), RX(-(q.out || 0) * sg))), R2_ = mm(B, RY(-(q.tw || 0) * sg)); t = app(B, [0, -1, 0]); kf = app(R2_, [1, 0, 0]); const e = (q.kn || 0) * D; sd = add(mul(t, Math.cos(e)), mul(kf, -Math.sin(e))); }
    const kn = add(hp, mul(t, TH)), an = add(kn, mul(sd, SH)), Rt = turn(t0, [1, 0, 0], t, kf), kf2 = nrm(sub(mul(kf, dot(t, sd)), mul(t, dot(kf, sd)))), Rk = turn(s0, [1, 0, 0], sd, kf2);
    // the foot: fp = tilt in the world (0 = flat, + = the heel is up) with fy = turned out; or pf = pointed, from the shin
    const kh = app(Rk, [1, 0, 0]), yw = q.fy !== undefined ? q.fy * sg : 0, face = q.fw ? q.fw : [Math.cos((p.yaw || 0) * D), 0, Math.sin((p.yaw || 0) * D)];
    const Rfo = q.fp !== undefined ? mm(turn([1, 0, 0], [0, 1, 0], app(RY(-yw), face), [0, 1, 0]), RZ(-q.fp)) : mm(Rk, RZ(-(q.pf || 0))), Rto = mm(Rfo, RZ(q.toe || 0));
    set("hipH" + S, part(Rp, Rt, 0.5), hp, g("hip")); set("thigh" + S, Rt, hp, g("hip")); set("kneeH" + S, part(Rt, Rk, 0.5), kn, g("knee")); set("shin" + S, Rk, kn, g("knee")); set("foot" + S, Rfo, an, g("ankle"));
    const to = go(Rfo, an, g("ankle"), g("toe")); set("toe" + S, Rto, to, g("toe"));
    out.hi.push(hp); out.kn.push(kn); out.an.push(an); out.toe.push(to); out.tip.push(add(to, app(Rto, [0.075, 0, 0]))); (out.kf = out.kf || []).push(kh);
  }
  return out;
}
// where the ankle is when the ball of the foot stands at x and the heel is up by fp degrees (y = height of the ground there)
export const ball = (x, fp, z = 0.105, y = 0) => { const o = app(RZ(-fp), sub(J.ankle, J.toe)); return [x + o[0], y + J.toe[1] + o[1], z]; };
// a place on the trunk (in the rest pose) of a solved figure → where it is now; part = "chest" | "head" | "pelvis"
export const onBody = (s, pt, b = "chest") => { const m = s.M[BI[b]]; return add(app(m.R, pt), m.t); };
export function mixPose3(a, b, k) {
  if (a === b || k <= 0) return a; if (k >= 1) return b;
  const m = (x, y) => { if (typeof x === "number" || typeof y === "number") return (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k; if (Array.isArray(x)) return x.map((v, i) => m(v, y ? y[i] : v)); if (x && typeof x === "object") { const o = {}; for (const q of new Set([...Object.keys(x), ...Object.keys(y || {})])) o[q] = q === "up" && y && Math.abs((y.up || 0) - (x.up || 0)) > 180 ? x.up + ((((y.up || 0) - x.up + 540) % 360 + 360) % 360 - 180) * k : m(x[q], y ? y[q] : undefined); return o; } return x === undefined ? y : x; };
  return m(a, b);
}

const quat = m => { const t = m[0] + m[4] + m[8]; let q; if (t > 0) { const k = Math.sqrt(t + 1) * 2; q = [(m[5] - m[7]) / k, (m[6] - m[2]) / k, (m[1] - m[3]) / k, k / 4]; } else if (m[0] > m[4] && m[0] > m[8]) { const k = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [k / 4, (m[3] + m[1]) / k, (m[6] + m[2]) / k, (m[5] - m[7]) / k]; } else if (m[4] > m[8]) { const k = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[3] + m[1]) / k, k / 4, (m[7] + m[5]) / k, (m[6] - m[2]) / k]; } else { const k = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[6] + m[2]) / k, (m[7] + m[5]) / k, k / 4, (m[1] - m[3]) / k]; } return q; };
// ── drawing ──
let G = null, dead = false;
const VS = `attribute vec3 p;attribute vec3 n;attribute vec4 b;attribute vec4 w;attribute vec3 a;uniform vec4 B[${BODY.bones.length * 2}];uniform vec4 M[5];uniform vec4 C[1];uniform mat4 V;uniform vec4 S;varying vec3 N;varying vec4 K;varying vec3 P;varying vec3 Q;
vec3 o=vec3(0.);vec3 q(vec4 r,vec3 v){return v+2.*cross(r.xyz,cross(r.xyz,v)+r.w*v);}void bn(float i,float k){if(k>0.){int j=int(i)*2;vec4 r=B[j];o+=(q(r,p)+B[j+1].xyz)*k;N+=q(r,n)*k;}}
void main(){N=vec3(0.);bn(b.x,w.x);bn(b.y,w.y);bn(b.z,w.z);bn(b.w,w.w);
vec4 mv=M[int(a.x/4.)];float c=mod(a.x,4.);float g=(c<.5?mv.x:c<1.5?mv.y:c<2.5?mv.z:mv.w)*a.y/255.;K=vec4(C[0].rgb,g);Q=p;
if(S.w>.5){o.xz-=(o.y-S.z)*S.xy;o.y=S.z+.002;}P=o;gl_Position=V*vec4(o,1.);}`;
const VP = `attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 V;uniform vec4 S;varying vec3 N;varying vec3 K;varying vec3 P;void main(){vec3 o=p;N=n;K=c;if(S.w>.5){o.xz-=(o.y-S.z)*S.xy;o.y=S.z+.002;}P=o;gl_Position=V*vec4(o,1.);}`;
const LIT = `vec3 lit(vec3 K){vec3 n=normalize(N),e=normalize(E),l=normalize(L.xyz);if(dot(n,e)<0.)n=-n;float d=dot(n,l),k=smoothstep(-.45,1.,d),h=.5+.5*n.y,r=pow(1.-max(dot(n,e),0.),3.5);
vec3 c=K*(.30+.16*h+.60*k)+K*r*.22;c+=vec3(.06)*pow(max(dot(n,normalize(l+e)),0.),22.);return c;}`;
const HD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 N;varying vec3 P;uniform vec4 L;uniform vec3 E;uniform vec4 H;uniform float O;`;
const FSP = `${HD}varying vec3 K;${LIT}void main(){if(H.w>.5){gl_FragColor=vec4(0.,0.,0.,O);return;}gl_FragColor=vec4(lit(K)*O,O);}`;
// the clothes and the hair are cut out of the model by the place in the rest pose, so their edges are smooth
const FSH = `${HD}varying vec4 K;varying vec3 Q;uniform vec4 F[5];uniform vec3 A;${LIT}
float st(float a,float x){float w=.0022;return smoothstep(a-w,a+w,x);}
void main(){if(H.w>.5){gl_FragColor=vec4(0.,0.,0.,O);return;}float z=abs(Q.z),y=Q.y;vec3 c=K.rgb;float g=smoothstep(.12,.72,K.a);
float body=1.-st(.27,z),leg=body*(1.-st(1.004,y+.012*smoothstep(.0,.1,Q.x)))*st(.668+.02*smoothstep(-.06,.06,Q.x),y),band=leg*st(.976,y+.012*smoothstep(.0,.1,Q.x));
c=mix(c,A,g);vec3 w=mix(F[1].rgb,F[1].rgb*.55+A*.45,g);c=mix(c,w,leg);c=mix(c,F[1].rgb*1.35,band);
float sh=1.-st(.098+.02*smoothstep(-.02,.06,-Q.x),y);c=mix(c,F[2].rgb,sh);c=mix(c,F[3].rgb,1.-st(.021,y));
float hl=1.722-clamp(.060-Q.x,0.,.075)*1.25;float hr=st(1.58,y)*st(hl,y)*(1.-st(.081,z)*(1.-st(1.672,y)));c=mix(c,F[4].rgb,hr);
gl_FragColor=vec4(lit(c)*O,O);}`;
const hex = h => { const v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; };
function init() {
  if (G || dead) return G;
  try {
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "low-power" });
    if (!gl || gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) < 110) { dead = true; return null; }
    const prog = (v, f, at) => { const q = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(q, h); }); at.forEach((x, i) => gl.bindAttribLocation(q, i, x)); gl.linkProgram(q); if (!gl.getProgramParameter(q, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(q)); const u = {}; for (let i = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const nm = gl.getActiveUniform(q, i).name; u[nm.replace("[0]", "")] = gl.getUniformLocation(q, nm); } return { q, u }; };
    const raw = Uint8Array.from(atob(BODY.data), c => c.charCodeAt(0)), n = BODY.n, t = BODY.t, i16 = new Int16Array(raw.buffer.slice(0, n * 6)), ix = new Uint16Array(raw.buffer.slice(n * 6, n * 6 + t * 6)), o1 = n * 6 + t * 6, pos = new Float32Array(n * 3), no = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) pos[i] = i16[i] / 10000;
    for (let i = 0; i < t * 3; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], q = cross([pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]); [a, b, c].forEach(k => { no[k] += q[0]; no[k + 1] += q[1]; no[k + 2] += q[2]; }); }
    for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(no[i], no[i + 1], no[i + 2]) || 1; no[i] /= l; no[i + 1] /= l; no[i + 2] /= l; }
    const mt = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) mt[i * 4 + k] = raw[o1 + n * 8 + i * 3 + k];
    const buf = (d, ty = gl.ARRAY_BUFFER) => { const q = gl.createBuffer(); gl.bindBuffer(ty, q); gl.bufferData(ty, d, gl.STATIC_DRAW); return q; };
    G = { cv, gl, body: prog(VS, FSH, ["p", "n", "b", "w", "a"]), prop: prog(VP, FSP, ["p", "n", "c"]), p: buf(pos), n: buf(no), b: buf(raw.slice(o1, o1 + n * 4)), w: buf(raw.slice(o1 + n * 4, o1 + n * 8)), a: buf(mt), i: buf(ix, gl.ELEMENT_ARRAY_BUFFER), cnt: t * 3, dyn: gl.createBuffer() };
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); G = null; });
  } catch (e) { dead = true; G = null; if (typeof console !== "undefined") console.warn("3D figures off:", e && e.message); }
  return G;
}
export const has3d = () => !!init();

// things around the person, made of boxes and round bars: [positions, normals, colours]
export function mesh() {
  const v = [], q = { v, tri(a, b, c, n, k) { for (const x of [a, b, c]) v.push(...x, ...n, ...k); },
    box(c, s, col, R = I3) { const k = hex(col); for (const ax of [0, 1, 2]) for (const sg of [1, -1]) { const n = [0, 0, 0]; n[ax] = sg; const u = (ax + 1) % 3, w = (ax + 2) % 3, pt = (a, b) => { const o = [0, 0, 0]; o[ax] = sg * s[ax] / 2; o[u] = a * s[u] / 2; o[w] = b * s[w] / 2; return add(c, app(R, o)); }, N = app(R, n), P4 = [pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)]; if (sg < 0) P4.reverse(); q.tri(P4[0], P4[1], P4[2], N, k); q.tri(P4[0], P4[2], P4[3], N, k); } return q; },
    bar(a, b, r, col, seg = 12, r2 = r) { const k = hex(col), F = frame(sub(b, a), [0.21, 0.9, 0.37]), x = [F[0], F[1], F[2]], y = [F[3], F[4], F[5]], z = [F[6], F[7], F[8]], at = (o, t, rr) => add(o, add(mul(y, Math.cos(t) * rr), mul(z, Math.sin(t) * rr))); for (let i = 0; i < seg; i++) { const t0 = i / seg * 2 * Math.PI, t1 = (i + 1) / seg * 2 * Math.PI, n0 = add(mul(y, Math.cos(t0)), mul(z, Math.sin(t0))), n1 = add(mul(y, Math.cos(t1)), mul(z, Math.sin(t1))), A = at(a, t0, r), B_ = at(a, t1, r), C_ = at(b, t1, r2), D_ = at(b, t0, r2); v.push(...A, ...n0, ...k, ...B_, ...n1, ...k, ...C_, ...n1, ...k, ...A, ...n0, ...k, ...C_, ...n1, ...k, ...D_, ...n0, ...k); q.tri(a, B_, A, mul(x, -1), k); q.tri(b, D_, C_, x, k); } return q; },
    ball(c, r, col, s = [1, 1, 1]) { const k = hex(col), U = 14, V = 9, pt = (i, j) => { const a = i / U * 2 * Math.PI, b = j / V * Math.PI; return [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; }; for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const w = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j), pt(i + 1, j + 1), pt(i, j + 1)]; w.forEach(n => v.push(c[0] + n[0] * r * s[0], c[1] + n[1] * r * s[1], c[2] + n[2] * r * s[2], ...nrm([n[0] / s[0], n[1] / s[1], n[2] / s[2]]), ...k)); } return q; } };
  return q;
}
// cam: { yaw, pitch, box: [minX, maxX, minY, maxY] of the picture plane, c: the point it turns around }
const view = cam => mm(RX(cam.pitch), RY(-cam.yaw));
export function bounds(list, cam, pad = 0.05) { const V = view(cam), b = [9, -9, 9, -9]; list.forEach(p => { const q = app(V, p), r = p[3] || 0; b[0] = Math.min(b[0], q[0] - r); b[1] = Math.max(b[1], q[0] + r); b[2] = Math.min(b[2], q[1] - r); b[3] = Math.max(b[3], q[1] + r); }); return [b[0] - pad, b[1] + pad, b[2] - pad, b[3] + pad]; }
export function points(s, rad = 1) { const r = (p, k) => [p[0], p[1], p[2], k * rad]; return [r(s.head, 0.125), r(s.hip, 0.13), r(s.chest, 0.14), ...[0, 1].flatMap(i => [r(s.sh[i], 0.07), r(s.el[i], 0.045), r(s.pal[i], 0.07), r(s.kn[i], 0.06), r(s.an[i], 0.06), r(s.tip[i], 0.035)])]; }
// look: { skin, wear, shoe, sole, hair, hot, light (theme) }, mus: { chest: 1, triceps: 0.5 }
export function draw3(out, s, cam, look, mus, props) {
  const g = init(); if (!g) return false; const { gl, cv } = g, w = out.width, h = out.height; if (!w || !h) return true;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clearStencil(0); gl.stencilMask(255); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
  let [x0, x1, y0, y1] = cam.box; const W = x1 - x0, H = y1 - y0, sc = Math.max(W / w, H / h), cx = (x0 + x1) / 2, cy = cam.floor ? y0 + (h * sc) / 2 - (h * sc - H) * 0.36 : (y0 + y1) / 2, a = 2 / (w * sc), b = 2 / (h * sc), V = view(cam), zc = -1 / 6;
  const VM = [V[0] * a, V[1] * b, V[2] * zc, 0, V[3] * a, V[4] * b, V[5] * zc, 0, V[6] * a, V[7] * b, V[8] * zc, 0, -cx * a, -cy * b, 0, 1], E = app(T3(V), [0, 0, 1]), Lw = app(T3(V), [-0.45, 0.9, 0.75]);

  const BB = new Float32Array(s.M.length * 8); s.M.forEach((m, i) => { BB.set(quat(m.R), i * 8); BB.set(m.t, i * 8 + 4); });
  const mu = new Float32Array(20); Object.entries(mus || {}).forEach(([k, v]) => { const i = BODY.mus.indexOf(k); if (i > 0) mu[i] = v; });
  const cols = new Float32Array(20); ["skin", "wear", "shoe", "sole", "hair"].forEach((k, i) => cols.set([...hex(look[k]), 1], i * 4));
  const pv = props && props.v.length ? new Float32Array(props.v) : null, at = (i, bf, n, ty, st = 0, of = 0, nz = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, nz, st, of); };
  if (pv) { gl.bindBuffer(gl.ARRAY_BUFFER, g.dyn); gl.bufferData(gl.ARRAY_BUFFER, pv, gl.DYNAMIC_DRAW); }
  const uni = (pr, sh, o) => { gl.useProgram(pr.q); gl.uniformMatrix4fv(pr.u.V, false, VM); gl.uniform4f(pr.u.S, 0.22, -0.10, 0, sh ? 1 : 0); gl.uniform4f(pr.u.L, ...Lw, look.light ? 0.35 : 0.12); gl.uniform3f(pr.u.E, ...E); gl.uniform4f(pr.u.H, 0, 0, 0, sh ? 1 : 0); gl.uniform1f(pr.u.O, o); };
  const body = (sh, o) => { const r = g.body; uni(r, sh, o); gl.uniform4fv(r.u.B, BB); gl.uniform4fv(r.u.M, mu); gl.uniform4fv(r.u.C, cols.subarray(0, 4)); gl.uniform4fv(r.u.F, cols); gl.uniform3f(r.u.A, ...hex(look.hot)); at(0, g.p, 3, gl.FLOAT); at(1, g.n, 3, gl.FLOAT); at(2, g.b, 4, gl.UNSIGNED_BYTE); at(3, g.w, 4, gl.UNSIGNED_BYTE, 0, 0, true); at(4, g.a, 3, gl.UNSIGNED_BYTE, 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); gl.drawElements(gl.TRIANGLES, g.cnt, gl.UNSIGNED_SHORT, 0); };
  const prop = (sh, o) => { if (!pv) return; uni(g.prop, sh, o); gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); for (let i = 0; i < 3; i++) at(i, g.dyn, 3, gl.FLOAT, 36, i * 12); gl.drawArrays(gl.TRIANGLES, 0, pv.length / 9); };
  // the shadow on the floor: every spot is darkened once (stencil), however many limbs lie over it
  const dark = look.light ? 0.13 : 0.34; gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); body(true, dark); prop(true, dark);
  gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); body(false, 1); prop(false, 1);
  const c2 = out.getContext("2d"); c2.clearRect(0, 0, w, h); c2.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
  return true;
}
