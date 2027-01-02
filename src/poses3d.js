// The 3D poses of every exercise figure (1.11.0), same ids and order as FIGS (App.jsx) and figs2.js: the labels, the
// tempo and the 2D figures (phones without WebGL) stay in step. Metres; x = the person's front, y = up, z = the person's
// right (towards the viewer). Limbs: index 0 = right (near), 1 = left. `to` = where the wrist/ankle is, `pole` = where the
// elbow/knee points; or angles for a free limb (see fig3d.js solve). Look at tests/contact sheet after every change.
import { solve, ball, onBody, mixPose3, mixArm, mixWay, mixLeg, LEN, GRIP } from "./fig3d.js";
const { TH, SH } = LEN, L = TH + SH, FL = 0.035, A0 = 0.085; // wrist height of a flat hand, ankle height of a flat foot
const cs = d => Math.cos((d * Math.PI) / 180), sn = d => Math.sin((d * Math.PI) / 180), asn = x => (Math.asin(x) * 180) / Math.PI;
const mir = l => { const o = { ...l }; for (const k of ["to", "toF", "pole", "palm", "dir", "fw"]) if (o[k]) o[k] = [o[k][0], o[k][1], -o[k][2], ...o[k].slice(3)]; if (o.q) { const f = q => [-q[0], -q[1], q[2], q[3]]; o.q = { ...o.q, U: f(o.q.U), ...(o.q.H ? { H: f(o.q.H) } : { F: f(o.q.F) }) }; } return o; };
const P = ({ arm, leg, ...p }) => ({ ...p, arms: p.arms || [arm, mir(arm)], legs: p.legs || [leg, mir(leg)] });
const two = l => [l, mir(l)], mir2 = (l, g) => (g > 0 ? l : mir(l));
// worked out the first time it is needed, then kept
const once = f => { let v, on = false; return () => { if (!on) { v = f(); on = true; } return v; }; };
// the same pose with left and right swapped; both(): one side, then the other
const mirPose = q => { const p = P(q), o = { ...p, arms: [mir(p.arms[1]), mir(p.arms[0])], legs: [mir(p.legs[1]), mir(p.legs[0])] }; for (const k of ["twist", "side", "hy", "yaw"]) if (p[k]) o[k] = -p[k]; if (p.hip.length > 2) o.hip = [p.hip[0], p.hip[1], -p.hip[2]]; return o; };
const BOTH = { alt: 1, lab: [0, 1, 0, 1] }, both = l => [...l, ...l.map(mirPose)];
// the value x between lo and hi for which f(x) = 0 (f grows): a locked elbow, a hand that just reaches
const find = (f, lo, hi) => { let a = f(lo), b = f(hi), side = 0; if (a > 0) return lo; if (b <= 0) return hi; // (a straight line between the ends, again and again: some 6 tries instead of 26 halvings, it runs in every picture of the inchworm)
  for (let i = 0; i < 40 && hi - lo > 1e-7; i++) { const m = i % 8 === 7 ? (lo + hi) / 2 : (lo * b - hi * a) / (b - a), v = f(m); if (Math.abs(v) < 1e-9) return m; if (v > 0) { hi = m; b = v; if (side > 0) a /= 2; side = 1; } else { lo = m; a = v; if (side < 0) b /= 2; side = -1; } } return (lo + hi) / 2; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), ARM = (LEN.UA + LEN.FA) * 0.9985;
// ── hands and feet ──
const floor = (x, z = 0.2, o = {}) => ({ to: [x, FL, z], palm: [0, -1, 0], dir: [1, 0, 0.12], pole: [-1, 0.1, 0.5], ...o }); // palm on the floor
const flat = (x = 0, z = 0.105, o = {}) => ({ to: [x, A0, z], pole: [1, 0, 0.16], fp: 0, fy: 7, ...o }); // foot flat on the floor
const toes = (x, fp, z = 0.095, y = 0, o = {}) => ({ to: ball(x, fp, z, y), pole: [1, -0.4, 0.05], fp, toe: Math.min(76, fp), ...o }); // on the ball of the foot
const grab = (pt, dir, palm, pole, o = {}) => { const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, d = n(dir), q = n(palm); return { to: pt.map((v, i) => v - d[i] * GRIP[0] - q[i] * GRIP[1]), dir, palm, pole, grip: 1, ...o }; }; // holds a bar at pt
const hang = { up: 3, out: 13, el: 12 }, fwd = { w: 1, up: 88, out: 2, el: 4, palm: [0, -1, 0], dir: [1, 0, 0] };
const at = (p, f) => { let s = solve(P({ arm: hang, ...p })), arms; for (let n = 0; n < 3; n++) { arms = [1, -1].map(g => f(s, g)); if (n < 2) s = solve(P({ ...p, arms })); } return { ...p, arm: undefined, arms }; }; // arms placed from the trunk
const vecOn = (s, v, b) => { const o = onBody(s, [0, 0, 0], b); return onBody(s, v, b).map((x, i) => x - o[i]); }; // a direction on the trunk
const onHips = (p, up = 0) => at(p, (s, g) => ({ to: onBody(s, [-0.05 - up * 0.3, 1.052 + up, (0.156 + up * 0.1) * g], "pelvis"), palm: vecOn(s, [0.2, -0.15, -g], "pelvis"), dir: vecOn(s, [1, -0.42 + up * 9, 0.13 * g], "pelvis"), pole: [-0.55, 0.05, g], fg: [14, 34] }));
const loose = { w: 1, up: 1, out: 9, el: 16 };
const inTrunk = (s, v) => [0, 3, 6].map(c => s.Rc[c] * v[0] + s.Rc[c + 1] * v[1] + s.Rc[c + 2] * v[2]); // a direction of the room as the chest sees it
const atHead = p => at(p, (s, g) => ({ to: onBody(s, [-0.055, 1.665, 0.135 * g], "head"), palm: vecOn(s, [0.6, 0, -0.9 * g], "head"), dir: vecOn(s, [-0.8, 0.3, -0.6 * g], "head"), pole: [0.1, 0.35, g, 1] }));
// the hands lie behind the head, each on its own side, the elbows point out (photos of crunches: the head rests in the hands, they never pull it)
const behind = p => at(p, (s, g) => ({ to: onBody(s, [0.0209, 1.6499, 0.1269 * g], "head"), palm: vecOn(s, [0.384, 0.188, -0.899 * g], "head"), dir: vecOn(s, [-0.850, 0.081, -0.460 * g], "head"), pole: [0.378, 0.082, 0.934 * g, 1], fg: [2, 36, 48], th: 0 }));
const chestPt = (p, pt, { pal, di, pole, ...o }) => at(p, (s, g) => ({ to: onBody(s, [pt[0], pt[1], pt[2] * g]), palm: vecOn(s, [pal[0], pal[1], pal[2] * g]), dir: vecOn(s, [di[0], di[1], di[2] * g]), pole: [pole[0], pole[1], pole[2] * g, 1], ...o }));
// arms crossed on the chest: the right forearm lies on it, the left one on top of the right (places found by measuring, nothing goes into anything)
const crossed = p => at(p, (s, g) => { const [pt, di] = g > 0 ? [[0.170, 1.35, -0.06], [-0.2, 0.3, -1]] : [[0.218, 1.39, -0.01], [-0.55, 0.4, 1]]; return { to: onBody(s, pt), palm: vecOn(s, [-1, 0, 0]), dir: vecOn(s, di), pole: [0.35, -0.6, g, 1] }; });
// both hands hold the upper plate from below like a bowl: the palms under its edge, the fingers up around it
const goblet = p => chestPt(p, [0.207, 1.272, 0.066], { pal: [-0.05, 0.50, -0.86], di: [0.12, 0.86, 0.48], pole: [0.0, -0.8, 0.95], fg: [40, 76], th: 0.1 });
// one fist in the other hand in front of the upper chest, the elbows hang down: what people do in squats and lunges without a weight. The places
// were found by measuring (photos next to it): the fingers go around the fist and touch it, nothing goes into anything
const clasp = (p, X = 0.265, Y = 1.425) => at(p, (s, g) => (g > 0
  ? { to: onBody(s, [X + 0.0313, Y + 0.0225, 0.0543]), palm: vecOn(s, [-0.193, -0.359, -0.919]), dir: vecOn(s, [0.477, 0.776, -0.425]), pole: [-0.25, -1, 0.647, 1], fg: [53, 94, 114], th: 1 }
  : { to: onBody(s, [X, Y, -0.0299]), palm: vecOn(s, [-0.014, 0.108, 0.999]), dir: vecOn(s, [0.497, 0.871, -0.067]), pole: [-0.25, -1, -0.647, 1], fist: 1, fg: [67, 159, 221], th: 1 }));
// ── body lines ──
// a straight body on the toes at x = 0: sy = height of the shoulders, y = height the toes stand on
const plank = (sy, o = {}) => { const { fp = 74, y = 0, x = 0, z = 0.07 } = o, a = ball(x, fp, z, y), th = asn((sy - a[1]) / (L + LEN.sh)); return { hip: [a[0] + L * cs(th) - 0.004, a[1] + L * sn(th)], tor: 90 - th, hd: -8, leg: toes(x, fp, z, y, { pole: [0.2, -1, 0.05] }), sx: a[0] + (L + LEN.sh) * cs(th), sy }; };
// from the feet: the whole straight body leans by a degrees (0 = upright, + = forward)
const lean = (a, o = {}) => ({ hip: [sn(a) * L + (o.x || 0), A0 + (o.y || 0) + cs(a) * L - 0.001], tor: a, leg: flat(o.x || 0, o.z || 0.105, { pole: [1, 0, 0.1] }) });
const UP = { hip: [0.004, 0.918], tor: 1, leg: flat() };
const knees = (sy, x = 0) => { const th = asn((sy - 0.055) / (TH + LEN.sh)); return { hip: [x + TH * cs(th), 0.055 + TH * sn(th)], tor: 90 - th, hd: -8, leg: { w: 1, up: -(90 - th), kn: 62, pf: 38 }, sx: x + (TH + LEN.sh) * cs(th) }; };
// on the back with the shoulders on the floor, the hips raised by a degrees (head to the left)
const sup = (a, o = {}) => ({ hip: [-0.5 + 0.5 * cs(a), 0.137 + 0.5 * sn(a)], tor: -90 - a, hd: a * 0.9 + 6, arm: { to: [-0.02, FL, 0.33], palm: [0, -1, 0], dir: [1, 0, 0.1], pole: [-0.32, -0.12, 0.95] }, ...o });
const quad = once(() => ({ hip: [0, 0.485], tor: find(t => LEN.UA + LEN.FA + FL - 0.002 - solve(P({ hip: [0, 0.485], tor: t, arm: { w: 1, up: 2, out: 0, el: 1 }, leg: flat() })).sh[0][1], 60, 95), hd: -10 })), kneel = { w: 1, up: 0, kn: 90, pf: 72 };
// keeps a joint in its place when the back curls
const pin = (p, j, pt) => { const s = solve(P({ arm: hang, leg: flat(), ...p })), d = s[j]; return { ...p, hip: [p.hip[0] + pt[0] - d[0], p.hip[1] + pt[1] - d[1]] }; };
const TOP = 0.525; // the shoulders above straight arms with the palms on the floor
// ── movements described in time ──
// a value over time through the given [second, value, speed?] without any jerk (cubic pieces with the same speed where they meet)
const curve = (...K) => { const m = K.map((q, i) => { if (q[2] !== undefined) return q[2]; if (!i || i === K.length - 1) return 0; const a = K[i - 1], b = K[i + 1], d0 = (q[1] - a[1]) / (q[0] - a[0]), d1 = (b[1] - q[1]) / (b[0] - q[0]); if (d0 * d1 <= 0) return 0; const h0 = q[0] - a[0], h1 = b[0] - q[0]; return (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }); // (never goes past its own points)
  return t => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) { const [a, y0] = K[i], [b, y1] = K[i + 1]; if (t <= b) { const h = b - a, u = (t - a) / h, w = u * u, c = w * u; return y0 * (2 * c - 3 * w + 1) + m[i] * h * (c - 2 * w + u) + y1 * (3 * w - 2 * c) + m[i + 1] * h * (c - w); } } return K[K.length - 1][1]; }; };
