// The 3D poses of every exercise figure (1.11.0), same ids and order as FIGS (App.jsx) and figs2.js: the labels, the
// tempo and the 2D figures (phones without WebGL) stay in step. Metres; x = the person's front, y = up, z = the person's
// right (towards the viewer). Limbs: index 0 = right (near), 1 = left. `to` = where the wrist/ankle is, `pole` = where the
// elbow/knee points; or angles for a free limb (see fig3d.js solve). Look at tests/contact sheet after every change.
import { solve, ball, onBody, LEN } from "./fig3d.js";
const { TH, SH } = LEN, L = TH + SH, FL = 0.035, A0 = 0.085; // wrist height of a flat hand, ankle height of a flat foot
const cs = d => Math.cos((d * Math.PI) / 180), sn = d => Math.sin((d * Math.PI) / 180), asn = x => (Math.asin(x) * 180) / Math.PI;
const mir = l => { const o = { ...l }; for (const k of ["to", "pole", "palm", "dir", "fw"]) if (o[k]) o[k] = [o[k][0], o[k][1], -o[k][2], ...o[k].slice(3)]; return o; };
const P = ({ arm, leg, ...p }) => ({ ...p, arms: p.arms || [arm, mir(arm)], legs: p.legs || [leg, mir(leg)] });
const two = l => [l, mir(l)];
// ── hands and feet ──
const floor = (x, z = 0.2, o = {}) => ({ to: [x, FL, z], palm: [0, -1, 0], dir: [1, 0, 0.12], pole: [-1, 0.1, 0.5], ...o }); // palm on the floor
const flat = (x = 0, z = 0.105, o = {}) => ({ to: [x, A0, z], pole: [1, 0, 0.16], fp: 0, fy: 7, ...o }); // foot flat on the floor
const toes = (x, fp, z = 0.095, y = 0, o = {}) => ({ to: ball(x, fp, z, y), pole: [1, -0.4, 0.05], fp, toe: Math.min(62, fp), ...o }); // on the ball of the foot
const grab = (pt, dir, palm, pole, o = {}) => { const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, d = n(dir), q = n(palm); return { to: pt.map((v, i) => v - d[i] * 0.088 - q[i] * 0.03), dir, palm, pole, grip: 1, ...o }; }; // holds a bar at pt
const hang = { up: 3, out: 9, el: 12 }, fwd = { w: 1, up: 88, out: 2, el: 4, rot: 60 };
const at = (p, f) => { const s = solve(P({ arm: hang, ...p })); return { ...p, arm: undefined, arms: [1, -1].map(g => f(s, g)) }; }; // arms placed from the trunk
const vecOn = (s, v, b) => { const o = onBody(s, [0, 0, 0], b); return onBody(s, v, b).map((x, i) => x - o[i]); }; // a direction on the trunk
const onHips = p => at(p, (s, g) => ({ to: onBody(s, [0.045, 1.035, 0.178 * g], "pelvis"), palm: [0, -0.1, -g], dir: [0.75, -0.65, -0.1 * g], pole: [-0.75, 0.05, g] }));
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
const knees = (sy, x = 0) => { const th = asn((sy - 0.055) / (TH + LEN.sh)); return { hip: [x + TH * cs(th), 0.055 + TH * sn(th)], tor: 90 - th, hd: -8, leg: { w: 1, up: -(90 - th), kn: th + 8, pf: 42 }, sx: x + (TH + LEN.sh) * cs(th) }; };
// on the back with the shoulders on the floor, the hips raised by a degrees (head to the left)
const sup = (a, o = {}) => ({ hip: [-0.5 + 0.5 * cs(a), 0.115 + 0.5 * sn(a)], tor: -90 - a, hd: a * 0.9 + 6, arm: { to: [-0.02, FL, 0.33], palm: [0, -1, 0], dir: [1, 0, 0.1], pole: [-0.2, 0.5, 1] }, ...o });
const quad = { hip: [0, 0.485], tor: 85, hd: -10 }, kneel = { w: 1, up: 0, kn: 90, pf: 72 };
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
const pu = (sy, o = {}, h = {}) => { const top = plank(TOP, o), p = plank(sy, o); return { ...p, arm: floor((o.hx ?? 0) + top.sx, o.hz ?? 0.25, { pole: [-1, 0.15, 0.95], ...h }) }; };
const dia = { hz: 0.115, hx: -0.07 }, diaH = { dir: [0.75, 0, -0.66], pole: [-1, 0.1, 0.42] };
add("k1", [pu(TOP), pu(0.215)]);
add("k3", [pu(0.515, dia, diaH), pu(0.225, dia, diaH)]);
add("kKnee", [TOP, 0.215].map(y => ({ ...knees(y), arm: floor(knees(TOP).sx, 0.25, { pole: [-1, 0.15, 0.95] }) })));
const inc = sy => { const p = plank(sy, { fp: 48 }); return { ...p, arm: { to: [1.215, 0.485, 0.24], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0.1, 0.9] } }; };
add("kIncl", [inc(0.95), inc(0.68)], { yaw: 30, things: bench(1.13, 1.75, 0.45, 0.36) });
const dec = (sy, o, h) => pu(sy, { y: 0.45, ...o }, h), decC = chair(-0.36, 0.08);
add("bw_decline_push_up", [dec(TOP), dec(0.215)], { things: decC });
add("k3e", [dec(0.515, dia, diaH), dec(0.23, dia, diaH)], { things: decC });
const pike = (la, ta, fp, y, hx, o = {}) => { const a = ball(0, fp, 0.08, y), hip = [a[0] + L * cs(la), a[1] + L * sn(la)]; return { hip, tor: 90 + ta, hd: o.hd ?? 0, leg: toes(0, fp, 0.08, y, { pole: [1, -0.3, 0] }), arm: floor(hx, 0.22, { pole: o.pole || [-1, 0.1, 0.55] }) }; };
add("r1", [pike(60, 49, 48, 0, 1.0, { hd: 10 }), pike(46, 50, 54, 0, 1.0, { hd: -14 })], { yaw: 24 });
add("r1e", [pike(33, 80, 50, 0.45, 0.80, { hd: 6 }), pike(14, 66, 62, 0.45, 0.80, { hd: -14 })], { yaw: 24, things: decC });
const wp = a => ({ ...lean(a), hd: -4, leg: toes(0.105, a > 25 ? 22 : 8), arm: { to: [0.955, 1.21, 0.24], palm: [1, 0, 0], dir: [0, 1, 0], pole: [-0.7, -1, 0.8] } });
add("bw_wall_push_up", [wp(21), wp(35)].map(p => { const a = p.leg.to, t = p.tor; return { ...p, hip: [a[0] + L * sn(t), a[1] + L * cs(t)] }; }), { yaw: -34, things: wall(1.015) });
const arch = k => { const top = plank(0.455, { z: 0.14 }), p = plank(0.455 - 0.23 * k, { z: 0.14 }), y = 9 * k, h = { dir: [0.6, 0, 0.8], pole: [-1, 0.5, 0.8] }; return { ...p, hip: [p.hip[0] * cs(y), p.hip[1], p.hip[0] * sn(y)], yaw: y, arms: [floor(top.sx, 0.48, h), mir(floor(top.sx, 0.48, { ...h, pole: [-0.6, 0.4, 0.3] }))] }; };
add("bw_archer_push_up", arch, { n: 2, yaw: 52, pitch: 20 });
add("bw_scapular_push_up", [{ ...pu(0.445), arms: two({ ...pu(0.445).arm, pr: -20, pole: [-1, 0, 0.1] }), bend: -6 }, { ...pu(0.495), arms: two({ ...pu(0.495).arm, pr: 22, pole: [-1, 0, 0.1] }), bend: 14 }], { yaw: 24 });
add("bw_plank_shoulder_tap", [0, 1].map(k => { const p = { ...pu(TOP, { z: 0.16 }) }, a = pu(TOP, { hz: 0.17, z: 0.16 }).arm; return { ...p, twist: k * 4, arms: [k ? { to: [p.sx + 0.075, 0.505, -0.075], palm: [-0.6, 0.1, -0.5], dir: [0.1, 0.25, -1], pole: [0.3, -1, 0.35] } : a, mir(a)] }; }), { yaw: 48 });
const hs = { hip: [0.055, 1.09], tor: 180, hd: -8, arm: floor(0, 0.22, { dir: [-1, 0, 0.1], pole: [-0.2, 0, 1] }), leg: { up: -4, kn: 0, pf: 30, out: -3 } };
add("bw_wall_handstand_hold", [hs], { yaw: -40, things: wall(0.24, 0.5, 2.1) });
const dip = (sy, tor) => { const sh = [-0.075, sy]; return { hip: [sh[0] - 0.5 * sn(tor), sh[1] - 0.5 * cs(tor)], tor, hd: 4, arm: { to: [-0.15, 0.485, 0.2], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-1, 0.15, 0.12] }, leg: { to: [0.715, 0.075, 0.1], pole: [0.2, 1, 0.1], fp: -28 } }; };
add("bw_chair_dip", [dip(1.0, -9), dip(0.755, -7)], { yaw: 38, things: chair(-0.58, -0.05) });
const te = (a, o) => { const q = ball(0, 40, 0.09), hip = [q[0] + L * cs(a), q[1] + L * sn(a)]; return { hip, tor: 90 - a, ...o, leg: toes(0, 40, 0.09), arm: grab([1.33, 0.965, 0.15], [1, -0.1, 0], [0, -1, 0], [1, -0.9, 0.12]) }; };
add("bw_bodyweight_triceps_extension", [te(50, {}), te(35, { hd: 16 })], { yaw: 26, things: table(1.29, 1.85, 0.955, 0.4) });

