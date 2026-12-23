// The 3D poses of every exercise figure (1.11.0), same ids and order as FIGS (App.jsx) and figs2.js: the labels, the
// tempo and the 2D figures (phones without WebGL) stay in step. Metres; x = the person's front, y = up, z = the person's
// right (towards the viewer). Limbs: index 0 = right (near), 1 = left. `to` = where the wrist/ankle is, `pole` = where the
// elbow/knee points; or angles for a free limb (see fig3d.js solve). Look at tests/contact sheet after every change.
import { solve, ball, onBody, mixPose3, LEN } from "./fig3d.js";
const { TH, SH } = LEN, L = TH + SH, FL = 0.035, A0 = 0.085; // wrist height of a flat hand, ankle height of a flat foot
const cs = d => Math.cos((d * Math.PI) / 180), sn = d => Math.sin((d * Math.PI) / 180), asn = x => (Math.asin(x) * 180) / Math.PI;
const mir = l => { const o = { ...l }; for (const k of ["to", "pole", "palm", "dir", "fw"]) if (o[k]) o[k] = [o[k][0], o[k][1], -o[k][2], ...o[k].slice(3)]; return o; };
const P = ({ arm, leg, ...p }) => ({ ...p, arms: p.arms || [arm, mir(arm)], legs: p.legs || [leg, mir(leg)] });
const two = l => [l, mir(l)], mir2 = (l, g) => (g > 0 ? l : mir(l));
// the same pose with left and right swapped; both(): one side, then the other
const mirPose = q => { const p = P(q), o = { ...p, arms: [mir(p.arms[1]), mir(p.arms[0])], legs: [mir(p.legs[1]), mir(p.legs[0])] }; for (const k of ["twist", "side", "hy", "yaw"]) if (p[k]) o[k] = -p[k]; if (p.hip.length > 2) o.hip = [p.hip[0], p.hip[1], -p.hip[2]]; return o; };
const BOTH = { alt: 1, lab: [0, 1, 0, 1] }, both = l => [...l, ...l.map(mirPose)];
// the value x between lo and hi for which f(x) = 0 (f grows): a locked elbow, a hand that just reaches
const find = (f, lo, hi) => { for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), ARM = (LEN.UA + LEN.FA) * 0.9985;
// ── hands and feet ──
const floor = (x, z = 0.2, o = {}) => ({ to: [x, FL, z], palm: [0, -1, 0], dir: [1, 0, 0.12], pole: [-1, 0.1, 0.5], ...o }); // palm on the floor
const flat = (x = 0, z = 0.105, o = {}) => ({ to: [x, A0, z], pole: [1, 0, 0.16], fp: 0, fy: 7, ...o }); // foot flat on the floor
const toes = (x, fp, z = 0.095, y = 0, o = {}) => ({ to: ball(x, fp, z, y), pole: [1, -0.4, 0.05], fp, toe: Math.min(76, fp), ...o }); // on the ball of the foot
const grab = (pt, dir, palm, pole, o = {}) => { const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, d = n(dir), q = n(palm); return { to: pt.map((v, i) => v - d[i] * 0.088 - q[i] * 0.03), dir, palm, pole, grip: 1, ...o }; }; // holds a bar at pt
const hang = { up: 3, out: 13, el: 12 }, fwd = { w: 1, up: 88, out: 2, el: 4 };
const at = (p, f) => { let s = solve(P({ arm: hang, ...p })), arms; for (let n = 0; n < 3; n++) { arms = [1, -1].map(g => f(s, g)); s = solve(P({ ...p, arms })); } return { ...p, arm: undefined, arms }; }; // arms placed from the trunk
const vecOn = (s, v, b) => { const o = onBody(s, [0, 0, 0], b); return onBody(s, v, b).map((x, i) => x - o[i]); }; // a direction on the trunk
const onHips = p => at(p, (s, g) => ({ to: onBody(s, [-0.05, 1.052, 0.150 * g], "pelvis"), palm: vecOn(s, [0.2, -0.15, -g], "pelvis"), dir: vecOn(s, [1, -0.42, 0.13 * g], "pelvis"), pole: [-0.55, 0.05, g], fg: [14, 34] }));
const inTrunk = (s, v) => [0, 3, 6].map(c => s.Rc[c] * v[0] + s.Rc[c + 1] * v[1] + s.Rc[c + 2] * v[2]); // a direction of the room as the chest sees it
const atHead = p => at(p, (s, g) => ({ to: onBody(s, [-0.055, 1.665, 0.135 * g], "head"), palm: vecOn(s, [0.6, 0, -0.9 * g], "head"), dir: vecOn(s, [-0.8, 0.3, -0.6 * g], "head"), pole: [0.1, 0.35, g, 1] }));
const chestPt = (p, pt, { pal, di, pole, ...o }) => at(p, (s, g) => ({ to: onBody(s, [pt[0], pt[1], pt[2] * g]), palm: vecOn(s, [pal[0], pal[1], pal[2] * g]), dir: vecOn(s, [di[0], di[1], di[2] * g]), pole: [pole[0], pole[1], pole[2] * g, 1], ...o }));
const crossed = p => chestPt(p, [0.135, 1.30, -0.02], { pal: [-1, 0, -0.15], di: [0.05, 0.55, -1], pole: [0.35, -0.6, 1] });
const goblet = p => chestPt(p, [0.235, 1.245, 0.055], { pal: [0.1, 0.25, -1], di: [0.35, 1, 0], pole: [-0.1, -1, 0.25] });
const clasp = p => chestPt(p, [0.215, 1.23, 0.06], { pal: [0, 0, -1], di: [0.5, 1, -0.15], pole: [-0.2, -1, 0.6] });
// ── body lines ──
// a straight body on the toes at x = 0: sy = height of the shoulders, y = height the toes stand on
const plank = (sy, o = {}) => { const { fp = 74, y = 0, x = 0, z = 0.07 } = o, a = ball(x, fp, z, y), th = asn((sy - a[1]) / (L + LEN.sh)); return { hip: [a[0] + L * cs(th) - 0.004, a[1] + L * sn(th)], tor: 90 - th, hd: -8, leg: toes(x, fp, z, y, { pole: [0.2, -1, 0.05] }), sx: a[0] + (L + LEN.sh) * cs(th), sy }; };
// from the feet: the whole straight body leans by a degrees (0 = upright, + = forward)
const lean = (a, o = {}) => ({ hip: [sn(a) * L + (o.x || 0), A0 + (o.y || 0) + cs(a) * L - 0.001], tor: a, leg: flat(o.x || 0, o.z || 0.105, { pole: [1, 0, 0.1] }) });
const UP = { hip: [0.004, 0.918], tor: 1, leg: flat() };
const knees = (sy, x = 0) => { const th = asn((sy - 0.055) / (TH + LEN.sh)); return { hip: [x + TH * cs(th), 0.055 + TH * sn(th)], tor: 90 - th, hd: -8, leg: { w: 1, up: -(90 - th), kn: 62, pf: 38 }, sx: x + (TH + LEN.sh) * cs(th) }; };
// on the back with the shoulders on the floor, the hips raised by a degrees (head to the left)
const sup = (a, o = {}) => ({ hip: [-0.5 + 0.5 * cs(a), 0.137 + 0.5 * sn(a)], tor: -90 - a, hd: a * 0.9 + 6, arm: { to: [-0.02, FL, 0.33], palm: [0, -1, 0], dir: [1, 0, 0.1], pole: [-0.2, 0.5, 1] }, ...o });
const quad = { hip: [0, 0.485], tor: find(t => LEN.UA + LEN.FA + FL - 0.002 - solve(P({ hip: [0, 0.485], tor: t, arm: { w: 1, up: 2, out: 0, el: 1 }, leg: flat() })).sh[0][1], 60, 95), hd: -10 }, kneel = { w: 1, up: 0, kn: 90, pf: 72 };
// keeps a joint in its place when the back curls
const pin = (p, j, pt) => { const s = solve(P({ arm: hang, leg: flat(), ...p })), d = s[j]; return { ...p, hip: [p.hip[0] + pt[0] - d[0], p.hip[1] + pt[1] - d[1]] }; };
const TOP = 0.525; // the shoulders above straight arms with the palms on the floor
// ── things ── [kind, …numbers, colour name]
const chair = (x0, x1, y = 0.45, z = 0.23, back = 0) => { const q = [["box", [(x0 + x1) / 2, y - 0.025, 0], [x1 - x0, 0.05, z * 2], "wood"]]; for (const x of [x0 + 0.03, x1 - 0.03]) for (const s of [z - 0.03, 0.03 - z]) q.push(["bar", [x, 0, s], [x, y - 0.05, s], 0.018, "wood2"]); if (back) { const x = back < 0 ? x0 + 0.02 : x1 - 0.02; q.push(["box", [x, y + 0.36, 0], [0.03, 0.2, z * 2], "wood"], ...[1, -1].map(s => ["bar", [x, y, s * (z - 0.03)], [x, y + 0.4, s * (z - 0.03)], 0.016, "wood2"])); } return q; };
const table = (x0, x1, y, z = 0.42) => [["box", [(x0 + x1) / 2, y - 0.02, 0], [x1 - x0, 0.04, z * 2], "wood"], ...[1, -1].map(s => ["bar", [x1 - 0.05, 0, s * (z - 0.05)], [x1 - 0.05, y - 0.04, s * (z - 0.05)], 0.022, "wood2"]), ...[1, -1].map(s => ["bar", [x0 + 0.05, 0, s * (z - 0.05)], [x0 + 0.05, y - 0.04, s * (z - 0.05)], 0.022, "wood2"])];
const bench = (x0, x1, y = 0.45, z = 0.15) => [["box", [(x0 + x1) / 2, y - 0.04, 0], [x1 - x0, 0.08, z * 2], "pad"], ...[x0 + 0.12, x1 - 0.12].flatMap(x => [["bar", [x, 0.02, 0], [x, y - 0.08, 0], 0.022, "wood2"], ["bar", [x, 0.02, -z], [x, 0.02, z], 0.02, "wood2"]])];
const box = (x0, x1, y, z = 0.3) => [["box", [(x0 + x1) / 2, y / 2, 0], [x1 - x0, y, z * 2], "wood"]];
const couch = (x0, x1, y = 0.42) => [["box", [(x0 + x1) / 2, y / 2 - 0.05, 0], [x1 - x0, y - 0.1, 1.1], "pad2"], ["box", [(x0 + x1) / 2 + 0.01, y - 0.05, 0], [x1 - x0, 0.1, 1.12], "pad"]];
const wall = (x, z = 0.55, h = 2) => [["box", [x, h / 2, 0], [0.05, h, z * 2], "wall"]];
const wallZ = (z, w = 0.55, h = 1.9) => [["box", [0, h / 2, z], [w * 2, h, 0.05], "wall"]];
const pbar = (y, x = 0.05, z = 0.62) => [["bar", [x, y, -z], [x, y, z], 0.017, "metal"], ...[z, -z].map(s => ["bar", [x, 0, s], [x, y + 0.03, s], 0.022, "wood2"])];
const jamb = [["box", [0.2, 1.03, 0.26], [0.1, 2.06, 0.09], "wall"], ["box", [0.2, 1.03, -0.66], [0.1, 2.06, 0.09], "wall"], ["box", [0.2, 2.1, -0.2], [0.1, 0.09, 1.01], "wall"]];
const door = [["box", [0.60, 1.0, 0.0], [0.045, 2.0, 0.84], "wall"], ["ball", [0.545, 1.0, 0.07], 0.032, "metal"]];

