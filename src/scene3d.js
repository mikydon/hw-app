// One moment of a 3D exercise figure: the pose, the things around it and the camera (1.11.0).
import { solve, mixPose3, mixArm, mesh, bounds, points, draw3, onBody, onCanvas, project } from "./fig3d.js";
import { FIGS3 } from "./poses3d.js";
import { part, put, turn } from "./parts3d.js"; // what the parts of the machines look like
import "./gym3d.js"; // the exercises on machines and cables
const baseCount = id => { const f = FIGS3[id]; return !f ? 0 : typeof f.poses === "function" ? f.n : f.poses.length; };
// all reps with one side, then the other (units "arm" and "leg", side planks, carries, Pallof): the right side, a short cut, the
// same thing mirrored, like the cable lateral raise (Michael, Dec 24). Exercises that change sides every rep (dead bug, bird dog) don't.
const CUT = new Set(["row1", "row3", "n2", "lunge", "sbridge", "bw_towel_biceps_curl", "bw_single_leg_calf_raise", "bw_side_lying_leg_raise", "bw_side_lying_adductor_raise", "bw_short_lever_copenhagen_plank", "bw_copenhagen_plank", "bw_single_leg_romanian_deadlift", "bw_single_leg_hip_thrust", "bw_split_squat", "bw_step_up", "bw_pistol_squat_to_box", "bw_donkey_kick", "bw_side_plank", "bw_knee_side_plank", "fw_one_arm_dumbbell_row", "fw_dumbbell_bulgarian_split_squat", "fw_single_leg_dumbbell_calf_raise", "fw_suitcase_carry", "fw_band_pallof_press", "mx_half_kneeling_pallof_press"]);
export const isCut = id => CUT.has(id) && id in FIGS3;
export const poseCount = id => baseCount(id) * (isCut(id) ? 2 : 1); // poses n … 2n−1 = the other side
// st = the steps of one side (it ends where it starts); a quick one is shown twice before the sides change
export const cutSteps = (id, st) => { const n = baseCount(id), a = st[0][0], e = st[st.length - 1][1], T = st.reduce((x, q) => x + q[2], 0), one = T < 2.6 && n > 1 || FIGS3[id].track ? [...st, ...st] : st; return [...one, [e, n + a, 0.8, "lin"], ...one.map(q => [q[0] + n, q[1] + n, ...q.slice(2)]), [n + e, a, 0.8, "lin"]]; };
export { baseCount };
// which moment of the figure is the picture of label n (a jump: in the middle of the flight)
export const picOf = (id, n) => { const f = FIGS3[id]; return !f ? n : f.pic && f.pic[n] !== undefined ? f.pic[n] : f.lab ? f.lab.indexOf(n) : n; };
export const stepsOf = id => (FIGS3[id] || {}).steps, bothSides = id => !!(FIGS3[id] || {}).alt;
export const labelOf = (id, i) => { const f = FIGS3[id]; if (f && isCut(id)) i %= baseCount(id); return f && f.lab ? f.lab[i] : i; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// a hand that goes somewhere (not one that stays on the floor or on a bar)
const freeArm = (a, b, n) => { const x = a.arms[n].to, y = b.arms[n].to; return !x || !y || Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) > 0.03; };
// the arms of a jump follow their own smooth curve in time; k is turned back into time (the easings of `moment` in App.jsx)
const swingAt = (F, i, j, k) => { let t = 0, d = 0, how; for (const [a, b, sec, h] of F.steps) { if (a === i && b === j) { d = sec; how = h; break; } t += sec; } t += d * (how === "lin" ? k : how === "in" ? Math.sqrt(k) : how === "out" ? 1 - Math.sqrt(1 - k) : 0.5 - Math.sin(Math.asin(1 - 2 * k) / 3));
  const L = F.swing, m = Math.max(0, L.findIndex((q, n) => n < L.length - 1 && t <= L[n + 1][0])), [t0, y0] = L[m], [t1, y1] = L[m + 1], u = Math.min(1, (t - t0) / (t1 - t0)), sl = n => (n <= 0 || n >= L.length - 1 ? 0 : (L[n + 1][1] - L[n - 1][1]) / (L[n + 1][0] - L[n - 1][0])), w = t1 - t0; return y0 + (y1 - y0) * u * u * (3 - 2 * u) + w * (sl(m) * (u ** 3 - 2 * u * u + u) + sl(m + 1) * (u ** 3 - u * u)); };