// ── pull ──
const doorRow = (lean_, y, z, pole, o) => ({ hip: [sn(-lean_) * L, A0 + cs(lean_) * L], tor: -lean_, twist: 0, legs: [flat(0, 0.09), mir(flat(0, 0.09))], arms: [grab([0.15, y, z], [0.35, 0.1, 1], [1, 0, -0.2], pole), { up: 4, out: 10, el: 14 }], ...o });
add("row1", [doorRow(17, 1.18, 0.23, [-1, -0.6, 0.2], { twist: -14 }), doorRow(3, 1.18, 0.23, [-1, -0.35, 0.12], { twist: 8 })], { yaw: -38, things: jamb });
add("row3", [doorRow(18.5, 1.38, 0.23, [-0.5, 0, 1], { twist: -12 }), doorRow(3, 1.38, 0.23, [-0.45, -0.05, 1], { twist: 10 })], { yaw: -38, things: jamb });
const tr = (hx, tor, h, pole) => ({ hip: [hx, 0.62], tor, leg: flat(0.33, 0.12, { fp: 0 }), arm: grab(h, [0.9, 0.2, 0], [0, 0, -1], pole) });
add("row2", [tr(-0.10, -24, [0.21, 1.02, 0.06], [-0.5, -1, 0.25]), tr(-0.04, 2, [0.23, 1.02, 0.09], [-1, -0.45, 0.3])], { yaw: -40, things: door, tie: { k: "towel", to: [0.545, 1.0, 0.07] } });
const pull = (y, x, z, palm, o = {}) => ({ hip: [x, y], tor: 2, hd: -6, arm: grab([0.05, 2.1, z], [0, 1, 0], [palm, 0, 0], palm > 0 ? [0.25, -1, 0.75] : [1, -1, 0.12]), leg: { up: 6, kn: 42, pf: 40 }, ...o }), H0 = { up: 10, kn: 42, pf: 40 };
add("fw_pull_up", [pull(0.99, 0.03, 0.30, 1), pull(1.395, -0.12, 0.30, 1, { tor: 6, hd: -14 })], { yaw: -36, pitch: 4, things: pbar(2.1) });
add("fw_chin_up", [pull(0.98, 0.03, 0.17, -1), pull(1.395, -0.13, 0.17, -1, { tor: 0, hd: -14 })], { yaw: 34, pitch: 4, things: pbar(2.1) });
add("fw_dead_hang", [pull(0.985, 0.03, 0.24, 1, { hd: 0, leg: H0 })], { yaw: 34, pitch: 4, things: pbar(2.1) });
add("fw_hanging_knee_raise", [pull(0.985, 0.03, 0.24, 1, { hd: 0, leg: H0 }), pull(0.985, -0.01, 0.24, 1, { hd: 8, tor: -8, bend: 26, leg: { up: 100, kn: 105, pf: 30 } })], { yaw: 34, pitch: 4, things: pbar(2.1) });
const inv = sy => { const th = asn((sy - 0.095) / (L + 0.5)), a = [0.95, 0.095]; return { hip: [a[0] - L * cs(th), a[1] + L * sn(th)], tor: -90 + th, hd: 10, leg: { to: [a[0], a[1], 0.08], pole: [0, 1, 0], fp: -68 }, arm: grab([-0.27, 0.825, 0.24], [-0.35, 1, 0], [-1, -0.3, 0], [0.5, -1, 0.55]) }; };
add("bw_inverted_row_table", [inv(0.29), inv(0.565)], { yaw: 32, pitch: 5, things: table(-1.12, -0.25, 0.84, 0.5) });
const prone = (o = {}) => ({ hip: [0, 0.115], tor: 89, hd: -4, leg: { w: 1, up: -90, kn: 0, pf: 72, out: 4 }, ...o });
const lift = b => ({ tor: 90 - b * 0.55, bend: -b });
add("superman", [prone({ arm: { up: 176, out: 10, el: 6, rot: 20 } }), prone({ ...lift(34), hd: -10, arm: { up: 184, out: 10, el: 4, rot: 20 }, leg: { w: 1, up: -103, kn: 0, pf: 72, out: 4 } })], { yaw: 26, pitch: 12 });
add("ytw", [{ up: -8, out: 150, el: 3 }, { up: -8, out: 93, el: 3 }, { up: -12, out: 42, el: 118, tw: 88 }].map(arm => prone({ ...lift(16), arm })), { yaw: 34, pitch: 34 });
add("bw_prone_reverse_snow_angel", [prone({ ...lift(16), arm: { up: -6, out: 158, el: 6 } }), prone({ ...lift(16), arm: { up: -6, out: 14, el: 6 } })], { yaw: 34, pitch: 34 });
add("bw_prone_back_extension", [prone({ arm: { up: -11, out: 12, el: 4 } }), prone({ ...lift(38), hd: -8, arm: { up: -8, out: 14, el: 4 } })], { yaw: 26, pitch: 12 });
const tow = (y, el, up) => ({ hip: [0, 0.915], tor: 2, legs: [{ to: [0.34, y, 0.10], pole: [1, 0.6, 0.1], fp: 18 }, mir(flat(0, 0.09))], arm: { up, out: 6, el, rot: -40, grip: 1 } });
add("bw_towel_biceps_curl", [tow(0.40, 62, 8), tow(0.60, 112, 12)], { yaw: 36, tie: { k: "towel", foot: 0 } });