const C = { front: 35, side: 14, back: -32 };
export const FIGS3 = {}, add = (id, poses, o = {}) => { FIGS3[id] = { yaw: C.front, pitch: 9, ...o, poses: poses.map ? poses.map(P) : k => P(poses(k)) }; };

// ── push ──
const pu = (sy, o = {}, h = {}) => { if (sy === null) sy = find(y => { const p = P(pu(y, o, h)), q = solve(p); return dist(q.sh[0], p.arms[0].to) - ARM * 0.996; }, 0.40, 0.70); const top = plank(TOP, o), p = plank(sy, o); return { ...p, arm: floor((o.hx ?? 0) + top.sx, o.hz ?? 0.25, { pole: [-1, 0.15, 0.95], ...h }) }; };
const dia = { hz: 0.124, hx: -0.15 }, diaH = { dir: [0.795, 0, -0.606], pole: [-1, 0.1, 0.42] }, lens = { r: 0.125, at: [0.085, 0] }; // thumbs and index fingers touch; a second picture from above shows it
add("k1", [pu(null), pu(0.215)]);
add("k3", [pu(null, dia, diaH), pu(0.225, dia, diaH)], { lens });
add("kKnee", [find(y => { const a = floor(knees(TOP).sx, 0.25, { pole: [-1, 0.15, 0.95] }); return dist(solve(P({ ...knees(y), arm: a })).sh[0], a.to) - ARM * 0.996; }, 0.4, 0.7), 0.215].map(y => ({ ...knees(y), arm: floor(knees(TOP).sx, 0.25, { pole: [-1, 0.15, 0.95] }) })));
const inc = sy => { const p = plank(sy, { fp: 48 }); return { ...p, arm: { to: [1.215, 0.485, 0.24], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0.1, 0.9] } }; };
const lock = (mk, lo, hi, m = 0.996) => mk(find(v => { const p = P(mk(v)); return (dist(solve(p).sh[0], p.arms[0].to) - ARM * m) * Math.sign(hi - lo); }, Math.min(lo, hi), Math.max(lo, hi))); // the value for which the right arm is straight
add("kIncl", [lock(inc, 0.85, 1.12), inc(0.68)], { yaw: 30, things: bench(1.13, 1.75, 0.45, 0.36) });
const dec = (sy, o, h) => pu(sy, { y: 0.45, ...o }, h), decC = chair(-0.36, 0.08);
add("bw_decline_push_up", [dec(null), dec(0.215)], { things: decC });
add("k3e", [dec(null, dia, diaH), dec(0.23, dia, diaH)], { things: decC, lens });
const pike = (la, ta, fp, y, hx, o = {}) => { const a = ball(0, fp, 0.08, y), hip = [a[0] + L * cs(la), a[1] + L * sn(la)]; return { hip, tor: 90 + ta, hd: o.hd ?? 0, leg: toes(0, fp, 0.08, y, { pole: [1, -0.3, 0] }), arm: floor(hx, 0.22, { pole: o.pole || [-1, 0.1, 0.55] }) }; };
const pk = (mk, hx) => { const la = find(a => dist(solve(P(mk(a))).sh[0], [hx, FL, 0.22]) - ARM * 0.997, 20, 75); return mk(la); }; // at the top the arms are straight
add("r1", [pk(a => pike(a, 49, 48, 0, 1.0, { hd: 10 }), 1.0), pike(46, 50, 54, 0, 1.0, { hd: -14 })], { yaw: 24 });
add("r1e", [pk(a => pike(a, 80, 50, 0.45, 0.80, { hd: 6 }), 0.80), pike(14, 66, 62, 0.45, 0.80, { hd: -14 })], { yaw: 24, things: decC });
const wp = a => ({ ...lean(a), hd: -4 - (a > 25 ? 10 : 0), leg: toes(0.105, a > 25 ? 22 : 8), arm: { to: [0.955, 1.21, 0.24], palm: [1, 0, 0], dir: [0, 1, 0], pole: [-0.7, -1, 0.8] } });
const wq = v => { const p = wp(v), a = p.leg.to, t = p.tor; return { ...p, hip: [a[0] + L * sn(t), a[1] + L * cs(t)] }; };
add("bw_wall_push_up", [lock(wq, 30, 5), wq(35)], { yaw: -34, things: wall(1.015) });
const arch = k => { const top = plank(0.455, { z: 0.14 }), p = plank(0.455 - 0.23 * k, { z: 0.14 }), y = 9 * k, h = { dir: [0.6, 0, 0.8], pole: [-1, 0.5, 0.8] }; return { ...p, hip: [p.hip[0] * cs(y), p.hip[1], p.hip[0] * sn(y)], yaw: y, arms: [floor(top.sx, 0.48, h), mir(floor(top.sx, 0.48, { ...h, pole: [-0.6, 0.4, 0.3] }))] }; };
const cyc = f => t => { t = ((t % 4) + 4) % 4; return t <= 2 ? f(t <= 1 ? t : 2 - t) : mirPose(f(t <= 3 ? t - 2 : 4 - t)); }; // one side, back, the other side, back
add("bw_archer_push_up", cyc(arch), { ...BOTH, n: 4, yaw: 52, pitch: 20 });
// the elbows stay locked: only the shoulder blades let the chest sink and push it away again
const scap = (pr, bend) => { const h = { pr, pole: [-1, 0, 0.1] }, X = pu(TOP).arm.to[0], mk = sy => ({ ...plank(sy), bend, arm: { ...pu(TOP).arm, to: [X, FL, 0.21], ...h } }), sy = find(y => { const s = solve(P(mk(y))); return dist(s.sh[0], [X, FL, 0.21]) - ARM; }, 0.36, 0.80); return mk(sy); };
add("bw_scapular_push_up", [scap(-24, -6), scap(20, 14)], { yaw: 20, pitch: 6 });
const tap = k => { const p = { ...pu(null, { hz: 0.17, z: 0.17 }) }, a = p.arm; return { ...p, twist: k * 4, arms: [k ? { to: [p.sx - 0.01, 0.375, -0.055], palm: [0.1, 1, 0.1], dir: [0.12, 0.3, -1], pole: [-0.3, -1, 0.55] } : a, mir(a)] }; };
const tapM = { to: [pu(null, { hz: 0.17, z: 0.17 }).sx + 0.02, 0.20, 0.09], palm: [-0.75, 0.35, -0.55], dir: [0.25, -0.65, -0.7], pole: [-0.8, -0.45, 0.8] };
add("bw_plank_shoulder_tap", both([tap(0), tap(1)]), { ...BOTH, yaw: 48, mid: { "0,1": [tapM, null], "1,2": [tapM, null], "2,3": [null, mir(tapM)], "0,3": [null, mir(tapM)] } }); // mid = where the hands are halfway
const hs = { hip: [0.055, 1.09], tor: 180, hd: -8, arm: floor(0, 0.22, { dir: [-1, 0, 0.1], pole: [-0.2, 0, 1] }), leg: { up: -4, kn: 0, pf: 30, out: -3 } };
add("bw_wall_handstand_hold", [lock(y => ({ ...hs, hip: [0.055, y] }), 0.95, 1.25)], { yaw: -40, things: wall(0.24, 0.5, 2.1) });
const dip = (sx, sy, tor) => ({ hip: [sx - 0.482 * sn(tor), sy - 0.482 * cs(tor)], tor, hd: 4, arm: { to: [-0.115, 0.485, 0.2], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0.15, 0.12], fg: [30, 75], th: 0 }, leg: flat(0.60, 0.1, { pole: [0.3, 1, 0.08], fy: 4 }) });
add("bw_chair_dip", [dip(-0.045, 1.018, -17), dip(-0.03, 0.775, -15)], { yaw: 38, things: chair(-0.56, -0.05) });
const te = (a, o) => { const q = ball(0, 40, 0.09), hip = [q[0] + L * cs(a), q[1] + L * sn(a)]; return { hip, tor: 90 - a, ...o, leg: toes(0, 40, 0.09), arm: grab([1.33, 0.965, 0.15], [1, -0.1, 0], [0, -1, 0], [1, -0.9, 0.12]) }; };
add("bw_bodyweight_triceps_extension", [te(50, {}), te(35, { hd: 16 })], { yaw: 26, things: table(1.29, 1.85, 0.955, 0.4) });