// a figure whose pose is a function of the second; T = the moments where its labels change, the last one = the start again
const beat = (T, f) => [u => { const i = Math.min(T.length - 2, Math.floor(u)); return f(T[i] + (T[i + 1] - T[i]) * (u - i)); }, { n: T.length - 1, steps: T.slice(1).map((t, i) => [i, (i + 1) % (T.length - 1), t - T[i], "lin"]) }];
// ── things ── [kind, …numbers, colour name]
const chair = (x0, x1, y = 0.45, z = 0.23, back = 0) => { const q = [["box", [(x0 + x1) / 2, y - 0.025, 0], [x1 - x0, 0.05, z * 2], "wood"]]; for (const x of [x0 + 0.03, x1 - 0.03]) for (const s of [z - 0.03, 0.03 - z]) q.push(["bar", [x, 0, s], [x, y - 0.05, s], 0.018, "wood2"]); if (back) { const x = back < 0 ? x0 + 0.02 : x1 - 0.02; q.push(["box", [x, y + 0.36, 0], [0.03, 0.2, z * 2], "wood"], ...[1, -1].map(s => ["bar", [x, y, s * (z - 0.03)], [x, y + 0.4, s * (z - 0.03)], 0.016, "wood2"])); } return q; };
const table = (x0, x1, y, z = 0.42) => [["box", [(x0 + x1) / 2, y - 0.02, 0], [x1 - x0, 0.04, z * 2], "wood"], ...[1, -1].map(s => ["bar", [x1 - 0.05, 0, s * (z - 0.05)], [x1 - 0.05, y - 0.04, s * (z - 0.05)], 0.022, "wood2"]), ...[1, -1].map(s => ["bar", [x0 + 0.05, 0, s * (z - 0.05)], [x0 + 0.05, y - 0.04, s * (z - 0.05)], 0.022, "wood2"])];
const bench = (x0, x1, y = 0.45, z = 0.15) => [["box", [(x0 + x1) / 2, y - 0.04, 0], [x1 - x0, 0.08, z * 2], "pad"], ...[x0 + 0.12, x1 - 0.12].flatMap(x => [["bar", [x, 0.028, 0], [x, y - 0.08, 0], 0.026, "steel"], ["bar", [x, 0.028, -z], [x, 0.028, z], 0.026, "steel"]])];
const box = (x0, x1, y, z = 0.3) => [["box", [(x0 + x1) / 2, y / 2, 0], [x1 - x0, y, z * 2], "wood"]];
const couch = (x0, x1, y = 0.42) => [["box", [(x0 + x1) / 2, y / 2 - 0.05, 0], [x1 - x0, y - 0.1, 1.1], "pad2"], ["box", [(x0 + x1) / 2 + 0.01, y - 0.05, 0], [x1 - x0, 0.1, 1.12], "pad"]];
const wall = (x, z = 0.55, h = 2) => [["box", [x, h / 2, 0], [0.05, h, z * 2], "wall"]];
const wallZ = (z, w = 0.55, h = 1.9) => [["box", [0, h / 2, z], [w * 2, h, 0.05], "wall"]];
const pbar = (y, x = 0.05, z = 0.62) => [["bar", [x, y, -z], [x, y, z], 0.014, "metal"], ...[z, -z].map(s => ["bar", [x, 0, s], [x, y + 0.03, s], 0.022, "wood2"])];
const jamb = z => [["box", [0.2, 1.03, z - 0.045], [0.08, 2.06, 0.09], "wall"], ["box", [0.2, 1.03, z + 0.875], [0.08, 2.06, 0.09], "wall"], ["box", [0.2, 2.1, z + 0.415], [0.08, 0.09, 1.01], "wall"]]; // z = the inner side of the frame next to the hand
const door = [["box", [0.60, 1.0, 0.0], [0.045, 2.0, 0.84], "wall"], ["ball", [0.545, 1.0, 0.07], 0.032, "metal"]];

const C = { front: 35, side: 14, back: -32 };
// 2.0.0: working all 148 of them out at every start took 134 ms on a fast computer (several times more on a phone). Now `later("ids", f)`
// only promises them: f runs when somebody asks for FIGS3[one of the ids]; `id in FIGS3` and Object.keys never start it. add() makes one.
const MADE = {};
export const FIGS3 = {};
const show = (id, get) => Object.defineProperty(FIGS3, id, { configurable: true, enumerable: true, get });
const later = (ids, f) => { let todo = f; ids.split(" ").forEach(id => show(id, () => { if (todo) { const g = todo; todo = null; g(); } return MADE[id]; })); };
const add = (id, poses, o = {}) => { MADE[id] = oneKind({ yaw: C.front, pitch: 9, ...o, poses: poses.map ? poses.map(P) : k => P(poses(k)) }); if (!(id in FIGS3)) show(id, () => MADE[id]); };
// a limb given by angles in one pose and by its end in another: the first is turned into the second kind, so they can be mixed
const mid3 = (a, b, m, q) => { const c = [0, 1, 2].map(i => m[i] - (a[i] + b[i]) / 2); const l = Math.hypot(...c); return l < 0.012 ? q : c.map(v => v / l); };
function oneKind(F) {
  if (Array.isArray(F.poses)) for (const [key, end] of [["arms", "wr"], ["legs", "an"]]) for (const i of [0, 1]) {
    const has = F.poses.map(p => !!p[key][i].to); if (has.every(x => x === has[0])) continue;
    F.poses = F.poses.map((p, n) => { if (has[n]) return p; const s = solve(p), l = p[key].slice(), arm = key === "arms";
      l[i] = arm ? { to: s.wr[i], pole: l[i].pole || mid3(s.sh[i], s.wr[i], s.el[i], s.Rc.slice(0, 3).map(v => -v)), dir: s.Rh[i][0], palm: s.Rh[i][1], grip: l[i].grip || 0 } : { ...l[i], to: s.an[i], pole: s.kf[i], up: undefined, kn: undefined }; return { ...p, [key]: l }; });
    F.fixed = true;
  }
  return F;
}

// ── push ──
const pu = (sy, o = {}, h = {}) => { if (sy === null) sy = find(y => { const p = P(pu(y, o, h)), q = solve(p); return dist(q.sh[0], p.arms[0].to) - ARM * 0.996; }, 0.40, 0.70); const top = plank(TOP, o), p = plank(sy, o); return { ...p, arm: floor((o.hx ?? 0) + top.sx, o.hz ?? 0.25, { pole: [-1, 0.15, 0.95], ...h }) }; };
const dia = { hz: 0.124, hx: 0.0 }, diaH = { dir: [0.82, 0, -0.572], pole: [-0.70, 0.05, 0.82] }, lens = { r: 0.135, at: [0.078, 0] }; // thumbs and index fingers touch; a second picture from above shows it
later("k1", () => { add("k1", [pu(null), pu(0.215)]); });
later("k3", () => { add("k3", [pu(null, dia, diaH), pu(0.25, dia, diaH)], { lens }); });
later("kKnee", () => { add("kKnee", [find(y => { const a = floor(knees(TOP).sx, 0.25, { pole: [-1, 0.15, 0.95] }); return dist(solve(P({ ...knees(y), arm: a })).sh[0], a.to) - ARM * 0.996; }, 0.4, 0.7), 0.215].map(y => ({ ...knees(y), arm: floor(knees(TOP).sx, 0.25, { pole: [-1, 0.15, 0.95] }) }))); });
const inc = sy => { const p = plank(sy, { fp: 48 }); return { ...p, arm: { to: [1.215, 0.485, 0.24], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0.1, 0.9] } }; };
const lock = (mk, lo, hi, m = 0.996) => mk(find(v => { const p = P(mk(v)); return (dist(solve(p).sh[0], p.arms[0].to) - ARM * m) * Math.sign(hi - lo); }, Math.min(lo, hi), Math.max(lo, hi))); // the value for which the right arm is straight
later("kIncl", () => { add("kIncl", [lock(inc, 0.85, 1.12), inc(0.68)], { yaw: 30, things: bench(1.13, 1.75, 0.45, 0.36) }); });
const dec = (sy, o, h) => pu(sy, { y: 0.45, ...o }, h), decC = chair(-0.36, 0.08);
later("bw_decline_push_up", () => { add("bw_decline_push_up", [dec(null, {}, { pole: [-1, 0, 0.70] }), dec(0.215, {}, { pole: [-1, 0, 0.70], dir: [1, 0, 0] })], { things: decC }); });
later("k3e", () => { add("k3e", [dec(null, dia, diaH), dec(0.25, dia, diaH)], { things: decC, lens: { ...lens, size: 0.42 }, fit: [[0, 1.42, 0]] }); });
// fold: 0 = without the fold of the armpit: on the way down it folded up over the shoulder and flickered there (Michael, Dec 28)
const pike = (la, ta, fp, y, hx, o = {}) => { const a = ball(0, fp, 0.08, y), hip = [a[0] + L * cs(la), a[1] + L * sn(la)]; return { fold: 0, hip, tor: 90 + ta, bend: o.bend || 0, hd: o.hd ?? 0, leg: toes(0, fp, 0.08, y, { pole: [1, -0.3, 0] }), arm: floor(hx, 0.22, { pole: o.pole || [-0.8, -0.15, 0.7] }) }; };
const pk = (mk, hx) => { const la = find(a => dist(solve(P(mk(a))).sh[0], [hx, FL, 0.22]) - ARM * 0.997, 20, 75); return mk(la); }; // at the top the arms are straight
later("r1", () => { add("r1", [pk(a => pike(a, 49, 48, 0, 1.0, { hd: 10, bend: 26, pole: [-0.35, -0.1, 0.95] }), 1.0), pike(46, 50, 54, 0, 1.0, { hd: -14 })], { yaw: 24 }); });
later("r1e", () => { add("r1e", [pk(a => pike(a, 80, 50, 0.45, 0.80, { hd: 6, bend: 34 }), 0.80), pike(14, 66, 62, 0.45, 0.80, { hd: -14 })], { yaw: 24, things: decC }); });
const wp = a => ({ ...lean(a), hd: -4 - (a > 25 ? 10 : 0), leg: toes(0.105, a > 25 ? 22 : 8), arm: { to: [0.955, 1.21, 0.24], palm: [1, 0, 0], dir: [0, 1, 0], pole: [-0.7, -1, 0.8] } });
const wq = v => { const p = wp(v), a = p.leg.to, t = p.tor; return { ...p, hip: [a[0] + L * sn(t), a[1] + L * cs(t)] }; };
later("bw_wall_push_up", () => { add("bw_wall_push_up", [lock(wq, 30, 5), wq(35)], { yaw: -34, things: wall(1.015) }); });
const arch = k => { const top = plank(0.455, { z: 0.14 }), p = plank(0.455 - 0.23 * k, { z: 0.14 }), y = 9 * k, h = { dir: [cs(36), 0, sn(36)] }, far = { dir: [cs(36 + 34 * k * k), 0, sn(36 + 34 * k * k)] }, mid = [-0.95, 0.3, 0.3], e = k * k * (3 - 2 * k), pole = (a, b) => a.map((v, i) => v + (b[i] - v) * e); return { ...p, hip: [p.hip[0] * cs(y), p.hip[1], p.hip[0] * sn(y)], yaw: y, arms: [floor(top.sx, 0.49, { ...h, pole: pole(mid, [-1, 0, 0.12]) }), mir(floor(top.sx, 0.49, { ...far, pole: pole(mid, [-0.8, 0.4, 0.25]) }))] }; };
const cyc = f => t => { t = ((t % 4) + 4) % 4; return t <= 2 ? f(t <= 1 ? t : 2 - t) : mirPose(f(t <= 3 ? t - 2 : 4 - t)); }; // one side, back, the other side, back
add("bw_archer_push_up", cyc(arch), { ...BOTH, n: 4, yaw: 52, pitch: 20 });
// the elbows stay locked: only the shoulder blades let the chest sink and push it away again
const scap = (pr, bend) => { const h = { pr, pole: [-1, 0, 0.1] }, X = pu(TOP).arm.to[0], mk = sy => ({ ...plank(sy), bend, arm: { ...pu(TOP).arm, to: [X, FL, 0.21], ...h } }), sy = find(y => { const s = solve(P(mk(y))); return dist(s.sh[0], [X, FL, 0.21]) - ARM; }, 0.36, 0.80); return mk(sy); };
later("bw_scapular_push_up", () => { add("bw_scapular_push_up", [scap(-24, -6), scap(20, 14)], { yaw: 20, pitch: 6 }); });
// the palm comes to the front of the other shoulder (the side that faces the floor) and lies on it
// the palm lies on the front of the other shoulder, the fingers go around it (photos: the whole hand is flat on the shoulder)
// (`TAP` was found by measuring: no point of the hand is inside the shoulder, the palm touches it)
export const TAP = { at: [0.1527, 1.4250, -0.1446], dir: [-0.477, 0.298, -0.826], palm: [-0.627, -0.691, 0.109], pole: [1.026, -0.72, 0.491], fg: [15, 40, 58], th: 0.2, f: 0.013 };
const tap = k => { const p = pu(null, { hz: 0.17, z: 0.17 }), a = p.arm, q = { ...p, twist: k * 4 }; if (!k) return { ...q, arms: [a, mir(a)] }; const s = solve(P({ ...q, arm: a })); return { ...q, arms: [{ to: onBody(s, TAP.at), toF: onBody(s, TAP.at.map((v, i) => v + TAP.palm[i] * TAP.f)), dir: vecOn(s, TAP.dir), palm: vecOn(s, TAP.palm), pole: vecOn(s, TAP.pole), fg: TAP.fg, th: TAP.th }, mir(a)] }; };
later("bw_plank_shoulder_tap", () => { add("bw_plank_shoulder_tap", both([tap(0), tap(1)]), { ...BOTH, yaw: 48 }); });
const hs = { hip: [0.055, 1.09], tor: 180, hd: -8, arm: floor(0, 0.22, { dir: [-1, 0, 0.1], pole: [-0.2, 0, 1] }), leg: { up: -4, kn: 0, pf: 30, out: -3 } };
later("bw_wall_handstand_hold", () => { add("bw_wall_handstand_hold", [lock(y => ({ ...hs, hip: [0.055, y] }), 0.95, 1.25)], { yaw: -40, things: wall(0.24, 0.5, 2.1) }); });
const dip = (sx, sy, tor) => ({ hip: [sx - 0.482 * sn(tor), sy - 0.482 * cs(tor)], tor, hd: 4, arm: { to: [-0.115, 0.485, 0.2], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0.15, 0.12], fg: [30, 75], th: 0 }, leg: flat(0.60, 0.1, { pole: [0.3, 1, 0.08], fy: 4 }) });
add("bw_chair_dip", [dip(0.0, 1.018, -14), dip(0.03, 0.775, -12)], { yaw: 38, things: chair(-0.56, -0.05) });
// straight arms first; then only the elbows bend and the forehead goes down under the edge of the table, in front of it
const te = (a, o) => { const q = ball(-0.15, 40, 0.09), hip = [q[0] + L * cs(a), q[1] + L * sn(a)]; return { hip, tor: 90 - a, ...o, leg: toes(-0.15, 40, 0.09), arm: { to: [1.25, 0.98, 0.15], palm: [0, -1, 0], dir: [1, 0, 0], pole: [1, -0.9, 0.12], fg: [3, 5], th: 0 } }; };
later("bw_bodyweight_triceps_extension", () => { add("bw_bodyweight_triceps_extension", [lock(v => te(v, {}), 42, 60, 0.985), te(31, { hd: 14 })], { yaw: 26, things: table(1.29, 1.85, 0.955, 0.4) }); });