// ── legs ──
const sq = (y, x, tor, arm = fwd) => ({ hip: [x, y], tor, hd: -tor * 0.45, leg: flat(0, 0.145, { fy: 16, pole: [1, 0, 0.34] }), arm }), SQ = [sq(0.915, 0, 2), sq(0.44, -0.30, 38)];
add("n1", SQ); add("bw_bodyweight_squat", SQ);
add("n1q", [SQ[1], sq(0.60, -0.26, 31), SQ[1], SQ[0]]);
add("fw_goblet_squat", [goblet(sq(0.915, 0, 2)), goblet(sq(0.44, -0.27, 27))], { hold: "goblet" });
const bss = (y, x, tor, o = {}) => ({ hip: [x, y], tor, legs: [flat(0.34, 0.1), mir(toes(-0.47, 58, 0.1, 0.45, { pole: [1, -1, 0] }))], ...o }), bC = chair(-0.72, -0.40);
add("n2", [onHips(bss(0.83, -0.02, 6)), onHips(bss(0.50, -0.10, 16))], { things: bC });
add("fw_dumbbell_bulgarian_split_squat", [bss(0.83, -0.02, 6), bss(0.50, -0.10, 16)].map(p => ({ ...p, arm: { w: 1, up: 2, out: 9, el: 6, grip: 1 } })), { things: bC, hold: "db" });
add("lunge", [onHips({ ...UP, legs: two(flat(0, 0.1)) }), onHips({ hip: [-0.36, 0.505], tor: 6, legs: [flat(0, 0.1), mir(toes(-0.80, 62, 0.1, 0, { pole: [0.3, -1, 0] }))] })], { lift: 0.07 });
add("bw_split_squat", [[0.80, 0.0], [0.50, -0.02]].map(([y, x]) => onHips({ hip: [x, y], tor: 4, legs: [flat(0.36, 0.1), mir(toes(-0.40, 55, 0.1, 0, { pole: [1, -0.8, 0] }))] })));
const su = (hip, tor, l, o = {}) => ({ hip, tor, legs: [flat(0.30, 0.1, { to: [0.30, 0.32 + A0, 0.1] }), l], arm: { up: 8, out: 8, el: 30 }, ...o });
add("bw_step_up", [su([-0.02, 0.86], 13, mir(toes(-0.16, 26, 0.1))), su([0.31, 1.236], 2, mir({ to: [0.28, 0.32 + A0, 0.1], pole: [1, 0, 0.1], fp: 0, toe: 0 }), { arm: { up: 4, out: 8, el: 16 } })], { lift: 0.13, things: box(0.13, 0.72, 0.32) });
const ll = k => clasp({ hip: [-0.02 - 0.20 * k, 0.755 - 0.225 * k, 0.29 * k], tor: 6 + 26 * k, hd: -4 - 6 * k, legs: [flat(0, 0.50, { fy: 10, pole: [1, 0, 0.35] }), mir(flat(0, 0.50, { fy: 10, pole: [1, 0, 0.35] }))] });
add("bw_lateral_lunge", [ll(0), ll(1)].map(p => p), { yaw: 62 });
add("bw_pistol_squat_to_box", [{ hip: [0, 0.915], tor: 2, legs: [{ w: 1, up: 24, kn: 6, pf: -8 }, mir(flat(0, 0.07))], arm: fwd }, { hip: [-0.40, 0.555], tor: 32, hd: -10, legs: [{ w: 1, up: 80, kn: 4, pf: -8 }, mir(flat(0, 0.07))], arm: fwd }], { things: chair(-0.80, -0.36, 0.45) });
add("wallsit", [{ hip: [0, 0.49], tor: 0, leg: flat(0.415, 0.12, { fy: 4 }), arm: { to: [0.235, 0.575, 0.13], palm: [0, -1, 0], dir: [1, 0, -0.1], pole: [-1, 0, 0.6] } }], { things: wall(-0.175, 0.5, 1.7) });
const stepBox = box(-0.06, 0.36, 0.17), calf = (fp, l2) => { const a = ball(0, fp, 0.1, 0.17); return { hip: [a[0] + 0.012, a[1] + L - 0.001], tor: 1, legs: [toes(0, fp, 0.1, 0.17, { toe: fp }), l2 || mir(toes(0, fp, 0.1, 0.17, { toe: fp }))] }; }, cl = { up: -6, kn: 72, pf: 25 };
add("bw_calf_raise", [onHips(calf(-24)), onHips(calf(42))], { yaw: 30, things: stepBox });
add("bw_single_leg_calf_raise", [onHips(calf(-24, cl)), onHips(calf(42, cl))], { yaw: 30, things: stepBox });
add("fw_single_leg_dumbbell_calf_raise", [calf(-24, cl), calf(42, cl)].map(p => ({ ...p, arm: { ...hang, grip: 1 } })), { yaw: 30, things: stepBox, hold: "db" });
add("bw_tibialis_raise", [0, 30].map(f => onHips({ hip: [-0.235, 0.875], tor: -5, leg: { to: [0, A0 + f * 0.0004, 0.1], pole: [1, 0, 0.1], fp: -f, fy: 6, toe: 0 } })), { yaw: 32, things: wall(-0.42, 0.45, 1.8) });
const side = { roll: 90, hip: [0, 0.165], tor: 84, side: 12 }, low = { to: [0.93, 0.05, 0.16], palm: [0, 1, 0.2], dir: [0.4, 0, -1], pole: [0.5, 0, 1] }, prop = { to: [0.34, FL, 0.34], palm: [0, -1, 0], dir: [0.5, 0, 0.8], pole: [0.1, 1, 0.3] };
add("bw_side_lying_leg_raise", [2, 40].map(o => ({ ...side, arms: [prop, low], legs: [{ up: 0, out: o, kn: 0, pf: 10 }, { up: 34, kn: 62, pf: 30, out: 4 }] })), { yaw: 10, pitch: 12 });
const over = { to: [-0.34, A0, 0.34], pole: [0.25, 1, 0.1], fp: 0, fw: [0.35, 0, 1] };
add("bw_side_lying_adductor_raise", [1, -20].map(o => ({ ...side, arms: [prop, low], legs: [over, { up: 0, out: o, kn: 0, pf: 5 }] })), { yaw: 10, pitch: 12 });
const kneeUp = k => ({ ...quad, arm: floor(0.49, 0.18, { pole: [-1, 0, 0.1] }), legs: [k ? { w: 1, up: -92, kn: 88, pf: 0 } : { ...kneel }, kneel] });
add("bw_donkey_kick", [kneeUp(0), kneeUp(1)], { yaw: 24 });
add("bridge", [sup(1), sup(24)].map(p => ({ ...p, leg: flat(0.33, 0.12, { pole: [0.2, 1, 0.1], fy: 3 }) })), { yaw: 26 });
add("sbridge", [[sup(1), 133], [sup(24), 113]].map(([p, u]) => ({ ...p, legs: [{ w: 1, up: u, kn: 6, pf: 5 }, mir(flat(0.33, 0.1, { pole: [0.2, 1, 0], fy: 3 }))] })), { yaw: 26 });
add("n7", [{ ...sup(33), leg: { to: [0.27, 0.095, 0.1], pole: [0.2, 1, 0.1], fp: -14 } }, { ...sup(21), leg: { to: [0.68, 0.095, 0.1], pole: [0.2, 1, 0.1], fp: -30 } }], { yaw: 26, underFoot: "towel" });
const thr = f => ({ hip: [-0.42 + 0.5 * cs(f), 0.50 - 0.5 * sn(f)], tor: -90 + f, hd: 22 - f * 0.4, bend: f > 10 ? 8 : 0 }), thrA = { to: [-0.60, 0.455, 0.50], palm: [0, -1, 0], dir: [-0.5, 0, 1], pole: [1, 0.2, 0.5] }, cc = couch(-1.12, -0.44);
add("bw_single_leg_hip_thrust", [[thr(40), 128], [thr(0), 96]].map(([p, u]) => ({ ...p, arm: thrA, legs: [{ w: 1, up: u + 36, kn: 92, pf: 0 }, mir(flat(0.49, 0.1, { pole: [0.2, 1, 0] }))] })), { yaw: 30, things: cc });
add("fw_dumbbell_hip_thrust", [thr(40), thr(0)].map(p => at({ ...p, leg: flat(0.49, 0.13, { pole: [0.2, 1, 0.1] }) }, (s, g) => ({ to: onBody(s, [0.135, 1.03, 0.19 * g], "pelvis"), palm: vecOn(s, [-0.35, 0, -g], "pelvis"), dir: vecOn(s, [0.1, -1, -0.1 * g], "pelvis"), pole: [-0.2, 0, g, 1], grip: 0.7 }))), { yaw: 30, things: cc, hold: "hip" });
const hinge = (k, o) => ({ hip: [-0.17 * k, 0.915 - 0.055 * k], tor: 1 + 68 * k, hd: -14 * k, ...o });
add("fw_dumbbell_romanian_deadlift", [0, 1].map(k => hinge(k, { leg: flat(0, 0.115), arm: { w: 1, up: 8, out: 5, el: 4, rot: 75, grip: 1 } })), { hold: "db" });
add("bw_single_leg_romanian_deadlift", [0, 1].map(k => ({ hip: [-0.08 * k, 0.915 - 0.02 * k], tor: 1 + 77 * k, hd: -10 * k, legs: [{ w: 1, up: -9 - 77 * k, kn: 36 - 30 * k, pf: 10 }, mir(flat(0, 0.045))], arm: { w: 1, up: 4, out: 4, el: 6 } })), { yaw: 26 });
add("bw_nordic_hamstring_curl", k => { const a = 2 + 62 * k; return { hip: [TH * sn(a), 0.055 + TH * cs(a)], tor: a, hd: -6 * k, arm: { up: 52 + 26 * k, out: 10, el: 78 - 28 * k, rot: 80, fl: -40 }, leg: { w: 1, up: -a, kn: 90 - a, pf: 75 } }; }, { n: 2, yaw: 30, things: [["bar", [-0.36, 0.165, -0.27], [-0.36, 0.165, 0.27], 0.05, "pad"], ["box", [-0.36, 0.06, 0.29], [0.07, 0.24, 0.03], "wood2"], ["box", [-0.36, 0.06, -0.29], [0.07, 0.24, 0.03], "wood2"]] });
add("bw_jump_squat", [{ ...sq(0.53, -0.24, 42), arm: { up: -48, out: 10, el: 8 } }, { hip: [0, 1.17], tor: 0, hd: -8, leg: { to: [0, 0.34, 0.12], pole: [1, 0, 0.1], fp: 58, fy: 5 }, arm: { up: 172, out: 10, el: 6 } }], { yaw: 38 });
const cr = { hip: [-0.16, 0.42], tor: 84, bend: 22, hd: -16, arm: floor(0.40, 0.2, { pole: [-0.6, 0.1, 1] }), leg: toes(0.06, 34, 0.15, 0, { pole: [1, 0.2, 0.5] }) }, bp = pu(TOP, { x: -0.86, hx: 0 });
add("bw_burpee", [{ hip: [0, 1.14], tor: 0, hd: -8, leg: { to: [0, 0.31, 0.12], pole: [1, 0, 0.1], fp: 58, fy: 4 }, arm: { up: 172, out: 10, el: 6, pole: [0.5, -0.3, 1] }, arc: 0.42 }, { ...cr, bob: 0.07 }, { ...bp, bob: 0.07, arm: floor(0.40, 0.2, { pole: [-0.6, 0.1, 1] }) }, { ...cr, arc: 0.42 }], { yaw: 38, lift: 0.07 });
const sw = (hip, tor, arm, o = {}) => ({ hip, tor, leg: flat(0, 0.19, { fy: 12, pole: [1, 0, 0.3] }), arm, ...o });
add("fw_kettlebell_swing", [sw([-0.24, 0.77], 62, { w: 1, up: -24, out: -13, el: 6, rot: 80, grip: 1 }, { hd: -22 }), sw([0.02, 0.905], -4, { w: 1, up: 86, out: -12, el: 6, rot: 80, grip: 1 })], { yaw: 40, hold: "kb" });

