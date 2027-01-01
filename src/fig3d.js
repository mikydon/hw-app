// The 3D person of the exercise figures (1.11.0). One hidden WebGL canvas draws every figure and copies it into the
// figure's own canvas, so ten figures on a screen need one graphics context. The model is src/body3d.js (made by
// tools/body3d/build.py), the poses are src/poses3d.js. Without WebGL the 2D figures (Stick) stay.
// Axes: x = to the right of the picture and the person's front, y = up, z = towards the viewer and the person's right.
import { BODY } from "./body3d.js";

// ── small vector/matrix maths (matrices: 9 numbers, columns) ──
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), nrm = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const D = Math.PI / 180, I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const app = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const mm = (a, b) => [a[0] * b[0] + a[3] * b[1] + a[6] * b[2], a[1] * b[0] + a[4] * b[1] + a[7] * b[2], a[2] * b[0] + a[5] * b[1] + a[8] * b[2], a[0] * b[3] + a[3] * b[4] + a[6] * b[5], a[1] * b[3] + a[4] * b[4] + a[7] * b[5], a[2] * b[3] + a[5] * b[4] + a[8] * b[5], a[0] * b[6] + a[3] * b[7] + a[6] * b[8], a[1] * b[6] + a[4] * b[7] + a[7] * b[8], a[2] * b[6] + a[5] * b[7] + a[8] * b[8]]; // (written out: it runs hundreds of times for one picture)
const T3 = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const rot = (ax, deg) => { const [x, y, z] = ax, c = Math.cos(deg * D), s = Math.sin(deg * D), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c]; };
const RX = a => rot([1, 0, 0], a), RY = a => rot([0, 1, 0], a), RZ = a => rot([0, 0, 1], a);
// part k of the way from rotation a to b
function part(a, b, k) {
  const r = mm(b, T3(a)), c = Math.max(-1, Math.min(1, (r[0] + r[4] + r[8] - 1) / 2)), an = Math.acos(c) / D; if (an < 0.05) return a;
  let ax = [r[5] - r[7], r[6] - r[2], r[1] - r[3]]; if (len(ax) < 1e-4) return a; return mm(rot(nrm(ax), an * k), a);
}
// the frame whose first axis is a and whose second axis is as near b as possible
export const frame = (a, b) => { const x = nrm(a); let y = sub(b, mul(x, dot(b, x))); if (len(y) < 1e-4) y = cross(x, [0.3, 0.9, 0.31]); y = nrm(y); return [...x, ...y, ...cross(x, y)]; };
const turn = (a0, b0, a1, b1) => mm(frame(a1, b1), T3(frame(a0, b0)));

const J = BODY.joints, mz = v => [v[0], v[1], -v[2]], JS = s => k => (s ? mz(J[k]) : J[k]);
const UA = len(sub(J.elbow, J.sh)), FA = len(sub(J.wrist, J.elbow)), TH = len(sub(J.knee, J.hip)), SH = len(sub(J.ankle, J.knee));
// where a bar lies in the closed hand: along the fingers, in front of the palm (the palm is 23 mm thick, a finger 14, a bar 28)
// the fold of the armpit only belongs to an arm that goes up over the shoulder: until then its end on the arm lies as a point inside the joint, so the whole band is inside the body (its edges used to stick out of the back when the arms were out to the sides or in front)
const FOLD0 = [0.12, 0.42];
const THB = [0.50, 0.70, 0.36, 0.24]; // the thumb around a handle: how much towards the finger tips, the palm's front, the index finger; how much shorter
const EASY = [0.93, 0.24, 0.30, 0.04]; // the thumb of a hand that hangs loosely: next to the index finger, a little in front of the palm
export const GRIP = [0.066, 0.036];
export const LEN = { UA, FA, TH, SH, hipY: J.hip[1], ank: J.ankle[1], sh: J.sh[1] - J.hip[1], palm: 0.075 };
// joint between o and e; pole = the way the joint points
function ik3(o, e, l1, l2, pole, exact) {
  let d = sub(e, o), L = len(d); const mx = (l1 + l2) * 0.9995; if (L > mx) { d = mul(d, mx / L); L = mx; }
  const n = nrm(d), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), r2 = Math.max(0, l1 * l1 - x * x) / 0.0036, h = r2 >= 1 || exact ? 0.06 * Math.sqrt(r2) : 0.06 * r2 * (1.5 - 0.5 * r2) /* a limb that gets straight: the joint slows down instead of snapping (less than 1 mm off) */; let p = sub(pole, mul(n, dot(pole, n))); p = len(p) < 1e-3 ? [0, 0, 0] : nrm(p);
  return { mid: add(o, add(mul(n, x), mul(p, h))), end: add(o, d), p };
}
const swing = (a, b) => { const x = cross(a, b), l = len(x); return l < 1e-5 ? I3 : rot(mul(x, 1 / l), Math.atan2(l, dot(a, b)) / D); }; // the shortest turn from a to b
const AD = nrm(sub(J.elbow, J.sh)), BI = Object.fromEntries(BODY.bones.map((b, i) => [b, i]));

