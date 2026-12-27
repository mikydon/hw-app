// The room (2.0.0): pictures made in Blender (tools/room) and, in front of them, the app's own 3D person seen by the same camera
// and lit by the same light. Metres: x to the right along the back wall, y away from you, z up; a picture is 390 × 844 units.
import { solve, draw3, project } from "./fig3d.js";
import { poseAt3 } from "./scene3d.js";
import { FRONT, path } from "./flex3d.js";
export const PW = 390, PH = 844;
// yaw, pitch = where the camera looks from, T = the point in the middle of the picture, wd = how many metres 844 units are, at = where the person is
export const ROOMS = {
  home: { yaw: 31, pitch: 19, T: [-0.45, 0.2, 1], wd: 6.5, at: [-0.05, -0.1, 0.022], rot: -28 },
  work: { yaw: 30, pitch: 15, T: [0.52, 0, 0.12], wd: 4.5, at: [0.1, -0.1, 0.022], rot: 0 },
  rest: { yaw: 24, pitch: 9, T: [0.05, 0.5, 1.02], wd: 4.6, at: [0.25, 0.55, 0], rot: -52 },
};
const RAD = Math.PI / 180;
// a point of the room → its place on the picture; ppm = units in one metre
export function spot(k, p) { const { yaw, pitch, T, wd } = ROOMS[k], a = yaw * RAD, b = pitch * RAD, d = p.map((v, i) => v - T[i]), ppm = PH / wd; return { x: PW / 2 + (d[0] * Math.cos(a) + d[1] * Math.sin(a)) * ppm, y: PH / 2 - (-d[0] * Math.sin(a) * Math.sin(b) + d[1] * Math.cos(a) * Math.sin(b) + d[2] * Math.cos(b)) * ppm, ppm }; }
// the light of the day (sun through the window) and of the evening (the lamp in the corner)
const BASE = { skin: "#cfd1d8", wear: "#2f3e74", shoe: "#f2f4f8", sole: "#8b97b5", hair: "#2b3350", hot: "#ff6a3d", wood: "#8a5d3b", wood2: "#a9794f", wall: "#e9dfcc", pad: "#5a6c9a", pad2: "#46567f", metal: "#aab6d2", weight: "#b388ff", towel: "#ff9f5a", band: "#ff9f5a", steel: "#7583a6", cable: "#dbe4f7", grip: "#ff9f5a", cush: "#414a60", rubber: "#2a2f3b", rope: "#5d667c", foot: "#2a2f3b", iron: "#3b4254", seam: "#7f8aa8", cap: "#4a5268", wheel: "#3b4254", plate: "#5c6889", dark: 0.3 };
const LIGHTS = {
  day: { sky: [0.95, 0.92, 0.88], sun: [0.92, 0.84, 0.74], world: [0.5, 0.8, 0.75], cast: [0.1, 0.95, -1.0] },
  night: { sky: [0.72, 0.68, 0.72], sun: [1.12, 0.92, 0.68], world: [-0.25, 0.8, 0.6], cast: [-1.45, 1.95, -1.4] },
};
// a direction of the room as someone turned by `rot` degrees sees it
const turn = (v, rot) => { const x = v[0], y = -v[2], c = Math.cos(-rot * RAD), s = Math.sin(-rot * RAD); return [x * c - y * s, v[1], -(x * s + y * c)]; };
// the look of the person: light(true) = for the mirrored picture (the other side), so the shadow stays on the same side of the room
export function lightOf(night, rot, cam) {
  const L = LIGHTS[night ? "night" : "day"], X = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => project(cam, v)[0]), mir = v => { const d = v[0] * X[0] + v[1] * X[1] + v[2] * X[2]; return v.map((q, i) => q - 2 * d * X[i]); };
  const one = f => { const w = f(turn(L.world, rot)), s = f(turn(L.cast, rot)); return { ...BASE, sky: L.sky, sun: L.sun, dir: w, shade: [s[0] / s[1], s[2] / s[1]] }; }, a = one(v => v), b = one(mir);
  return flip => (flip ? b : a);
}
// the person at rest: stands and breathes (st.k → 1 shows pose st.n of the show), or sits on the stool
const ease = k => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
export function drawMan(cv, st, t, sit, light, cam) {
  let p; if (sit) { p = poseAt3("wallsit", 0, 0, 0); p = { ...p, tor: (p.tor || 0) + 3 + Math.sin(t * 2.1) * 0.9 }; }
  else { p = path(0, FRONT[st.n], ease(st.k)); p = { ...p, tor: p.tor + Math.sin(t * 1.7) * 0.5 }; }
  return draw3(cv, solve(p), cam, light(false), null, null);
}
export const POSES = FRONT.length;
// day or evening: by the clock, until someone switches the lamp (that lasts until the next change from day to evening or back)
export const isEvening = (d = new Date()) => { const h = d.getHours(); return h >= 18 || h < 7; };
export const lampKey = (d = new Date()) => { const e = isEvening(d), q = new Date(d.getTime() - (d.getHours() < 7 ? 864e5 : 0)); return `${q.getFullYear()}-${q.getMonth() + 1}-${q.getDate()}${e ? "n" : "d"}`; };
export const isNight = (lamp, d = new Date()) => (lamp && lamp.k === lampKey(d) ? !!lamp.n : isEvening(d));