// ── core ──
const fore = x => ({ to: [x + 0.25, 0.042, 0.16], palm: [0, -1, 0], dir: [1, 0, -0.1], pole: [-0.9, -1, 0.05] }), pl = plank(0.335, { fp: 78 }), low5 = { ...pl, arm: fore(pl.sx) };
add("b5", [low5, { ...low5, hip: [pl.hip[0], pl.hip[1] - 0.10], tor: 72, bend: -34, hd: 14, bad: true }], { yaw: 26 });
add("b5l", [0, 1].map(k => ({ ...low5, legs: [0, 1].map(i => { const l = i === k ? { to: [ball(0, 78)[0] - 0.02, 0.37, 0.07], pole: [0.2, -1, 0], fp: 84, toe: 20 } : pl.leg; return i ? mir(l) : l; }) })), { yaw: 26 });
const back = (o = {}) => ({ hip: [0, 0.125], tor: -90, hd: 8, ...o }), sideArm = { to: [-0.02, FL, 0.29], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-0.2, 0.6, 1] };
add("b2", [back({ arm: { up: 90, out: 0, el: 2 }, leg: { up: 90, kn: 90, pf: 5 } }), back({ arms: [{ up: 166, out: 4, el: 4 }, { up: 90, out: 0, el: 2 }], legs: [{ up: 90, kn: 90, pf: 5 }, { up: 10, kn: 6, pf: 15 }] })], { yaw: 26, pitch: 12 });
const bic = s => atHead(pin(back({ bend: 40, tor: -70, twist: -34 * s, hd: 14, legs: s > 0 ? [{ up: 18, kn: 6, pf: 20 }, { up: 100, kn: 108, pf: 15 }] : [{ up: 100, kn: 108, pf: 15 }, { up: 18, kn: 6, pf: 20 }] }), "hip", [0, 0.125]));
add("b4", [bic(1), bic(-1)], { yaw: 26, pitch: 12 });
add("birddog", [{ ...quad, arms: [{ w: 1, up: 1, out: 0, el: 1, palm: [0, -1, 0], dir: [1, 0, 0] }, mir(floor(0.49, 0.18, { pole: [-1, 0, 0.1] }))], legs: [kneel, kneel] }, { ...quad, arms: [{ w: 1, up: 91, out: 2, el: 2, palm: [0, -0.35, -1], dir: [1, 0, 0] }, mir(floor(0.49, 0.18, { pole: [-1, 0, 0.1] }))], legs: [kneel, { w: 1, up: -91, kn: 2, pf: 20 }] }], { yaw: 26 });
add("hollow", [back({ tor: -76, bend: 30, hd: 10, arm: { up: 158, out: 6, el: 4 }, leg: { w: 1, up: 107, kn: 2, pf: 45 } })], { yaw: 24 });
add("legraise", [172, 98].map(u => back({ arm: sideArm, leg: { w: 1, up: u, kn: 3, pf: 25, out: -3 } })), { yaw: 26 });
const rc = b => pin({ hip: [0, 0.125], tor: -90 - b / 2, bend: b, hd: 8, arm: sideArm }, "neck", [-0.56, 0.115]);
add("bw_reverse_crunch", [{ ...rc(0), leg: { up: 88, kn: 92, pf: 10 } }, { ...rc(46), leg: { up: 96, kn: 88, pf: 10 } }], { yaw: 26 });
add("bw_crunch", [0, 35].map(b => crossed({ ...back({ tor: -90 + b / 2, bend: b, hd: 6 + b * 0.3 }), leg: flat(0.36, 0.13, { pole: [0.2, 1, 0.1] }) })), { yaw: 26 });
const mc = k => { const p = pu(TOP, { hz: 0.2 }), n = toes(0.70, 58, 0.11, 0, { pole: [1, 0.1, 0.25] }); return { ...p, hip: [p.hip[0], p.hip[1] + 0.03], tor: p.tor + 3.6, legs: k ? [p.leg, mir(n)] : [n, mir(p.leg)], bob: 0.085 }; };
add("bw_mountain_climber", [mc(0), mc(1)], { yaw: 26, lift: 0.07 });
const rt = s => ({ hip: [0, 0.135], tor: -36, bend: 22, hd: 14, twist: 46 * s, leg: { to: [0.63, 0.16, 0.09], pole: [0.1, 1, 0.05], fp: -14 } }), rtA = s => { const c = s ? [0.0, 0.25, 0.32 * s] : [0.10, 0.47, 0]; return [1, -1].map(i => ({ to: [c[0], c[1], c[2] + 0.045 * i], palm: [0, 0, -i], dir: s ? [0.4, -0.6, 0.35 * s] : [1, 0, 0], pole: [-0.5, -0.5, 0.8 * i + 0.4 * s] })); };
add("bw_russian_twist", [0, 1, 0, -1].map(s => { return { ...rt(s), arms: rtA(s) }; }), { yaw: 38, pitch: 12, lab: [0, 1, 0, 1] });
const sp = (hy, tor, o) => ({ roll: 90, hip: [0, hy], tor, arms: [{ to: [0.5, 1.16, 0.0], palm: [0, 0, 1], dir: [0, 1, 0], pole: [-1, 0, 0] }, { to: [0.5, 0.042, 0.25], palm: [0, -1, 0], dir: [0, 0, 1], pole: [0, -1, -0.8] }], ...o });
add("bw_side_plank", [sp(0.345, 72, { legs: [{ up: 0, out: -6, kn: 0, pf: 0 }, { up: 0, out: -6, kn: 0, pf: 0 }] })], { yaw: 16 });
add("bw_knee_side_plank", [sp(0.30, 65, { legs: [{ up: 4, out: -6, kn: 88, pf: 50 }, { up: 4, out: -5, kn: 88, pf: 50 }] })], { yaw: 16 });
add("bw_copenhagen_plank", [sp(0.46, 86, { legs: [{ to: [-0.82, 0.51, 0], pole: [0, 0, 1], pf: 0 }, { to: [-0.80, 0.30, 0.03], pole: [0, 0, 1], pf: 0 }] })], { yaw: 16, things: chair(-1.12, -0.66, 0.45, 0.24) });
add("bw_short_lever_copenhagen_plank", [sp(0.465, 86, { legs: [{ up: 0, out: -3, kn: 88, pf: 30 }, { up: 0, out: -16, kn: 88, pf: 30 }] })], { yaw: 16, things: chair(-0.74, -0.26, 0.45, 0.24).concat([["box", [-0.5, 0.425, -0.35], [0.48, 0.05, 0.3], "wood"]]) });