// ── pull ──
const doorRow = (lean_, y, z, pole, o) => ({ hip: [sn(-lean_) * L, A0 + cs(lean_) * L], tor: -lean_, twist: 0, legs: [flat(0, 0.09), mir(flat(0, 0.09))], arms: [grab([0.15, y, z], [0.35, 0.1, 1], [1, 0, -0.2], pole), { up: 4, out: 10, el: 14 }], ...o });
add("row1", [lock(v => doorRow(v, 1.18, 0.23, [-1, -0.6, 0.2], { twist: -14 }), 12, 40, 0.985), doorRow(3, 1.18, 0.23, [-1, -0.35, 0.12], { twist: 8 })], { yaw: -38, things: jamb });
add("row3", [lock(v => doorRow(v, 1.38, 0.23, [-0.5, 0, 1], { twist: -12 }), 12, 40, 0.985), doorRow(3, 1.38, 0.23, [-0.45, -0.05, 1], { twist: 10 })], { yaw: -38, things: jamb });
// the open door stands edge-on between the feet, a towel goes through both handles, one end in each hand
const DH = [0.40, 1.0, 0.075], doorE = [["box", [0.745, 1.0, 0], [0.84, 2.0, 0.045], "wall"], ...[1, -1].flatMap(g => [["bar", [0.40, 1.0, 0], [0.40, 1.0, 0.075 * g], 0.011, "metal"], ["bar", [0.39, 1.0, 0.075 * g], [0.51, 1.0, 0.075 * g], 0.011, "metal"]])];
const tr = (a, pt, pole, tw) => ({ ...lean(-a, { x: 0.27, z: 0.16 }), hd: a * 0.5, arm: grab(pt, [1, tw, -0.15], [0, 0.1, -1], pole) }), trS = tr(27, [0.245, 1.035, 0.098], [-0.2, -1, 0.25], -0.35);
add("row2", [trS, tr(5, [0.262, 1.05, 0.165], [-1, -0.25, 0.22], 0.05)], { yaw: -48, pitch: 12, things: doorE, tie: { k: "towel", to: DH, pair: 1 } });
const BAR = 2.3, pull = (y, x, z, palm, o = {}) => ({ hip: [x, y], tor: 2, hd: -6, arm: grab([0.05, BAR, z], [0, 1, 0], [palm, 0, 0], palm > 0 ? [0.25, -1, 0.75] : [1, -1, 0.12]), leg: { up: 6, kn: 42, pf: 40 }, ...o }), H0 = { up: 10, kn: 42, pf: 40 };
// hanging: as low as straight arms let the body go
const low_ = (o, z, palm) => { const X = 0.03, g = pull(1, X, z, palm).arm.to; return find(y => dist(g, solve(P(pull(2.14 - y, X, z, palm, o))).sh[0]) - ARM, 0.7, 1.1); }, hangY = (z, palm, o = {}) => 2.14 - low_(o, z, palm);
add("fw_pull_up", [pull(hangY(0.30, 1), 0.03, 0.30, 1), pull(1.595, -0.12, 0.30, 1, { tor: 6, hd: -14 })], { yaw: -36, pitch: 4, things: pbar(BAR) });
add("fw_chin_up", [pull(hangY(0.17, -1), 0.03, 0.17, -1), pull(1.595, -0.13, 0.17, -1, { tor: 0, hd: -14 })], { yaw: 34, pitch: 4, things: pbar(BAR) });
add("fw_dead_hang", [pull(hangY(0.24, 1), 0.03, 0.24, 1, { hd: 0, leg: H0 })], { yaw: 34, pitch: 4, things: pbar(BAR) });
const hk = { hd: 8, tor: -8, bend: 26, leg: { up: 100, kn: 105, pf: 30 } };
add("fw_hanging_knee_raise", [pull(hangY(0.24, 1), 0.03, 0.24, 1, { hd: 0, leg: H0 }), pull(hangY(0.24, 1, hk), 0.03, 0.24, 1, hk)], { yaw: 34, pitch: 4, things: pbar(BAR) });
// under the table: the head looks out, the hands lie over its edge, the chest comes up to it
const inv = sy => { const a = [0.95, 0.095], th = asn((sy - a[1]) / (L + 0.482)); return { hip: [a[0] - L * cs(th), a[1] + L * sn(th)], tor: -90 + th, hd: 10, leg: { to: [a[0], a[1], 0.08], pole: [0, 1, 0], fp: -68 }, arm: { to: [-0.225, 0.695, 0.26], dir: [0.16, 1, 0], palm: [1, -0.16, 0], pole: [-0.35, -1, 0.75], fg: [80, 92], th: 0.2 } }; };
add("bw_inverted_row_table", [lock(inv, 0.35, 0.10, 0.985), inv(0.55)], { yaw: 32, pitch: 5, things: table(-0.185, 0.66, 0.79, 0.5) });
const prone = (o = {}) => ({ hip: [0, 0.125], tor: 85, hd: -4, leg: { w: 1, up: -90, kn: 0, pf: 72, out: 4 }, ...o });
const lift = b => ({ tor: 86 - b * 0.55, bend: -b });
// face down: the straight arm lies at angle a (0 = over the head, 90 = to the side), a hand's width over the floor
const fan = (p, a, y, o = {}) => at(p, (s, g) => { const h = s.sh[g > 0 ? 0 : 1], r = 0.525, c = cs(a), q = sn(a); return { to: [h[0] + r * c, y, h[2] + r * q * g], dir: [c, 0, q * g], palm: [q, 0, -c * g], pole: [-1, 0.2, 0.4 * g], ...(o.f ? o.f(c, q, g) : {}) }; });
// superman: the arms lie on the floor, then arms, chest and feet leave it by a hand's width or two
add("superman", k => fan(prone({ ...lift(14 * k), hd: 2 - 5 * k, leg: { w: 1, up: -90 - 7 * k, kn: 0, pf: 72, out: 4 } }), 8, 0.035 + 0.27 * k, { f: (c, q, g) => ({ palm: [0, -1, 0], pole: [-0.2, 1, 0.9 * g] }) }), { n: 2, yaw: 26, pitch: 10 });
const flatP = prone({ hd: 2 }), ytw = t => { const Y = 32, up = 0.215; if (t <= 1) return fan(flatP, Y + (90 - Y) * t, up); const W = at(flatP, (s, g) => { const h = s.sh[g > 0 ? 0 : 1], e = [h[0] - 0.19, 0.19, h[2] + 0.205 * g]; return { to: [e[0] + 0.24, up, e[2] + 0.06 * g], dir: [0.97, 0.1, 0.24 * g], palm: [0.24, 0, -0.97 * g], pole: [-1, 0.1, 0.8 * g] }; }), q = t <= 2 ? fan(flatP, 90, up) : fan(flatP, Y, up); return mixPose3(P(q), P(W), t <= 2 ? t - 1 : 3 - t); };
add("ytw", ytw, { n: 3, yaw: 34, pitch: 34 });
add("bw_prone_reverse_snow_angel", k => fan(prone({ ...lift(8), hip: [0, 0.13] }), 168 - 146 * k, 0.21, { f: (c, q, g) => ({ palm: [0, -1, 0], pole: [0, 1, (0.5 + 0.9 * k) * g] }) }), { n: 2, yaw: 34, pitch: 34 });
const pbe = b => at(prone({ ...lift(b), hd: -b * 0.2 }), (s, g) => { const h = s.sh[g > 0 ? 0 : 1]; return { to: [h[0] - 0.515, 0.135, h[2] + 0.075 * g], palm: [0, -0.35, -g], dir: [-1, 0, 0], pole: [0, 1, 0.5 * g] }; });
add("bw_prone_back_extension", [pbe(0), pbe(17)], { yaw: 26, pitch: 10 });
const tow = (y, el, up) => ({ hip: [0, 0.915], tor: 2, legs: [{ to: [0.34, y, 0.10], pole: [1, 0.6, 0.1], fp: 18 }, mir(flat(0, 0.09))], arm: { up, out: 6, el, rot: -40, grip: 1 } });
add("bw_towel_biceps_curl", [tow(0.40, 62, 8), tow(0.60, 112, 12)], { yaw: 36, tie: { k: "towel", foot: 0 } });