// ── pull ──
// the hand holds the frame like a clamp: the palm on its inner side, the fingers bent around the far edge, the thumb around the near one
const FRG = { fg: [32, 78], tv: [0.26, -0.13, 0.95, 0.02] }; // the thumb points up along the frame (photo: BodBot), the fingers hook behind its edge
const dLens = (y, z) => ({ r: 0.125, at: [0.06, 0, -0.04], yaw: -50, pitch: 52, one: 1, things: 1, right: 1, size: 0.42, box: [["box", [0.2, y - 0.17, z - 0.045], [0.08, 0.46, 0.09], "wall"]], ghost: [[0.2, y + 0.46, z - 0.045], [0.074, 0.80, 0.084]] }); // seen from above, the frame solid up to the hand and see-through over it: fingers on one side, thumb on the other
const doorRow = (lean_, y, z, pole, o) => ({ hip: [sn(-lean_) * L - 0.03, A0 + cs(lean_) * L], tor: -lean_, twist: 0, legs: [flat(-0.03, 0.07, { fy: 2 }), mir(flat(-0.03, 0.09))], arms: [{ to: [0.134, y, z + 0.02], dir: [1, 0, 0], palm: [0, 0, -1], pole, ...FRG }, { up: 4, out: 10, el: 14 }], ...o });
later("row1", () => { add("row1", [lock(v => doorRow(v, 1.18, 0.236, [-1, -0.6, 0.2], { twist: -14 }), 12, 40, 0.985), doorRow(3, 1.18, 0.236, [-1, -0.35, 0.12], { twist: 8 })], { yaw: -38, things: jamb(0.236), lens: dLens(1.18, 0.236), dx: 0.36 }); });
later("row3", () => { add("row3", [lock(v => doorRow(v, 1.38, 0.33, [-0.5, 0, 1], { twist: -12 }), 12, 40, 0.985), doorRow(3, 1.38, 0.33, [-0.45, -0.05, 1], { twist: 10 })], { yaw: -38, things: jamb(0.33), lens: dLens(1.38, 0.33), dx: 0.36 }); });
// the open door stands edge-on between the feet, a towel goes through both handles, one end in each hand
const DH = [0.40, 1.0, 0.075], doorE = [["box", [0.745, 1.0, 0], [0.84, 2.0, 0.045], "wall"], ...[1, -1].flatMap(g => [["bar", [0.40, 1.0, 0], [0.40, 1.0, 0.075 * g], 0.011, "metal"], ["bar", [0.39, 1.0, 0.075 * g], [0.51, 1.0, 0.075 * g], 0.011, "metal"]])];
const tr = (a, pt, pole, tw) => ({ ...lean(-a, { x: 0.27, z: 0.16 }), hd: a * 0.5, arm: grab(pt, [1, tw, -0.15], [0, 0.1, -1], pole) }), trS = tr(27, [0.245, 1.035, 0.098], [-0.2, -1, 0.25], -0.35);
add("row2", [trS, tr(5, [0.262, 1.05, 0.165], [-1, -0.25, 0.10], -0.12)], { yaw: 12, pitch: 12, things: doorE, tie: { k: "towel", to: DH, pair: 1 } });
const BAR = 2.3, pull = (y, x, z, palm, o = {}) => ({ hip: [x, y], tor: 2, hd: -6, arm: grab([0.05, BAR, z], [0, 1, 0], [palm, 0, 0], o.pole || (palm > 0 ? [0.25, -0.9, 0.85] : [1, -1, 0.12])), leg: { up: 6, kn: 42, pf: 40 }, ...o }), H0 = { up: 10, kn: 42, pf: 40 };
// hanging: as low as straight arms let the body go
const low_ = (o, z, palm) => { const X = 0.03, g = pull(1, X, z, palm).arm.to; return find(y => dist(g, solve(P(pull(2.14 - y, X, z, palm, o))).sh[0]) - ARM, 0.7, 1.1); }, hangY = (z, palm, o = {}) => 2.14 - low_(o, z, palm);
later("fw_pull_up", () => { add("fw_pull_up", [pull(hangY(0.30, 1), 0.03, 0.30, 1, { pole: [0.42, -0.6, 0.9] }), pull(1.595, -0.12, 0.30, 1, { tor: 6, hd: -14 })], { yaw: -36, pitch: 4, things: pbar(BAR) }); });
later("fw_chin_up", () => { add("fw_chin_up", [pull(hangY(0.17, -1), 0.03, 0.17, -1), pull(1.595, -0.13, 0.17, -1, { tor: 0, hd: -14 })], { yaw: 34, pitch: 4, things: pbar(BAR) }); });
// only the way down of the chin-up (photos: Garage Gym Reviews): from the top slowly to straight arms, the legs hang almost straight, at the end the feet come onto the
// box under the bar, which is also how you get up again (the cut: nobody can pull themselves up here)
later("fw_negative_chin_up", () => { const B = 0.14, y1 = hangY(0.17, -1), leg = q => ({ up: 4 + q * 0.52, kn: 8 + q, pf: 30 - q * 0.5 }), Q = find(q => solve(P(pull(y1, 0.03, 0.17, -1, { leg: leg(q) }))).tip[0][1] - B - 0.05, 0, 80);
  const pose = k => pull(1.595 + (y1 - 1.595) * k, -0.13 + 0.16 * k, 0.17, -1, { tor: 2 * k, hd: -14 + 8 * k, leg: leg(Q * Math.max(0, (k - 0.55) / 0.45) ** 1.6) });
  add("fw_negative_chin_up", t => { const i = Math.floor(t), k = t - i; return i === 0 ? pose(k) : i === 1 ? { ...pose(k > 0.5 ? 0 : 1), fade: Math.min(1, Math.max(0, Math.abs(2 * k - 1) * 1.25 - 0.1)) } : pose(0); }, { n: 3, lab: [0, 1, 0], steps: [[0, 0, 0.8], [0, 1, 5], [1, 1, 0.7], [1, 2, 0.8, "lin"], [2, 0, 0.05, "lin"]], yaw: 34, pitch: 4, things: [...pbar(BAR), ["box", [0.10, B / 2, 0], [0.46, B, 0.5], "wood"]] }); });
later("fw_dead_hang", () => { add("fw_dead_hang", [pull(hangY(0.24, 1), 0.03, 0.24, 1, { hd: 0, leg: H0 })], { yaw: 34, pitch: 4, things: pbar(BAR) }); });
const hk = { hd: 8, tor: -8, bend: 26, leg: { up: 100, kn: 105, pf: 30 } };
later("fw_hanging_knee_raise", () => { add("fw_hanging_knee_raise", [pull(hangY(0.24, 1), 0.03, 0.24, 1, { hd: 0, leg: H0 }), pull(hangY(0.24, 1, hk), 0.03, 0.24, 1, hk)], { yaw: 34, pitch: 4, things: pbar(BAR) }); });
// under the table: the head looks out, the hands lie over its edge, the chest comes up to it
const inv = sy => { const a = [0.95, 0.095], th = asn((sy - a[1]) / (L + 0.482)); return { hip: [a[0] - L * cs(th), a[1] + L * sn(th)], tor: -90 + th, hd: 10, leg: { to: [a[0], a[1], 0.08], pole: [0, 1, 0], fp: -68 }, arm: { to: [-0.212, 0.722, 0.26], dir: [0, 0.97, -0.24], palm: [1, 0, 0], pole: [0.0, -1, 0.75], fg: [84, 90], tv: [0.1, 0.95, 0.28, 0.12] } }; };
later("bw_inverted_row_table", () => { add("bw_inverted_row_table", [lock(inv, 0.35, 0.10, 0.985), inv(0.55)], { yaw: 32, pitch: 5, things: table(-0.185, 0.66, 0.79, 0.64) }); });
const prone = (o = {}) => ({ hip: [0, 0.125], tor: 85, hd: -4, leg: { w: 1, up: -90, kn: 0, pf: 72, out: 4 }, ...o });
const lift = b => ({ tor: 86 - b * 0.55, bend: -b });
// face down: the straight arm lies at angle a (0 = over the head, 90 = to the side), a hand's width over the floor
const fan = (p, a, y, o = {}) => at(p, (s, g) => { const h = s.sh[g > 0 ? 0 : 1], yy = o.rise === undefined ? y : h[1] + ARM * 0.985 * sn(o.rise), r = Math.sqrt((ARM * 0.985) ** 2 - Math.min(0.5, Math.abs(yy - h[1])) ** 2), c = cs(a), q = sn(a); return { to: [h[0] + r * c, yy, h[2] + r * q * g], dir: [c, 0, q * g], palm: [q, 0, -c * g], pole: [-1, 0.2, 0.4 * g], ...(o.f ? o.f(c, q, g) : {}) }; });
// superman: long straight arms in front (elbows and wrists straight), first on the floor, then arms, chest and feet leave it
const suArm = k => (q, g) => { const h = q.sh[g > 0 ? 0 : 1], e = asn((FL + 0.004 - h[1]) / (ARM * 0.985)) * (1 - k) + 18 * k, o = 7 * g, d = [cs(e) * cs(o), sn(e), cs(e) * sn(o)]; return { to: h.map((v, i) => v + d[i] * ARM * 0.985), dir: [cs(e * k) * cs(o), sn(e * k), cs(e * k) * sn(o)], palm: [sn(e * k) * cs(o), -cs(e * k), sn(e * k) * sn(o)], pole: [-0.1, 0.3, 1 * g] }; };
later("superman", () => { add("superman", k => at(prone({ ...lift(15 * k), hd: 2 - 5 * k, leg: { w: 1, up: -90 - 8 * k, kn: 0, pf: 72, out: 4 } }), suArm(k)), { n: 2, yaw: 26, pitch: 10 }); });
const flatP = prone({ hd: 2 }), ytw = t => { const Y = 32, up = 0.215; if (t <= 1) return fan(flatP, Y + (90 - Y) * t, up); const W = at(flatP, (s, g) => { const h = s.sh[g > 0 ? 0 : 1], e = [h[0] - 0.19, 0.19, h[2] + 0.205 * g]; return { to: [e[0] + 0.24, up, e[2] + 0.06 * g], dir: [0.97, 0.1, 0.24 * g], palm: [0.18, -0.62, -0.76 * g], pole: [-1, 0, 0.1 * g] }; }), q = t <= 2 ? fan(flatP, 90, up) : fan(flatP, Y, up); return mixPose3(P(q), P(W), t <= 2 ? t - 1 : 3 - t); };
later("ytw", () => { add("ytw", ytw, { n: 3, yaw: 34, pitch: 34 }); });
later("bw_prone_reverse_snow_angel", () => { add("bw_prone_reverse_snow_angel", k => fan(prone({ ...lift(8), hip: [0, 0.13] }), 168 - 146 * k, 0.21, { f: (c, q, g) => ({ palm: [0, -1, 0], pole: [0, 1, (0.5 + 0.9 * k) * g] }) }), { n: 2, yaw: 34, pitch: 34, steps: [[0, 1, 1.4], [1, 1, 0.3], [1, 0, 1.4], [0, 0, 0.3]] }); });
const pbe = b => at(prone({ ...lift(b), hd: -b * 0.2 }), (s, g) => { const h = s.sh[g > 0 ? 0 : 1]; return { to: [h[0] - 0.515, 0.135, h[2] + 0.075 * g], palm: [0, -0.35, -g], dir: [-1, 0, 0], pole: [0, 1, 0.5 * g] }; });
later("bw_prone_back_extension", () => { add("bw_prone_back_extension", [pbe(0), pbe(17)], { yaw: 26, pitch: 10 }); });
const tow = (y, el, up) => ({ hip: [0, 0.915], tor: 2, legs: [{ to: [0.34, y, 0.10], pole: [1, 0.6, 0.1], fp: 18 }, mir(flat(0, 0.09))], arm: { up, out: 13, el, rot: -40, grip: 1 } });
add("bw_towel_biceps_curl", [tow(0.40, 62, 8), tow(0.60, 112, 12)], { yaw: 36, tie: { k: "towel", foot: 0 } });