// ── arms, shoulders, weights ──
const bnch = bench(-1.0, 0.14), lie = { hip: [0, 0.575], tor: -90, hd: 4, leg: flat(0.40, 0.25, { pole: [0.6, 1, 0.3], fy: 12 }) };
add("fw_dumbbell_bench_press", [{ ...lie, arm: grab([-0.48, 1.17, 0.17], [0, 1, 0], [1, 0, 0], [0.4, -0.2, 1]) }, { ...lie, arm: grab([-0.41, 0.80, 0.42], [0, 1, 0.05], [1, 0, 0], [0.45, -1, 0.7]) }], { yaw: 36, things: bnch, hold: "db" });
add("fw_lying_triceps_extension", [6, 100].map(e => ({ ...lie, arm: { up: 98, out: 2, el: e, grip: 1 } })), { yaw: 30, things: bnch, hold: "db" });
add("fw_dumbbell_shoulder_press", [{ ...UP, arm: grab([0.06, 1.60, 0.33], [0, 1, 0], [1, 0, 0], [0.25, -1, 0.5]) }, { ...UP, arm: grab([0.02, 2.05, 0.19], [0, 1, 0], [1, 0, 0], [0.3, -0.2, 1]) }], { hold: "db" });
add("fw_dumbbell_overhead_triceps_extension", [108, 8].map(e => ({ ...UP, arm: { up: 174, out: 6, el: e, grip: 1 } })), { yaw: 40, hold: "db" });
add("fw_dumbbell_lateral_raise", [9, 88].map(o => ({ ...UP, arm: { up: 6, out: o, el: 14, grip: 1 } })), { yaw: 62, hold: "db" });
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
add("cobra", [prone({ tor: 64, bend: -52, hd: -8, arm: floor(0.40, 0.21, { pole: [-1, 0.2, 0.35] }) })], { yaw: 30 });
add("child", [{ hip: [-0.33, 0.275], tor: 95, bend: 26, hd: 4, arm: { to: [0.60, FL, 0.17], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-0.2, 0.3, 1] }, leg: { to: [-0.40, 0.065, 0.09], pole: [1, -0.06, 0.12], pf: 72 } }], { yaw: 28 });
add("w1", [{ up: 178, out: 4 }, { up: 90, out: 6 }, { up: 2, out: 8 }, { up: -78, out: 50 }].map(a => ({ ...UP, arm: { ...a, el: 4 } })), { yaw: 38 });
add("w2", [[38, 24], [-34, 38]].map(([u, k]) => ({ hip: [0, 0.915], tor: u > 0 ? -3 : 7, legs: [{ w: 1, up: u, kn: k, pf: 5 }, mir(flat(0, 0.07))], arms: [{ up: -u * 0.3, out: 12, el: 14 }, { to: [0.10, 1.25, -0.455], palm: [0, 0, -1], dir: [0.3, 1, 0], pole: [-0.2, -1, -0.2] }] })), { things: wallZ(-0.515), yaw: 28 });
const wgs = k => ({ hip: [0.03, 0.42], tor: 79, hd: -4, hy: 40 * k, twist: 62 * k, legs: [flat(0.44, 0.14), mir(toes(-0.76, 62, 0.09, 0, { pole: [0.2, -1, 0] }))], arms: [{ to: [0.5, FL + 1.02 * k, 0.16 + 0.12 * k], palm: k ? [0.2, 0, 1] : [0, -1, 0], dir: k ? [0, 1, 0] : [1, 0, 0.1], pole: k ? [-1, 0, 0.2] : [-1, 0.3, 0.6] }, mir(floor(0.5, 0.19, { pole: [-1, 0, 0.2] }))] });
add("w3", [wgs(0), wgs(1)], { yaw: 42 });
// inchworm: bend down with straight legs, walk the hands out in four steps to a plank, and back
const w4p = pu(TOP, { fp: 60, x: 0.117 }), w4 = t => {
  if (t > 2) t = 4 - t; const e = x => x * x * (3 - 2 * x);
  if (t <= 1) { const k = e(t), p = { hip: [-0.13 * k, 0.918 - 0.013 * k], tor: 1 + 127 * k, bend: 62 * k, hd: 10 * k, leg: flat(0, 0.1) }, s = solve(P({ ...p, arm: hang })), q = Math.max(0, (k - 0.55) / 0.45), h = i => [s.sh[i][0] + 0.03 + (0.33 - s.sh[i][0] - 0.03) * q, Math.max(FL, s.sh[i][1] - 0.515), s.sh[i][2] * 1.15]; return { ...p, arms: [0, 1].map(i => ({ to: h(i), pole: [-0.6, 0, i ? -1 : 1], palm: [0, -q, i ? 1 - q : q - 1], dir: [q, q - 1, 0] })) }; }
  const k = t - 1, fp = 60 * Math.min(1, k * 1.25), end = w4p.hip, an = ball(0.117, 60), af = ball(0.117, fp, 0.1), aa = (Math.atan2(end[0] - an[0], end[1] - an[1]) * 180) / Math.PI, ang = -8.5 + (aa + 8.5) * k;
  const hip = [af[0] + L * 0.998 * sn(ang), af[1] + L * 0.998 * cs(ang)], X = w4p.sx, st = i => { const u = Math.max(0, Math.min(6, k * 6)), n = Math.floor(Math.min(5.999, u)), f = e(u - n), pos = q => (i ? Math.floor(q / 2) : Math.floor((q + 1) / 2)) / 3, x = pos(n) + (pos(n + 1) - pos(n)) * f; return { x: 0.33 + (X - 0.33) * x, y: pos(n + 1) > pos(n) ? Math.sin(Math.PI * (u - n)) * 0.055 : 0 }; }, h = [st(0), st(1)], mx = (h[0].x + h[1].x) / 2;
  // the shoulders are one arm above the hands and one trunk away from the hips
  const tl = 0.44 + 0.06 * k, dx = mx - hip[0], dy = FL - hip[1], d = Math.min(tl + 0.4, Math.hypot(dx, dy)), c = (tl * tl - 0.40 * 0.40 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, tl * tl - c * c)), sh = [hip[0] + (dx * c - dy * hh) / d, hip[1] + (dy * c + dx * hh) / d];
  return { hip, tor: (Math.atan2(sh[0] - hip[0], sh[1] - hip[1]) * 180) / Math.PI, bend: 62 * (1 - k), hd: 10 - 18 * k, leg: toes(0.117, fp, 0.1, 0, { pole: [1, -0.2, 0.05] }), arms: h.map((q, i) => ({ to: [q.x, FL + q.y, i ? -0.19 : 0.19], palm: [0, -1, 0], dir: [1, 0, 0], pole: [-0.6, 0, i ? -1 : 1] })) };
};
add("w4", w4, { n: 4, yaw: 30 });
export default FIGS3;