// ── legs ──
const sq = (y, x, tor, arm = fwd) => ({ hip: [x, y], tor, hd: -tor * 0.45, leg: flat(0, 0.145, { fy: 16, pole: [1, 0, 0.34] }), arm }), SQ = [sq(0.915, 0, 2), sq(0.44, -0.30, 38)];
add("n1", SQ); add("bw_bodyweight_squat", SQ);
add("n1q", [SQ[1], sq(0.60, -0.26, 31), SQ[1], SQ[0]]);
add("fw_goblet_squat", [goblet(sq(0.915, 0, 2)), goblet(sq(0.44, -0.27, 27))], { hold: "goblet" });
// the laces of the back foot lie on the seat, its knee goes down next to the chair
const bss = (y, x, tor, o = {}) => ({ hip: [x, y], tor, legs: [flat(0.36, 0.1), mir({ to: [-0.485, 0.503, 0.1], pole: [1, -1, 0], fp: 184, toe: 0, fw: [1, 0, 0] })], ...o }), bC = chair(-0.90, -0.525);
add("n2", [onHips(bss(0.80, -0.03, 6)), onHips(bss(0.505, -0.06, 14))], { things: bC });
add("fw_dumbbell_bulgarian_split_squat", [bss(0.80, -0.03, 6), bss(0.505, -0.06, 14)].map(p => ({ ...p, arm: { w: 1, up: 2, out: 9, el: 6, grip: 1 } })), { things: bC, hold: "db" });
const loose = { w: 1, up: 4, out: 13, el: 14 };
add("lunge", both([{ ...UP, legs: two(flat(0, 0.1)), arm: loose }, { hip: [-0.36, 0.505], tor: 6, legs: [flat(0, 0.1), mir(toes(-0.80, 62, 0.1, 0, { pole: [0.3, -1, 0] }))], arm: { ...loose, up: 8, el: 18 } }]), { ...BOTH, lift: 0.07 });
add("bw_split_squat", [[0.80, 0.0], [0.50, -0.02]].map(([y, x]) => onHips({ hip: [x, y], tor: 4, legs: [flat(0.36, 0.1), mir(toes(-0.40, 55, 0.1, 0, { pole: [1, -0.8, 0] }))] })));
const su = (hip, tor, l, o = {}) => ({ hip, tor, legs: [flat(0.30, 0.1, { to: [0.30, 0.32 + A0, 0.1] }), l], arm: { up: 8, out: 8, el: 30 }, ...o });
const suA = su([-0.02, 0.86], 13, mir(toes(-0.16, 26, 0.1))), suB = su([0.31, 1.236], 2, mir({ to: [0.28, 0.32 + A0, 0.1], pole: [1, 0, 0.1], fp: 0, toe: 0 }), { arm: { up: 4, out: 13, el: 16 } });
add("bw_step_up", [suA, suB, mirPose(suA), mirPose(suB), { ...UP, hip: [-0.20, 0.918], leg: flat(-0.205, 0.1), arm: { up: 4, out: 13, el: 16 } }], { lab: [0, 1, 0, 1, 0], steps: [[0, 1, 1], [1, 1, 0.4], [1, 0, 1.1], [0, 4, 0.8], [4, 2, 0.8], [2, 3, 1], [3, 3, 0.4], [3, 2, 1.1], [2, 4, 0.8], [4, 0, 0.8]], lift: 0.13, things: box(0.13, 0.72, 0.32) });
const ll = k => clasp({ hip: [-0.02 - 0.20 * k, 0.755 - 0.225 * k, 0.29 * k], tor: 6 + 26 * k, hd: -4 - 6 * k, legs: [flat(0, 0.50, { fy: 10, pole: [1, 0, 0.35] }), mir(flat(0, 0.50, { fy: 10, pole: [1, 0, 0.35] }))] });
add("bw_lateral_lunge", [ll(0), ll(1)].map(p => p), { yaw: 62 });
add("bw_pistol_squat_to_box", [{ hip: [0, 0.915], tor: 2, legs: [{ w: 1, up: 24, kn: 6, pf: -8 }, mir(flat(0, 0.07))], arm: fwd }, { hip: [-0.40, 0.555], tor: 32, hd: -10, legs: [{ w: 1, up: 80, kn: 4, pf: -8 }, mir(flat(0, 0.07))], arm: fwd }], { things: chair(-0.80, -0.36, 0.425) });
add("wallsit", [{ hip: [0, 0.49], tor: 0, leg: flat(0.415, 0.12, { fy: 4 }), arm: { to: [0.235, 0.575, 0.13], palm: [0, -1, 0], dir: [1, 0, -0.1], pole: [-1, 0, 0.6] } }], { things: wall(-0.175, 0.5, 1.7) });
const stepBox = box(-0.015, 0.36, 0.17), calf = (fp, l2) => { const a = ball(0, fp, 0.1, 0.17); return { hip: [a[0] + 0.012, a[1] + L - 0.001], tor: 1, legs: [toes(0, fp, 0.1, 0.17, { toe: fp }), l2 || mir(toes(0, fp, 0.1, 0.17, { toe: fp }))] }; }, cl = { up: -6, kn: 72, pf: 25 };
add("bw_calf_raise", [onHips(calf(-24)), onHips(calf(42))], { yaw: 30, things: stepBox });
add("bw_single_leg_calf_raise", [onHips(calf(-24, cl)), onHips(calf(42, cl))], { yaw: 30, things: stepBox });
add("fw_single_leg_dumbbell_calf_raise", [calf(-24, cl), calf(42, cl)].map(p => ({ ...p, arm: { ...hang, grip: 1 } })), { yaw: 30, things: stepBox, hold: "db" });
add("bw_tibialis_raise", [0, 30].map(f => onHips({ hip: [-0.235, 0.875], tor: -5, leg: { to: [0, A0 + f * 0.0004, 0.1], pole: [1, 0, 0.1], fp: -f, fy: 6, toe: 0 } })), { yaw: 32, things: wall(-0.45, 0.45, 1.8) });
const side = { roll: 90, hip: [0, 0.205], tor: 87, side: 5 }, low = { to: [0.95, 0.10, 0.16], palm: [0, 1, 0.2], dir: [0.4, 0, -1], pole: [0.5, 0, 1] }, prop = { to: [0.34, FL, 0.34], palm: [0, -1, 0], dir: [0.5, 0, 0.8], pole: [0.1, 1, 0.3] };
add("bw_side_lying_leg_raise", [2, 40].map(o => ({ ...side, arms: [prop, low], legs: [{ up: 0, out: o, kn: 0, pf: 10 }, { up: 34, kn: 62, pf: 30, out: 4 }] })), { yaw: 10, pitch: 12 });
const over = { to: [-0.40, A0, 0.30], pole: [0.25, 1, 0.25], fp: 0, fw: [-1, 0, 0.5] }; // the upper foot stands flat in front of the lower knee
add("bw_side_lying_adductor_raise", [2, -17].map(o => ({ ...side, arms: [prop, low], legs: [over, { up: 0, out: o, kn: 0, pf: 5 }] })), { yaw: 10, pitch: 12 });
const kneeUp = k => ({ ...quad, arm: floor(0.49, 0.18, { pole: [-1, 0, 0.1] }), legs: [k ? { w: 1, up: -92, kn: 88, pf: 0 } : { ...kneel }, kneel] });
add("bw_donkey_kick", both([kneeUp(0), kneeUp(1)]), { ...BOTH, yaw: 24 });
add("bridge", [sup(1), sup(24)].map(p => ({ ...p, leg: flat(0.33, 0.12, { pole: [0.2, 1, 0.1], fy: 3 }) })), { yaw: 26 });
add("sbridge", [[sup(1), 133], [sup(24), 113]].map(([p, u]) => ({ ...p, legs: [{ w: 1, up: u, kn: 6, pf: 5 }, mir(flat(0.33, 0.1, { pole: [0.2, 1, 0], fy: 3 }))] })), { yaw: 26 });
add("n7", [{ ...sup(33), leg: { to: [0.27, 0.095, 0.1], pole: [0.2, 1, 0.1], fp: -14 } }, { ...sup(21), leg: { to: [0.68, 0.095, 0.1], pole: [0.2, 1, 0.1], fp: -30 } }], { yaw: 26, underFoot: "towel" });
const thr = f => ({ hip: [-0.42 + 0.5 * cs(f), 0.55 - 0.5 * sn(f)], tor: -90 + f, hd: 22 - f * 0.4, bend: f > 10 ? 8 : 0 }), thrA = { to: [-0.60, 0.455, 0.50], palm: [0, -1, 0], dir: [-0.5, 0, 1], pole: [1, 0.2, 0.5] }, cc = couch(-1.12, -0.44);
add("bw_single_leg_hip_thrust", [[thr(40), 128], [thr(0), 96]].map(([p, u]) => ({ ...p, arm: thrA, legs: [{ w: 1, up: u + 36, kn: 92, pf: 0 }, mir(flat(0.49, 0.1, { pole: [0.2, 1, 0] }))] })), { yaw: 30, things: cc });
add("fw_dumbbell_hip_thrust", [thr(40), thr(0)].map(p => at({ ...p, leg: flat(0.49, 0.13, { pole: [0.2, 1, 0.1] }) }, (s, g) => ({ to: onBody(s, [0.135, 1.03, 0.19 * g], "pelvis"), palm: vecOn(s, [-0.35, 0, -g], "pelvis"), dir: vecOn(s, [0.1, -1, -0.1 * g], "pelvis"), pole: [-0.2, 0, g, 1], grip: 0.7 }))), { yaw: 30, things: cc, hold: "hip" });
const hinge = (k, o) => ({ hip: [-0.17 * k, 0.915 - 0.055 * k], tor: 1 + 68 * k, hd: -14 * k, ...o });
add("fw_dumbbell_romanian_deadlift", [0, 1].map(k => hinge(k, { leg: flat(0, 0.115), arm: { w: 1, up: 8, out: 5, el: 4, rot: 75, grip: 1 } })), { hold: "db" });
add("bw_single_leg_romanian_deadlift", [0, 1].map(k => ({ hip: [-0.08 * k, 0.915 - 0.02 * k], tor: 1 + 77 * k, hd: -10 * k, legs: [{ w: 1, up: -9 - 77 * k, kn: 36 - 30 * k, pf: 10 }, mir(flat(0, 0.045))], arm: { w: 1, up: 4, out: 4, el: 6 } })), { yaw: 26 });
add("bw_nordic_hamstring_curl", k => { const a = 2 + 62 * k; return { hip: [TH * sn(a), 0.055 + TH * cs(a)], tor: a, hd: -6 * k, arm: { up: 52 + 26 * k, out: 10, el: 78 - 28 * k, rot: 80, fl: -40 }, leg: { w: 1, up: -a, kn: 90 - a, pf: 75 } }; }, { n: 2, yaw: 30, things: [["bar", [-0.36, 0.205, -0.27], [-0.36, 0.205, 0.27], 0.05, "pad"], ["box", [-0.36, 0.06, 0.29], [0.07, 0.24, 0.03], "wood2"], ["box", [-0.36, 0.06, -0.29], [0.07, 0.24, 0.03], "wood2"]] });
// down with the arms back, the arms swing up, 28 cm of real flight (0.48 s), a soft landing into the next squat
const js = (hip, tor, fp, arm, kneeZ = 0.24) => ({ hip, tor, hd: -tor * 0.4, leg: fp ? toes(0.105, fp, 0.13, 0, { pole: [1, 0, kneeZ] }) : flat(0, 0.13, { fy: 10, pole: [1, 0, kneeZ] }), arm });
add("bw_jump_squat", [js([-0.25, 0.60], 40, 0, { up: -34, out: 13, el: 14 }), js([0.035, 0.985], 2, 46, { up: 144, out: 9, el: 10 }), js([0.01, 0.945], 6, 36, { up: 78, out: 12, el: 24 }), js([-0.17, 0.72], 26, 0, { up: 20, out: 13, el: 22 }), js([0, 0.915], 1, 0, { up: 3, out: 13, el: 12 })], { yaw: 38, lab: [0, 1, 1, 0, 0], pic: [0, 1.5], fly: [1, 2, 0.28], steps: [[4, 0, 0.75], [0, 0, 0.12], [0, 1, 0.34, "in"], [1, 2, 0.478, "lin"], [2, 3, 0.24, "out"], [3, 4, 0.55], [4, 4, 0.35]] });
// stand, hands to the floor, feet back to a plank, feet in, a small jump, stand
const cr = { hip: [-0.19, 0.40], tor: 80, bend: 26, hd: -16, arm: floor(0.40, 0.2, { pole: [-0.6, 0.1, 1] }), leg: toes(0.105, 22, 0.15, 0, { pole: [1, 0.2, 0.5] }) }, bp = pu(null, { x: -0.86, hx: 0 });
add("bw_burpee", [{ ...js([0, 0.915], 1, 0, { up: 3, out: 13, el: 12 }, 0.16), arc: 0.08 }, { ...cr, bob: 0.05 }, { ...bp, bob: 0.05, arm: floor(0.40, 0.2, { pole: [-0.6, 0.1, 1] }) }, { ...cr, arc: 0.42 }, js([0.035, 0.985], 1, 46, { up: 168, out: 9, el: 10 }, 0.16), { ...js([0.01, 0.945], 4, 36, { up: 146, out: 12, el: 16 }, 0.16), arc: 0.34 }], { yaw: 38, lift: 0.07, lab: [0, 1, 2, 3, 0, 0], pic: [4.5], fly: [4, 5, 0.16], steps: [[0, 1, 0.95], [1, 1, 0.1], [1, 2, 0.5], [2, 2, 0.35], [2, 3, 0.5], [3, 3, 0.1], [3, 4, 0.5, "in"], [4, 5, 0.361, "lin"], [5, 0, 0.4, "out"], [0, 0, 0.5]] });
const sw = (hip, tor, arm, o = {}) => ({ hip, tor, leg: flat(0, 0.19, { fy: 12, pole: [1, 0, 0.3] }), arm, ...o });
add("fw_kettlebell_swing", [sw([-0.24, 0.77], 62, { w: 1, up: -24, out: -13, el: 6, rot: 80, grip: 1 }, { hd: -22 }), sw([0.02, 0.905], -4, { w: 1, up: 86, out: -12, el: 6, rot: 80, grip: 1 })], { yaw: 40, hold: "kb" });