// ── legs ──
const sq = (y, x, tor, arm = fwd) => ({ hip: [x, y], tor, hd: -tor * 0.45, leg: flat(0, 0.145, { fy: 16, pole: [1, 0, 0.34] }), arm });
// the deep squat goes as low as the ankles let it (the thighs clearly below the knees), the usual one to level thighs; both with the hands joined in front of the chest or the arms going forward for balance
const deep = sq(0.335, -0.215, 36), air = (y, x, tor) => clasp(sq(y, x, tor));
add("n1", [sq(0.915, 0, 2, { w: 1, up: 2, out: 9, el: 14 }), deep].map(p => ({ ...p, fold: 0 })));
later("bw_bodyweight_squat", () => { add("bw_bodyweight_squat", [air(0.915, 0, 2), air(0.44, -0.30, 38)]); });
later("n1q", () => { add("n1q", [air(0.44, -0.30, 38), air(0.60, -0.26, 31), air(0.44, -0.30, 38), air(0.915, 0, 2)]); });
later("fw_goblet_squat", () => { add("fw_goblet_squat", [goblet(sq(0.915, 0, 2)), goblet(sq(0.44, -0.27, 27))], { hold: "goblet" }); });
// the laces of the back foot lie on the seat, its knee goes down next to the chair
const bss = (y, x, tor, o = {}) => ({ hip: [x, y], tor, legs: [flat(0.36, 0.1), mir({ to: [-0.505, 0.492, 0.1], pole: [1, -1, 0], fp: 141, toe: -21, fw: [1, 0, 0] })], ...o }), bC = chair(-0.90, -0.525);
const bT = [0.853, 0.035, 5]; // at the top the front leg is straight
later("n2", () => { add("n2", [clasp(bss(...bT)), clasp(bss(0.505, -0.06, 14))], { things: bC }); });
add("fw_dumbbell_bulgarian_split_squat", [bss(...bT), bss(0.505, -0.06, 14)].map(p => ({ ...p, arm: { w: 1, up: 2, out: 11, el: 6, grip: 1 } })), { things: bC, hold: "db" });
// the step back as people do it: the foot leaves the floor, travels back in a low arc while the front leg already lets the hips down, its toes land, then both knees bend; up again the same way
const lgX = curve([0, 0], [0.95, -0.80, -0.1], [1.15, -0.80], [2.55, -0.80], [2.75, -0.80, 0.1], [3.5, 0]), lgF = curve([0, 0], [0.20, 24], [0.95, 50], [1.6, 62], [2.1, 62], [2.75, 50], [3.5, 22], [3.7, 0]), lgU = curve([0, 0], [0.50, 0.055], [0.95, 0], [2.75, 0], [3.2, 0.055], [3.7, 0]);
const lgH = curve([0, 0], [0.95, -0.27], [1.7, -0.36], [2.0, -0.36], [2.75, -0.27], [3.7, 0]), lgY = curve([0, 0.912], [0.95, 0.70], [1.7, 0.505], [2.0, 0.505], [2.75, 0.70], [3.7, 0.912]), lgT = curve([0, 2], [0.95, 9], [1.7, 6], [2.0, 6], [2.75, 10], [3.7, 2]);
later("lunge", () => { const [f, o] = beat([0, 1.7, 2.0, 3.7, 4.0], t => { t = Math.min(t, 3.7); const x = lgX(t), y = lgU(t), fp = lgF(t); return { hip: [lgH(t), lgY(t)], tor: lgT(t), hd: -3, legs: [flat(0, 0.1), mir(toes(x, fp, 0.1, y, { pole: [1, -0.6, 0], fy: 7 * (1 + x / 0.8) }))], arm: loose }; });
  add("lunge", f, { ...o, lab: [0, 1, 1, 0], pic: [0, 1] }); });
later("bw_split_squat", () => { add("bw_split_squat", [[0.822, 0.0], [0.50, -0.02]].map(([y, x]) => clasp({ hip: [x, y], tor: 4, legs: [flat(0.38, 0.1), mir(toes(-0.44, 58, 0.1, 0, { pole: [1, -0.8, 0] }))] }))); });
const su = (hip, tor, l, o = {}) => ({ hip, tor, legs: [flat(0.30, 0.1, { to: [0.30, 0.32 + A0, 0.1] }), l], arm: { w: 1, up: 3, out: 9, el: 24 }, ...o });
const suA = su([-0.035, 0.862], 13, mir(toes(-0.16, 26, 0.1))), suB = su([0.31, 1.236], 2, mir({ to: [0.28, 0.32 + A0, 0.1], pole: [1, 0, 0.1], fp: 0, toe: 0 }), { arm: loose });
add("bw_step_up", [suA, suB], { steps: [[0, 1, 1.2], [1, 1, 0.4], [1, 0, 1.4], [0, 0, 0.3]], lift: 0.13, things: box(0.13, 0.72, 0.32) });
const ll = k => clasp({ hip: [-0.02 - 0.18 * k, 0.755 - 0.225 * k, 0.262 * k], tor: 6 + 26 * k, hd: -4 - 6 * k, legs: [flat(0, 0.485, { fy: 10, pole: [1, 0, 0.35] }), mir(flat(0, 0.485, { fy: 10, pole: [1, 0, 0.35] }))] }, 0.29, 1.34);
later("bw_lateral_lunge", () => { add("bw_lateral_lunge", both([ll(0), ll(1)]), { ...BOTH, yaw: 62 }); });
add("bw_pistol_squat_to_box", [{ fold: 0, hip: [0, 0.915], tor: 2, legs: [{ w: 1, up: 24, kn: 6, pf: -8 }, mir(flat(0, 0.07))], arm: fwd }, { fold: 0, hip: [-0.40, 0.555], tor: 32, hd: -10, legs: [{ w: 1, up: 72, kn: 4, pf: -8 }, mir(flat(0, 0.07))], arm: fwd }], { things: chair(-0.80, -0.36, 0.425) });
add("wallsit", [{ hip: [0, 0.49], tor: 0, leg: flat(0.415, 0.12, { fy: 4 }), arm: { to: [0.266, 0.5917, 0.1673], palm: [-0.111, -0.994, 0.008], dir: [0.956, -0.160, -0.278], pole: [-0.528, -0.140, 0.358], fg: [0, 10.5, 15.5], th: 0 } }], { things: wall(-0.175, 0.5, 1.7) });
const wallArm = y => ({ to: [0.03, y, -0.625], palm: [0, 0, -1], dir: [-0.40, 1, 0], pole: [-0.36, -1, 0] }), calfW = (...a) => ({ ...calf(...a), arm: undefined, arms: [loose, wallArm(1.42)] });
const stepBox = box(-0.015, 0.36, 0.17), calf = (fp, l2) => { const a = ball(0, fp, 0.1, 0.17); return { hip: [a[0] + 0.012, a[1] + L - 0.001], tor: 1, legs: [toes(0, fp, 0.1, 0.17, { toe: fp }), l2 || mir(toes(0, fp, 0.1, 0.17, { toe: fp }))], arm: loose }; }, cl = { up: -6, kn: 72, pf: 25 };
add("bw_calf_raise", [calfW(-24), calfW(42)], { yaw: 30, things: [...stepBox, ...wallZ(-0.68, 0.5, 1.95)] });
add("bw_single_leg_calf_raise", [calfW(-24, cl), calfW(42, cl)], { yaw: 30, things: [...stepBox, ...wallZ(-0.68, 0.5, 1.95)] });
add("fw_single_leg_dumbbell_calf_raise", [calf(-24, cl), calf(42, cl)].map(p => ({ ...p, arm: { ...hang, grip: 1 } })), { yaw: 30, things: stepBox, hold: "db" });
add("bw_tibialis_raise", [0, 30].map(f => ({ hip: [-0.235, 0.875], tor: -5, arm: { w: 1, up: -3, out: 9, el: 12 }, leg: { to: [0, A0 + f * 0.0004, 0.1], pole: [1, 0, 0.1], fp: -f, fy: 6, toe: 0 } })), { yaw: 32, things: wall(-0.45, 0.45, 1.8) });
const side = { roll: 90, hip: [0, 0.205], tor: 87, side: 5, hs: -20 }, low = { to: [0.88, FL, 0.26], palm: [0, -1, 0], dir: [0.3, 0, 1], pole: [1, 0, -0.4] }, prop = { to: [0.34, FL, 0.34], palm: [0, -1, 0], dir: [0.5, 0, 0.8], pole: [-0.65, 0.6, 0.45] };
add("bw_side_lying_leg_raise", [2, 40].map(o => ({ ...side, arms: [prop, low], legs: [{ up: 0, out: o, kn: 0, pf: 10 }, { up: 34, kn: 62, pf: 30, out: 4 }] })), { yaw: 10, pitch: 12 });
const over = { to: [-0.40, A0, 0.30], pole: [0.25, 1, 0.25], fp: 0, fw: [-1, 0, 0.5] }; // the upper foot stands flat in front of the lower knee
add("bw_side_lying_adductor_raise", [2, -17].map(o => ({ ...side, arms: [prop, low], legs: [over, { up: 0, out: o, kn: 0, pf: 5 }] })), { yaw: 10, pitch: 12 });
const kneeUp = k => ({ ...quad(), arm: floor(0.49, 0.18, { pole: [-1, 0, 0.1] }), legs: [k ? { w: 1, up: -92, kn: 88, pf: 0 } : { ...kneel }, kneel] });
add("bw_donkey_kick", [kneeUp(0), kneeUp(1)], { yaw: 24 });
add("bridge", [sup(1), sup(24)].map(p => ({ ...p, leg: flat(0.33, 0.12, { pole: [0.2, 1, 0.1], fy: 3 }) })), { yaw: 26 });
add("sbridge", [[sup(1), 133], [sup(24), 113]].map(([p, u]) => ({ ...p, legs: [{ w: 1, up: u, kn: 6, pf: 5 }, mir(flat(0.33, 0.1, { pole: [0.2, 1, 0], fy: 3 }))] })), { yaw: 26 });
add("n7", [{ ...sup(33), leg: { to: [0.27, 0.095, 0.1], pole: [0.2, 1, 0.1], fp: -14 } }, { ...sup(21), leg: { to: [0.68, 0.095, 0.1], pole: [0.2, 1, 0.1], fp: -30 } }], { yaw: 26, underFoot: "towel" });
// the edge of the pad stays under the shoulder blades: the trunk turns around that place, it never slides
const thr = f => { const p = { hip: [0, 0], tor: -90 + f, hd: 22 - f * 0.4, bend: f * 0.2 }, q = onBody(solve(P({ ...p, arm: hang, leg: hang })), [-0.112, 1.28, 0]); return { ...p, hip: [-0.455 - q[0], 0.437 - q[1]] }; }, thrA = { to: [-0.64, 0.455, 0.71], palm: [0, -1, 0], dir: [-0.15, 0, 1], pole: [-0.95, 0.05, 0] }, cc = couch(-1.12, -0.44);
later("bw_single_leg_hip_thrust", () => { add("bw_single_leg_hip_thrust", k => ({ ...thr(40 - 40 * k), arm: thrA, legs: [{ w: 1, up: 164 - 32 * k, kn: 92, pf: 0 }, mir(flat(0.32, 0.1, { pole: [0.2, 1, 0] }))] }), { n: 2, yaw: 30, things: cc }); });
const hipDb = [0.094, 1.004]; // the dumbbell lies on the hips in one place, the hands hold its ends and the elbows bend as they need
later("fw_dumbbell_hip_thrust", () => { add("fw_dumbbell_hip_thrust", k => at({ ...thr(40 - 40 * k), db: hipDb, leg: flat(0.32, 0.13, { pole: [0.2, 1, 0.1] }) }, (s, g) => ({ to: onBody(s, [hipDb[0] + 0.012, hipDb[1] + 0.080, 0.232 * g], "pelvis"), palm: vecOn(s, [-0.1, 0, -g], "pelvis"), dir: vecOn(s, [0.05, -1, 0], "pelvis"), pole: [-0.2, 0, g, 1], grip: 0.06 })), { n: 2, yaw: 30, things: cc, hold: "hip" }); });
const hinge = (k, o) => ({ hip: [-0.17 * k, 0.915 - 0.055 * k], tor: 1 + 68 * k, hd: -14 * k, ...o });
add("fw_dumbbell_romanian_deadlift", [0, 1].map(k => hinge(k, { leg: flat(0, 0.115), arm: { w: 1, up: 12.5 - 4.5 * k, out: 5, el: 4, rot: 75, grip: 1 } })), { hold: "db", back: 1 });
add("bw_single_leg_romanian_deadlift", [0, 1].map(k => ({ hip: [-0.08 * k, 0.915 - 0.02 * k], tor: 1 + 77 * k, hd: -10 * k, legs: [{ w: 1, up: -9 - 77 * k, kn: 36 - 30 * k, pf: 10 }, mir(flat(0, 0.045))], arm: { w: 1, up: 4, out: 4, el: 6 } })), { yaw: 26, back: 1 });
// nordic curl: the open hands wait in front of the chest, the body leans as one piece slower and slower, at the end the hands catch it like a push-up and push it back up
const nA = curve([0, 2], [2.9, 52, 24], [3.45, 69, 9], [3.75, 71], [3.95, 70], [5.4, 2]), nW = curve([2.15, 0], [3.38, 1]), nU = curve([3.95, 0], [4.95, 1]), nB = a => ({ hip: [TH * sn(a), 0.055 + TH * cs(a)], tor: a, hd: -0.12 * a, leg: { w: 1, up: -a, kn: 90 - a, pf: 72 } });
const nReady = p => P(chestPt(p, [0.235, 1.30, 0.135], { pal: [0.87, -0.42, -0.24], di: [0.30, 0.92, -0.05], pole: [-0.35, -1, 0.42], fg: [10, 22], tv: [0.80, 0.18, 0.58, 0] })), nX = 0.96, nFloor = p => { const q = P({ ...p, arm: floor(nX, 0.23, { pole: [-0.9, 0.35, 0.8] }) }), sh = solve(q).sh; // still too far from the floor: the arms reach for it, softly, never a straight arm that snaps
  return { ...q, arms: q.arms.map((l, h) => { const d = dist(l.to, sh[h]), m = 0.07, r = ARM - m, e = d <= r ? d : ARM - m * Math.exp((r - d) / m); return { ...l, to: l.to.map((v, i) => sh[h][i] + (v - sh[h][i]) * e / d) }; }) }; };
