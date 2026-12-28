// The Profile's two 3D people (1.11.0, Michael, Dec 23: "a 3D man doing bodybuilder poses, one from the front, one from the
// back; a tap on a muscle brings it closer"): the poses and where the camera looks for each part of the body. How he moves in
// front of the mirror: mirror3d.js. The colours of the muscles (the ranks) come from the app.
import { solve, mixBody, ball, onBody } from "./fig3d.js";
const two = f => [1, -1].map(f), foot = (x, z, o = {}) => ({ to: [x, 0.085, z], pole: [1, 0, z > 0 ? 0.22 : -0.22], fp: 0, fy: 14, toe: 0, ...o }), toe = (x, z, fp, o = {}) => ({ to: ball(x, fp, z), pole: [1, -0.1, z > 0 ? 0.1 : -0.1], fp, toe: Math.min(58, fp), fy: 6, ...o });
// every arm ends as the same kind of numbers (place, elbow, hand), so any two poses can be mixed
const at = (p, f) => {
  let s = solve({ ...p, arms: two(() => ({ up: 3, out: 10, el: 10 })) }), arms; for (let n = 0; n < 3; n++) { arms = two(g => f(s, g)); s = solve({ ...p, arms }); }
  const z = { fist: 1, bend: 0, side: 0, twist: 0, hd: 0, hy: 0, tor: 0, v: 78, ...p, hip: p.hip.length > 2 ? p.hip : [...p.hip, 0] };
  return { ...z, arms: arms.map((a, h) => ({ to: s.wr[h], pole: s.el[h].map((v, i) => (v - (s.sh[h][i] + s.wr[h][i]) / 2) * 5), dir: a.dir || s.Rh[h][0], palm: a.palm || s.Rh[h][1], grip: a.grip || 0, sg: a.sg || 0, pr: a.pr || 0, ...(a.fg ? { fg: a.fg, th: a.th ?? 0, wr: a.wr || 0, tb: a.tb } : {}) })) };
};
const wide = [foot(0.02, 0.15), foot(0.02, -0.15)];
// The hands from photos of every pose (Michael, Dec 28: "the fingers look odd, study every pose again"). Double biceps: the upper arms a little over level, the fists curled in
// towards the head, the back of the hand on top; lats: fists on the waist over the hips, the forearm and the hand in one line; behind the head: `behind` of poses3d.js
const fists = (x, y, z) => (s, g) => ({ to: [x, y, z * g], pole: [-0.10, -0.30, g], palm: [0.36, -0.80, -0.50 * g], dir: [0.10, 0.42, -0.90 * g], grip: 1, sg: 5 });
const waist = x => (s, g) => ({ to: onBody(s, [0.038, 1.118, 0.229 * g], "pelvis"), palm: [-0.535, -0.85, -0.55 * g], dir: [0.296, -0.647, -0.81 * g], pole: [x, 0.05, g], grip: 1, pr: 12, sg: 6 });
const vecOn = (s, v, b) => { const o = onBody(s, [0, 0, 0], b), q = onBody(s, v, b); return q.map((x, i) => x - o[i]); };
const nape = (s, g) => ({ to: onBody(s, [0.0209, 1.6499, 0.1269 * g], "head"), palm: vecOn(s, [0.384, 0.188, -0.899 * g], "head"), dir: vecOn(s, [-0.850, 0.081, -0.460 * g], "head"), pole: [0.62, 1.25, 0.62 * g], fg: [2, 36, 48], th: 0 });
// v = from where he is seen (78 = from the front, 0 = his right side, -78 = from the back): the side poses turn him
const sideLegs = [toe(0.10, 0.12, 34, { pole: [1, -0.1, 0.05] }), foot(-0.08, -0.12, { fy: 24 })];
const crab = [foot(0.12, 0.17), foot(-0.10, -0.16, { fy: 24 })];
// the mandatory poses of a bodybuilding show, in their order
export const FRONT = [
  at({ hip: [0, 0.905], tor: -2, legs: wide }, fists(0.03, 1.655, 0.385)), // front double biceps
  at({ hip: [0, 0.905], tor: 0, hd: -4, legs: wide }, waist(0.10)), // front lat spread
  at({ hip: [0, 0.875], tor: -7, hd: 2, hy: 30, twist: 16, v: 24, legs: sideLegs }, (s, g) => (g > 0 ? { to: onBody(s, [0.215, 1.15, 0.035]), pole: [-1, -0.35, 0.45], palm: [0.1, 1, 0.1], dir: [0.62, 0.06, -0.78], grip: 1 } : { to: onBody(s, [0.188, 1.222, -0.016]), pole: [0.441, -0.073, -1], palm: [-0.666, -0.758, 0.318], dir: [0.132, -0.246, 0.929], fg: [45, 55, 67], th: 1, wr: 1, tb: [0.772, 1.221, -0.124, 0.24], pr: 10 })), // side chest: the near arm at a right angle, the other hand lies around its wrist (searched: 58 places touch, none deeper than 2.3 mm)
  at({ hip: [0, 0.875], tor: -5, hd: 0, hy: 38, twist: 12, v: 16, legs: sideLegs }, (s, g) => { const w = onBody(s, [-0.165, 0.905, 0.10], "pelvis"); return g > 0 ? { to: w, pole: [-1, 0, 0.3], palm: [0.3, 0, -1], dir: [-0.1, -1, 0], grip: 0.8, sg: -4, pr: -8 } : { to: onBody(s, [-0.195, 0.921, -0.02], "pelvis"), pole: [-1, 0.1, -0.7], palm: [0.393, -0.495, 0.376], dir: [0.004, -0.35, 1.097], grip: 0.604, pr: -10 }; }), // side triceps: the near arm straight, the hands locked behind the back
  at({ hip: [-0.02, 0.90], tor: 0, bend: 12, hd: 2, legs: [foot(-0.04, 0.12), toe(0.22, -0.12, 16)] }, nape), // abdominals and thigh
  at({ hip: [-0.04, 0.875], tor: 14, bend: 16, hd: -22, legs: crab }, (s, g) => ({ to: [s.chest[0] + 0.20, 1.03, 0.125 * g], pole: [0, 0.35, g], palm: [-0.92, -0.35, 0.1 * g], dir: [0.10, -0.25, -0.95 * g], grip: 1, pr: 14, sg: 10 })), // most muscular
];
export const BACK = [
  at({ hip: [0, 0.90], tor: -5, v: -78, legs: [toe(-0.20, 0.13, 34), foot(0.04, -0.12)] }, fists(-0.02, 1.645, 0.385)), // back double biceps, one calf up
  at({ hip: [0, 0.90], tor: 3, v: -78, legs: [toe(-0.20, 0.14, 34), foot(0.04, -0.13)] }, waist(0.35)), // back lat spread
];
// between two poses he stands relaxed: the arms hang straight down by the body (Michael, Dec 28: "his arms are too far away"), the fingers 3 mm from the thigh (searched)
const REST = v => at({ hip: [0, 0.91], tor: 0, v, legs: [foot(0, 0.13), foot(0, -0.13)] }, (s, g) => ({ to: [0.035, 0.88, 0.258 * g], pole: [-0.9, 0, 0.12 * g], palm: [-0.22, 0, -g], dir: [0.10, -1, 0.05 * g], fg: [14, 34, 50], th: 0, sg: 1 }));
export const RESTS = [REST(62), REST(-78)];
// the arms go the shortest way in their joints (mixBody), like a real person; only the side chest goes past the front of the belly
const front = at({ hip: [0, 0.89], tor: -3, hy: 14, twist: 8, v: 45, legs: [toe(0.05, 0.13, 18), foot(-0.04, -0.13)] }, (s, g) => ({ to: [0.26, 1.09, 0.20 * g], pole: [-1, -0.2, g * 0.8], palm: g > 0 ? [0, 0.35, -1] : [0, -0.35, 1], dir: g > 0 ? [1, -0.2, -0.1] : [1, -0.1, 0.35], grip: 0.6 }));
const VIA = new Map([[FRONT[2], [front]]]);
export const path = (i, p, k) => { const L = [RESTS[i], ...(VIA.get(p) || []), p], n = L.length - 1, q = Math.min(n - 1, Math.floor(k * n)); return mixBody(L[q], L[q + 1], k * n - q); }; // k = 0 relaxed … 1 the pose
const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
// where the camera goes for a part of the body: which person (0 front, 1 back), pose, place, how many metres it shows
export const VIEWS = {
  chest: [0, 1, s => onBody(s, [0.08, 1.33, 0]), 0.62], shoulders: [0, 0, s => mid(s.sh[0], s.sh[1]), 0.72], arms: [0, 0, s => mid(s.el[1], s.sh[1]), 0.52], core: [0, 4, s => onBody(s, [0.06, 1.13, 0], "spine"), 0.56], quads: [0, 4, s => mid(s.kn[0], s.hi[1]), 0.80],
  back: [1, 1, s => onBody(s, [-0.08, 1.28, 0]), 0.70], glutes: [1, 0, s => s.hip, 0.56], hams: [1, 0, s => mid(s.kn[0], s.hi[1]), 0.72], calves: [1, 0, s => mid(s.kn[0], s.an[1]), 0.66],
};