// ── core ──
const fore = x => ({ to: [x + 0.25, 0.042, 0.16], palm: [0, -1, 0], dir: [1, 0, -0.1], pole: [-0.9, -1, 0.05] }), pl = plank(0.335, { fp: 78 }), low5 = { ...pl, arm: fore(pl.sx) };
add("b5", [low5, { ...low5, hip: [pl.hip[0], pl.hip[1] - 0.115], tor: 66, bend: -44, hd: 16, bad: true }], { yaw: 16, pitch: 5, line: 1 });
const lb = k => ({ ...low5, legs: [0, 1].map(i => { const l = k && i === (k > 0 ? 0 : 1) ? { to: [ball(0, 78)[0] - 0.01, 0.285, 0.07], pole: [0.2, -1, 0], fp: 84, toe: 24 } : pl.leg; return i ? mir(l) : l; }) }); // one foot is always on the floor
add("b5l", [lb(1), lb(0), lb(-1), lb(0)], { yaw: 26, lab: [0, 0, 1, 1], steps: [[0, 0, 1.5], [0, 1, 0.6], [1, 1, 0.3], [1, 2, 0.6], [2, 2, 1.5], [2, 3, 0.6], [3, 3, 0.3], [3, 0, 0.6]] });
const back = (o = {}) => ({ hip: [0, 0.14], tor: -90, hd: 8, ...o }), sideArm = { to: [-0.02, FL, 0.29], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-0.2, 0.6, 1] };
add("b2", both([back({ arm: { up: 90, out: 0, el: 2 }, leg: { up: 90, kn: 90, pf: 5 } }), back({ arms: [{ up: 168, out: 4, el: 4 }, { up: 90, out: 0, el: 2 }], legs: [{ up: 90, kn: 90, pf: 5 }, { up: 9, kn: 6, pf: 15 }] })]), { ...BOTH, yaw: 26, pitch: 12 });
const bic = s => { const p = pin(back({ bend: 48, tor: -68, twist: -46 * s, hd: 16, legs: s > 0 ? [{ up: 18, kn: 6, pf: 20 }, { up: 118, kn: 128, pf: 15, out: -6 }] : [{ up: 118, kn: 128, pf: 15, out: -6 }, { up: 18, kn: 6, pf: 20 }] }), "hip", [0, 0.14]), q = atHead(p), z = solve(P(q)), n = s > 0 ? 0 : 1; const g = n ? -1 : 1; q.arms[n] = { to: onBody(z, [0.03, 1.60, 0.125 * g], "head"), palm: vecOn(z, [0.3, 0, -g], "head"), dir: vecOn(z, [-0.75, 0.55, -0.25 * g], "head"), pole: [...inTrunk(z, [0, 1, 2].map(i => z.kn[1 - n][i] - (z.sh[n][i] + z.wr[n][i]) / 2 + (i === 1 ? 0.06 : 0))), 1] }; return q; }; // the trunk turns and brings the elbow to the opposite knee
add("b4", [bic(1), bic(-1)], { yaw: 26, pitch: 12 });
const bd = k => ({ ...quad, arms: [{ w: 1, up: 1 + 91 * k, out: 1, el: 2, palm: [0, k - 1, -k], dir: [1, 0, 0] }, mir(floor(0.49, 0.18, { pole: [-1, 0, 0.1] }))], legs: [kneel, { w: 1, up: -91 * k, kn: 90 - 88 * k, pf: 72 - 52 * k }] });
add("birddog", cyc(bd), { ...BOTH, n: 4, yaw: 26 });
add("hollow", [back({ tor: -76, bend: 30, hd: 10, arm: { up: 158, out: 6, el: 4 }, leg: { w: 1, up: 107, kn: 2, pf: 45 } })], { yaw: 24 });
add("legraise", [172, 98].map(u => back({ arm: sideArm, leg: { w: 1, up: u, kn: 3, pf: 25, out: -3 } })), { yaw: 26 });
const rc = b => pin({ hip: [0, 0.125], tor: -90 - b / 2, bend: b, hd: 8, arm: sideArm }, "neck", [-0.56, 0.135]);
add("bw_reverse_crunch", [{ ...rc(0), leg: { up: 88, kn: 92, pf: 10 } }, { ...rc(46), leg: { up: 96, kn: 88, pf: 10 } }], { yaw: 26 });
add("bw_crunch", [0, 35].map(b => crossed({ ...back({ tor: -90 + b / 2, bend: b, hd: 6 + b * 0.3 }), leg: flat(0.36, 0.13, { pole: [0.2, 1, 0.1] }) })), { yaw: 26 });
const mc = k => { const p = pu(null, { hz: 0.2 }), n = toes(0.70, 58, 0.11, 0, { pole: [1, 0.1, 0.25] }); return { ...p, hip: [p.hip[0], p.hip[1] + 0.03], tor: p.tor + 3.6, legs: k ? [p.leg, mir(n)] : [n, mir(p.leg)], bob: 0.085 }; };
add("bw_mountain_climber", [mc(0), mc(1)], { yaw: 26, lift: 0.07 });
// the hands stay together in front of the chest, only the trunk turns
const rt = s => { const p = { hip: [0, 0.145], tor: -38, bend: 20, hd: 14, twist: 52 * s, leg: flat(0.60, 0.09, { pole: [0.1, 1, 0.05], fy: 3 }) }; return chestPt(p, [0.33, 1.235, 0.030], { pal: [0, 0, -1], di: [1, 0.35, -0.12], pole: [-0.25, -1, 0.75] }); };
add("bw_russian_twist", [0, 1, 0, -1].map(rt), { yaw: 38, pitch: 14, lab: [0, 1, 0, 1] });
// the free hand rests on the hip
const sp = (hy, tor, o, dx = 0.5) => { const p = { roll: 90, hip: [0, hy], tor, ...o }, s = solve(P({ arm: hang, ...p })), u = v => vecOn(s, v, "pelvis"); return { ...p, arms: [{ to: onBody(s, [0.035, 1.045, 0.178], "pelvis"), palm: u([0, -0.1, -1]), dir: u([0.8, -0.6, -0.1]), pole: u([-0.7, 0.05, 1]), fg: [12, 30] }, { to: [s.sh[1][0] + 0.19, 0.068, 0.20], palm: [0, -1, 0], dir: [0.8, 0, 0.6], pole: [-0.4, -1, -0.8] }] }; };
add("bw_side_plank", [sp(0.362, 72, { legs: [{ up: 0, out: -3.6, kn: 0, pf: 0 }, { up: 0, out: -3.6, kn: 0, pf: 0 }] })], { yaw: 24, pitch: 15 });
add("bw_knee_side_plank", [sp(0.325, 64, { legs: [{ up: 4, out: -6.5, kn: 88, pf: 50 }, { up: 4, out: -6.5, kn: 88, pf: 40 }] })], { yaw: 24, pitch: 15 });
add("bw_copenhagen_plank", [sp(0.46, 86, { legs: [{ to: [-0.82, 0.51, 0], pole: [0, 0, 1], pf: 0 }, { to: [-0.80, 0.30, 0.03], pole: [0, 0, 1], pf: 0 }] })], { yaw: 24, pitch: 15, things: chair(-1.12, -0.66, 0.45, 0.24) });
add("bw_short_lever_copenhagen_plank", [sp(0.465, 86, { legs: [{ up: 0, out: -3, kn: 88, pf: 30 }, { to: [-0.56, 0.115, 0.27], pole: [0.2, -0.45, 1], pf: -6 }] })], { yaw: 24, pitch: 15, things: chair(-0.66, -0.33, 0.45, 0.24), shiftZ: -0.19 });