later("bw_nordic_hamstring_curl", () => { const [f, o] = beat([0, 3.45, 3.95, 5.4, 5.8], t => { t = Math.min(t, 5.4); const p = nB(nA(t)), w = t < 3.6 ? nW(t) : 1 - nU(t), a = nReady(p); if (w <= 0) return a; const b = nFloor(p); return w >= 1 ? b : { ...a, arms: [0, 1].map(h => mixArm(a, b, h, w)) }; });
  add("bw_nordic_hamstring_curl", f, { ...o, lab: [0, 1, 1, 0], pic: [0.6, 1], yaw: 30, things: [["bar", [-0.36, 0.205, -0.27], [-0.36, 0.205, 0.27], 0.05, "pad"], ["box", [-0.36, 0.06, 0.29], [0.07, 0.24, 0.03], "wood2"], ["box", [-0.36, 0.06, -0.29], [0.07, 0.24, 0.03], "wood2"]] }); });
// ── a jump like in reality (Michael, Dec 24: "unrealistic"): the hips rise faster and faster, the legs push until they are
// straight, the heels and then the toes leave the floor, 28 cm of free flight with the toes pointing down (gravity decides
// the time: about half a second), the toes touch first, the heels follow and the knees and hips catch the body.
// t0 = the feet leave the floor; hy/hx = [height keys before, after], fps = heels up before the jump
const GR = 9.81, FLY = 0.28, V0 = Math.sqrt(2 * GR * FLY), foot2 = (fp, z, fy = 8) => { const b = ball(0.105, fp, z), ox = b[0] - 0.105; return [0.105 + ox * cs(fy), b[1], z + ox * sn(fy)]; };
const jump = (t0, z, before, after, fps) => {
  const X0 = 0.035, X1 = 0.012, up = a => a[1] + Math.sqrt((L * 0.975) ** 2 - (a[0] - X0) ** 2), y0 = up(foot2(52, z)), y1 = foot2(30, z)[1] + 0.795, T = (V0 + Math.sqrt(V0 * V0 - 2 * GR * (y1 - y0))) / GR, t1 = t0 + T, v1 = V0 - GR * T;
  const Y0 = curve(...before.map(q => [q[0], q[2], q[3]]), [t0, y0, V0]), Y1 = curve([t1, y1, v1], ...after.map(q => [t1 + q[0], q[2], q[3]])), hx = curve(...before.map(q => [q[0], q[1]]), [t0, X0, 0.1], [t1, X1, -0.25], ...after.map(q => [t1 + q[0], q[1]]));
  const hy = t => (t <= t0 ? Y0(t) : t >= t1 ? Y1(t) : y0 + V0 * (t - t0) - (GR * (t - t0) ** 2) / 2), fp0 = curve(...fps, [t0, 52, 700]), fp1 = curve([t1, 30, -430], [t1 + 0.14, 0, 0]), fpA = curve([t0, 52, 700], [t0 + 0.10, 70], [t1 - 0.13, 52], [t1, 30, -430]), toeA = curve([t0, 52, -500], [t0 + 0.13, 2], [t1 - 0.13, 4], [t1, 30, 0]);
  const a0 = foot2(52, z), a1 = foot2(30, z), len = curve([t0, y0 - a0[1], 1.1], [t0 + 0.06, L * 0.99], [t0 + T * 0.6, L * 0.985], [t1 - 0.08, L * 0.972], [t1, y1 - a1[1], -0.9]), ax = curve([t0, a0[0]], [t0 + T * 0.5, 0.0], [t1, a1[0]]), az = curve([t0, a0[2]], [t1, a1[2]]), pole = [1, 0, 0.22];
  const leg = t => { if (t > t0 && t < t1) return { to: [ax(t), hy(t) - len(t), az(t)], pole, fp: fpA(t), toe: toeA(t), fy: 8 }; const fp = t <= t0 ? fp0(t) : fp1(t); return { to: foot2(fp, z), pole, fp, toe: fp, fy: 8 }; };
  return { t1, hip: t => [hx(t), hy(t)], leg };
};
// jump squat: sit down with the hands going back, jump, the bent arms swing up in front of the chest and come down again
const jsJ = jump(1.45, 0.13, [[0.25, 0, 0.915], [1.07, -0.33, 0.455]], [[0.34, -0.25, 0.58], [1.05, 0, 0.915]], [[1.24, 0]]), jsE = jsJ.t1 + 1.35;
const jsA = curve([0.25, 4], [0.98, -38], [1.45, 52], [1.68, 82], [jsJ.t1 + 0.05, 58], [jsJ.t1 + 0.45, 8], [jsJ.t1 + 1.05, 4]), jsB = curve([0.25, 13], [0.98, 22], [1.42, 62], [1.68, 72], [jsJ.t1 + 0.1, 58], [jsJ.t1 + 0.8, 16], [jsJ.t1 + 1.05, 13]), jsT = curve([0.25, 1], [1.07, 47], [1.45, 3], [1.68, -2], [jsJ.t1, 7], [jsJ.t1 + 0.34, 38], [jsJ.t1 + 1.05, 1]);
later("bw_jump_squat", () => { const [f, o] = beat([0, 1.05, 1.45, jsJ.t1, jsJ.t1 + 0.35, jsE], t => { const tor = jsT(t); return { hip: jsJ.hip(t), tor, hd: -tor * 0.4, leg: jsJ.leg(t), arm: { up: jsA(t), out: 9, el: jsB(t) } }; });
  add("bw_jump_squat", f, { ...o, yaw: 38, lab: [0, 0, 1, 1, 0], pic: [1, 2.5], fly: [2, 3, FLY] }); });
// burpee: stand, hands to the floor, feet back to a plank, feet in, jump with the arms going up over the head, stand
const bz = 0.14, bArm = floor(0.40, 0.2, { pole: [-0.6, 0.1, 1] }), cr = { hip: [-0.19, 0.485], tor: 80, bend: 62, hd: -16, arm: bArm, leg: { to: foot2(33, bz), pole: [1, 0.2, 0.5], fp: 33, toe: 33, fy: 8 } }, bp = once(() => ({ ...pu(null, { x: -0.86, hx: 0 }), arm: bArm }));
const es = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (10 - 15 * x + 6 * x * x); }, CR = P(cr), BP = once(() => P({ ...bp(), leg: { ...bp().leg, fy: 0 } })), mid = p => { const q = solve(p).sh; return [0, 1].map(i => (q[0][i] + q[1][i]) / 2); }, SA = once(() => mid(CR)), SB = once(() => mid(BP()));
// the feet jump back and in: the weight is on the hands (the shoulders stay over them), the hips go up, both feet leave the floor together
const hop = k => { const p = mixPose3(CR, BP(), k), u = Math.sin(Math.PI * k) ** 2; p.tor += 34 * u; p.hd = (p.hd || 0) - 16 * u; const m = mid(p); return { ...p, hip: [p.hip[0] + SA()[0] + (SB()[0] - SA()[0]) * k - m[0], p.hip[1] + SA()[1] + (SB()[1] - SA()[1]) * k - m[1]], legs: p.legs.map(l => ({ ...l, to: [l.to[0], l.to[1] + 0.10 * u, l.to[2]] })) }; };
// the feet go back and in without a rush: over half a second each, at an even speed, in a low arc (bA, bB = out and back; bS = the jump starts)
const bA = [1.05, 1.70], bB = [2.02, 2.64], bS = 2.76, glide = x => { x = Math.max(0, Math.min(1, x)); return 0.45 * es(x) + 0.55 * x * x * (3 - 2 * x); };
const bT0 = bS + 0.56, bJ = jump(bT0, bz, [[bS, -0.19, 0.485]], [[0.28, -0.13, 0.77], [0.95, 0, 0.915]], [[bS, 33], [bS + 0.26, 8, 0]]), bE = bJ.t1 + 0.95; // the next one starts out of the end of this one (Michael, Dec 25: "like a cut": the arms jumped by 9 mm there and he stood still for 0.4 s)
const bDown = [curve([0, 0], [0.50, -0.24], [0.95, -0.19]), curve([0, 0.915], [0.95, 0.485]), curve([0, 1], [0.95, 80]), curve([0.4, 0], [0.95, 33])];
const bTor = curve([bS, 80], [bT0, 4], [bT0 + 0.24, -3], [bJ.t1, 5], [bJ.t1 + 0.28, 22], [bJ.t1 + 0.95, 1]), bBend = curve([bS, 62], [bS + 0.42, 0]), bW = curve([bS, 20], [bT0, 138], [bT0 + 0.20, 168], [bJ.t1, 140], [bJ.t1 + 0.42, 34], [bJ.t1 + 0.95, 1]), bEl = curve([bS, 14], [bS + 0.40, 40], [bT0 + 0.25, 12], [bJ.t1 + 0.12, 28], [bJ.t1 + 0.95, 16]);
const stArm = loose, bPose = t => {
  if (t < 0.95) { const h = [bDown[0](t), bDown[1](t)], fp = bDown[3](t), tor = bDown[2](t), k = es((t - 0.15) / 0.8), q = { hip: h, tor, bend: 62 * k, hd: -16 * k, leg: { to: foot2(fp, bz), pole: [1, 0.2 * k, 0.22 + 0.28 * k], fp, toe: fp, fy: 8 } }, a = P({ ...q, arm: stArm }), b = P({ ...q, arm: bArm }); return k <= 0 ? a : { ...a, arms: k >= 1 ? b.arms : [0, 1].map(i => mixArm(a, CR, i, k)) }; }
  if (t < bA[0]) return cr; if (t < bA[1]) return hop(glide((t - bA[0]) / (bA[1] - bA[0]))); if (t < bB[0]) return BP(); if (t < bB[1]) return hop(1 - glide((t - bB[0]) / (bB[1] - bB[0]))); if (t <= bS) return cr;
  const tor = bTor(t), k = es((t - bS) / 0.56), kn = es((t - bS) / 0.5), l = bJ.leg(t), q = { hip: bJ.hip(t), tor, bend: bBend(t), hd: -16 * (1 - es((t - bS) / 0.5)) * 1 - tor * 0.25 * es((t - bS) / 0.5), leg: { ...l, pole: [1, 0.2 * (1 - kn), 0.5 - 0.28 * kn] } }, b = P({ ...q, arm: { w: 1, up: bW(t), out: 9, el: bEl(t) } }); return k >= 1 ? b : { ...b, arms: [0, 1].map(i => mixArm(CR, b, i, k)) }; };
