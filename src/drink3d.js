// The rest between sets (2.0.0, Michael, Dec 28: "he could drink a little, look at references of a bottle and of drinking from it"): he sits, a
// sports bottle stands on his thigh, now and then he lifts it, takes a few gulps and puts it back.
// The bottle: a 750 ml squeeze bottle from its data sheet (diameter 74 mm, 240 mm high with the nozzle, a waist for the fingers, a lid with a
// push-pull nozzle). The drinking: photos of people drinking sitting down (from the side and from the front) and measured joint angles (Alt Murphy
// 2006: the upper arm about 54 degrees forward, the elbow bent about 136): the trunk stays upright, the head goes back only a little, the elbow
// stays low, the bottle comes up from the front, its bottom a bit higher than the mouth, the other hand rests on the thigh.
import { solve, mixArm, onBody, mesh } from "./fig3d.js";
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const RAD = Math.PI / 180, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * k * (k * (6 * k - 15) + 10));
// [metres from the bottom, radius, colour]
const BLUE = "#3f7fc4", DEEP = "#2f66a3", LID = "#e9e4d8", NOZ = "#2b3240";
export const BOTTLE = [[0, 0, DEEP], [0, 0.031, DEEP], [0.004, 0.0355, BLUE], [0.010, 0.037, BLUE], [0.066, 0.037, BLUE], [0.080, 0.0325, DEEP], [0.090, 0.0315, DEEP], [0.140, 0.0315, DEEP], [0.150, 0.0325, BLUE], [0.163, 0.037, BLUE], [0.176, 0.037, BLUE], [0.186, 0.0335, LID], [0.187, 0.0345, LID], [0.202, 0.0345, LID], [0.209, 0.030, LID], [0.214, 0.014, LID], [0.216, 0.0095, NOZ], [0.226, 0.0085, NOZ], [0.228, 0.0105, NOZ], [0.238, 0.0095, NOZ], [0.240, 0.006, NOZ], [0.240, 0, NOZ]];
export const HOLD = 0.115, SPOUT = 0.240; // where the hand holds it, where the mouth is
export const HAND = { gx: 0.083, gy: 0.046, fg: [28.4, 68.6, 108.6], th: 1, wr: 1, tb: [0.772, 1.221, -0.124, 0.24] }; // found by measuring: the fingers and the thumb touch the bottle in over 60 places, none deeper than 2 mm
// the right hand around the bottle whose place HOLD is at pt and whose nozzle points along u; fw = the way the forearm comes
const hold = (pt, u, fw, pole, o = {}) => { u = unit(u); const d = unit(add(fw, u, -dot(fw, u))), q = cross(u, d), H = HAND; return { to: pt.map((v, i) => v - d[i] * H.gx - q[i] * H.gy), dir: d, palm: q, pole, grip: 1, fg: H.fg, th: H.th, wr: H.wr, tb: H.tb, ...o }; };
// where the bottle is: from the solved hand, so it never moves in it
export const bottleOf = s => { const [h, pl] = s.Rh[0], u = cross(h, pl), pt = s.wr[0].map((v, i) => v + h[i] * HAND.gx + pl[i] * HAND.gy); return { u, foot: add(pt, u, -HOLD), top: add(pt, u, SPOUT - HOLD) }; };
export const MOUTH = [0.0985, 1.622, 0];
const aim = (p, f) => { let a = f(solve({ ...p, arms: [{ up: 20, out: 8, el: 90 }, p.arms[1]] })); for (let i = 0; i < 2; i++) a = f(solve({ ...p, arms: [a, p.arms[1]] })); return { ...p, arms: [a, p.arms[1]] }; };
const fore = (s, pt) => { const e = s.el[0]; return unit(add(pt, e, -1)); };
export const LAP = { pt: [0.27, 0.702, 0.135], u: [-0.06, 1, 0.05] };
const lap = p => aim(p, s => hold(LAP.pt, LAP.u, fore(s, LAP.pt), [-0.7, -0.5, 0.75]));
// at the mouth: up = how much higher the bottom of the bottle is than the nozzle (degrees)
export const SIP = { side: 0.5, pole: [0.1, -1, 0.35] };
const sip = (p, up) => { const q = aim(p, s => { const m = onBody(s, MOUTH, "head"), c = Math.cos(up * RAD), u = unit([-c, -Math.sin(up * RAD), -SIP.side]), pt = add(m, u, -(SPOUT - HOLD)); return hold(pt, u, fore(s, pt), SIP.pole); }); return q; };
export const T = { lap: 3.4, up: 1.35, gulp: 0.72, n: 2, down: 1.45, again: 7.9 }; // seconds; two gulps, each one is heard (Michael, Jan 1, 2027)
export const ROUND = T.lap + T.up + T.gulp * T.n + T.down + T.again;
// base = the seated pose; t = seconds; → the pose with the bottle in his hand
export function drinkAt(base, t) {
  t %= ROUND; const a = t - T.lap, g = T.gulp * T.n, b = a - T.up - g, k = b < 0 ? ease(a / T.up) : 1 - ease(b / T.down), q = Math.max(0, Math.min(1, (a - T.up * 0.86) / (g + T.up * 0.14 + T.down * 0.1)));
  // the head goes back while he drinks, a small nod with every gulp; the bottle goes up a little as it gets emptier
  const w = ease(Math.min(1, q * 5)) * (1 - ease((q - 0.86) / 0.14)), nod = w * Math.sin(Math.max(0, a - T.up) / T.gulp * Math.PI) ** 2;
  const p = { ...base, hd: (base.hd || 0) - 4 * k - 4 * w - nod * 1.4, tor: (base.tor || 0) - 1 * k };
  const L = lap(p); if (k <= 0) return L; const S = sip(p, 2 + 10 * w + nod * 2); return k >= 1 ? S : { ...p, arms: [mixArm(L, S, 0, k), p.arms[1]] };
}
export const moving = t => { t %= ROUND; return t > T.lap - 0.1 && t < ROUND - T.again + 0.1; };
// how many times he has swallowed since the start (the sound comes with the nod of the head)
export const gulpsAt = t => { const g = T.lap + T.up + T.gulp * 0.3, q = t % ROUND; return Math.floor(t / ROUND) * T.n + Math.max(0, Math.min(T.n, Math.floor((q - g) / T.gulp) + 1)); };
export function bottle(s) { const { u, foot } = bottleOf(s); const m = mesh(); m.lathe(foot, add(foot, u, 0.24), BOTTLE, BLUE, 16); return m; }