const RAD = Math.PI / 180, soft = x => x * x * (3 - 2 * x);
export function poseAt3(id, i, j, k) {
  if (!isCut(id)) return one3(id, i, j, k);
  const n = baseCount(id), a = i >= n ? 1 : 0, b = j >= n ? 1 : 0; if (a === b) { const p = one3(id, i % n, j % n, k); return a ? { ...p, flip: 1 } : p; }
  const q = k > 0.5; return { ...one3(id, (q ? j : i) % n, (q ? j : i) % n, 0), flip: q ? b : a, fade: Math.min(1, Math.max(0, Math.abs(2 * k - 1) * 1.25 - 0.1)) };
}
function one3(id, i, j, k) {
  const F = FIGS3[id], fn = typeof F.poses === "function"; if (fn) return F.poses(F.n > 2 ? (F.row && j === i - 1 ? i - k : F.row ? Math.min(F.n - 1, i + (i === j ? 0 : k)) : (i + (i === j ? 0 : k)) % F.n) : i + (j - i) * k); // row = the poses are a line (there and back), not a circle
  const a = F.poses[i], b = F.poses[j]; if (i === j || (k <= 0 && !F.swing)) return a;
  const p = { ...mixPose3(a, b, k) }, h = Math.sin(Math.PI * k);
  const md = F.mid && F.mid[i < j ? i + "," + j : j + "," + i]; if (md) p.arms = p.arms.map((l, n) => { if (md[n]) { const c = { ...a, arms: a.arms.map((x, i) => (i === n ? md[n] : x)) }; return k < 0.5 ? mixArm(a, c, n, k * 2) : mixArm(c, b, n, k * 2 - 1); } return l; });
  else { const how = ((F.steps || []).find(x => x[0] === i && x[1] === j) || [])[3]; p.arms = p.arms.map((l, n) => (freeArm(a, b, n) ? mixArm(a, b, n, how === "in" ? k ** 0.65 : how === "out" ? soft(1 - Math.sqrt(1 - k)) : k) : l)); }
  if (F.swing) { const up = swingAt(F, i, j, k); p.arms = p.arms.map((l, n) => { const x = a.arms[n], y = b.arms[n]; return { up, out: x.out + (y.out - x.out) * k, el: x.el + (y.el - x.el) * k }; }); }
  // a jump: between leaving the floor (pose fly[0]) and landing (fly[1]) everything flies h metres high, like a real jump
  if (F.fly && i === F.fly[0] && j === F.fly[1]) { const up = 4 * F.fly[2] * k * (1 - k); p.hip = add([p.hip[0], p.hip[1], p.hip[2] || 0], [0, 1, 0], up); p.legs = p.legs.map(l => (l.to ? { ...l, to: add(l.to, [0, 1, 0], up) } : l)); return p; }
  // a foot that goes somewhere else is lifted on the way (on a box: first up, then forward), the body rises a little with every step
  if (F.lift) p.legs = p.legs.map((l, n) => { const x = a.legs[n].to, y = b.legs[n].to; if (x && y && Math.abs(x[1] - y[1]) > 0.2) { const e = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, up = y[1] > x[1], q = up ? k : 1 - k, [lo, hi] = up ? [x, y] : [y, x], kx = e((q - 0.32) / 0.68), ky = e(q / 0.62); return { ...l, to: [lo[0] + (hi[0] - lo[0]) * kx - 0.05 * Math.sin(Math.PI * Math.min(1, q / 0.6)), lo[1] + (hi[1] - lo[1]) * ky + 0.05 * Math.sin(Math.PI * q), lo[2] + (hi[2] - lo[2]) * q] }; } return x && y && Math.hypot(x[0] - y[0], x[2] - y[2]) > 0.12 ? { ...l, to: add(l.to, [0, 1, 0], h * F.lift) } : l; });
  if (a.bob) { p.hip = add([p.hip[0], p.hip[1], p.hip[2] || 0], [0, 1, 0], h * a.bob); if (a.tor > 45) p.tor += h * a.bob * 115; } // (on the hands: only the hips go up)
  return p;
}
export const thingsOf = (id, s, look, p) => things(FIGS3[id], s, look, p); // for the tests
const NOFIT = new Set(["wall", "metal"]);
// the parts of a machine at this moment (gym3d.js): the same kinds as `things`, but they move with the person. ["box", middle,
// size, colour, tilt in degrees or a matrix], ["bar", from, to, radius, colour, sides], ["ball", middle, radius, colour]
export const gearOf = (id, s, p) => (FIGS3[id].gear ? FIGS3[id].gear(s, p) : []);
// the things as a mesh; col = { wood, wood2, pad, pad2, wall, metal, weight, towel, band }
const seenOf = new Map(); // what is known about the parts of a machine: which of them change their shape
function things(F, s, col, p, cam) {
  const m = mesh(), dz = F.shiftZ || 0, zz = v => (dz ? [v[0], v[1], v[2] + dz] : v);
  // turned by hand: a wall or a door between the eye and the person is left out (with what hangs on it)
  const side = e => (a => Math.max(...(F.things || []).filter(([k, , b, c]) => k === "box" && c === "wall" && [...b].sort((x, y) => y - x)[1] > 0.4).map(([, q]) => (q[0] - a[0]) * e[0] + (q[1] - a[1]) * e[1] + (q[2] + dz - a[2]) * e[2])))(cam.c), front = cam && side(cam.eye) > Math.max(0.1, side(eyeOf({ yaw: F.yaw, pitch: F.pitch })) + 0.15);
  for (const [k, a, b, c, d] of F.things || []) if (!front || !["wall", "metal"].includes(k === "bar" ? d : c)) put(m, [k, zz(a), k === "bar" ? zz(b) : b, c, d], col);
  if (F.gear) { const G = F.gear(s, p); let q = seenOf.get(F); if (!q || q.n !== G.length) seenOf.set(F, q = { n: G.length, k: [], loose: new Set() }); G.forEach((g, i) => put(m, g, col, i, q)); }
  const w = col.weight, db = (c, ax, l = 0.075) => { m.bar(add(c, ax, -l), add(c, ax, l), 0.014, col.metal); for (const g of [1, -1]) put(m, ["bar", add(c, ax, g * l), add(c, ax, g * (l + 0.075)), 0.052, "weight", 14], col); };
  if (F.hold === "db") for (const i of F.holdI || [0, 1]) db(s.gr[i], s.Rh[i][2]);
  // the dumbbell stands upright, its upper head between both hands (on the heels of the palms, the fingers up around it)
  if (F.hold === "goblet") { const up = s.Rc.slice(3, 6), c = add(add(add(s.wr[0], add(s.wr[1], s.wr[0], -1), 0.5), s.Rc.slice(0, 3), 0.012), up, 0.030), R = 0.078, H = 0.09, B = 0.15; m.bar(add(c, up, -B), c, 0.016, col.metal); m.bar(c, add(c, up, H), R, w, 16); m.bar(add(c, up, -B - H), add(c, up, -B), R, w, 16); }
  if (F.hold === "hip") db(onBody(s, [...p.db, 0], "pelvis"), [0, 0, 1], 0.12);
  if (F.hold === "kb") { const c = add(s.gr[0], add(s.gr[1], s.gr[0], -1), 0.5), d = [0, 1, 2].map(i => (s.gr[0][i] + s.gr[1][i]) / 2 - (s.el[0][i] + s.el[1][i]) / 2), l = Math.hypot(...d), u = d.map(x => x / l), sd = [0, 0, 1], e = 0.090, kb = (k, a, b, r) => put(m, k === "bar" ? [k, a, b, r, "bell"] : [k, a, b, "bell"], col); kb("bar", add(c, sd, -e + 0.012), add(c, sd, e - 0.012), 0.0155); for (const g of [1, -1]) { kb("ball", add(add(c, sd, (e - 0.012) * g), u, 0.004), 0.016); kb("bar", add(add(c, sd, (e - 0.012) * g), u, 0.004), add(add(c, sd, 0.062 * g), u, 0.10), 0.0155); } kb("ball", add(c, u, 0.16), 0.098); }
  const T = F.tie; if (T) { const r = T.k === "band" ? 0.009 : 0.013, q = col[T.k], ln = (a, b) => m.bar(a, b, r, q, 8);
    // a loop band, after photos (StrengthLog, BarBend): flat, folded double, the fists hold it at the side of the thumbs, the end of the loop hangs out at the little finger
    const flat = (Q, w) => Q.slice(1).forEach((b, i) => { const a = Q[i], d = b.map((v, n) => v - a[n]), o = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], one = x => { const l = Math.hypot(...x) || 1; return x.map(v => v / l); }, h = one(o(o(d, w), d)).map(v => v * 0.011), n = one(o(h, d)); part(m, ["bar", a, b, 0.004, "band", [h, h, n, n]], col); });
    const end = (h, k) => add(s.gr[h], s.Rh[h][2], k * (h ? -1 : 1));
    if (T.hands) { flat([end(0, 0.05), end(1, 0.05)], [0, 1, 0]); for (const h of [0, 1]) { const e = end(h, -0.046), o = add(s.gr[h], s.Rh[h][2], 0).map((v, i) => (end(h, -1)[i] - s.gr[h][i])), at = (x, y) => add(add(e, o, x), [0, -1, 0], y); m.bar(end(h, 0.05), e, 0.010, q, 8); flat([e, at(0.030, 0.012), at(0.046, 0.045), at(0.046, 0.085), at(0.028, 0.112), at(0.008, 0.095), at(-0.002, 0.055), at(0.004, 0.018), e], [1, 0, 0]); } }
    else if (T.pair) for (const i of [0, 1]) ln(s.gr[i], i ? [T.to[0], T.to[1], -T.to[2]] : T.to); else if (T.both) { const c = s.gr[0].map((v, i) => (v + s.gr[1][i]) / 2), d = s.gr[0].map((v, i) => v - s.gr[1][i]), l = Math.hypot(...d), a = d.map(v => v / l), e = k => add(c, a, k * (l / 2 + 0.049)); // the end of the loop stands in both fists, one above the other; its two strands leave above the upper and below the lower one
      for (const k of [1, -1]) { const p = e(k), t = add(T.to, [0, 1, 0], 0.014 * k), w = t.map((v, i) => v - p[i]), n = Math.hypot(...w), o = add(add(p, w.map(v => v / n), 0.075), a, 0.004 * k); flat([p, add(p, a, 0.006 * k), o, t], a); } m.bar(e(1), e(-1), 0.010, q, 8); } else if (T.foot !== undefined) { const f = add(add(s.toe[T.foot], s.an[T.foot], 1).map(v => v / 2), [0, -0.055, 0]); for (const i of [0, 1]) ln(s.gr[i], add(f, [0, 0, i ? -0.05 : 0.05])); ln(add(f, [0, 0, 0.05]), add(f, [0, 0, -0.05])); } else for (const i of [0, 1]) ln(s.gr[i], T.to); }
  if (F.track) for (let i = -2; i <= 3; i++) { const x = i * F.track - (p.track % F.track), w = 1 - (x / 0.95) ** 2; if (w > 0.05) m.box([x, 0.002, 0], [0.022, 0.004, 0.62 * w], col.wood2); } // marks on the floor that go by
  if (F.underFoot) for (const i of [0, 1]) m.box([s.an[i][0] + 0.0, 0.008, s.an[i][2]], [0.2, 0.014, 0.13], col[F.underFoot]);
  return m;
}
const cams = {};
const ptsMade = new Map(); // everything that has to fit into the picture, at every moment of the exercise
function ptsOf(id) {
  if (ptsMade.has(id)) return ptsMade.get(id); const F = FIGS3[id], n = poseCount(id), pts = [];
  for (let i = 0; i < n; i++) for (const k of n < 2 ? [0] : typeof F.poses === "function" ? [0, 0.25, 0.5, 0.75] : [0, 0.5]) pts.push(...points(solve(poseAt3(id, i, (i + 1) % n, k))));
  if (F.fit) for (const q of F.fit) pts.push(q);
  // the whole machine is in the picture, at every moment
  if (F.gear) for (let i = 0; i < baseCount(id); i++) { const q = one3(id, i, i, 0), c = "cable"; for (const [k, a, b, r, d] of F.gear(solve(q), q)) { if (k === "ball") pts.push([...a, b]); else if (k === "bar") { if (d !== c) pts.push([...a, r], [...b, r]); } else { const R = turn(d) || [1, 0, 0, 0, 1, 0, 0, 0, 1]; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([0, 1, 2].map(n => a[n] + R[n] * x * b[0] / 2 + R[3 + n] * y * b[1] / 2 + R[6 + n] * z * b[2] / 2)); } } }
  const dz = F.shiftZ || 0; for (const [k, a, b, c, d] of F.things || []) { if (NOFIT.has(k === "box" || k === "ball" ? c : d)) continue; if (k === "box") for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([a[0] + x * b[0] / 2, a[1] + y * b[1] / 2, a[2] + z * b[2] / 2 + dz]); }
  ptsMade.set(id, pts); return pts;
}
export function camera(id, look) {
  if (cams[id]) return cams[id]; const F = FIGS3[id], cam = { yaw: F.yaw, pitch: F.pitch, floor: true };
  cam.box = bounds(ptsOf(id), cam, 0.05); if (F.dx) { cam.box[0] += F.dx; cam.box[1] += F.dx; } return (cams[id] = cam); // dx = the person stands further left (room for the magnifier)
}
// The big picture people turn with a finger (Michael, Dec 25). v = { yaw, pitch: degrees away from the usual view, zoom, x, y: moved by
// (metres) }. The size never depends on how far it is turned, so nothing grows or shrinks on the way around
const eyeOf = cam => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => project(cam, v)[2]); // the direction to the eye
const TURN = new Map(); export const PITCH = [0, 88];
export function turned(id, v, flip) {
  let q = TURN.get(id); if (!q) { const F = FIGS3[id], P = [...ptsOf(id), ...((F.view2 || {}).fit || [])], c = [0, 1, 2].map(i => (Math.min(...P.map(p => p[i] - (p[3] || 0))) + Math.max(...P.map(p => p[i] + (p[3] || 0)))) / 2); for (let n = 1; n < 400; n++) { let f = P[0], m = -1; for (const p of P) { const d = Math.hypot(p[0] - c[0], p[2] - c[2]) + (p[3] || 0); if (d > m) { m = d; f = p; } } c[0] += (f[0] - c[0]) / (n + 1); c[2] += (f[2] - c[2]) / (n + 1); } /* the middle of the smallest circle around everything */ TURN.set(id, q = { c, r: Math.max(...P.map(p => Math.hypot(p[0] - c[0], p[2] - c[2]) + (p[3] || 0))), h: Math.max(...P.map(p => Math.abs(p[1] - c[1]) + (p[3] || 0))) }); }
  const F = FIGS3[id], pitch = Math.max(PITCH[0], Math.min(PITCH[1], F.pitch + v.pitch)), g = flip ? -1 : 1, cam = { yaw: F.yaw + v.yaw * g, pitch, free: 1 }, o = project(cam, q.c), a = pitch * RAD, z = v.zoom || 1, w = (q.r + 0.04) / z, h = (q.h * Math.cos(a) + q.r * Math.sin(a) + 0.04) / z, x = o[0] - (v.x || 0) * g, y = o[1] - (v.y || 0);
  cam.box = [x - w, x + w, y - h, y + h]; cam.w = q.r + 0.04; cam.h = h * z; cam.eye = eyeOf(cam); cam.c = q.c; return cam;
}
// On a machine the other side is not a walk around it but a cut like in a video: the picture fades and comes back mirrored
// (p.flip, p.fade 0…1, `turns` in gym3d.js), so the working side is always the near one and the machine never hides it.
let cutCv = null;
export function drawFigure(cv, id, i, j, k, look, mus, view) { // view = turned by a finger (`turned`)
  const F = FIGS3[id], p = poseAt3(id, i, j, k); if (!p.flip && (p.fade ?? 1) >= 1) return drawScene(cv, id, F, p, look, mus, view);
  cutCv = cutCv || document.createElement("canvas"); if (cutCv.width !== cv.width || cutCv.height !== cv.height) { cutCv.width = cv.width; cutCv.height = cv.height; } const ok = drawScene(cutCv, id, F, p, look, mus, view), c = cv.getContext("2d"), W = cv.width, H = cv.height, whole = p.flip && (view || !F.view2); if (!ok) return ok;
  c.clearRect(0, 0, W, H); c.save(); c.globalAlpha = p.fade ?? 1; if (whole) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(cutCv, 0, 0); c.restore(); return ok;
}
function drawScene(cv, id, F, p, look, mus, view) {
  const s = solve(p), cam = view ? turned(id, view, p.flip) : camera(id), m = things(F, s, look, p, view && cam); if (F.view2 && !view) return twoViews(cv, id, F, s, cam, look, mus, m, p.flip); const ok = draw3(cv, s, cam, look, mus, m); if (!ok) return ok;
  if (F.line) bodyLine(cv, s, cam, p.bad); if (F.lens && !view && !(cv.clientHeight > 0 && cv.clientHeight < 120)) /* on a thumbnail it is only a black dot */ lensOver(cv, id, F, look, mus); return ok;
}
// the same moment from a second side, next to the first one (Michael, Dec 24: the Pallof press "also from above", so it is
// clear that the band pulls from the side). F.view2 = { yaw, pitch, fit: more points that must be seen }
let side2 = null; const cams2 = {};
function twoViews(cv, id, F, s, cam, look, mus, m, flip) { // flip = the other side: every view is mirrored in its own place
  const W = cv.width, H = cv.height, pad = Math.round(H * 0.03), w2 = Math.round(W * 0.43), w1 = W - w2 - pad, h2 = H - 2 * pad, c = cv.getContext("2d"); side2 = side2 || [0, 1].map(() => document.createElement("canvas"));
  const put = (n, w, h, k) => { const q = side2[n]; if (q.width !== w || q.height !== h) { q.width = w; q.height = h; } return draw3(q, s, k, look, mus, m); };
  if (!cams2[id]) { const V = F.view2, n = poseCount(id), pts = [...(V.fit || [])]; for (let i = 0; i < n; i++) for (const k of [0, 0.5]) pts.push(...points(solve(poseAt3(id, i, (i + 1) % n, k)))); cams2[id] = { yaw: V.yaw, pitch: V.pitch, floor: true, box: bounds(pts, V, 0.05) }; }
  if (!put(0, w1, H, cam) || !put(1, w2, h2, cams2[id])) return false; c.clearRect(0, 0, W, H); const img = (q, x, y) => { c.save(); if (flip) { c.translate(2 * x + q.width, 0); c.scale(-1, 1); } c.drawImage(q, x, y); c.restore(); }; img(side2[0], 0, 0);
  const x = W - w2 - pad, r = H * 0.05; c.save(); c.beginPath(); if (c.roundRect) c.roundRect(x, pad, w2, h2, r); else c.rect(x, pad, w2, h2); c.fillStyle = look.lens || (look.light ? "#e3e8f2" : "#1c2230"); c.fill(); c.clip(); img(side2[1], x, pad); c.restore(); return true;
}
// a straight back is what keeps these exercises safe: written under the figure (Michael, Dec 24: a line on the person looked odd)
export const backOf = id => !!(FIGS3[id] || {}).back;
// the line of the body from the ear over the shoulder and the hip to the ankle: straight = green, bent = red
function bodyLine(cv, s, cam, bad) {
  const c = cv.getContext("2d"), w = Math.max(2, cv.width * 0.014), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2), at = [mid(s.sh[0], s.sh[1]), s.hip, mid(s.kn[0], s.kn[1]), mid(s.an[0], s.an[1])].map(p => onCanvas(cam, p, cv.width, cv.height)), up = 0;
  c.lineCap = c.lineJoin = "round"; c.lineWidth = w; c.strokeStyle = bad ? "#ff8a80" : "#5ee0a0"; c.beginPath(); c.moveTo(at[0][0], at[0][1] - up); if (bad) c.quadraticCurveTo(at[1][0], at[1][1] - up * 0.72, at[3][0], at[3][1] - up); else c.lineTo(at[3][0], at[3][1] - up); c.stroke();
}
// a magnifying glass in the free corner: a still photo of the hands at the start (Michael, Dec 23), big and sharp (made twice
// as large as it is shown); L = { r: how much is seen, at: from the wrists, yaw, pitch, one: only the right arm, things: with the frame (box = only a piece of it, ghost = the rest of it, see-through), right: in the right corner, size }
const photos = new Map();
// a box one can see through: thin glass walls with clear edges (what goes on above the hand: the frame does not end there, but the hand must be seen; Michael, Dec 25)
function ghost(cv, cam, [m, d]) {
  const c = cv.getContext("2d"), at = (x, y, z) => onCanvas(cam, [m[0] + x * d[0] / 2, m[1] + y * d[1] / 2, m[2] + z * d[2] / 2], cv.width, cv.height), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]], lo = R.map(([x, z]) => at(x, -1, z)), up = R.map(([x, z]) => at(x, 1, z));
  c.save(); c.fillStyle = "rgba(125,155,220,.17)"; c.strokeStyle = "rgba(150,178,235,.8)"; c.lineWidth = Math.max(1.5, cv.width * 0.006); c.lineJoin = "round";
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; c.beginPath(); c.moveTo(...lo[i]); c.lineTo(...lo[n]); c.lineTo(...up[n]); c.lineTo(...up[i]); c.closePath(); c.fill(); c.beginPath(); c.moveTo(...lo[i]); c.lineTo(...up[i]); c.stroke(); } c.restore();
}
function lensOver(cv, id, F, look, mus) {
  const W = cv.width, H = cv.height, d = Math.round(H * (F.lens.size || 0.46)), pad = Math.round(H * 0.03), c = cv.getContext("2d"), L = F.lens, key = id + d + look.skin + look.hot; let glass = photos.get(key);
  if (!glass) { if (photos.size > 5) photos.clear(); glass = document.createElement("canvas"); glass.width = glass.height = d * 2; const p = F.poses[0], s = solve(p), at = L.at, o = [0, 1, 2].map(i => (L.one ? s.wr[0][i] : (s.wr[0][i] + s.wr[1][i]) / 2) + (at[i] || 0));
    const cam = { yaw: L.yaw ?? -90, pitch: L.pitch ?? 88, cut: L.one ? /^(arm.|elbH|fore|foreT|hand|fin.|thb2?)R$/ : /^(fore|hand|fin|thb)/ }, q = project(cam, o); cam.box = [q[0] - L.r, q[0] + L.r, q[1] - L.r, q[1] + L.r]; if (draw3(glass, s, cam, look, mus, L.things ? things(L.box ? { ...F, things: L.box } : F, s, look, p) : null)) photos.set(key, glass);
    if (L.ghost) ghost(glass, cam, L.ghost); }
  const X = L.right ? W - d - pad : pad, x = X + d / 2, y = pad + d / 2, r = d / 2 - 2; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = look.lens || (look.light ? "#e3e8f2" : "#1c2230"); c.fill(); c.clip(); c.imageSmoothingQuality = "high"; c.drawImage(glass, X, pad, d, d); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = Math.max(2, H * 0.012); c.strokeStyle = look.hot; c.stroke();
}