later("bw_burpee", () => { const [f, o] = beat([0, 0.98, 1.86, 2.70, bT0, bJ.t1, bE], bPose); add("bw_burpee", f, { ...o, yaw: 38, lab: [0, 1, 2, 3, 0, 0], pic: [4.5], fly: [4, 5, FLY] }); });
// the swing is computed, not drawn, and it is one wave without a beginning or an end (Michael, Dec 25: "choppy, odd": it was made of pieces and the trunk
// stopped with a jerk). Trunk, knees and arms are smooth waves of the same time. Their numbers were found by a search: as soon as the arms leave
// the body the bell flies like a real pendulum on the moving shoulders (missing force under 0.3 m/s²), the hips throw it, the trunk is tall when the
// arms are at 40°. One real swing takes 1.57 s; it is shown a little slower, so the eye can follow
const sE = 1.9, sTop = sE / 2, sW = t => (2 * Math.PI * t) / sE, sF = t => (1 + Math.cos(sW(t))) / 2, sTor = t => -1 + 68 * sF(t) ** 2.549 - 2 * Math.sin(sW(t) / 2) ** 8, sKn = t => 3 + 27 * sF(t) ** 2.812;
const sSh = t => -3 * (1 - sF(t)), sArm = t => 27.11 - 66.05 * Math.cos(sW(t)) - 6.611 * Math.cos(2 * sW(t)) - 0.453 * Math.cos(3 * sW(t)), sZ = 0.36;
const swing = t => { const f = sSh(t), th = sKn(t) - f, q = Math.sqrt(1 - ((sZ - 0.09) / L) ** 2), tor = sTor(t), hip = [(LEN.SH * sn(f) - LEN.TH * sn(th)) * q, A0 + (LEN.SH * cs(f) + LEN.TH * cs(th)) * q]; const a = sArm(t), p = { hip, tor, hd: -tor * 0.36, leg: flat(0, sZ, { fy: 30, pole: [1, 0, 1.3] }) }, s = solve(P({ ...p, arm: { w: 1, up: a, out: -15, el: 5, rot: 80, grip: 1 } }));
  // the hands lie side by side on the handle, their fingers parallel (the forearms come from both sides, the wrists make up for it)
  return { ...p, arms: [0, 1].map(h => ({ to: [s.wr[h][0], s.wr[h][1], h ? -sH : sH], dir: [sn(a), -cs(a), 0], palm: [-cs(a), -sn(a), 0], pole: s.el[h].map((v, i) => v - (s.sh[h][i] + s.wr[h][i]) / 2), grip: 1 })) }; }, sH = 0.042;
later("fw_kettlebell_swing", () => { const [f, o] = beat([0, sTop, sE], swing); add("fw_kettlebell_swing", f, { ...o, yaw: 40, lab: [0, 1], hold: "kb", back: 1 }); });

// ── core ──
const fore = x => ({ to: [x + 0.25, 0.042, 0.16], palm: [0, -1, 0], dir: [1, 0, -0.1], pole: [-0.9, -0.9, 0.42] }), pl = plank(0.335, { fp: 78 }), low5 = { ...pl, arm: fore(pl.sx) };
add("b5", [low5, { ...low5, hip: [pl.hip[0], pl.hip[1] - 0.115], tor: 66, bend: -44, hd: 16, bad: true }], { yaw: 16, pitch: 5, line: 1 });
const lb = k => ({ ...low5, legs: [0, 1].map(i => { const l = k && i === (k > 0 ? 0 : 1) ? { to: [ball(0, 78)[0] - 0.01, 0.285, 0.07], pole: [0.2, -1, 0], fp: 84, toe: 24 } : pl.leg; return i ? mir(l) : l; }) }); // one foot is always on the floor
add("b5l", [lb(1), lb(0), lb(-1), lb(0)], { yaw: 26, lab: [0, 0, 1, 1], steps: [[0, 0, 1.5], [0, 1, 0.6], [1, 1, 0.3], [1, 2, 0.6], [2, 2, 1.5], [2, 3, 0.6], [3, 3, 0.3], [3, 0, 0.6]] });
const back = (o = {}) => ({ hip: [0, 0.14], tor: -90, hd: 8, ...o }), sideArm = { to: [-0.02, FL, 0.29], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-0.25, -0.05, 0.98] };
add("b2", both([back({ arm: { up: 90, out: 0, el: 2 }, leg: { up: 90, kn: 90, pf: 5 } }), back({ arms: [{ up: 168, out: 4, el: 4 }, { up: 90, out: 0, el: 2 }], legs: [{ up: 90, kn: 90, pf: 5 }, { up: 9, kn: 6, pf: 15 }] })]), { ...BOTH, yaw: 26, pitch: 12 });
const bic = s => { const p = pin(back({ bend: 54, tor: -64, twist: -46 * s, hd: 16, legs: s > 0 ? [{ up: 18, kn: 6, pf: 20 }, { up: 105, kn: 128, pf: 15, out: 10 }] : [{ up: 105, kn: 128, pf: 15, out: 10 }, { up: 18, kn: 6, pf: 20 }] }), "hip", [0, 0.14]), q = behind(p), z = solve(P(q)), n = s > 0 ? 0 : 1; q.arms[n] = { ...q.arms[n], pole: [...inTrunk(z, [0, 1, 2].map(i => z.kn[1 - n][i] - (z.sh[n][i] + z.wr[n][i]) / 2 + (i === 1 ? 0.06 : 0))), 1] }; return q; }; // the trunk turns and brings the elbow to the opposite knee
later("b4", () => { add("b4", [bic(1), bic(-1)], { yaw: 26, pitch: 12 }); });
const bdArm = floor(0.49, 0.18, { pole: [-1, 0, 0.1] }), bdA = once(() => [P({ ...quad(), arm: bdArm, leg: kneel }), P({ ...quad(), arms: [{ w: 1, up: 92, out: 1, el: 2, palm: [0, -0.35, -1], dir: [1, 0, 0] }, mir(bdArm)], leg: kneel })]); // the hand turns to "thumb up" on the way
const bd = k => ({ ...quad(), arms: [k ? mixArm(bdA()[0], bdA()[1], 0, k) : bdArm, mir(bdArm)], legs: [kneel, { w: 1, up: -91 * k, kn: 90 - 88 * k, pf: 72 - 52 * k }] });
later("birddog", () => { add("birddog", cyc(bd), { ...BOTH, n: 4, yaw: 26, back: 1 }); });
add("hollow", [back({ tor: -76, bend: 30, hd: 10, arm: { up: 158, out: 6, el: 4 }, leg: { w: 1, up: 107, kn: 2, pf: 45 } })], { yaw: 24 });
add("legraise", [172, 98].map(u => back({ arm: sideArm, leg: { w: 1, up: u, kn: 3, pf: 25, out: -3 } })), { yaw: 26 });
const rc = b => pin({ hip: [0, 0.125], tor: -90 - b / 2, bend: b, hd: 8, arm: sideArm }, "neck", [-0.56, 0.135]);
later("bw_reverse_crunch", () => { add("bw_reverse_crunch", [{ ...rc(0), leg: { up: 88, kn: 92, pf: 10 } }, { ...rc(46), leg: { up: 96, kn: 88, pf: 10 } }], { yaw: 26 }); });
later("bw_crunch", () => { add("bw_crunch", [0, 35].map(b => behind({ ...back({ tor: -90 + b / 2, bend: b, hd: 6 + b * 0.3 }), leg: flat(0.36, 0.13, { pole: [0.2, 1, 0.1] }) })), { yaw: 26 }); });
const mc = k => { const p = pu(null, { hz: 0.2 }), n = toes(0.70, 58, 0.11, 0, { pole: [1, 0.1, 0.25] }); return { ...p, hip: [p.hip[0] - 0.012, p.hip[1] + 0.03], tor: p.tor + 3.6, legs: k ? [p.leg, mir(n)] : [n, mir(p.leg)], bob: 0.085 }; };
later("bw_mountain_climber", () => { add("bw_mountain_climber", [mc(0), mc(1)], { yaw: 26, lift: 0.07 }); });
// the palms are pressed together in front of the chest, only the trunk turns
const rt = s => { const p = { hip: [0, 0.145], tor: -38, bend: 20, hd: 14, twist: 50 * s, leg: flat(0.60, 0.09, { pole: [0.1, 1, 0.05], fy: 3 }) }; return chestPt(p, [0.3419, 1.2576, 0.0207], { pal: [0.050, 0.051, -0.997], di: [0.938, 0.301, 0.043], pole: [-0.611, -0.613, 0.176], fg: [8, 9, 8], th: 0 }); };
later("bw_russian_twist", () => { add("bw_russian_twist", [0, 1, 0, -1].map(rt), { yaw: 38, pitch: 14, lab: [0, 1, 0, 1] }); });
// the free hand rests on the hip
const sp = (hy, tor, o, dx = 0.5) => { const p = { roll: 90, hip: [0, hy], tor, ...o }, s = solve(P({ arm: hang, ...p })), u = v => vecOn(s, v, "pelvis"); return { ...p, arms: [{ to: onBody(s, [0.035, 1.045, 0.178], "pelvis"), palm: u([0, -0.1, -1]), dir: u([0.8, -0.6, -0.1]), pole: u([-0.7, 0.05, 1]), fg: [12, 30] }, { to: [s.sh[1][0] + 0.19, 0.068, 0.20], palm: [0, -1, 0], dir: [0.8, 0, 0.6], pole: [-0.4, -1, -0.8] }] }; };
later("bw_side_plank", () => { add("bw_side_plank", [sp(0.362, 72, { legs: [{ up: 0, out: -3.6, kn: 0, pf: 0 }, { up: 0, out: -3.6, kn: 0, pf: 0 }] })], { yaw: 24, pitch: 15 }); });
later("bw_knee_side_plank", () => { add("bw_knee_side_plank", [sp(0.325, 64, { legs: [{ up: 4, out: -6.5, kn: 88, pf: 50 }, { up: 4, out: -6.5, kn: 88, pf: 40 }] })], { yaw: 24, pitch: 15 }); });
later("bw_copenhagen_plank", () => { add("bw_copenhagen_plank", [sp(0.46, 86, { legs: [{ to: [-0.82, 0.51, 0], pole: [0, 0, 1], pf: 0 }, { to: [-0.80, 0.30, 0.03], pole: [0, 0, 1], pf: 0 }] })], { yaw: 24, pitch: 15, things: chair(-1.12, -0.66, 0.45, 0.24) }); });
later("bw_short_lever_copenhagen_plank", () => { add("bw_short_lever_copenhagen_plank", [sp(0.465, 86, { legs: [{ up: 0, out: -3, kn: 88, pf: 30 }, { to: [-0.80, 0.19, -0.04], pole: [0, 0, 1], pf: 0 }] })], { yaw: 24, pitch: 15, things: chair(-0.66, -0.33, 0.45, 0.24), shiftZ: -0.12 }); });

