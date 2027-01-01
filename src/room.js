// The room (2.0.0): pictures made in Blender (tools/room) and, in front of them, the app's own 3D person seen by the same camera
// and lit by the same light. Metres: x to the right along the back wall, y away from you, z up; a picture is 390 × 844 units.
import { drinkAt, bottle, moving, gulpsAt } from "./drink3d.js";
import { solve, draw3, project, pick3 } from "./fig3d.js";
import { poseAt3 } from "./scene3d.js";
import { FRONT, path } from "./flex3d.js";
export const PW = 390, PH = 844;
// yaw, pitch = where the camera looks from, T = the point in the middle of the picture, wd = how many metres 844 units are, at = where the person is
export const ROOMS = {
  home: { yaw: 31, pitch: 19, T: [-0.45, 0.2, 1], wd: 6.5, at: [-0.05, -0.1, 0.022], rot: -28 },
  work: { yaw: 30, pitch: 15, T: [0.1, -0.1, 0.14], wd: 6.5, at: [0.1, -0.1, 0.022], rot: 0 }, // the camera is so far away that the highest jump and the widest machine fit: one size of the person for all exercises
  rest: { yaw: 24, pitch: 9, T: [0.05, 0.5, 1.02], wd: 4.6, at: [0.25, 0.55, 0], rot: -21 },
  profile: { yaw: 24, pitch: 9, T: [0.98, 0.9, 0.98], wd: 5.9, at: [0.36, 0.3, 0.022], rot: -80, mir: { y: 1.88, x: [0.36, 1.98], z: [0.13, 2.28] } }, // his back to a mirror on the wall: front and back at once
  trail: { yaw: 0, pitch: 44, T: [0, -1.75, 0.75], wd: 7.7, at: [-0.901, -0.232, 0.849], rot: -40, out: true }, // behind the window: at = the stone of today, trailAt(NOW)
  peak: { yaw: 0, pitch: 24, T: [0, 0, 0.75], wd: 12.4, at: [0, 0, 0], rot: -24, mz: 0.66, out: true, sky: true }, // the mountain of the levels: peakAt(t), mz = how big he is on it
  fire: { yaw: 28, pitch: 16, T: [0, 0, 1.62], wd: 10.604, at: [-0.62, -0.05, 0], rot: -22, own: true }, // a camp by the trail, a small picture of its own (room/fire.webp, 390 × 390)
};
// on its side (phone, tablet, PC) Home, warm-up, workout, rest and stretches are one and the same picture, 480 × 360 units: the window stays where it is, he has
// one size and stands in the middle (Michael, Dec 28: "sometimes he is smaller, sometimes bigger, sometimes the window is there and sometimes not"). widesit = on the stool.
ROOMS.wide = { yaw: 26, pitch: 15, T: [0.1, -0.1, 0.022 + 1.1 / Math.cos(15 * Math.PI / 180)], wd: 3.6, w: 480, h: 360, at: [0.1, -0.1, 0.022], rot: -33 };
ROOMS.widesit = { ...ROOMS.wide, at: [0.1 - 0.24 * Math.cos(19 * Math.PI / 180), -0.1 + 0.24 * Math.sin(19 * Math.PI / 180), 0], rot: -19, pic: "wide", over: "stool", own: true };
export const INDOOR = ["home", "work", "rest"], MAT = { x: [-1.02, 1.02], z: [-0.36, 0.36] }; // MAT = the mat under him while he only stands there
// a stone on the trail: t = 0 … 1 from the bottom of the picture up, one day = DAY (the path of tools/room/trail2.py)
export const NOW = 0.52, DAY = 0.1;
export const trailAt = t => { const y = -4.6 + t * 8.4; return [1.18 * Math.sin(t * Math.PI * 2.1 + 0.5), y, 0.16 * (y + 4.6) + 0.04]; };
// the way up the mountain: t = 0 (its foot) … 1 (the flag); `full` in tools/room/trail2.py
export const peakAt = t => { const y = -4.6 + t * 9.2, x = 1.75 * (1 - t * 0.62) * Math.sin(t * Math.PI * 3.4 + 0.5) + 0.15 * t, z = 1.05 * t + 3.6 * Math.max(t - 0.25, 0) ** 1.55 - (Math.abs(x) * 0.62) ** 2 * (0.15 + t * 1.25) - 2.6 * Math.max(0, y - 4.75) - 0.9 * Math.max(0, t - 0.6) * Math.max(0, Math.abs(x - 0.1) - 0.5); return [x, y, z + 0.04]; };
// the endless trail of the history (tools/room/way.py): a picture 780 × WAY_H units that repeats, WAY_N stones on it; wayX = how far
// from the middle the trail is, y units under the top of the picture
export const WAY_H = 938, WAY_N = 8, wayX = y => 104.1 * Math.sin(0.6 - (4 * Math.PI * y) / WAY_H);
const RAD = Math.PI / 180;
// a point of the room → its place on the picture; ppm = units in one metre
export function spot(k, p) { const { yaw, pitch, T, wd, w = PW, h = PH } = ROOMS[k], a = yaw * RAD, b = pitch * RAD, d = p.map((v, i) => v - T[i]), ppm = h / wd; return { x: w / 2 + (d[0] * Math.cos(a) + d[1] * Math.sin(a)) * ppm, y: h / 2 - (-d[0] * Math.sin(a) * Math.sin(b) + d[1] * Math.cos(a) * Math.sin(b) + d[2] * Math.cos(b)) * ppm, ppm }; }
// the light of the day (sun through the window) and of the evening (the lamp in the corner)
const BASE = { skin: "#cfd1d8", wear: "#2f3e74", shoe: "#f2f4f8", sole: "#8b97b5", hair: "#2b3350", trim: "#8ea2e0", hot: "#ff6a3d", wood: "#8a5d3b", wood2: "#a9794f", wall: "#e9dfcc", pad: "#5a6c9a", pad2: "#46567f", metal: "#aab6d2", weight: "#b388ff", towel: "#ff9f5a", band: "#ff9f5a", steel: "#7583a6", cable: "#dbe4f7", grip: "#ff9f5a", cush: "#414a60", rubber: "#2a2f3b", rope: "#5d667c", foot: "#2a2f3b", iron: "#3b4254", seam: "#7f8aa8", cap: "#4a5268", wheel: "#3b4254", plate: "#5c6889", dark: 0.3 };
const LIGHTS = {
  day: { sky: [0.95, 0.92, 0.88], sun: [0.92, 0.84, 0.74], world: [0.5, 0.8, 0.75], cast: [0.1, 0.95, -1.0] },
  outday: { sky: [0.98, 1.1, 1.25], sun: [1.15, 1.08, 0.94], world: [-0.75, 0.8, 0.45], cast: [-0.75, 0.8, 0.45] },
  outnight: { sky: [0.56, 0.64, 0.95], sun: [0.8, 0.76, 0.82], world: [-0.75, 0.8, 0.45], cast: [-0.75, 0.8, 0.45] },
  fire: { sky: [0.62, 0.56, 0.68], sun: [1.3, 0.86, 0.5], world: [0.85, 0.35, 0.3], cast: [0.5, 1.2, -0.25] },
  profileday: { sky: [0.98, 0.95, 0.92], sun: [0.8, 0.75, 0.68], world: [0.45, -0.55, 0.85], cast: [0.1, 0.95, -1.0] },
  profilenight: { sky: [0.74, 0.7, 0.74], sun: [0.95, 0.8, 0.62], world: [0.5, -0.5, 0.85], cast: [-0.6, 1.95, -0.9] },
  night: { sky: [0.72, 0.68, 0.72], sun: [1.12, 0.92, 0.68], world: [-0.25, 0.8, 0.6], cast: [-1.45, 1.95, -1.4] },
};
// a direction of the room as someone turned by `rot` degrees sees it
const turn = (v, rot) => { const x = v[0], y = -v[2], c = Math.cos(-rot * RAD), s = Math.sin(-rot * RAD); return [x * c - y * s, v[1], -(x * s + y * c)]; };
// the look of the person: light(true) = for the mirrored picture (the other side), so the shadow stays on the same side of the room
export function lightOf(night, rot, cam, k) {
  const L = LIGHTS[k === "fire" ? k : (ROOMS[k].out ? "out" : ROOMS[k].mir ? "profile" : "") + (night ? "night" : "day")], X = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => project(cam, v)[0]), mir = v => { const d = v[0] * X[0] + v[1] * X[1] + v[2] * X[2]; return v.map((q, i) => q - 2 * d * X[i]); };
  const one = f => { const w = f(turn(L.world, rot)), s = f(turn(L.cast, rot)); return { ...BASE, sky: L.sky, sun: L.sun, dir: w, shade: [s[0] / s[1], s[2] / s[1]] }; }, a = one(v => v), b = one(mir);
  return flip => (flip ? b : a);
}
// the person at rest: stands and breathes (st.k → 1 shows pose st.n of the show), or sits on the stool
const ease = k => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
export function drawMan(cv, st, t, sit, light, cam) {
  if (sit) { const b = poseAt3("wallsit", 0, 0, 0), q = solve(drinkAt({ ...b, tor: (b.tor || 0) + 3 + Math.sin(t * 2.1) * 0.9 }, t)); return draw3(cv, q, cam, light(false), null, bottle(q)); } // with a bottle in his hand, now and then he drinks
  let p;
  p = path(0, FRONT[st.n], ease(st.k)); p = { ...p, tor: p.tor + Math.sin(t * 1.7) * 0.5 };
  return draw3(cv, solve(p), cam, light(false), null, null);
}
export { moving as drinking, gulpsAt };
export const POSES = FRONT.length;
// The person of the Profile and his picture in the mirror: the same pose seen from the other side and turned over. `g` = the
// canvas (CSS units, ox/oy = where he stands on it, ppm), mus = colours of the muscles, rot = how far he has turned round (mirror3d.js)
function mirrorCams(k, g, rot) {
  const R = ROOMS[k], a = R.yaw * RAD, b = R.pitch * RAD, D = 2 * (R.mir.y - R.at[1]), dx = D * Math.sin(a) * g.ppm, up = D * Math.cos(a) * Math.sin(b) * g.ppm, box = (x, y) => [-x / g.ppm, (g.w - x) / g.ppm, -(g.h - y) / g.ppm, y / g.ppm];
  return [{ yaw: R.yaw - R.rot + rot, pitch: R.pitch, box: box(g.ox, g.oy) }, { yaw: 180 - R.yaw - R.rot + rot, pitch: R.pitch, box: box(g.w - g.ox - dx, g.oy - up) }];
}
export const MIRROR_SKIN = "#7d86a0";
export function drawMirror(cv, k, p, night, mus, g, rot = 0, cloth) { // cloth = how much of a muscle's colour goes through the clothes (more from near, or the buttock has no colour there)
  const R = ROOMS[k], w = cv.width, h = cv.height, d = w / g.w, c = cv.getContext("2d"), s = solve(p), [front, back] = mirrorCams(k, g, rot), look = { ...lightOf(night, R.rot - rot, front, k)(false), skin: MIRROR_SKIN, cloth }, o = spot(k, R.at), { x, y, z } = R.mir;
  c.clearRect(0, 0, w, h); c.save(); c.beginPath(); [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]].forEach(([u, v], i) => { const q = spot(k, [u, y, v]), f = g.ppm / o.ppm; c[i ? "lineTo" : "moveTo"]((g.ox + (q.x - o.x) * f) * d, (g.oy + (q.y - o.y) * f) * d); }); c.closePath(); c.clip();
  c.translate(w, 0); c.scale(-1, 1); const ok = draw3(cv, s, back, { ...look, dark: 0.18 }, mus, null, true, 0.93); c.restore();
  return ok && draw3(cv, s, front, look, mus, null, true);
}
// what is under a finger (canvas units): the person first, then his picture in the mirror
export function pickMirror(k, p, g, x, y, rot = 0) { const s = solve(p), [front, back] = mirrorCams(k, g, rot); return pick3(s, front, g.w, g.h, x, y) || pick3(s, back, g.w, g.h, g.w - x, y); }
// day or evening: by the clock, until someone switches the lamp (that lasts until the next change from day to evening or back)
export const isEvening = (d = new Date()) => { const h = d.getHours(); return h >= 18 || h < 7; };
export const lampKey = (d = new Date()) => { const e = isEvening(d), q = new Date(d.getTime() - (d.getHours() < 7 ? 864e5 : 0)); return `${q.getFullYear()}-${q.getMonth() + 1}-${q.getDate()}${e ? "n" : "d"}`; };
export const isNight = (lamp, d = new Date(), always) => (lamp && lamp.k === lampKey(d) ? !!lamp.n : always === "day" ? false : always === "night" ? true : isEvening(d)); // always = Settings → Appearance (the lamp still switches it until the next morning or evening)