// ── a pose (numbers only, so two poses can be mixed) → the place and turn of every bone ──
// hip [x, y, z], tor = lean of the trunk (0 = upright, 90 = face down, -90 = on the back), bend = how much the back curls
// (+) or arches (-), side = lean to the person's right, twist = chest turned to the right, yaw = the whole person turned,
// roll = the whole person rolled around the spine, hd / hy / hs = head nod / turn / tilt to the shoulder. Arms and legs: see limb below.
export function solve(p) {
  const M = new Array(BODY.bones.length), set = (b, R, at, rest) => { M[BI[b]] = { R, t: sub(at, app(R, rest)) }; };
  const b = p.bend || 0, root = mm(RY(-(p.yaw || 0)), mm(RZ(-p.tor), RY(-(p.roll || 0))));
  const cur = k => mm(RX((p.side || 0) * k), mm(RY(-(p.twist || 0) * (k + 0.5)), RZ(-b * k)));
  const Rp = mm(root, cur(-0.5)), Rs = mm(root, cur(0)), Rc = mm(root, cur(0.5)), HC = [0, J.hip[1], 0], hip = p.hip.length > 2 ? p.hip : [p.hip[0], p.hip[1], 0];
  const go = (R, from, a, c) => add(from, app(R, sub(c, a)));
  const sp = go(Rp, hip, HC, J.spine), ch = go(Rs, sp, J.spine, J.chest), ne = go(Rc, ch, J.chest, J.neck), hr = mm(RX(p.hs || 0), mm(RY(-(p.hy || 0)), RZ(-(p.hd || 0)))), Rh = mm(Rc, hr), Rn = part(Rc, Rh, 0.5), he = go(Rn, ne, J.neck, J.head);
  set("pelvis", Rp, hip, HC); set("spine", Rs, sp, J.spine); set("chest", Rc, ch, J.chest); set("neck", Rn, ne, J.neck); set("head", Rh, he, J.head);
  const out = { M, hip, chest: ch, neck: ne, head: add(he, app(Rh, [0.004, 0.10, 0])), top: add(he, app(Rh, [0, 0.21, 0])), Rc, Rp, sh: [], el: [], wr: [], pal: [], gr: [], hi: [], kn: [], an: [], toe: [], tip: [], Rh: [] };
  for (const s of [0, 1]) {
    const S = s ? "L" : "R", g = JS(s), sg = s ? -1 : 1, a = p.arms ? p.arms[s] : p.arm, dn = nrm(sub(g("elbow"), g("sh"))), cla = go(Rc, ch, J.chest, g("cla"));
    // free arm: up = raised forward (90 = level, 180 = overhead), out = away from the side, el = bend of the elbow, tw = turn
    // of the upper arm (+ = the forearm swings outwards); from the trunk (or from the world with `w`); fg = how far the fingers are bent (knuckles, tips) when they lie over an edge, th = thumb
    const Rb = a.w ? RY(-(p.yaw || 0)) : Rc, W = a.q ? null : a.toF && WHO.fem ? a.toF : a.to; /* toF = where this hand lies on the woman (her shoulder is smaller) */ let u, v, f, sh, Rcl = Rc;
    const fk = () => { if (a.nat) { const c = a.nat, d0 = nrm([c[0], c[1], c[2] * sg]), m0 = nrm([0.75, 0.05, 0.65 * sg]), R = mm(Rcl, mm(swing(m0, d0), swing(dn, m0))); u = app(Rcl, d0); f = app(rot(u, -(a.tw || 0) * sg), app(R, [1, 0, 0])); const e = (a.el || 0) * D; v = add(mul(u, Math.cos(e)), mul(f, Math.sin(e))); return; } if (a.q) { const B = mm(Rc, qmat(a.q.U)); u = B.slice(0, 3); f = B.slice(3, 6); const e = a.q.e; v = add(mul(u, Math.cos(e)), mul(f, Math.sin(e))); return; } const o = (a.out || 0) * sg, B = mm(Rb, mm(RZ(a.up || 0), RX(-o))), t = -(a.tw || 0) * sg; u = app(B, [0, -1, 0]); f = app(mm(B, RY(t)), [1, 0, 0]); const e = (a.el || 0) * D; v = add(mul(u, Math.cos(e)), mul(f, Math.sin(e))); };
    for (let n = 0; n < 5; n++) {
      sh = add(cla, app(Rcl, sub(g("sh"), g("cla"))));
      if (W) { const q = ik3(sh, W, UA, FA, a.pole[3] ? app(Rc, a.pole) : a.pole); u = nrm(sub(q.mid, sh)); v = nrm(sub(q.end, q.mid)); f = q.p; f = nrm(sub(mul(f, -1), mul(u, -dot(f, u)))); } else fk();
      // the shoulder blade helps: up when the arm goes up, forward when it reaches forward
      const l = app(T3(Rc), u), lift = (l[1] < -0.5 ? 0 : l[1] < 0 ? (l[1] + 0.5) ** 2 : l[1] + 0.25) * 26 + (a.sg || 0), fw = Math.max(-0.6, Math.min(1, l[0])) * 11 + (a.pr || 0); Rcl = mm(Rc, mm(RY(fw * sg), RX(-lift * sg)));
    }
    set("cla" + S, Rcl, cla, g("cla"));
    const el = add(sh, mul(u, UA)), wr = add(el, mul(v, FA)), Ra = turn(dn, [1, 0, 0], u, f), Lu = app(T3(Rcl), u), mw = nrm([0.75, 0.05, 0.65 * sg]), Rsw = mm(Rcl, mm(swing(mw, Lu), swing(dn, mw))) /* by way of "forward and out", so there is no flip when the arm is overhead */, f2 = nrm(sub(mul(f, dot(u, v)), mul(u, dot(f, v)))), Rf0 = turn(dn, [1, 0, 0], v, f2);
    // the hand: dir = the way the fingers point, palm = the way the palm faces (world); without them it follows the forearm, rot turns it
    const n0 = [0, -AD[2], AD[1] * sg], pr = a.rot || 0, base = mm(rot(v, -pr * sg), Rf0); let Rha;
    if (a.q) Rha = mm(frame(v, f2), qmat(a.q.H)); else if (a.palm) Rha = turn(dn, n0, a.dir || v, a.palm); else { Rha = base; if (a.fl) Rha = mm(rot(nrm(cross(app(base, dn), app(base, n0))), a.fl), base); }
    const qh = quat(mm(Rha, T3(Rf0))); let ph = 2 * Math.atan2(dot(qh, v), qh[3]) / D; if (ph > 180) ph -= 360; if (ph < -180) ph += 360; // how much the hand is turned around the forearm
    const Rf = mm(rot(v, ph * 0.12), Rf0), Rft = mm(rot(v, ph * 0.62), Rf0), k = -(a.grip || 0), ax = nrm(cross(dn, n0)), F1 = add(g("wrist"), mul(dn, 0.088)), F2 = add(g("wrist"), mul(dn, 0.126)), F3 = add(g("wrist"), mul(dn, 0.152));
    // the arm swings from the shoulder in thirds and turns around its own axis along the way to the elbow, so nothing is pinched
    const tw = (() => { const x = app(Rsw, [1, 0, 0]), t = Math.atan2(dot(cross(x, f), u), dot(x, f)) / D, q = Math.abs(t); (out.tw = out.tw || []).push(t); (out.ph = out.ph || []).push(ph); return q > 115 ? Math.sign(t) * 115 * (180 - q) / 65 : t; })() /* no flip in a full circle of the arm */, ax0 = app(T3(Rsw), u), part2 = (k, q) => mm(part(Rcl, Rsw, k), rot(ax0, tw * q));
    const hi = Math.max(0, Math.min(1, (Lu[1] - 0.05) / 0.75)) * (1 - Math.max(0, Math.min(1, (Lu[0] - 0.2) / 0.5))), hj = hi * hi * (3 - 2 * hi), fo = Math.max(0, Math.min(1, (Lu[1] - FOLD0[0]) / FOLD0[1])); (out.fo = out.fo || []).push(fo * fo * (3 - 2 * fo) * (p.fold ?? 1)) /* fold: 0 = no fold (the inchworm: the shoulder is in front of it all the time and broke through it) */; /* the arm goes overhead: the whole shoulder muscle turns with the bone */ set("armH" + S, part2(0.33 + 0.62 * hj, 0.12 + 0.40 * hj), sh, g("sh")); set("armI" + S, part2(0.68 + 0.32 * hj, 0.34 + 0.24 * hj), sh, g("sh")); set("arm" + S, part2(1, 0.62), sh, g("sh")); set("armE" + S, Ra, sh, g("sh")); set("elbH" + S, part(Ra, Rf, 0.5), el, g("elbow")); set("fore" + S, Rf, el, g("elbow")); set("foreT" + S, Rft, el, g("elbow")); set("hand" + S, Rha, wr, g("wrist"));
    const fg = a.fg || (a.palm || a.grip || a.q ? (p.fist ? [-k * 86, -k * 184, -k * 236] : [-k * 60, -k * 123, -k * 162]) : [22, 42, 54]) /* closed around a handle (its middle is `gr`), or a fist */, fg3 = fg[2] ?? fg[1] + (fg[1] - fg[0]) * 0.45, R1 = mm(Rha, rot(ax, fg[0])), R2 = mm(Rha, rot(ax, fg[1])), k1 = go(Rha, wr, g("wrist"), F1), k2 = go(R1, k1, F1, F2); set("fin1" + S, R1, k1, F1); set("fin2" + S, R2, k2, F2); set("fin3" + S, mm(Rha, rot(ax, fg3)), go(R2, k2, F2, F3), F3);
    const tv = a.tv || (a.fg || a.palm || a.grip || a.q || a.th !== undefined || p.fist ? null : EASY); let tw_ = 0, th_ = 0, tb_ = THB; // the thumb closes over the fingers: from lying next to the palm to across the fingers (one stiff piece, so it gets shorter instead of bending)
    { const T0 = add(g("wrist"), add(mul(dn, 0.012), [0.012, 0, 0])), d0 = nrm(add(mul(dn, 0.83), [0.55, 0, 0])), d1 = nrm(add([-0.42, 0, 0], add(mul(dn, 0.80), mul(n0, 0.36)))), cl = tv ? 1 : a.th ?? -k, wr_ = tv ? 1 : a.wr ?? (!p.fist && a.th === undefined && !a.fg && cl > 0 ? 1 : 0) /* 1 = the thumb goes around a handle */, tb = a.tb || tv || THB /* its own way, e.g. around the edge of a door frame or a table */, sh_ = 1 - (0.32 + (tb[3] - 0.32) * wr_) * cl; tw_ = wr_; th_ = cl; tb_ = tb;
      const dw = nrm(add([tb[2], 0, 0], add(mul(dn, tb[0]), mul(n0, tb[1])))); // around a handle: on the other side of it than the fingers, its end next to their tips (it never goes through the bar)
      const Tw = turn(d0, [-1, 0, 0], dw, nrm(add(mul(dn, tb[1]), mul(n0, -tb[0])))), To = turn(d0, [-1, 0, 0], d1, mul(n0, -1));
      const Rt_ = mm(Rha, part(I3, wr_ >= 1 ? Tw : wr_ <= 0 ? To : part(To, Tw, wr_), cl).map(v => v * sh_)), tp = add(go(Rha, wr, g("wrist"), T0), app(Rha, add([-0.017 * cl * wr_, 0, 0], mul(n0, 0.004 * cl * wr_)))); set("thb" + S, Rt_, tp, T0);
      // the last part of the thumb bends at its own joint: around a handle a lot, in a hand that hangs or lies a little
      const T1 = add(g("wrist"), add(mul(dn, 0.074), add([0.0645, 0, 0], mul(n0, 0.013)))), pn = nrm(sub([-1, 0, 0], mul(d0, -d0[0]))); set("thb2" + S, mm(Rt_, rot(nrm(cross(d0, pn)), 8 + 30 * cl * wr_ * (1 - Math.max(0, tb[0] - 0.5) * 2))), go(Rt_, tp, T0, T1), T1); }
    const h = app(Rha, dn), pl = app(Rha, n0); (out.q = out.q || []).push({ U: quat(mm(T3(Rc), frame(u, f))), e: Math.acos(Math.max(-1, Math.min(1, dot(u, v)))), H: quat(mm(T3(frame(v, f2)), Rha)), fg: [fg[0], fg[1], fg3], wr: tw_, th: th_, tb: tb_ }); out.sh.push(sh); out.el.push(el); out.wr.push(wr); out.pal.push(add(wr, mul(h, 0.075))); out.gr.push(add(wr, add(mul(h, GRIP[0]), mul(pl, GRIP[1])))); out.Rh.push([h, pl, cross(h, pl)]);
    // legs
    const q = p.legs ? p.legs[s] : p.leg, hp = go(Rp, hip, HC, g("hip")), t0 = nrm(sub(g("knee"), g("hip"))), s0 = nrm(sub(g("ankle"), g("knee"))); let t, sd, kf;
    if (q.q) { const B = mm(Rp, qmat(q.q.U)), e = q.q.e; t = B.slice(0, 3); kf = B.slice(3, 6); sd = add(mul(t, Math.cos(e)), mul(kf, -Math.sin(e))); }
    else if (q.to) { const r = ik3(hp, q.to, TH, SH, q.pole[3] ? app(Rp, q.pole) : q.pole, q.exact); t = nrm(sub(r.mid, hp)); sd = nrm(sub(r.end, r.mid)); kf = r.p; if (len(kf) < 0.5) kf = q.pole; }
    else { const B = mm(q.w ? RY(-(p.yaw || 0)) : Rp, mm(RZ(q.up || 0), RX(-(q.out || 0) * sg))), R2_ = mm(B, RY(-(q.tw || 0) * sg)); t = app(B, [0, -1, 0]); kf = app(R2_, [1, 0, 0]); const e = (q.kn || 0) * D; sd = add(mul(t, Math.cos(e)), mul(kf, -Math.sin(e))); }
    const kn = add(hp, mul(t, TH)), an = add(kn, mul(sd, SH)), Rt = turn(t0, [1, 0, 0], t, kf), kf2 = nrm(sub(mul(kf, dot(t, sd)), mul(t, dot(kf, sd)))), Rk = turn(s0, [1, 0, 0], sd, kf2);
    // the foot: fp = tilt in the world (0 = flat, + = the heel is up) with fy = turned out; or pf = pointed, from the shin
    const kh = app(Rk, [1, 0, 0]), yw = q.fy !== undefined ? q.fy * sg : 0, face = q.fw ? q.fw : [Math.cos((p.yaw || 0) * D), 0, Math.sin((p.yaw || 0) * D)];
    const Rfo = q.q ? mm(Rk, qmat(q.q.F)) : q.fp !== undefined ? mm(turn([1, 0, 0], [0, 1, 0], app(RY(-yw), face), [0, 1, 0]), RZ(-q.fp)) : mm(Rk, RZ(-(q.pf || 0))), Rto = mm(Rfo, RZ(q.toe || 0));
    // the skin of the hip goes half of the way of the thigh: half of the swing, then half of the turn around it (never flips)
    { const Lt = app(T3(Rp), t), Rw = mm(Rp, mm(swing([1, 0, 0], Lt), swing(t0, [1, 0, 0]))), x = app(Rw, [1, 0, 0]), y = app(Rt, [1, 0, 0]), a = Math.atan2(dot(cross(x, y), t), dot(x, y)) / D; const lh = nrm(add(t0, nrm(Lt))), half = mm(Rp, len(add(t0, Lt)) < 0.3 ? part(I3, mm(T3(Rp), Rw), 0.5) : swing(t0, lh)); set("hipH" + S, mm(half, rot(t0, a * 0.5)), hp, g("hip")); }
     set("thigh" + S, Rt, hp, g("hip")); set("kneeH" + S, part(Rt, Rk, 0.5), kn, g("knee")); set("shin" + S, Rk, kn, g("knee")); set("foot" + S, Rfo, an, g("ankle"));
    const to = go(Rfo, an, g("ankle"), g("toe")); set("toe" + S, Rto, to, g("toe"));
    out.hi.push(hp); out.kn.push(kn); out.an.push(an); out.toe.push(to); out.tip.push(add(to, app(Rto, [0.075, 0, 0]))); (out.kf = out.kf || []).push(kh); (out.l = out.l || []).push({ U: quat(mm(T3(Rp), frame(t, kf))), e: Math.acos(Math.max(-1, Math.min(1, dot(t, sd)))), F: quat(mm(T3(Rk), Rfo)) });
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

const qmat = q => { const [x, y, z, w] = q; return [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]; };
const slerp = (a, b, k) => { let d = a.reduce((q, v, i) => q + v * b[i], 0), g = 1; if (d < 0) { d = -d; g = -1; } const t = Math.acos(Math.min(1, d)), n = Math.sin(t), x = n < 1e-4 ? 1 - k : Math.sin((1 - k) * t) / n, y = (n < 1e-4 ? k : Math.sin(k * t) / n) * g; return a.map((v, i) => v * x + b[i] * y); };
// An arm on its way from one pose to another moves in its joints, like a real one: the shoulder turns the shortest way,
// the elbow bends, the wrist follows (mixing the places in the room made hands and forearms spin). a, b = full poses.
let done = new WeakMap(); const jointsOf = p => { let s = done.get(p); if (!s) done.set(p, (s = solve(p))); return s; };
export function mixArm(a, b, h, k, more = 0) { const x = jointsOf(a).q[h], y = jointsOf(b).q[h], l = a.arms[h], r = b.arms[h], m = (i, j) => (i || 0) + ((j || 0) - (i || 0)) * k; return { q: { U: slerp(x.U, y.U, k), e: m(x.e, y.e) + more * D * Math.sin(Math.PI * k) ** 2, H: slerp(x.H, y.H, k) }, fg: x.fg.map((v, i) => m(v, y.fg[i])), wr: m(x.wr, y.wr), th: m(x.th, y.th), tb: x.tb.map((v, i) => m(v, y.tb[i])), grip: m(l.grip, r.grip), sg: m(l.sg, r.sg), pr: m(l.pr, r.pr) }; }
// an arm on a longer way: from the first pose to the last one in one soft curve that the poses between pull to their side (a Bezier curve
// of turns). Neighbours must be less than half a turn apart. Between two turns that are far apart `mixArm` may change the side and the arm jumps.
export function mixWay(ps, h, k) { const n = ps.length - 1, B = ps.map((_, i) => { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); return c * k ** i * (1 - k) ** (n - i); }), J_ = ps.map(p => jointsOf(p).q[h]), l = ps.map(p => p.arms[h]), m = f => B.reduce((a, b, i) => a + b * (f(J_[i], l[i]) || 0), 0);
  const Q = c => { let last = null; const o = [0, 0, 0, 0]; J_.forEach((j, i) => { let q = j[c]; if (last && dot4(q, last) < 0) q = q.map(v => -v); last = q; q.forEach((v, x) => { o[x] += v * B[i]; }); }); const r = Math.hypot(...o); return o.map(v => v / r); };
  return { q: { U: Q("U"), e: m(j => j.e), H: Q("H") }, fg: [0, 1, 2].map(i => m(j => j.fg[i])), wr: m(j => j.wr), th: m(j => j.th), tb: [0, 1, 2, 3].map(i => m(j => j.tb[i])), grip: m((j, a) => a.grip), sg: m((j, a) => a.sg), pr: m((j, a) => a.pr) }; }
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
// a leg on its way through the air, by its joints as well; more = how much more the knee bends on the way (degrees), so the foot clears the floor
// via = a pose whose leg pulls the way to its side (the knee goes around instead of under the body)
export function mixLeg(a, b, h, k, more = 0, via) { const x = jointsOf(a).l[h], y = jointsOf(b).l[h], c = via && jointsOf(via).l[h], l = a.legs[h], r = b.legs[h], way = n => (c ? slerp(slerp(x[n], c[n], k), slerp(c[n], y[n], k), k) : slerp(x[n], y[n], k)); return { q: { U: way("U"), e: x.e + (y.e - x.e) * k + more * D * Math.sin(Math.PI * k), F: slerp(x.F, y.F, k) }, toe: (l.toe || 0) + ((r.toe || 0) - (l.toe || 0)) * k }; }
// two whole poses mixed, the arms by their joints
export const mixBody = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : { ...mixPose3(a, b, k), arms: [0, 1].map(h => mixArm(a, b, h, k)) });
const quat = m => { const t = m[0] + m[4] + m[8]; let q; if (t > 0) { const k = Math.sqrt(t + 1) * 2; q = [(m[5] - m[7]) / k, (m[6] - m[2]) / k, (m[1] - m[3]) / k, k / 4]; } else if (m[0] > m[4] && m[0] > m[8]) { const k = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [k / 4, (m[3] + m[1]) / k, (m[6] + m[2]) / k, (m[5] - m[7]) / k]; } else if (m[4] > m[8]) { const k = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[3] + m[1]) / k, k / 4, (m[7] + m[5]) / k, (m[6] - m[2]) / k]; } else { const k = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[6] + m[2]) / k, (m[7] + m[5]) / k, k / 4, (m[1] - m[3]) / k]; } return q; };
// ── drawing ──
let G = null, dead = false; const WHITE = [1, 1, 1], SHADE = [0.22, -0.10]; // SHADE = how far a shadow falls for every metre up
const VP = `attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 V;uniform vec4 S;varying vec3 N;varying vec3 K;varying vec3 P;void main(){vec3 o=p;N=n;K=c;if(S.w>.5){o.xz-=(o.y-S.z)*S.xy;o.y=S.z+.002;}P=o;gl_Position=V*vec4(o,1.);}`;
// Wa, Wb = the colour of the light from around and of the sun or lamp (2.0.0: the person stands in a painted room); white = as before
const LIT = `uniform vec3 Wa;uniform vec3 Wb;vec3 lit(vec3 K){vec3 n=normalize(N),e=normalize(E),l=normalize(L.xyz);if(dot(n,e)<-.4)n=-n;float d=dot(n,l),k=smoothstep(-.45,1.,d),h=.5+.5*n.y;
vec3 c=K*(Wa*(.30+.16*h)+Wb*.60*k);c+=Wb*.06*pow(max(dot(n,normalize(l+e)),0.),22.);return c;}`;
const HD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 N;varying vec3 P;uniform vec4 L;uniform vec3 E;uniform vec4 H;uniform float O;`;
const FSP = `${HD}varying vec3 K;${LIT}void main(){if(H.w>.5){gl_FragColor=vec4(0.,0.,0.,O);return;}gl_FragColor=vec4(lit(K)*O,O);}`;
// the body on the graphics chip: every point follows its bones there (the processor only sends the 45 bones), a face
// (two triangles) turns with the bones around it, so it keeps one colour. Phones whose chip can't do it use the way below (`draw3` moves the points by itself)
const NB = BODY.bones.length;
const VPB = `attribute vec3 p;attribute vec4 b;attribute vec4 w;attribute vec3 c;attribute vec3 n;attribute vec4 e;attribute vec4 f;uniform vec4 M[${NB * 3}];uniform mat4 V;uniform vec4 S;uniform vec2 A;varying vec3 N;varying vec3 K;varying vec3 P;
vec3 at(float i){int k=int(i+.5)*3;float d=b.w-200.,h=mod(d,2.),a=h>.5?A.y:A.x;vec4 q=vec4(d>-.5?mix(vec3(${J.sh[0].toFixed(4)},${J.sh[1].toFixed(4)},h>.5?-${J.sh[2].toFixed(4)}:${J.sh[2].toFixed(4)}),p,d>1.5?min(1.,a*4.):a):p,1.);return vec3(dot(M[k],q),dot(M[k+1],q),dot(M[k+2],q));}
vec3 tn(float i){int k=int(i+.5)*3;return vec3(dot(M[k].xyz,n),dot(M[k+1].xyz,n),dot(M[k+2].xyz,n));}
void main(){vec3 o=at(b.x)*w.x;if(w.y>0.)o+=at(b.y)*w.y;if(w.z>0.)o+=at(b.z)*w.z;if(w.w>0.)o+=at(b.w)*w.w;N=tn(e.x)*f.x;if(f.y>0.)N+=tn(e.y)*f.y;if(f.z>0.)N+=tn(e.z)*f.z;if(f.w>0.)N+=tn(e.w)*f.w;K=c;if(S.w>.5){o.xz-=(o.y-S.z)*S.xy;o.y=S.z+.002;}P=o;gl_Position=V*vec4(o,1.);}`;
// the parts of a machine on the graphics chip: every part keeps its shape there and the processor only sends where it is now, one
// matrix each (1.11.0, Michael, Dec 25: "some animations had more FPS than others": a machine made anew for every picture cost 20–38 ms,
// a figure without one 0.1 ms). NP = how many parts one draw takes
const VPM = n => `attribute vec3 p;attribute vec4 n;attribute vec3 c;uniform vec4 M[${n * 3}];uniform mat4 V;uniform vec4 S;varying vec3 N;varying vec3 K;varying vec3 P;void main(){int k=int(n.w+.5)*3;vec4 q=vec4(p,1.);vec3 o=vec3(dot(M[k],q),dot(M[k+1],q),dot(M[k+2],q));N=vec3(dot(M[k].xyz,n.xyz),dot(M[k+1].xyz,n.xyz),dot(M[k+2].xyz,n.xyz));K=c;if(S.w>.5){o.xz-=(o.y-S.z)*S.xy;o.y=S.z+.002;}P=o;gl_Position=V*vec4(o,1.);}`;
// the shapes of a machine in one piece of memory of the chip, made once and kept for the last few machines
function batchOf(gl, F, parts) {
  let hit = -1; for (let i = 0; i < F.sets.length && hit < 0; i++) { const q = F.sets[i].geo; if (q.length === parts.length && q.every((g, n) => g === parts[n].geo)) hit = i; }
  if (hit >= 0) { const b = F.sets[hit]; if (hit) { F.sets.splice(hit, 1); F.sets.unshift(b); } return b; }
  let n = 0; for (const p of parts) n += p.geo.length / 9; const B = new ArrayBuffer(n * 20), f = new Float32Array(B), I = new Int8Array(B), U = new Uint8Array(B), runs = []; let v = 0;
  parts.forEach((p, i) => { if (i % F.np === 0) runs.push([i, v, 0]); const g = p.geo; for (let k = 0; k < g.length; k += 9, v++) { f[v * 5] = g[k]; f[v * 5 + 1] = g[k + 1]; f[v * 5 + 2] = g[k + 2]; for (let e = 0; e < 3; e++) { I[v * 20 + 12 + e] = Math.round(g[k + 3 + e] * 127); U[v * 20 + 16 + e] = Math.round(g[k + 6 + e] * 255); } I[v * 20 + 15] = i % F.np; } runs[runs.length - 1][2] = v; });
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW); const b = { geo: parts.map(p => p.geo), buf, runs }; F.sets.unshift(b); F.made++; while (F.sets.length > 12) gl.deleteBuffer(F.sets.pop().buf); return b;
}
// the same parts as plain triangles in their places (for chips that can't do the above, and for the magnifier)
export function flatten(props) {
  const ps = props.parts || []; if (!ps.length) return props.v; let n = props.v.length; for (const p of ps) n += p.geo.length; const o = new Float32Array(n); o.set(props.v); let q = props.v.length;
  for (const { geo: g, M } of ps) for (let k = 0; k < g.length; k += 9) { for (let r = 0; r < 3; r++) { o[q + r] = M[r * 4] * g[k] + M[r * 4 + 1] * g[k + 1] + M[r * 4 + 2] * g[k + 2] + M[r * 4 + 3]; o[q + 3 + r] = M[r * 4] * g[k + 3] + M[r * 4 + 1] * g[k + 4] + M[r * 4 + 2] * g[k + 5]; o[q + 6 + r] = g[k + 6 + r]; } q += 9; } return o;
}
// Two bodies with the same bones and muscles (2.0.0): the man is in the app, the woman's skin is a file of its own (room/body_f.js, 62 KB), loaded
// only when she trains. `skinOf` = whose skin is on the bones now; the file comes at the start with the page when she is picked (template.html)
let B0 = null, WHO = BODY; const womanHere = () => typeof self !== "undefined" && self.__hwBodyF;
let wants = "m", asked = null; const seen = new Set();
export const bodyNow = () => (WHO.fem ? "f" : "m");
export const onBodyChange = f => { seen.add(f); return () => seen.delete(f); };
export function setBody(k) { // "m" | "f"
  wants = k === "f" ? "f" : "m"; if (wants === bodyNow()) return;
  const put = () => { const to = wants === "f" ? womanHere() : BODY; if (!to || to === WHO) return; WHO = to; B0 = null; done = new WeakMap(); if (G) { const f = G.fast; Object.assign(G, body()); if (f) { G.gl.deleteBuffer(f.st); f.cols.forEach(b => G.gl.deleteBuffer(b)); f.cols.clear(); f.st = skinBuffer(G.gl, G); } } seen.forEach(f => f()); };
  if (wants === "m" || womanHere()) return put(); if (asked || typeof document === "undefined") return;
  asked = document.createElement("script"); asked.src = "room/body_f.js"; asked.onload = put; asked.onerror = () => { asked.remove(); asked = null; /* offline and never loaded: the man trains until the next try */ }; document.head.appendChild(asked);
}
function body() { // the model unpacked
  if (B0) return B0; const raw = Uint8Array.from(atob(WHO.data), c => c.charCodeAt(0)), n = WHO.n, t = WHO.t, i16 = new Int16Array(raw.buffer.slice(0, n * 6)), ix = new Uint16Array(raw.buffer.slice(n * 6, n * 6 + t * 6)), o1 = n * 6 + t * 6, pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) pos[i] = i16[i] / 10000;
  const done_ = () => { const F = []; for (let f = 0; f < t; f++) if (B0.fa[f * 2 + 1] & 32) for (let k = 0; k < 3; k++) { const v = ix[f * 3 + k]; if (!F.some(q => q[0] === v)) F.push([v, pos[v * 3 + 2] > 0 ? 0 : 1, /^arm/.test(BODY.bones[B0.bi[v * 4]]) ? 0 : 1]); } B0.fold = F; return B0; }; // the points of the folds of the armpits, their side and where they are (1 = on the trunk)
  B0 = { pos, ix, n, t, bi: raw.slice(o1, o1 + n * 4), bw: raw.slice(o1 + n * 4, o1 + n * 8), fa: raw.slice(o1 + n * 8, o1 + n * 8 + t * 2), fold: null, P: new Float32Array(n * 3), out: new Float32Array(t * 27) }; return done_();
}
// every point of the skin of a solved pose and the bone it follows most (for the tests: nothing may go through a chair)
export const skinPoints = s => { const g = body(); return { P: skinned(g, s), bone: Array.from({ length: g.n }, (_, i) => BODY.bones[g.bi[i * 4]]), n: g.n }; };
const hex = h => { const v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; };
// the skin on the graphics chip: every point with its bones, and the bones its light follows
function skinBuffer(gl, g) {
  const m = g.t * 3, f = new ArrayBuffer(m * 32), F = new Float32Array(f), U = new Uint8Array(f), I = new Int8Array(f); for (let i = 0; i < m; i++) { const v = g.ix[i]; for (let k = 0; k < 3; k++) F[i * 8 + k] = g.pos[v * 3 + k]; for (let k = 0; k < 4; k++) { U[i * 32 + 12 + k] = g.bi[v * 4 + k]; U[i * 32 + 16 + k] = g.bw[v * 4 + k]; } const q = g.fold.find(x => x[0] === v); if (q) U[i * 32 + 15] = 200 + q[1] + 2 * q[2]; /* a point of the fold (its fourth bone has no weight) */ }
  for (let t = 0; t < g.t; t++) { const n = g.fa[t * 2 + 1] & 16 ? 2 : 1, N = [0, 0, 0], W = {}; for (let j = 0; j < n * 3; j++) { const v = g.ix[t * 3 + j]; for (let k = 0; k < 4; k++) W[g.bi[v * 4 + k]] = (W[g.bi[v * 4 + k]] || 0) + g.bw[v * 4 + k]; }
    for (let j = 0; j < n; j++) { const [A, B, C] = [0, 1, 2].map(k => { const v = g.ix[(t + j) * 3 + k] * 3; return [g.pos[v], g.pos[v + 1], g.pos[v + 2]]; }); cross(sub(B, A), sub(C, A)).forEach((v, k) => { N[k] += v; }); }
    if (g.fa[t * 2 + 1] & 32) { /* the fold of the armpit is inside out while the arm hangs: its light comes from the place on the ribs */ const cb = BI.chest; N.fill(0); for (let j = 0; j < n * 3; j++) { const v = g.ix[t * 3 + j]; if (!/^arm/.test(BODY.bones[g.bi[v * 4]])) { N[0] += g.pos[v * 3] + 0.02; N[2] += (Math.abs(g.pos[v * 3 + 2]) - 0.128) * 2.5 * Math.sign(g.pos[v * 3 + 2]); } } for (const b in W) delete W[b]; W[cb] = 1; }
    const nn = nrm(N), top = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, x) => a + x[1], 0); for (let j = 0; j < n * 3; j++) { const o = (t * 3 + j) * 32; for (let k = 0; k < 3; k++) I[o + 20 + k] = Math.round(nn[k] * 127); top.forEach(([b, w], k) => { U[o + 24 + k] = +b; U[o + 28 + k] = Math.round(w / sum * 255); }); } t += n - 1; }
  const st = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, st); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); return st;
}
function init() {
  if (G || dead) return G;
  try {
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "low-power" });
    if (!gl) { dead = true; return null; }
    const prog = (v, f, at) => { const q = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(q, h); }); at.forEach((x, i) => gl.bindAttribLocation(q, i, x)); gl.linkProgram(q); if (!gl.getProgramParameter(q, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(q)); const u = {}; for (let i = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const nm = gl.getActiveUniform(q, i).name; u[nm.replace("[0]", "")] = gl.getUniformLocation(q, nm); } return { q, u }; };
    G = { cv, gl, prop: prog(VP, FSP, ["p", "n", "c"]), dyn: gl.createBuffer(), ...body() };
    if (gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) >= NB * 3 + 12 && gl.getParameter(gl.MAX_VERTEX_ATTRIBS) >= 7) try {
      const q = prog(VPB, FSP, ["p", "b", "w", "c", "n", "e", "f"]), st = skinBuffer(gl, G); G.fast = { q, st, cols: new Map(), M: new Float32Array(NB * 12) };
      const np = Math.min(80, Math.floor((gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) - 12) / 3)); G.fast.gear = { q: prog(VPM(np), FSP, ["p", "n", "c"]), np, sets: [], made: 0, M: new Float32Array(np * 12) };
    } catch (e) { if (typeof console !== "undefined") console.warn("3D body on the processor:", e && e.message); }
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
    // a box with broken edges (chamfer e)
    beam(c, s, col, R = I3, e = 0.008) { const k = hex(col), h = s.map(v => v / 2), i3 = [0, 1, 2]; e = Math.min(e, h[0] * 0.8, h[1] * 0.8, h[2] * 0.8); const P = (f, sg) => add(c, app(R, i3.map(i => sg[i] * (h[i] - (i === f ? 0 : e))))), quad = (a, b, c_, d, n) => { q.tri(a, b, c_, n, k); q.tri(a, c_, d, n, k); };
      for (const f of i3) for (const sg of [1, -1]) { const u = (f + 1) % 3, w = (f + 2) % 3, S = (a, b) => { const o = [0, 0, 0]; o[f] = sg; o[u] = a; o[w] = b; return o; }, n = [0, 0, 0]; n[f] = sg; quad(P(f, S(-1, -1)), P(f, S(1, -1)), P(f, S(1, 1)), P(f, S(-1, 1)), app(R, n)); }
      for (const f of i3) { const u = (f + 1) % 3, w = (f + 2) % 3; for (const a of [1, -1]) for (const b of [1, -1]) { const S = t => { const o = [0, 0, 0]; o[f] = t; o[u] = a; o[w] = b; return o; }, n = [0, 0, 0]; n[u] = a * 0.7071; n[w] = b * 0.7071; quad(P(u, S(-1)), P(u, S(1)), P(w, S(1)), P(w, S(-1)), app(R, n)); } } return q; },
    // a round part turned on a lathe: prof = [[metres from a towards b, radius, colour]…]; every step gets its own shade, round it is smooth
    lathe(a, b, prof, col, seg = 14) { const F = frame(sub(b, a), [0.21, 0.9, 0.37]), x = [F[0], F[1], F[2]], y = [F[3], F[4], F[5]], z = [F[6], F[7], F[8]], dir = []; for (let i = 0; i <= seg; i++) { const t = i / seg * 2 * Math.PI; dir.push(add(mul(y, Math.cos(t)), mul(z, Math.sin(t)))); }
      for (let j = 0; j < prof.length - 1; j++) { const [t0, r0, c0] = prof[j], [t1, r1] = prof[j + 1], k = hex(c0 || col), dl = t1 - t0, dr = r1 - r0, l = Math.hypot(dl, dr) || 1, nx = -dr / l, nr = dl / l, A = add(a, mul(x, t0)), B_ = add(a, mul(x, t1)); for (let i = 0; i < seg; i++) { const d0 = dir[i], d1 = dir[i + 1], n0 = add(mul(d0, nr), mul(x, nx)), n1 = add(mul(d1, nr), mul(x, nx)), p0 = add(A, mul(d0, r0)), p1 = add(A, mul(d1, r0)), p2 = add(B_, mul(d1, r1)), p3 = add(B_, mul(d0, r1)); if (r1 > 0.0001) v.push(...p0, ...n0, ...k, ...p2, ...n1, ...k, ...p3, ...n0, ...k); if (r0 > 0.0001) v.push(...p0, ...n0, ...k, ...p1, ...n1, ...k, ...p2, ...n1, ...k); } } return q; },
    // a flat part with round corners: rings = [[along the thickness, how much smaller, colour]…]; the thickness is the axis `ax` of the size s
    cushion(c, s, col, R = I3, rc = 0.04, rings = [], n = 4) { const ax = s[0] <= s[1] && s[0] <= s[2] ? 0 : s[1] <= s[2] ? 1 : 2, u = (ax + 1) % 3, w = (ax + 2) % 3, hu = s[u] / 2, hw = s[w] / 2, dirs = []; rc = Math.min(rc, hu, hw); for (let g = 0; g < 4; g++) for (let i = 0; i <= n; i++) { const t = (g + i / n) * Math.PI / 2; dirs.push([[1, -1, -1, 1][g] * (hu - rc), [1, 1, -1, -1][g] * (hw - rc), Math.cos(t), Math.sin(t)]); }
      const at = (d, h, o) => { const e = [0, 0, 0], r = rc - o, m = r < 0 ? r : 0, rr = Math.max(r, 0); e[ax] = h; e[u] = d[0] + Math.sign(d[0]) * m + d[2] * rr; e[w] = d[1] + Math.sign(d[1]) * m + d[3] * rr; return add(c, app(R, e)); }, N = (d, a, b) => { const e = [0, 0, 0]; e[ax] = a; e[u] = d[2] * b; e[w] = d[3] * b; return app(R, e); }, M = dirs.length;
      for (let j = 0; j < rings.length - 1; j++) { const [h0, o0, c0] = rings[j], [h1, o1] = rings[j + 1], k = hex(c0 || col), dh = h1 - h0, dr = o0 - o1, l = Math.hypot(dh, dr) || 1; for (let i = 0; i < M; i++) { const d0 = dirs[i], d1 = dirs[(i + 1) % M], n0 = N(d0, -dr / l, dh / l), n1 = N(d1, -dr / l, dh / l), a = at(d0, h0, o0), b = at(d1, h0, o0), e = at(d1, h1, o1), f = at(d0, h1, o1); v.push(...a, ...n0, ...k, ...b, ...n1, ...k, ...e, ...n1, ...k, ...a, ...n0, ...k, ...e, ...n1, ...k, ...f, ...n0, ...k); } }
      for (const [j, sg] of [[0, -1], [rings.length - 1, 1]]) { const [h, o, cc] = rings[j], k = hex(cc || col), e = [0, 0, 0]; e[ax] = sg; const nn = app(R, e), p0 = at(dirs[0], h, o); for (let i = 1; i < M - 1; i++) q.tri(p0, at(dirs[i], h, o), at(dirs[i + 1], h, o), nn, k); } return q; },
    ball(c, r, col, s = [1, 1, 1], U = 14, V = 9) { const k = hex(col), pt = (i, j) => { const a = i / U * 2 * Math.PI, b = j / V * Math.PI; return [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; }; for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const w = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j), pt(i + 1, j + 1), pt(i, j + 1)]; w.forEach(n => v.push(c[0] + n[0] * r * s[0], c[1] + n[1] * r * s[1], c[2] + n[2] * r * s[2], ...nrm([n[0] / s[0], n[1] / s[1], n[2] / s[2]]), ...k)); } return q; } };
  return q;
}
// cam: { yaw, pitch, box: [minX, maxX, minY, maxY] of the picture plane, c: the point it turns around }
const view = cam => mm(RX(cam.pitch), RY(-cam.yaw));
export function bounds(list, cam, pad = 0.05) { const V = view(cam), b = [9, -9, 9, -9]; list.forEach(p => { const q = app(V, p), r = p[3] || 0; b[0] = Math.min(b[0], q[0] - r); b[1] = Math.max(b[1], q[0] + r); b[2] = Math.min(b[2], q[1] - r); b[3] = Math.max(b[3], q[1] + r); }); return [b[0] - pad, b[1] + pad, b[2] - pad, b[3] + pad]; }
export function points(s, rad = 1) { const r = (p, k) => [p[0], p[1], p[2], k * rad]; return [r(s.head, 0.125), r(s.hip, 0.13), r(s.chest, 0.14), ...[0, 1].flatMap(i => [r(s.sh[i], 0.07), r(s.el[i], 0.045), r(s.pal[i], 0.07), r(s.kn[i], 0.06), r(s.an[i], 0.06), r(s.tip[i], 0.035)])]; }
// look: { skin, wear, shoe, sole, hair, hot, light (theme) }, mus: { chest: 1, triceps: 0.5 }
// every point of the body follows its bones
function skinned(g, s) {
  const { pos, bi, bw, P } = g, M = s.M;
  for (let i = 0; i < g.n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let a0 = 0, a1 = 0, a2 = 0; for (let k = i * 4; k < i * 4 + 4; k++) { const v = bw[k] / 255; if (!v) continue; const { R, t } = M[bi[k]]; a0 += v * (R[0] * x + R[3] * y + R[6] * z + t[0]); a1 += v * (R[1] * x + R[4] * y + R[7] * z + t[1]); a2 += v * (R[2] * x + R[5] * y + R[8] * z + t[2]); } P[i * 3] = a0; P[i * 3 + 1] = a1; P[i * 3 + 2] = a2; }
  for (const [i, h, tr] of g.fold) { const k = tr ? Math.min(1, s.fo[h] * 4) : s.fo[h], o = [0, 0, 0], x = [0, 1, 2].map(q => { const c = q === 2 && h ? -J.sh[2] : J.sh[q]; return c + (pos[i * 3 + q] - c) * k; }); for (let e = i * 4; e < i * 4 + 4; e++) { const v = bw[e] / 255; if (!v) continue; const { R, t } = M[bi[e]], y = add(app(R, x), t); for (let q = 0; q < 3; q++) o[q] += v * y[q]; } for (let q = 0; q < 3; q++) P[i * 3 + q] = o[q]; }
  return P;
}
const fit = (cam, w, h) => { const [x0, x1, y0, y1] = cam.box, W = x1 - x0, H = y1 - y0, sc = Math.max(W / w, H / h); return { sc, cx: (x0 + x1) / 2, cy: cam.floor ? y0 + (h * sc) / 2 - (h * sc - H) * 0.36 : (y0 + y1) / 2 }; };
export const onCanvas = (cam, p, w, h) => { const { sc, cx, cy } = fit(cam, w, h), q = app(view(cam), p); return [w / 2 + (q[0] - cx) / sc, h / 2 - (q[1] - cy) / sc]; }; // … → pixels of the picture
export const project = (cam, p) => app(view(cam), p); // a place in the room → [right, up, near] of the picture plane
// what is under the finger: null = not the person, "" = a place without a muscle, else the muscle
export function pick3(s, cam, w, h, px, py) {
  const g = init(); if (!g) return null; const P = skinned(g, s), V = view(cam), { sc, cx, cy } = fit(cam, w, h), X = cx + (px - w / 2) * sc, Y = cy - (py - h / 2) * sc; let hit = null, top = -9, near = null, nd = 0.06;
  for (let f = 0; f < g.t; f++) { const [a, b, c] = [0, 1, 2].map(k => { const q = g.ix[f * 3 + k] * 3; return app(V, [P[q], P[q + 1], P[q + 2]]); }), ar = (p, q, u, v) => (q[0] - p[0]) * (v - p[1]) - (q[1] - p[1]) * (u - p[0]), z = (a[2] + b[2] + c[2]) / 3, m = BODY.mus[g.fa[f * 2]], k1 = ar(a, b, X, Y), k2 = ar(b, c, X, Y), k3 = ar(c, a, X, Y);
    if ((k1 >= 0 && k2 >= 0 && k3 >= 0) || (k1 <= 0 && k2 <= 0 && k3 <= 0)) { if (z > top) { top = z; hit = m; } } if (m && (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) { const d = Math.hypot((a[0] + b[0] + c[0]) / 3 - X, (a[1] + b[1] + c[1]) / 3 - Y); if (d < nd) { nd = d; near = m; } } }
  return hit || near || hit;
}
// keep = draw on top of what the picture already has (two people in one picture), alpha = how solid
export function draw3(out, s, cam, look, mus, props, keep = false, alpha = 1) {
  const g = init(); if (!g) return false; const { gl, cv } = g, w = out.width, h = out.height; if (!w || !h) return true;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  // a big picture (over the whole screen) is gone: after 240 pictures that needed less than half of it the hidden canvas gets smaller again (its whole surface is copied every time)
  g.mw = Math.max(g.mw || 0, w); g.mh = Math.max(g.mh || 0, h); if (++g.mn >= 240 || !g.mn) { if (g.mn && g.mw * g.mh * 2 < cv.width * cv.height) { cv.width = g.mw; cv.height = g.mh; } g.mn = 1; g.mw = w; g.mh = h; }
  gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clearStencil(0); gl.stencilMask(255); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
  const { sc, cx, cy } = fit(cam, w, h), a = 2 / (w * sc), b = 2 / (h * sc), V = view(cam), zc = -1 / 6;
  const VM = [V[0] * a, V[1] * b, V[2] * zc, 0, V[3] * a, V[4] * b, V[5] * zc, 0, V[6] * a, V[7] * b, V[8] * zc, 0, -cx * a, -cy * b, 0, 1], E = app(T3(V), [0, 0, 1]), Lw = look.dir || app(T3(V), [-0.45, 0.9, 0.75]); // look.dir = where the light of the room comes from

  // the body: every point follows its bones, every face gets its own direction and one colour (low poly)
  const { ix, fa, out: o } = g, fast = !cam.cut && !window.__hwSlow3d && g.fast; let q = 0, lx = 0, ly = 0, lz = 0;
  // a muscle: how much it works (1 = main, less = helps → the main colour), or its own colour (the ranks on the Profile)
  const base = ["skin", "wear", "shoe", "sole", "hair", "trim"].map(k => hex(look[k])), hot = hex(look.hot), mixc = (a, b, k) => a.map((c, i) => c + (b[i] - c) * k), of = (k, cloth) => { const v = mus && mus[k], b = base[cloth]; if (!v) return b; if (cloth) return mixc(b, base[5], typeof v === "string" ? look.cloth || 0.3 : v < 1 ? 0.34 : 0.72); /* clothes stay clothes: a muscle under them makes them a lighter blue. With its own colour (orange, bronze) they looked cut off, like bare skin */ if (typeof v === "string") return hex(v); return mixc(b, hot, v < 1 ? 0.45 : 1); };
  const cut = cam.cut && BODY.bones.map(b => cam.cut.test(b)); // only these parts of the body
  // from very near, the pieces of a finger lie in the same place and flicker through each other like a pattern: the front piece comes 1–2 mm nearer (towards the eye, so its place in the picture stays)
  const near = cam.cut && BODY.bones.map(b => (/^fin3/.test(b) ? 0.0032 : /^fin2/.test(b) ? 0.0025 : /^fin1/.test(b) ? 0.0014 : /^thb/.test(b) ? 0.0008 : 0));
  const mc = BODY.mus.map(k => of(k, 0)), wc = BODY.mus.map(k => of(k, 1));
  const kind = f => { const w = fa[f * 2 + 1] & 15; return w === 0 ? mc[fa[f * 2]] : w === 1 ? wc[fa[f * 2]] : base[w]; };
  const P = fast ? null : skinned(g, s); if (!fast) for (let f = 0; f < g.t; f++) { const a = ix[f * 3] * 3, b = ix[f * 3 + 1] * 3, c = ix[f * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; if (cam.cut && !cut[g.bi[ix[f * 3] * 4]]) { lx = 0; ly = 1; lz = 0; continue; } const pr2 = fa[f * 2 + 1] & 16; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (pr2) { const a2 = ix[f * 3 + 3] * 3, b2 = ix[f * 3 + 4] * 3, c2 = ix[f * 3 + 5] * 3, x1 = P[b2] - P[a2], y1 = P[b2 + 1] - P[a2 + 1], z1 = P[b2 + 2] - P[a2 + 2], x2 = P[c2] - P[a2], y2 = P[c2 + 1] - P[a2 + 1], z2 = P[c2 + 2] - P[a2 + 2]; nx += y1 * z2 - z1 * y2; ny += z1 * x2 - x1 * z2; nz += x1 * y2 - y1 * x2; } const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (f && fa[f * 2 - 1] & 16) { nx = lx; ny = ly; nz = lz; } else { nx /= l; ny /= l; nz /= l; } lx = nx; ly = ny; lz = nz;
    const K = kind(f), nr = near ? near[g.bi[ix[f * 3] * 4]] : 0; for (let e = 0; e < 3; e++) { const p = e === 0 ? a : e === 1 ? b : c; o[q++] = P[p] + E[0] * nr; o[q++] = P[p + 1] + E[1] * nr; o[q++] = P[p + 2] + E[2] * nr; o[q++] = nx; o[q++] = ny; o[q++] = nz; o[q++] = K[0]; o[q++] = K[1]; o[q++] = K[2]; } }
  const at = (i, n, of) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, of); }, light = pr => { gl.uniformMatrix4fv(pr.u.V, false, VM); gl.uniform4f(pr.u.L, ...Lw, look.light ? 0.35 : 0.12); gl.uniform3f(pr.u.E, ...E); gl.uniform3f(pr.u.Wa, ...(look.sky || WHITE)); gl.uniform3f(pr.u.Wb, ...(look.sun || WHITE)); }, pass = (pr, sh, op) => { gl.uniform4f(pr.u.S, ...(look.shade || SHADE), 0, sh ? 1 : 0); gl.uniform4f(pr.u.H, 0, 0, 0, sh ? 1 : 0); gl.uniform1f(pr.u.O, op); };
  const gear = fast && props && props.parts && props.parts.length ? fast.gear : null, set = gear && batchOf(gl, gear, props.parts), loose = !props ? null : gear ? props.v : flatten(props); // the parts of a machine: on the chip, or with the rest
  const pn = loose ? loose.length : 0; let pv = null, bc = null;
  if (fast) { // the colours of the muscles stay the same for a whole exercise: made once, kept for the last few
    const key = [...mc, ...wc, ...base].map(c => c.map(v => Math.round(v * 255)).join()).join(";"); bc = fast.cols.get(key);
    if (!bc) { if (fast.cols.size > 23) { const [k0, b0] = fast.cols.entries().next().value; gl.deleteBuffer(b0); fast.cols.delete(k0); } const C = new Uint8Array(g.t * 12); for (let f = 0; f < g.t; f++) { const K = kind(f); for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) C[f * 12 + e * 4 + k] = Math.round(K[k] * 255); } bc = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.bufferData(gl.ARRAY_BUFFER, C, gl.STATIC_DRAW); fast.cols.set(key, bc); }
    s.M.forEach(({ R, t }, i) => { for (let r = 0; r < 3; r++) { const k = i * 12 + r * 4; fast.M[k] = R[r]; fast.M[k + 1] = R[3 + r]; fast.M[k + 2] = R[6 + r]; fast.M[k + 3] = t[r]; } });
    gl.useProgram(fast.q.q); light(fast.q); if (set) { gl.useProgram(gear.q.q); light(gear.q); gl.useProgram(fast.q.q); } gl.uniform4fv(fast.q.u.M, fast.M); gl.uniform2f(fast.q.u.A, s.fo[0], s.fo[1]); if (pn) pv = new Float32Array(loose);
  } else { const bd = cam.cut ? o.subarray(0, q) : o; pv = bd; if (pn) { pv = new Float32Array(bd.length + pn); pv.set(bd); pv.set(loose, bd.length); } }
  const pr = g.prop; if (pv) { gl.useProgram(pr.q); light(pr); gl.bindBuffer(gl.ARRAY_BUFFER, g.dyn); gl.bufferData(gl.ARRAY_BUFFER, pv, gl.DYNAMIC_DRAW); }
  const all = (sh, op) => {
    if (fast) { const F = fast.q; gl.useProgram(F.q); pass(F, sh, op); gl.bindBuffer(gl.ARRAY_BUFFER, fast.st); for (let i = 0; i < 7; i++) gl.enableVertexAttribArray(i); [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.UNSIGNED_BYTE, false, 12], [2, 4, gl.UNSIGNED_BYTE, true, 16], [4, 3, gl.BYTE, true, 20], [5, 4, gl.UNSIGNED_BYTE, false, 24], [6, 4, gl.UNSIGNED_BYTE, true, 28]].forEach(([i, n, ty, no, of]) => gl.vertexAttribPointer(i, n, ty, no, 32, of)); gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, true, 4, 0); gl.drawArrays(gl.TRIANGLES, 0, g.t * 3); for (let i = 3; i < 7; i++) gl.disableVertexAttribArray(i); }
    if (set) { const Q = gear.q; gl.useProgram(Q.q); pass(Q, sh, op); gl.bindBuffer(gl.ARRAY_BUFFER, set.buf); for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, false, 20, 12); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 20, 16);
      for (const [i0, v0, v1] of set.runs) { const m = Math.min(gear.np, props.parts.length - i0); for (let i = 0; i < m; i++) gear.M.set(props.parts[i0 + i].M, i * 12); gl.uniform4fv(Q.u.M, gear.M); gl.drawArrays(gl.TRIANGLES, v0, v1 - v0); } }
    if (pv) { gl.useProgram(pr.q); pass(pr, sh, op); gl.bindBuffer(gl.ARRAY_BUFFER, g.dyn); for (let i = 0; i < 3; i++) at(i, 3, i * 12); gl.drawArrays(gl.TRIANGLES, 0, pv.length / 9); }
  };
  // the shadow on the floor: every spot is darkened once (stencil), however many limbs lie over it
  const dark = look.dark ?? (look.light ? 0.13 : 0.34); gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); all(true, dark);
  gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); all(false, 1);
  const c2 = out.getContext("2d"); if (!keep) c2.clearRect(0, 0, w, h); c2.globalAlpha = alpha; c2.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); c2.globalAlpha = 1;
  return true;
}