// ── arms, shoulders, weights ──
const bnch = bench(-1.0, 0.14), lie = { hip: [0, 0.60], tor: -90, hd: 4, leg: flat(0.40, 0.25, { pole: [0.6, 1, 0.3], fy: 12 }) };
add("fw_dumbbell_bench_press", [{ ...lie, arm: grab([-0.48, 1.17, 0.17], [0, 1, 0], [1, 0, 0], [0.4, -0.2, 1]) }, { ...lie, arm: grab([-0.41, 0.80, 0.42], [0, 1, 0.05], [1, 0, 0], [0.45, -1, 0.7]) }], { yaw: 36, things: bnch, hold: "db" });
add("fw_lying_triceps_extension", [6, 100].map(e => ({ ...lie, arm: { up: 98, out: 2, el: e, grip: 1 } })), { yaw: 30, things: bnch, hold: "db" });
add("fw_dumbbell_shoulder_press", [{ ...UP, arm: grab([0.06, 1.60, 0.33], [0, 1, 0], [1, 0, 0], [0.25, -1, 0.5]) }, { ...UP, arm: grab([0.02, 2.05, 0.19], [0, 1, 0], [1, 0, 0], [0.3, -0.2, 1]) }], { hold: "db" });
add("fw_dumbbell_overhead_triceps_extension", [108, 8].map(e => ({ ...UP, arm: { up: 174, out: 6, el: e, grip: 1 } })), { yaw: 40, hold: "db" });
add("fw_dumbbell_lateral_raise", [10, 86].map(o => ({ hip: [-0.062, 0.872], tor: 13, hd: -9, leg: flat(0, 0.13, { fy: 10, pole: [1, 0, 0.2] }), arm: { up: 15, out: o, el: 30, grip: 1 } })), { yaw: 48, pitch: 16, hold: "db" });
// one knee and the same hand on the bench, the other foot on the floor next to it; the forearm hangs straight down all the way, the elbow goes back along the body to the hip
const oar = k => ({ hip: [0, 0.893], tor: 73, hd: -14, twist: 5 * k - 2, legs: [flat(-0.05, 0.17, { fy: 8 }), { w: 1, up: 24, kn: 114, pf: 60 }], arms: [{ up: 73 - 82 * k, out: 7, el: 4 + 80 * k, grip: 1, pr: 6 - 18 * k }, { to: [0.60, 0.485, -0.19], palm: [0, -1, 0], dir: [1, 0, -0.12], pole: [-1, 0, -0.25] }] });
add("fw_one_arm_dumbbell_row", [oar(0), oar(1)], { yaw: 24, things: bench(-0.40, 0.86, 0.45, 0.15), hold: "db", holdI: [0], shiftZ: -0.165, back: 1 });
add("fw_dumbbell_reverse_fly", [4, 86].map(o => hinge(1, { hip: [-0.19, 0.84], tor: 70, leg: flat(0, 0.115), arm: { up: 72, out: o, el: 30, grip: 1 } })), { yaw: 52, pitch: 18, hold: "db", back: 1 });
add("fw_band_pull_apart", [2, 78].map(o => ({ ...UP, arm: { up: 88, out: o, el: 5, rot: 70, grip: 1 } })), { yaw: 58, pitch: 16, tie: { k: "band", hands: 1 } });
add("fw_dumbbell_biceps_curl", [8, 134].map(e => ({ ...UP, arm: { up: e > 50 ? 8 : 2, out: 7, el: e, rot: -80, grip: 1 } })), { hold: "db" });
// walking on the spot: the floor moves back under him. A step like in reality: the heel lands, the foot rolls flat, the
// body goes over it, the heel comes up, the foot leaves from the toes and swings forward with a bent knee (60 % of the
// time on the floor, 40 % in the air); the hips are highest over the standing leg
const STRIDE = 1, STAND = 0.62, ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const stepLeg = (f, z) => {
  f = ((f % 1) + 1) % 1; const X = 0.27 - STRIDE * f, o = { pole: [1, 0, 0.06], fy: 5 }, heel = (x, fp) => [x - 0.055 + 0.055 * cs(fp) + 0.085 * sn(fp), 0.085 * cs(fp) - 0.055 * sn(fp), z];
  if (f <= STAND) { if (f < 0.1) { const fp = -17 * (1 - ss(f / 0.1)); return { ...o, to: heel(X, fp), fp, toe: 0 }; } const fp = 56 * Math.max(0, (f - 0.34) / (STAND - 0.34)) ** 1.7; return { ...o, to: ball(X + 0.117, fp, z), fp, toe: Math.min(48, fp) }; }
  const u = (f - STAND) / (1 - STAND), a = ball(0.27 - STRIDE * STAND + 0.117, 56, z), b = heel(0.27, -17), m = -0.5 * STRIDE * (1 - STAND), h = u * u * (3 - 2 * u), fp = 56 * (1 - ss(u / 0.6)) - 17 * ss((u - 0.5) / 0.45);
  return { ...o, to: [a[0] + (b[0] - a[0]) * h + m * (u ** 3 - 2 * u * u + u) + m * (u ** 3 - u * u), a[1] + (b[1] - a[1]) * h + 0.02 * Math.sin(Math.PI * u), z], fp, toe: 48 * (1 - ss(u / 0.35)) };
};
const walk = (free = 0) => t => { const f = t / 4, w = Math.cos(2 * Math.PI * f), g = { out: 9, el: 6, grip: 1 }; return { hip: [0, 0.882 + 0.016 * Math.cos(4 * Math.PI * (f - 0.31)), 0.013 * Math.cos(2 * Math.PI * (f - 0.31))], tor: 2.5, track: f * STRIDE, legs: [stepLeg(f, 0.085), mir(stepLeg(f + 0.5, 0.085))], arms: [{ ...g, up: 2 - 3 * w }, free ? { up: 7 + 17 * w, out: 11, el: 18 + 6 * w } : { ...g, up: 2 + 3 * w }] }; };
const GAIT = { n: 4, lab: [0, 0, 1, 1], pic: [0, 2], steps: [0, 1, 2, 3].map(i => [i, (i + 1) % 4, 0.29, "lin"]), track: STRIDE / 2 };
add("fw_farmer_s_carry", walk(), { ...GAIT, hold: "db" });
add("fw_suitcase_carry", walk(1), { ...GAIT, yaw: 52, hold: "db", holdI: [0] });

// ── stretches and warm-up ──
const hfp = i => { const f = flat(0.42, 0.1), k = { w: 1, up: -24, kn: 66, pf: 72 }, q = onHips({ hip: [0.0, 0.447], tor: -3, bend: -6, leg: f }, 0.03); return { ...q, legs: i ? [k, mir(f)] : [f, k] }; };
later("hf", () => { add("hf", [hfp(0)]); }); later("hf2", () => { add("hf2", [hfp(1)]); });
const cob = t => prone({ hip: [0, 0.12], tor: t, bend: -50, hd: -4 }), cobT = once(() => find(t => 0.49 - solve(P({ ...cob(t), arm: hang })).sh[0][1], 30, 80)); // the elbows stay a little soft
later("cobra", () => { add("cobra", [at(cob(cobT()), (s, g) => { const h = s.sh[g > 0 ? 0 : 1]; return mir2(floor(h[0] - 0.03, 0.2, { pole: [-1, 0.1, 0.22] }), g); })], { yaw: 30 }); });
later("child", () => { add("child", [at({ hip: [-0.33, 0.342], tor: 100, bend: 24, hd: 4, leg: { to: [-0.43, 0.10, 0.09], pole: [1, 0.06, 0.14], pf: 72 } }, (s, g) => { const h = s.sh[g > 0 ? 0 : 1]; return { to: [h[0] + Math.sqrt((ARM * 0.975) ** 2 - (h[1] - FL) ** 2), FL, h[2]], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-0.1, -0.1, g] }; })], { yaw: 28 }); });
// big circles at one even speed: up in front, over the head, down behind. The shoulder does not twist (nat); behind the body
// the arm goes out to the side, as far as a shoulder can, and the palm turns with it: to each other in front, forward over the head
const w1u = f => { const a = 2 * Math.PI * f, c = Math.sin(a), z = 0.40 - 0.35 * c + 0.17 * c * c; return [0.72 * c + 0.28 * c * c, -Math.cos(a), z]; };
add("w1", t => { const f = t / 4, c = Math.sin(2 * Math.PI * f); return { ...UP, tor: 1 - 1.5 * c, arm: { nat: w1u(f), el: 5 } }; }, { n: 4, yaw: 38, steps: [0, 1, 2, 3].map(i => [i, (i + 1) % 4, 0.6, "lin"]) });
const w2 = k => { const u = 94 - 132 * k, t = -10 + 25 * k; return at({ hip: [0, 0.918], tor: t, hd: -t * 0.5, legs: [{ w: 1, up: u, kn: 5 + 21 * k + 31 * Math.sin(Math.PI * k), pf: 0 }, mir(flat(0, 0.07))] }, (s, g) => (g > 0 ? { up: -34 + 74 * k, out: 16, el: 24 } : { to: [0.06, 1.31, -0.625], palm: [0, 0, -1], dir: [-0.42, 1, 0], pole: [-0.36, -1, 0] })); };
later("w2", () => { add("w2", w2, { n: 2, things: wallZ(-0.68), yaw: 28, steps: [[0, 1, 0.85], [1, 0, 0.85]] }); });
// World's greatest stretch: from a plank one foot steps flat next to the hand (outside), the hips sink; the hand on that side
// comes off the floor past the chest, elbow first, and opens to the ceiling with the chest and the eyes following; all the way
// back, then the other side. The leg and the arm move in their joints, so nothing twists and the foot travels in one arc.
const ez = x => x * x * (3 - 2 * x), wP = once(() => P(pu(null, { hz: 0.2 }))), wX = once(() => wP().arms[0].to[0]), w3h = once(() => floor(wX(), 0.2, { pole: [-1, 0.1, 0.35] }));
const wBase = once(() => ({ ...wP(), hip: [...wP().hip, 0], bend: 0, twist: 0, hy: 0, arms: [w3h(), mir(w3h())] }));
const wL0 = k => P({ hip: [wX() - 0.50, 0.435, 0.02], tor: 65, bend: 42, hd: -14 + 8 * k, hy: 62 * k, twist: 50 * k, legs: [{ to: [wX() + 0.055, A0, 0.36], pole: [0.35, 0.95, 0.22], fp: 0, toe: 0, fy: 8 }, mir(toes(0, 66, 0.09, 0, { pole: [0.2, -1, 0] }))], arms: [w3h(), mir(w3h())] }), wLunge = wL0(0);
// only the chest and the arm move: the hips and both legs stay where they are (Michael, Dec 24), the trunk comes up as much as the straight arm on the floor needs
const wHand = wLunge.arms[1].to, wArm = once(() => dist(solve(wLunge).sh[1], wHand)), wL = k => { const p = wL0(k); if (k <= 0) return p; p.tor = find(t => dist(solve({ ...p, tor: 90 - t }).sh[1], wHand) - wArm(), 10, 60); p.tor = 90 - p.tor; return p; };
const wA0 = once(() => dist(solve(wBase()).sh[1], wBase().arms[1].to)), wR = once(() => [wBase(), wLunge].map(p => dist(solve(p).hi[1], p.legs[1].to))), wsh = p => solve(p).sh.reduce((a, b) => a.map((v, i) => (v + b[i]) / 2)), wS = once(() => [wsh(wBase()), wsh(wLunge)]);
// q = the step; the middle of the shoulders goes in a straight line, so both hands stay on the floor; the hips rise to make room
const wVia = once(() => P({ ...wBase(), legs: two({ up: 90, out: 80, kn: 110, pf: 20 }) })), wFoot = curve([0, 74], [0.3, 78], [0.55, 64], [0.82, 6], [1, 0]), wUp = curve([0.02, 0], [0.2, 0.035], [0.45, 0.09], [0.64, 0.150], [0.82, 0.165], [1, 0, -0.35]);
const wStep = q => { if (q <= 0) return wBase(); if (q >= 1) return wLunge; const p = mixPose3(wBase(), wLunge, q), u = Math.sin(Math.PI * q) ** 2; p.tor += 7 * u; p.bend += 26 * Math.sin(Math.PI * q ** 1.7) ** 2; const s = wsh(p), d = [0, 1, 2].map(i => wS()[0][i] + (wS()[1][i] - wS()[0][i]) * q - s[i]); p.hip = p.hip.map((v, i) => v + d[i]); p.legs = [mixLeg(wBase(), wLunge, 0, q, 70, wVia()), p.legs[1]];
  // the leg behind stays straight on its toes: the hips go up and down on a circle around that foot, the trunk leans as much as the straight arms need
  { const a = p.legs[1].to, R = wR()[0] + (wR()[1] - wR()[0]) * q, A = wA0() + (wArm() - wA0()) * q; for (let n = 0; n < 3; n++) { const h = solve(p).hi[1], m = R / dist(h, a) - 1; p.hip = p.hip.map((v, i) => v + (h[i] - a[i]) * m); const t = p.tor; p.tor = t + 25 - find(x => dist(solve({ ...p, tor: t + 25 - x }).sh[1], p.arms[1].to) - A, 0, 50); } }
  const f = solve(p), an = f.an[0], y0 = ball(0.105, wFoot(q), 0)[1], y1 = an[1] + wUp(q) - y0, to = [an[0], y0 + (y1 + Math.hypot(y1, 0.08 * q * (1 - q))) / 2, an[2]]; p.legs[0] = { to, exact: 1, pole: f.kf[0], fp: wFoot(q), toe: 74 * (1 - es((q - 0.38) / 0.34)), fy: 8 * q }; return p; };
const wOpen = (k, from = wLunge) => { const p = wL(k); if (k <= 0) return p; const h = solve(p).sh[0], up = P({ ...p, arms: [{ to: [h[0] - 0.02, h[1] + 0.60, h[2] + 0.03], dir: [0, 1, 0], palm: [-0.35, 0, 0.94], pole: [-1, 0, -0.3] }, p.arms[1]] }); if (k >= 1) return up;
  // the knee stands next to the shoulder, so the hand cannot go straight to the side: it comes up past the face with a bent elbow, over the knee, and then opens; W = two ways the arm is bent on the way (from the chest), found by measuring
  const W = W3, c = k ** W[12], v = o => P({ ...p, arms: [{ up: W[o], out: W[o + 1], tw: W[o + 2], el: W[o + 3], rot: W[o + 4], fl: W[o + 5], fg: [18, 34] }, p.arms[1]] }); return { ...up, arms: [mixWay([{ ...p, arms: [from.arms[0], p.arms[1]] }, v(0), v(6), up], 0, c), p.arms[1]] }; };