// ── arms, shoulders, weights ──
const bnch = bench(-1.0, 0.14), lie = { hip: [0, 0.60], tor: -90, hd: 4, leg: flat(0.40, 0.25, { pole: [0.6, 1, 0.3], fy: 12 }) };
add("fw_dumbbell_bench_press", [{ ...lie, arm: grab([-0.48, 1.17, 0.17], [0, 1, 0], [1, 0, 0], [0.4, -0.2, 1]) }, { ...lie, arm: grab([-0.41, 0.80, 0.42], [0, 1, 0.05], [1, 0, 0], [0.45, -1, 0.7]) }], { yaw: 36, things: bnch, hold: "db" });
add("fw_lying_triceps_extension", [6, 100].map(e => ({ ...lie, arm: { up: 98, out: 2, el: e, grip: 1 } })), { yaw: 30, things: bnch, hold: "db" });
add("fw_dumbbell_shoulder_press", [{ ...UP, arm: grab([0.06, 1.60, 0.33], [0, 1, 0], [1, 0, 0], [0.25, -1, 0.5]) }, { ...UP, arm: grab([0.02, 2.05, 0.19], [0, 1, 0], [1, 0, 0], [0.3, -0.2, 1]) }], { hold: "db" });
add("fw_dumbbell_overhead_triceps_extension", [108, 8].map(e => ({ ...UP, arm: { up: 174, out: 6, el: e, grip: 1 } })), { yaw: 40, hold: "db" });
add("fw_dumbbell_lateral_raise", [10, 86].map(o => ({ hip: [-0.035, 0.888], tor: 7, hd: -4, leg: flat(0, 0.13, { fy: 10, pole: [1, 0, 0.2] }), arm: { up: 9, out: o, el: 17, grip: 1 } })), { yaw: 62, hold: "db" });
const oar = (pt, pole, tw) => ({ hip: [-0.02, 0.80], tor: 73, hd: -12, twist: tw, legs: [flat(-0.12, 0.13), mir(flat(0.08, 0.12))], arms: [grab(pt, [0, -1, 0], [0, 0, -1], pole), { to: [0.52, 0.485, -0.17], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0, -0.2] }] });
add("fw_one_arm_dumbbell_row", [oar([0.44, 0.36, 0.20], [-1, 0.2, 0.1], -3), oar([0.20, 0.66, 0.23], [-0.7, 1, 0.12], 6)], { yaw: 24, things: bench(0.36, 1.15, 0.45, 0.16).map(q => q.map(v => (Array.isArray(v) ? v : v))), hold: "db", holdI: [0], shiftZ: -0.17 });
add("fw_dumbbell_reverse_fly", [4, 86].map(o => hinge(1, { hip: [-0.19, 0.84], tor: 70, leg: flat(0, 0.115), arm: { up: 72, out: o, el: 16, grip: 1 } })), { yaw: 52, pitch: 12, hold: "db" });
add("fw_band_pull_apart", [2, 78].map(o => ({ ...UP, arm: { up: 88, out: o, el: 5, rot: 70, grip: 1 } })), { yaw: 58, pitch: 16, tie: { k: "band", hands: 1 } });
add("fw_dumbbell_biceps_curl", [8, 134].map(e => ({ ...UP, arm: { up: e > 50 ? 8 : 2, out: 7, el: e, rot: -80, grip: 1 } })), { hold: "db" });
const pal = pt => chestPt({ ...UP, hip: [-0.02, 0.895], tor: 3, leg: flat(0, 0.15, { pole: [1, 0, 0.3] }) }, pt, { pal: [0, 0, -1], di: [1, 0.1, 0], pole: [-0.5, -1, 0.6], grip: 1 });
add("fw_band_pallof_press", [pal([0.20, 1.27, 0.045]), pal([0.45, 1.30, 0.045])], { yaw: 44, pitch: 12, things: [["bar", [0.2, 0, -0.95], [0.2, 1.5, -0.95], 0.025, "metal"]], tie: { k: "band", both: 1, to: [0.2, 1.24, -0.95] } });
const walk = (f, o = {}) => { const a = { to: [0.29, 0.10, 0.09], pole: [1, 0, 0.05], fp: -16, toe: 0 }, b = toes(-0.22, 38, 0.09, 0, { pole: [1, 0, 0.05] }); return { hip: [0.01, 0.868], tor: 3, legs: f ? [b, mir(a)] : [a, mir(b)], arm: { up: 1, out: 9, el: 6, grip: 1 }, bob: 0.028, ...o }; };
add("fw_farmer_s_carry", [walk(0), walk(1)], { lift: 0.075, hold: "db" });
add("fw_suitcase_carry", [walk(0), walk(1)].map(p => ({ ...p, arms: [{ up: 1, out: 9, el: 6, grip: 1 }, { up: 4, out: 11, el: 16 }] })), { yaw: 52, lift: 0.075, hold: "db", holdI: [0] });

