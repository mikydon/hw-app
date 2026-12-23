// One moment of a 3D exercise figure: the pose, the things around it and the camera (1.11.0).
import { solve, mixPose3, mesh, bounds, points, draw3, onBody, onCanvas, project } from "./fig3d.js";
import { FIGS3 } from "./poses3d.js";
// a limb given by angles next to one given by its end: the first is turned into the second kind, so they can be mixed
const mid3 = (a, b, m, q) => { const c = [0, 1, 2].map(i => m[i] - (a[i] + b[i]) / 2); const l = Math.hypot(...c); return l < 0.012 ? q : c.map(v => v / l); };
for (const F of Object.values(FIGS3)) if (Array.isArray(F.poses)) for (const [key, end] of [["arms", "wr"], ["legs", "an"]]) for (const i of [0, 1]) {
  const has = F.poses.map(p => !!p[key][i].to); if (has.every(x => x === has[0])) continue;
  F.poses = F.poses.map((p, n) => { if (has[n]) return p; const s = solve(p), l = p[key].slice(), arm = key === "arms";
    l[i] = arm ? { to: s.wr[i], pole: l[i].pole || mid3(s.sh[i], s.wr[i], s.el[i], s.Rc.slice(0, 3).map(v => -v)), dir: s.Rh[i][0], palm: s.Rh[i][1], grip: l[i].grip || 0 } : { ...l[i], to: s.an[i], pole: s.kf[i], up: undefined, kn: undefined }; return { ...p, [key]: l }; });
  F.fixed = true;
}
export const poseCount = id => { const f = FIGS3[id]; return !f ? 0 : typeof f.poses === "function" ? f.n : f.poses.length; };
// which moment of the figure is the picture of label n (a jump: in the middle of the flight)
export const picOf = (id, n) => { const f = FIGS3[id]; return !f ? n : f.pic && f.pic[n] !== undefined ? f.pic[n] : f.lab ? f.lab.indexOf(n) : n; };
export const stepsOf = id => (FIGS3[id] || {}).steps, bothSides = id => !!(FIGS3[id] || {}).alt;
export const labelOf = (id, i) => { const f = FIGS3[id]; return f && f.lab ? f.lab[i] : i; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export function poseAt3(id, i, j, k) {
  const F = FIGS3[id], fn = typeof F.poses === "function"; if (fn) return F.poses(F.n > 2 ? (F.row && j === i - 1 ? i - k : F.row ? Math.min(F.n - 1, i + (i === j ? 0 : k)) : (i + (i === j ? 0 : k)) % F.n) : i + (j - i) * k); // row = the poses are a line (there and back), not a circle
  const a = F.poses[i], b = F.poses[j]; if (i === j || k <= 0) return a;
  const p = { ...mixPose3(a, b, k) }, h = Math.sin(Math.PI * k);
  const md = F.mid && F.mid[i < j ? i + "," + j : j + "," + i]; if (md) p.arms = p.arms.map((l, n) => (md[n] ? (k < 0.5 ? mixPose3(a.arms[n], md[n], k * 2) : mixPose3(md[n], b.arms[n], k * 2 - 1)) : l));
  // a jump: between leaving the floor (pose fly[0]) and landing (fly[1]) everything flies h metres high, like a real jump
  if (F.fly && i === F.fly[0] && j === F.fly[1]) { const up = 4 * F.fly[2] * k * (1 - k); p.hip = add([p.hip[0], p.hip[1], p.hip[2] || 0], [0, 1, 0], up); p.legs = p.legs.map(l => (l.to ? { ...l, to: add(l.to, [0, 1, 0], up) } : l)); return p; }
  // a foot that goes somewhere else is lifted on the way (on a box: first up, then forward), the body rises a little with every step
  if (F.lift) p.legs = p.legs.map((l, n) => { const x = a.legs[n].to, y = b.legs[n].to; if (x && y && Math.abs(x[1] - y[1]) > 0.2) { const e = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, up = y[1] > x[1], q = up ? k : 1 - k, [lo, hi] = up ? [x, y] : [y, x], kx = e((q - 0.32) / 0.68), ky = e(q / 0.62); return { ...l, to: [lo[0] + (hi[0] - lo[0]) * kx - 0.05 * Math.sin(Math.PI * Math.min(1, q / 0.6)), lo[1] + (hi[1] - lo[1]) * ky + 0.05 * Math.sin(Math.PI * q), lo[2] + (hi[2] - lo[2]) * q] }; } return x && y && Math.hypot(x[0] - y[0], x[2] - y[2]) > 0.12 ? { ...l, to: add(l.to, [0, 1, 0], h * (y[0] < x[0] && a.bob === 0.028 ? 0.012 : F.lift)) } : l; });
  if (a.arc) p.arms = p.arms.map(l => (l.to ? { ...l, to: add(l.to, [1, 0, 0], h * a.arc) } : l)); // the hands swing past the front, not through the body
  if (a.bob) { p.hip = add([p.hip[0], p.hip[1], p.hip[2] || 0], [0, 1, 0], h * a.bob); if (a.tor > 45) p.tor += h * a.bob * 115; } // (on the hands: only the hips go up)
  return p;
}
const NOFIT = new Set(["wall", "metal"]);
// the things as a mesh; col = { wood, wood2, pad, pad2, wall, metal, weight, towel, band }
function things(F, s, col, p) {
  const m = mesh(), dz = F.shiftZ || 0, zz = v => (dz ? [v[0], v[1], v[2] + dz] : v);
  for (const [k, a, b, c, d] of F.things || []) { if (k === "box") m.box(zz(a), b, col[c]); else if (k === "bar") m.bar(zz(a), zz(b), c, col[d]); else m.ball(zz(a), b, col[c]); }
  const w = col.weight, db = (c, ax, l = 0.075) => { m.bar(add(c, ax, -l), add(c, ax, l), 0.014, col.metal); for (const g of [1, -1]) m.bar(add(c, ax, g * l), add(c, ax, g * (l + 0.075)), 0.052, w, 14); };
  if (F.hold === "db") for (const i of F.holdI || [0, 1]) db(s.gr[i], s.Rh[i][2]);
  if (F.hold === "goblet") { const c = add(s.gr[0], add(s.gr[1], s.gr[0], -1), 0.5), up = s.Rc.slice(3, 6); m.bar(add(c, up, -0.10), add(c, up, 0.06), 0.017, col.metal); m.bar(add(c, up, 0.045), add(c, up, 0.115), 0.075, w, 16); m.bar(add(c, up, -0.17), add(c, up, -0.10), 0.075, w, 16); }
  if (F.hold === "hip") db(onBody(s, [0.125, 0.955, 0], "pelvis"), [0, 0, 1], 0.12);
  if (F.hold === "kb") { const c = add(s.gr[0], add(s.gr[1], s.gr[0], -1), 0.5), d = [0, 1, 2].map(i => (s.gr[0][i] + s.gr[1][i]) / 2 - (s.el[0][i] + s.el[1][i]) / 2), l = Math.hypot(...d), u = d.map(x => x / l), sd = [0, 0, 1]; m.bar(add(c, sd, -0.055), add(c, sd, 0.055), 0.013, w); for (const g of [1, -1]) m.bar(add(c, sd, 0.055 * g), add(add(c, sd, 0.045 * g), u, 0.09), 0.013, w); m.ball(add(c, u, 0.16), 0.098, w); }
  const T = F.tie; if (T) { const r = T.k === "band" ? 0.009 : 0.013, q = col[T.k], ln = (a, b) => m.bar(a, b, r, q, 8);
    if (T.hands) ln(s.gr[0], s.gr[1]); else if (T.pair) for (const i of [0, 1]) ln(s.gr[i], i ? [T.to[0], T.to[1], -T.to[2]] : T.to); else if (T.both) { ln(add(s.gr[0], add(s.gr[1], s.gr[0], -1), 0.5), T.to); ln(s.gr[0], s.gr[1]); } else if (T.foot !== undefined) { const f = add(add(s.toe[T.foot], s.an[T.foot], 1).map(v => v / 2), [0, -0.055, 0]); for (const i of [0, 1]) ln(s.gr[i], add(f, [0, 0, i ? -0.05 : 0.05])); ln(add(f, [0, 0, 0.05]), add(f, [0, 0, -0.05])); } else for (const i of [0, 1]) ln(s.gr[i], T.to); }
  if (F.underFoot) for (const i of [0, 1]) m.box([s.an[i][0] + 0.0, 0.008, s.an[i][2]], [0.2, 0.014, 0.13], col[F.underFoot]);
  return m;
}
const cams = {};
export function camera(id, look) {
  if (cams[id]) return cams[id];
  const F = FIGS3[id], cam = { yaw: F.yaw, pitch: F.pitch, floor: true }, n = poseCount(id), pts = [];
  for (let i = 0; i < n; i++) for (const k of n > 1 ? [0, 0.5] : [0]) pts.push(...points(solve(poseAt3(id, i, (i + 1) % n, k))));
  const dz = F.shiftZ || 0; for (const [k, a, b, c, d] of F.things || []) { if (NOFIT.has(k === "box" || k === "ball" ? c : d)) continue; if (k === "box") for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([a[0] + x * b[0] / 2, a[1] + y * b[1] / 2, a[2] + z * b[2] / 2 + dz]); }
  const zs = pts.map(p => p[0]); cam.box = bounds(pts, cam, 0.05); return (cams[id] = cam);
}
export function drawFigure(cv, id, i, j, k, look, mus) {
  const F = FIGS3[id], p = poseAt3(id, i, j, k), s = solve(p), cam = camera(id), m = things(F, s, look), ok = draw3(cv, s, cam, look, mus, m); if (!ok) return ok;
  if (F.line) bodyLine(cv, s, cam, p.bad); if (F.lens) lensOver(cv, s, F, look, mus, m); return ok;
}
// the line of the body from the ear over the shoulder and the hip to the ankle: straight = green, bent = red
function bodyLine(cv, s, cam, bad) {
  const c = cv.getContext("2d"), w = Math.max(2, cv.width * 0.014), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2), at = [mid(s.sh[0], s.sh[1]), s.hip, mid(s.kn[0], s.kn[1]), mid(s.an[0], s.an[1])].map(p => onCanvas(cam, p, cv.width, cv.height)), up = 0;
  c.lineCap = c.lineJoin = "round"; c.lineWidth = w; c.strokeStyle = bad ? "#ff8a80" : "#5ee0a0"; c.beginPath(); c.moveTo(at[0][0], at[0][1] - up); if (bad) c.quadraticCurveTo(at[1][0], at[1][1] - up * 0.72, at[3][0], at[3][1] - up); else c.lineTo(at[3][0], at[3][1] - up); c.stroke();
}
// a magnifying glass: the hands from straight above, big, in the free corner of the picture
let glass = null;
function lensOver(cv, s, F, look, mus, m) {
  const W = cv.width, H = cv.height, d = Math.round(H * 0.46), pad = Math.round(H * 0.03), c = cv.getContext("2d"), L = F.lens, o = [0, 1, 2].map(i => (s.wr[0][i] + s.wr[1][i]) / 2 + (i ? 0 : L.at[0])); glass = glass || document.createElement("canvas"); if (glass.width !== d) glass.width = glass.height = d;
  const cam = { yaw: -90, pitch: 88, cut: /^(fore|hand|fin|thb)/ }, q = project(cam, o); cam.box = [q[0] - L.r, q[0] + L.r, q[1] - L.r, q[1] + L.r]; draw3(glass, s, cam, look, mus, null);
  const x = pad + d / 2, y = pad + d / 2, r = d / 2 - 2; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = look.lens || "#1c2230"; c.fill(); c.clip(); c.drawImage(glass, pad, pad); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = Math.max(2, H * 0.012); c.strokeStyle = look.hot; c.stroke();
}