const W3 = [144, 25, -20, 41, 26, 8, 175, 30, -115, 78, 39, -34, 0.8];
// one movement flows into the next without a stop, but the hand is on the floor before the foot goes back (Michael, Dec 24)
const wBoth = (q, k) => { if (k <= 0) return wStep(q); if (q >= 1) return wOpen(k); const s = wStep(q), o = wOpen(k, s), n = {}; for (const c of ["tor", "bend", "hd", "hy", "twist"]) n[c] = (o[c] || 0) + (s[c] || 0) - (wLunge[c] || 0); return { ...o, ...n, hip: o.hip.map((v, i) => v + s.hip[i] - wLunge.hip[i]), legs: s.legs }; };
const wSoft = x => { x = Math.max(0, Math.min(1, x)); return (es(x) + x * x * (3 - 2 * x)) / 2; }, wK = curve([1.2, 0], [2.7, 0.97], [3.1, 1], [3.5, 0.97], [4.75, 0]);
const w3H = 6.1, w3s = t => wBoth(t < 3 ? wSoft((t - 0.05) / 1.35) : 1 - wSoft((t - 4.70) / 1.35), t <= 1.2 || t >= 4.75 ? 0 : wK(t));
later("w3", () => { const [f, o] = beat([0, 1.3, 3.1, 4.7, w3H, w3H + 1.3, w3H + 3.1, w3H + 4.7, 2 * w3H], t => (t < w3H ? w3s(t) : mirPose(w3s(t - w3H)))); add("w3", f, { ...o, yaw: 42, lab: [0, 0, 1, 0, 0, 0, 1, 0], pic: [1, 2] }); });
// inchworm: fold down with soft knees, walk the hands out to a plank, walk them back, stand up. The body goes out evenly (it used to
// stop at every step of the hands, Michael, Dec 25: "choppy"), the hands take turns: one lies on the floor while the other one travels
const w4M0 = 0.30, w4p = once(() => pu(null, { fp: 66, x: 0.105 })), w4M1 = once(() => w4p().sx - 0.005), w4N = 8;
// the body moves evenly, with a soft start and a soft end (u = steps of the hands so far). A hand stands where the body is in the middle of its stand,
// so it is half a step in front of the shoulders when it lands and half a step behind them when it leaves; the first and the last one stand still at the ends
const w4K = u => { let x = Math.max(0, Math.min(1, u / w4N)); const r = 0.17, v = 1 / (1 - r), up = q => v * (q ** 3 / r ** 2 - q ** 4 / (2 * r ** 3)); return x < r ? up(x) : x > 1 - r ? 1 - up(1 - x) : v * (x - r / 2); };
const w4X = (u, i) => { const pl = n => w4M0 + (w4M1() - w4M0) * (n <= 0 ? 0 : n >= w4N - 1 ? 1 : w4K(n + 0.5)), n = Math.max(0, Math.min(w4N - 1, Math.floor(u))), f = Math.min(1, Math.max(0, u - n)), on = (n + i) % 2 === 0, h = on ? Math.sin(Math.PI * f) ** 2 : 0; return { x: on ? pl(n - 1) + (pl(n + 1) - pl(n - 1)) * es(f) : pl(n), y: h * 0.036, a: h * 9 }; };
// hands around mx: the arms stand upright, the legs are (nearly) straight, the hips are where both meet
const w4B = (mx, k) => { const sy = FL + 0.526 + 0.085 * (1 - k), r = 0.482 - 0.02 * (1 - k), l = L * (0.975 + 0.024 * k); let fp = 0, a, hip; for (let n = 0; n < 6; n++) { a = ball(0.105, fp, 0.1); const dx = mx - a[0], dy = sy - a[1], d = Math.min(l + r - 0.0005, Math.hypot(dx, dy)), c = (l * l - r * r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l * l - c * c)); hip = [a[0] + (dx * c - dy * h) / d, a[1] + (dy * c + dx * h) / d]; const lean_ = (Math.atan2(hip[0] - a[0], hip[1] - a[1]) * 180) / Math.PI; fp = Math.max(0, Math.min(70, (lean_ - 12) * 1.12)); } return { hip, fp, tor: (Math.atan2(mx - hip[0], sy - hip[1]) * 180) / Math.PI }; };
const w4bd = 44, w4Y = k => FL + 0.552 - 0.015 * (1 - (2 * k - 1) ** 4);
// the hands walk: k = 0 folded, 1 = plank. The shoulders travel along one smooth line: their height never depends on the hand that steps (it did, and
// the elbows snapped straight at every step), the weight goes over to the hand that stands, the other one is lifted from the wrist, fingers last
const w4out = t => { const u = t * w4N, k = w4K(u), bd = w4bd, h = [w4X(u, 0), w4X(u, 1)], mx = w4M0 + (w4M1() - w4M0) * k, b = w4B(mx, k), sway = -0.024 * Math.sin(Math.PI * u) * Math.min(1, 4 * k * (1 - k) * 1.6), arms = h.map((q, i) => ({ to: [q.x, FL + q.y, i ? -0.2 : 0.2], palm: [-sn(q.a), -cs(q.a), 0], dir: [cs(q.a), -sn(q.a), 0], pole: [-1, 0, i ? -0.5 : 0.5] })), mk = tor => ({ hip: [...b.hip, sway * 0.7], tor, bend: bd * (1 - k) ** 1.5, side: 0, hd: 12 - 20 * k, leg: toes(0.105, b.fp, 0.1, 0, { pole: [1, -0.2 * k, 0.05] }), arms });
  return mk(find(q => (s => w4Y(k) - (s.sh[0][1] + s.sh[1][1]) / 2)(solve(P(mk(q)))), b.tor - 50, b.tor + 12)); };
const w4F = once(() => ({ ...w4B(w4M0, 0), tor: w4out(0).tor }));
const w4 = t => { if (t > 2) t = 4 - t; const F0 = w4F(), bd = w4bd, on = (k, a, b) => ez(Math.max(0, Math.min(1, (k - a) / (b - a))));
  // first the head, then the back bone by bone, then the hips, last the hands on the floor (and up again the other way round)
  if (t <= 1) { const hip = on(t, 0.26, 0.92), b = bd * on(t, 0.10, 0.66), t0 = F0.tor - bd / 2, p = { hip: [F0.hip[0] * hip, 0.916 + (F0.hip[1] - 0.916) * hip], tor: 1 + (t0 - 1) * hip + b / 2, bend: b, hd: 34 * on(t, 0, 0.26) - 22 * on(t, 0.6, 1), leg: toes(0.105, 0, 0.1, 0, { pole: [1, 0, 0.05] }) }, q = on(t, 0.56, 0.96), r = on(t, 0.06, 0.56), s = solve(P({ ...p, arm: hang }));
    const down = P({ ...p, arms: [1, -1].map(g => { const h = s.sh[g > 0 ? 0 : 1]; return { to: [h[0] + 0.03, h[1] - 0.52, h[2] + 0.035 * g * (1 - r)], pole: [-1, 0, 0.5 * g], palm: [-sn(85 * r), 0, -cs(85 * r) * g], dir: [0.08, -1, 0] }; }) }), land = P({ ...p, arms: [1, -1].map(g => ({ to: [w4M0, FL, 0.2 * g], pole: [-1, 0, 0.5 * g], palm: [0, -1, 0], dir: [1, 0, 0] })) });
    return { ...down, arms: q >= 1 ? land.arms : q > 0 ? [0, 1].map(h => mixArm(down, land, h, q)) : down.arms }; }
  return w4out(t - 1); };
later("w4", () => { add("w4", t => ({ ...w4(t), fold: 0 }), { n: 4, yaw: 30, steps: [[0, 0, 0.3], [0, 1, 2.6, "lin"], [1, 2, 4.8, "lin"], [2, 2, 0.6], [2, 3, 4.8, "lin"], [3, 0, 2.6, "lin"]] }); });
// ── right and wrong (2.0.0, round 8) ── the most common mistake of an exercise next to the right pose: WRONG_OF = {exercise: kind of mistake}; the poses are
// FIGS3[id + "_x"] = [right, wrong], not in its list of keys, so nothing that goes through all the figures takes them for exercises.
const wrong = (id, f) => { const g = once(() => { const [a, b, o] = f(); return oneKind({ yaw: C.front, pitch: 6, ...o, poses: [P(a), P({ ...b, bad: true })] }); }); Object.defineProperty(FIGS3, id + "_x", { configurable: true, enumerable: false, get: g }); };
// the hips go down by d: the feet and the hands stay where they are, the back bends. The leg stays straight (hip on a circle around the ankle)
const sagged = (p, a, d, o) => { const l = Math.hypot(p.hip[0] - a[0], p.hip[1] - a[1]), y = p.hip[1] - d; return { ...p, ...o, hip: [a[0] + Math.sign(p.hip[0] - a[0]) * Math.sqrt(l * l - (y - a[1]) ** 2), y] }; };
const sagPu = (p, d, tor, o = {}) => sagged(p, p.leg.to, d, { tor: p.tor + tor, bend: -42, hd: 14, ...o });
wrong("k1", () => { const a = pu(0.36); return [a, sagPu(a, 0.13, -9), { yaw: 18 }]; });
wrong("k3", () => { const a = pu(0.38, dia, diaH); return [a, sagPu(a, 0.13, -9), { yaw: 18 }]; });
wrong("kKnee", () => { const g = y => ({ ...knees(y), arm: floor(knees(TOP).sx, 0.25, { pole: [-1, 0.15, 0.95] }) }), a = g(0.38), y = a.hip[1] - 0.10, th = asn((y - 0.055) / TH); return [a, { ...a, hip: [TH * cs(th), y], tor: a.tor - 9, bend: -40, hd: 14, leg: { w: 1, up: -(90 - th), kn: 62, pf: 38 } }, { yaw: 18 }]; });
wrong("kIncl", () => { const a = inc(0.86); return [a, sagPu(a, 0.14, -10), { yaw: 22, things: bench(1.13, 1.75, 0.45, 0.36) }]; });
const BX = -ball(0, 0, 0.1)[0];
const squatX = (x, y, tor) => () => { const g = (px, py, t, leg) => clasp({ hip: [px, py], tor: t, hd: -t * 0.45, leg }); return [g(-0.30, 0.44, 38, flat(0, 0.145, { fy: 16, pole: [1, 0, 0.34] })), g(x, y, tor, toes(BX, 34, 0.145, 0, { fy: 16, pole: [1, 0, 0.34] })), { yaw: 14, fit: [[0.05, 1.5, 0]] }]; };
["n1", "n1q", "bw_bodyweight_squat"].forEach(i => wrong(i, squatX(-0.13, 0.46, 30)));
wrong("row2", () => { const a = tr(20, [0.25, 1.04, 0.12], [-0.6, -0.8, 0.2], -0.25), b = { ...a, hip: [a.hip[0] - 0.16, a.hip[1] - 0.09], tor: a.tor + 34, bend: 20, hd: 0 }; return [a, b, { yaw: 12, pitch: 8, things: doorE, tie: { k: "towel", to: DH, pair: 1 } }]; });
wrong("bw_inverted_row_table", () => { const a = inv(0.45); return [a, sagged(a, a.leg.to, 0.15, { tor: a.tor + 10, bend: 26, hd: 16 }), { yaw: 24, pitch: 5, things: table(-0.185, 0.66, 0.79, 0.64) }]; });
// the phone on the floor under the face (the window of "the phone counts")
Object.defineProperty(FIGS3, "k1_nose", { configurable: true, enumerable: false, get: once(() => { const d = pu(0.205), x = solve(P(d)).head[0] + 0.02; return oneKind({ yaw: 32, pitch: 12, poses: [P(pu(null)), P(d)], gear: () => [["box", [x, 0.006, 0], [0.165, 0.011, 0.078], "rubber", 0, 0.01], ["box", [x, 0.0125, 0], [0.15, 0.002, 0.068], "shoe", 0, 0.006]] }); }) });
export const WRONG_OF = { k1: "sag", k3: "sag", kKnee: "sag", kIncl: "sag", n1: "heel", n1q: "heel", bw_bodyweight_squat: "heel", row2: "sag", bw_inverted_row_table: "sag" };
// what the poses on machines (gym3d.js) are made of
export { add, later, crossed, P, mir, two, find, dist, flat, toes, hang, at, vecOn, onHips, chestPt, curve, A0, L, ARM, cs, sn, asn };
export default FIGS3;