// ── stretches and warm-up ──
const hfp = i => { const f = flat(0.42, 0.1), k = { w: 1, up: -24, kn: 66, pf: 76 }, q = onHips({ hip: [0.0, 0.447], tor: -3, bend: -6, leg: f }); return { ...q, legs: i ? [k, mir(f)] : [f, k] }; };
add("hf", [hfp(0)]); add("hf2", [hfp(1)]);
const cob = t => prone({ hip: [0, 0.12], tor: t, bend: -50, hd: -4 }), cobT = find(t => 0.505 - solve(P({ ...cob(t), arm: hang })).sh[0][1], 30, 80); // the elbows stay a little soft
add("cobra", [at(cob(cobT), (s, g) => { const h = s.sh[g > 0 ? 0 : 1]; return mir2(floor(h[0] + 0.23, 0.2, { pole: [-1, 0.1, 0.3] }), g); })], { yaw: 30 });
add("child", [at({ hip: [-0.33, 0.342], tor: 100, bend: 24, hd: 4, leg: { to: [-0.43, 0.10, 0.09], pole: [1, 0.06, 0.14], pf: 80 } }, (s, g) => { const h = s.sh[g > 0 ? 0 : 1]; return { to: [h[0] + Math.sqrt(0.532 ** 2 - (h[1] - FL) ** 2), FL, h[2]], palm: [0, -1, 0], dir: [1, 0, 0], pole: [0, 0.5, g] }; })], { yaw: 28 });
add("w1", [{ up: 178, out: 4 }, { up: 90, out: 6 }, { up: 2, out: 8 }, { up: -78, out: 50 }].map(a => ({ ...UP, arm: { ...a, el: 4 } })), { yaw: 38 });
const w2 = k => { const u = 94 - 132 * k, t = -10 + 25 * k; return at({ hip: [0, 0.918], tor: t, hd: -t * 0.5, legs: [{ w: 1, up: u, kn: 5 + 21 * k + 31 * Math.sin(Math.PI * k), pf: 0 }, mir(flat(0, 0.07))] }, (s, g) => (g > 0 ? { up: -34 + 74 * k, out: 16, el: 24 } : { to: [0.16, 1.22, -0.455], palm: [0, 0, -1], dir: [0.3, 1, 0], pole: [-0.2, -1, -0.2] })); };
add("w2", w2, { n: 2, things: wallZ(-0.515), yaw: 28, steps: [[0, 1, 0.85], [1, 0, 0.85]] });
// from a plank one foot steps next to the hand outside, the arm on that side opens to the ceiling, back, the other side
const wP = pu(null, { hz: 0.2 }), wX = wP.arm.to[0], w3h = floor(wX, 0.2, { pole: [-1, 0.1, 0.35] }), ez = x => x * x * (3 - 2 * x);
const wgs = (q, k) => { const mixv = (a, b) => a.map((v, i) => v + (b[i] - v) * q), r = { to: ball(0, 74, 0.07) }, f = { to: mixv(r.to, [wX - 0.02, A0, 0.36]), pole: [cs(-85 + 155 * q), sn(-85 + 155 * q), 0.1 + 0.4 * q], fp: 74 * (1 - ez(Math.min(1, q * 1.3))), toe: 74 * Math.max(0, 1 - q * 5), fy: 6 * q }; f.to[1] += 0.10 * Math.sin(Math.PI * q);
  const p = { hip: [wP.hip[0] + (wX - 0.505 - wP.hip[0]) * q, wP.hip[1] + (0.425 - wP.hip[1]) * q + 0.07 * Math.sin(Math.PI * q), 0.02 * q], tor: wP.tor + (69 - wP.tor) * q + 5 * Math.sin(Math.PI * q), bend: 24 * q, hd: -8 - 6 * q + 4 * k, hy: 42 * k, twist: 58 * k, legs: [f, mir(toes(0, 74 - 8 * q, 0.07 + 0.02 * q, 0, { pole: [0.2, -1, 0] }))] };
  return at(p, (s, g) => { if (g < 0) return mir(w3h); if (!k) return w3h; const h = s.sh[0], a = 180 * k, r2 = 0.50, up = -Math.cos(a * Math.PI / 180), out = Math.sin(a * Math.PI / 180), e = Math.min(1, k * 4), t = [h[0] + 0.02 + r2 * out * 0.93, h[1] + r2 * up + 0.09 * Math.sin(Math.PI * Math.min(1, k * 2.5)), h[2] + 0.10 * k + 0.06 * out]; return { to: w3h.to.map((v, i) => v + (t[i] - v) * e), dir: [1 - e + e * out, e * up, 0.12 * (1 - e)], palm: [0.55 * e * k, e - 1, -0.8 * e], pole: [-1, 0.1, 0.35] }; }); };
