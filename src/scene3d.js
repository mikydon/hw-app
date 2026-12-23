// One moment of a 3D exercise figure: the pose, the things around it and the camera (1.11.0).
import { solve, mixPose3, mesh, bounds, points, draw3, onBody } from "./fig3d.js";
import { FIGS3 } from "./poses3d.js";
// a limb given by angles next to one given by its end: the first is turned into the second kind, so they can be mixed
const mid3 = (a, b, m, q) => { const c = [0, 1, 2].map(i => m[i] - (a[i] + b[i]) / 2); return Math.hypot(...c) < 0.02 ? q : c; };
for (const F of Object.values(FIGS3)) if (Array.isArray(F.poses)) for (const [key, end] of [["arms", "wr"], ["legs", "an"]]) for (const i of [0, 1]) {
  const has = F.poses.map(p => !!p[key][i].to); if (has.every(x => x === has[0])) continue;
  F.poses = F.poses.map((p, n) => { if (has[n]) return p; const s = solve(p), l = p[key].slice(), arm = key === "arms";
    l[i] = arm ? { to: s.wr[i], pole: l[i].pole || mid3(s.sh[i], s.wr[i], s.el[i], s.Rc.slice(0, 3).map(v => -v)), dir: s.Rh[i][0], palm: s.Rh[i][1], grip: l[i].grip || 0 } : { ...l[i], to: s.an[i], pole: s.kf[i], up: undefined, kn: undefined }; return { ...p, [key]: l }; });
  F.fixed = true;
}
export const poseCount = id => { const f = FIGS3[id]; return !f ? 0 : typeof f.poses === "function" ? f.n : f.poses.length; };
export const labelOf = (id, i) => { const f = FIGS3[id]; return f && f.lab ? f.lab[i] : i; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export function poseAt3(id, i, j, k) {
  const F = FIGS3[id], fn = typeof F.poses === "function"; if (fn) return F.poses(F.n > 2 ? (i + (i === j ? 0 : k)) % F.n : i + (j - i) * k);
  const a = F.poses[i], b = F.poses[j]; if (i === j || k <= 0) return a;
  const p = { ...mixPose3(a, b, k) }, h = Math.sin(Math.PI * k);
  // a foot that goes somewhere else is lifted on the way, the body rises a little with every step
  if (F.lift) p.legs = p.legs.map((l, n) => { const x = a.legs[n].to, y = b.legs[n].to; return x && y && Math.hypot(x[0] - y[0], x[2] - y[2]) > 0.12 ? { ...l, to: add(l.to, [0, 1, 0], h * (y[0] < x[0] && a.bob === 0.028 ? 0.012 : F.lift)) } : l; });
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
    if (T.hands) ln(s.gr[0], s.gr[1]); else if (T.both) { ln(add(s.gr[0], add(s.gr[1], s.gr[0], -1), 0.5), T.to); ln(s.gr[0], s.gr[1]); } else if (T.foot !== undefined) { const f = add(add(s.toe[T.foot], s.an[T.foot], 1).map(v => v / 2), [0, -0.055, 0]); for (const i of [0, 1]) ln(s.gr[i], add(f, [0, 0, i ? -0.05 : 0.05])); ln(add(f, [0, 0, 0.05]), add(f, [0, 0, -0.05])); } else for (const i of [0, 1]) ln(s.gr[i], T.to); }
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
export const drawFigure = (cv, id, i, j, k, look, mus) => { const s = solve(poseAt3(id, i, j, k)); return draw3(cv, s, camera(id), look, mus, things(FIGS3[id], s, look)); };