// 2.0.0: the exercise in a painted room (room.js). The room gives the camera and its light; the machine, the pose and the change of
// sides are the same as everywhere. cam = { yaw, pitch, box }, mx = the pixel the other side is mirrored around, light(flip) = the look
export function drawInRoom(cv, id, i, j, k, light, mus, cam, mx, other) { // other = the same exercise with the other leg
  const F = FIGS3[id], p = other ? { ...poseAt3(id, i, j, k), flip: 1 } : poseAt3(id, i, j, k), s = solve(p), look = light(!!p.flip), m = things(F, s, look, p); if (!p.flip && (p.fade ?? 1) >= 1) return draw3(cv, s, cam, look, mus, m);
  cutCv = cutCv || document.createElement("canvas"); if (cutCv.width !== cv.width || cutCv.height !== cv.height) { cutCv.width = cv.width; cutCv.height = cv.height; }
  const q = p.flip ? { ...cam, box: [cam.box[0] + (cam.box[1] - cam.box[0]) * (2 * mx - cv.width) / cv.width, cam.box[1] + (cam.box[1] - cam.box[0]) * (2 * mx - cv.width) / cv.width, cam.box[2], cam.box[3]] } : cam; // moved, so that mirrored around the middle it lands on its place
  if (!draw3(cutCv, s, q, look, mus, m)) return false; const c = cv.getContext("2d"), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H); c.save(); c.globalAlpha = p.fade ?? 1; if (p.flip) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(cutCv, 0, 0); c.restore(); return true;
}
export const roomBounds = (id, cam) => bounds(ptsOf(id), cam, 0); // [left, right, down, up] in metres, at every moment of the exercise
export const yawOf = id => FIGS3[id].yaw;
// the person alone at every moment, with what is in his hands but without the machine: this is what must never leave the picture of the room
const bodies = new Map();
export function bodyBounds(id, cam) {
  const key = id + cam.yaw + "_" + cam.pitch; if (bodies.has(key)) return bodies.get(key); const F = FIGS3[id], n = poseCount(id), pts = [];
  for (let i = 0; i < n; i++) for (const k of n < 2 ? [0] : [0, 0.25, 0.5, 0.75]) { const s = solve(poseAt3(id, i, (i + 1) % n, k)); pts.push(...points(s)); if (F.hold) for (const g of s.gr) pts.push([...g, 0.09]); }
  const b = bounds(pts, cam, 0); bodies.set(key, b); return b;
}