const w3 = t => { const u = 2 - Math.max(0, Math.min(4, t)), a = Math.abs(u), p = wgs(Math.min(1, a), Math.max(0, a - 1)); return u < 0 ? mirPose(p) : p; };
add("w3", w3, { n: 5, row: 1, yaw: 42, lab: [1, 0, 0, 0, 1], pic: [1, 0], steps: [[2, 1, 1.1], [1, 0, 1.4], [0, 0, 0.9], [0, 1, 1.3], [1, 2, 1.1], [2, 3, 1.1], [3, 4, 1.4], [4, 4, 0.9], [4, 3, 1.3], [3, 2, 1.1]] });
// inchworm: fold down with soft knees, walk the hands out to a plank in small steps, walk them back, stand up
const w4M0 = 0.30, w4p = pu(null, { fp: 66, x: 0.105 }), w4M1 = w4p.sx - 0.005, w4X = (k, i) => { const N = 8, u = Math.max(0, Math.min(N, k * N)), n = Math.min(N - 1, Math.floor(u)), f = u - n, e = f * f * (3 - 2 * f), pos = q => Math.min(1, (i ? 2 * Math.floor(q / 2) : 2 * Math.floor((q + 1) / 2) - (q === N ? 0 : 0)) / N), x = pos(n) + (pos(n + 1) - pos(n)) * e; return { x: w4M0 + (w4M1 - w4M0) * x, y: pos(n + 1) > pos(n) ? Math.sin(Math.PI * f) * 0.05 : 0 }; };
// hands around mx: the arms stand upright, the legs are (nearly) straight, the hips are where both meet
const w4B = (mx, k) => { const sy = FL + 0.526 + 0.085 * (1 - k), r = 0.482 - 0.02 * (1 - k), l = L * (0.975 + 0.024 * k); let fp = 0, a, hip; for (let n = 0; n < 6; n++) { a = fp > 0 ? ball(0.105, fp, 0.1) : [0, A0, 0.1]; const dx = mx - a[0], dy = sy - a[1], d = Math.min(l + r - 0.0005, Math.hypot(dx, dy)), c = (l * l - r * r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l * l - c * c)); hip = [a[0] + (dx * c - dy * h) / d, a[1] + (dy * c + dx * h) / d]; const lean_ = (Math.atan2(hip[0] - a[0], hip[1] - a[1]) * 180) / Math.PI; fp = Math.max(0, Math.min(70, (lean_ - 12) * 1.12)); } return { hip, fp, tor: (Math.atan2(mx - hip[0], sy - hip[1]) * 180) / Math.PI }; };
const w4 = t => { if (t > 2) t = 4 - t; const e = x => x * x * (3 - 2 * x), F0 = w4B(w4M0, 0), bd = 44;
  if (t <= 1) { const k = e(t), p = { hip: [F0.hip[0] * k, 0.916 + (F0.hip[1] - 0.916) * k], tor: 1 + (F0.tor - 1) * k, bend: bd * Math.min(1, k * 1.4), hd: 12 * k, leg: flat(0, 0.1) }; return at(p, (s, g) => { const h = s.sh[g > 0 ? 0 : 1], q = Math.max(0, (k - 0.5) / 0.5), y = Math.max(FL, h[1] - 0.52), x = h[0] + 0.02 + (w4M0 - h[0] - 0.02) * q; return { to: [x, y + (FL - y) * q * q, (0.23 - 0.03 * q) * g], pole: [-1, 0, 0.5 * g], palm: [0, -q, (q - 1) * g], dir: [q, q - 1, 0] }; }); }
  const k = t - 1, h = [w4X(k, 0), w4X(k, 1)], mx = (h[0].x + h[1].x) / 2, b = w4B(mx, k), arms = h.map((q, i) => ({ to: [q.x, FL + q.y, i ? -0.2 : 0.2], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0, i ? -0.5 : 0.5] })), mk = tor => ({ hip: b.hip, tor, bend: bd * (1 - k) ** 1.5, hd: 12 - 20 * k, leg: b.fp > 0 ? toes(0.105, b.fp, 0.1, 0, { pole: [1, -0.2 * k, 0.05] }) : flat(0, 0.1), arms });
  return mk(find(q => { const s = solve(P(mk(q))), m = [0, 1].map(i => dist(s.sh[i], arms[i].to)); return ARM * 0.985 - Math.max(...m); }, b.tor - 50, b.tor + 12)); };
add("w4", w4, { n: 4, yaw: 30, steps: [[0, 0, 0.5], [0, 1, 1.9], [1, 2, 4, "lin"], [2, 2, 0.8], [2, 3, 4, "lin"], [3, 0, 1.9]] });
export default FIGS3;