// The mat of the room (2.0.0, Michael, Dec 28: "sometimes they are off the mat"). A mat painted in the picture could never fit all exercises: every one
// is seen from its own side and takes its own place. So the app lays it under the exercise: a normal one (1.83 × 0.72 m) in the middle of everything
// that touches the floor at any moment, a bigger one when that needs more room; it ends at a wall or a door frame. Machines and walking have none.
const mats = new Map(), FLOOR = 0.075;
export function matOf(id) {
  if (mats.has(id)) return mats.get(id); const F = FIGS3[id]; let q = null;
  if (F && !F.gear && !F.track) {
    const n = baseCount(id), x = [9, -9], z = [9, -9], dz = F.shiftZ || 0, see = (c, px, pz) => { c[0] = Math.min(c[0], px); c[1] = Math.max(c[1], pz); };
    for (let i = 0; i < n; i++) for (const k of n < 2 ? [0] : [0, 0.25, 0.5, 0.75]) { const s = solve(one3(id, i, (i + 1) % n, k)), all = points(s); for (const h of [0, 1]) { const a = s.an[h], t = s.tip[h], l = Math.hypot(t[0] - a[0], t[2] - a[2]) || 1; all.push([a[0] - (t[0] - a[0]) / l * 0.05, a[1] - 0.05, a[2] - (t[2] - a[2]) / l * 0.05, 0.035], [s.toe[h][0], s.toe[h][1], s.toe[h][2], 0.05]); } for (const [a, b, c, r] of all) if (b - r < FLOOR) { see(x, a - r, a + r); see(z, c - r, c + r); } }
    if (x[0] === 9) for (const [k, a, b, c] of F.things || []) if (k === "box" && c !== "wall" && a[1] - b[1] / 2 < 0.03) { see(x, a[0] - b[0] / 2, a[0] + b[0] / 2); see(z, a[2] + dz - b[2] / 2, a[2] + dz + b[2] / 2); } // he stands on a step: the mat is under the step
    if (x[0] < 9) {
      const fit = (c, l, more) => { const w = Math.max(l, c[1] - c[0] + 2 * more), m = (c[0] + c[1]) / 2; return [m - w / 2, m + w / 2]; }, X = fit(x, 1.83, 0.09), Z = fit(z, 0.72, 0.07); // a wall in front, behind or beside him: the mat is pushed away from it, never under it
      for (const [k, a, b, c] of F.things || []) if (k === "box" && ["wall", "wood2", "wood"].includes(c) && a[1] - b[1] / 2 < 0.05 && a[1] + b[1] / 2 > 1.2) for (const [M, c2, i, o] of [[X, x, 0, 0], [Z, z, 2, dz]]) { const lo = a[i] + o - b[i] / 2 - 0.01, hi = a[i] + o + b[i] / 2 + 0.01; if (b[i] > 0.6) continue; const l = Math.min(hi, c2[0] - 0.02), r = Math.max(lo, c2[1] + 0.02); if (hi <= c2[0] + 0.1 && M[0] < l) { M[1] += l - M[0]; M[0] = l; } else if (lo >= c2[1] - 0.1 && M[1] > r) { M[0] -= M[1] - r; M[1] = r; } }
      q = { x: X, z: Z, foot: [...x, ...z] };
    }
  }
  mats.set(id, q); return q;
}
// how far the change to the other side is: 0 = the first side, 1 = the mirrored one
export const flipOf = (id, i, j, k) => { if (!isCut(id)) return 0; const n = baseCount(id), a = i >= n ? 1 : 0, b = j >= n ? 1 : 0; return a + (b - a) * soft(Math.max(0, Math.min(1, k))); };
