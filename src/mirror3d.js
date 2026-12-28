// The person of the Profile in front of the mirror (2.0.0). By himself he goes from pose to pose. A part of the body is picked
// (Michael, Dec 28: "the camera comes closer to the body inside the room, no new screen; for the back the person turns round,
// smoothly"): the camera goes to that muscle, the room with it, and for the back, buttocks, hamstrings and calves he jumps half a
// turn. Everything here is one function of time, so a test can walk it.
import { solve, project, mixBody } from "./fig3d.js";
import { FRONT, BACK, RESTS, VIEWS } from "./flex3d.js";
import { ROOMS, PW } from "./room.js";
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2), G = 9.81;
export const SHOW = [0, 1, 4, 5]; // poses of FRONT that look good from both sides
const poseOf = ([side, i]) => (side ? BACK : FRONT)[i], HOLD = 4.2;
// standing relaxed: `dy` = how much lower or higher the hips are, `up` = how high he is in the air, `pt` = 0 … 1 the toes point down
const stand = (dy, up, pt) => { const r = RESTS[0], d = dy + up; return { ...r, tor: r.tor - dy * 90, hip: [r.hip[0] + dy * 0.5, r.hip[1] + d, 0], legs: r.legs.map(l => ({ ...l, to: [l.to[0], l.to[1] + up, l.to[2]], fp: 32 * pt })), arms: r.arms.map(a => ({ ...a, to: [a.to[0] + dy * 0.6, a.to[1] + d, a.to[2]] })) }; };
// the jump with half a turn: down, off the floor (gravity), down and up. All of the turning is in the air, so no foot slides
const AIR = 0.40, V = (G * AIR) / 2, LOW = 0.115, PUSH = (2 * LOW) / V, T1 = 0.40, T2 = T1 + PUSH, T3 = T2 + AIR, T4 = T3 + PUSH;
export const TURN = { off: T2, on: T3, all: T4 + 0.62 };
function turning(from, to, t) {
  if (t < T1) return [mixBody(from, stand(-LOW, 0, 0), ease(t / T1)), 0];
  if (t < T2) { const u = (t - T1) / PUSH; return [stand(-LOW + LOW * u * u, 0, 0), 0]; }
  if (t < T3) { const u = t - T2, k = u / AIR; return [stand(0, V * u - (G * u * u) / 2, Math.sin(Math.PI * k) ** 0.7), k + Math.sin(2 * Math.PI * k) * -0.09]; }
  if (t < T4) { const u = (t - T3) / PUSH; return [stand(-LOW * (1 - (1 - u) ** 2), 0, 0), 1]; }
  return [mixBody(stand(-LOW, 0, 0), to, ease((t - T4) / 0.62)), 1];
}
const still0 = { f: 1, x: 0, y: 0 };
export function mirrorShow(still, k = "profile") {
  const R = ROOMS[k], o = { n: 0, part: null, at: [0, SHOW[0]], rot: 0, wait: HOLD, mv: null, cam: null, w: {}, next: undefined }; let P = poseOf(o.at), last = null;
  // how the camera sees one part: how many times closer, and where the picture has to go
  const aim = (part, q) => { if (!part) return still0; const [side, i, at, m] = VIEWS[part], c = project({ yaw: R.yaw - R.rot + side * 180, pitch: R.pitch }, at(solve(poseOf([side, i])))), f = Math.min(q.b - q.a, q.W * 0.96) / (m * q.g.ppm); const x = q.W / 2 - f * (q.g.ox + c[0] * q.g.ppm); return { f, x: Math.min(-f * q.ox, Math.max(q.W - f * (q.ox + PW * q.s), x)) /* never past the edge of the picture */, y: (q.a + q.b) / 2 - f * (q.g.y + q.g.oy - c[1] * q.g.ppm) }; };
  const view = q => { const c = o.cam; if (!c) return aim(o.part, q); const a = c.from.f ? c.from : aim(c.from.part, q), b = aim(o.part, q), u = ease(c.t / c.D), f = a.f * (b.f / a.f) ** u * (1 - c.hump * Math.sin(Math.PI * u) ** 2), j = a.f * (b.f / a.f) ** u, v = Math.abs(b.f - a.f) < 1e-3 * a.f ? u : (j - a.f) / (b.f - a.f), x = a.x + (b.x - a.x) * v, y = a.y + (b.y - a.y) * v, mx = q.W / 2, my = (q.a + q.b) / 2, h = f / j; return { f, x: mx + (x - mx) * h, y: my + (y - my) * h }; };
  const go = (to, slow) => { const side = to[0]; if (still) { P = poseOf(to); o.rot = side * 180; o.at = to; return; } if (o.mv && o.mv.turn) { o.next = to; return; } if (to[0] === o.at[0] && to[1] === o.at[1] && !o.mv) return; o.mv = { from: P, to, t: 0, turn: side !== o.at[0], A: slow ? 1.15 : 0.42, B: slow ? 1.25 : 0.62, r0: o.rot }; o.at = to; };
  const api = {
    // q = the stage: { W, a, b (what is free between the tabs and the words), ox, s (the picture), g (the person) }
    set(part, q) { if (part === o.part) return; const turn = (part ? VIEWS[part][0] : 0) !== o.at[0], a = o.cam && q ? view(q) : { part: o.part }; o.cam = still ? null : { from: a, t: 0, D: turn ? TURN.all - 0.25 : 0.85, hump: turn && part && o.part ? 0.3 : 0 }; if (still) Object.keys(VIEWS).forEach(f => { o.w[f] = part && f !== part ? 1 : 0; }); o.part = part; o.wait = HOLD; go(part ? [VIEWS[part][0], VIEWS[part][1]] : [0, SHOW[o.n]]); },
    step(dt) {
      let mv = false; const m = o.mv;
      if (m) { mv = true; m.t += dt; if (m.turn) { const [p, r] = turning(m.from, poseOf(m.to), m.t); P = p; o.rot = m.r0 + (m.to[0] * 180 - m.r0) * r; if (m.t >= TURN.all) o.mv = null; } else { P = m.t < m.A ? mixBody(m.from, RESTS[0], ease(m.t / m.A)) : mixBody(RESTS[0], poseOf(m.to), ease((m.t - m.A) / m.B)); if (m.t >= m.A + m.B) o.mv = null; } if (!o.mv) { P = poseOf(m.to); o.rot = m.to[0] * 180; if (o.next) { const t = o.next; o.next = undefined; go(t); } } }
      else if (!o.part && !still) { o.wait -= dt; if (o.wait <= 0) { o.n = (o.n + 1) % SHOW.length; o.wait = HOLD; go([0, SHOW[o.n]], true); mv = true; } }
      if (o.cam) { mv = true; o.cam.t += dt; if (o.cam.t >= o.cam.D) o.cam = null; }
      Object.keys(VIEWS).forEach(f => { const w = o.w[f] || 0, t = o.part && f !== o.part ? 1 : 0; if (w !== t) { mv = true; o.w[f] = w < t ? Math.min(t, w + dt / 0.5) : Math.max(t, w - dt / 0.5); } });
      return mv;
    },
    // seconds of rest until the next pose (nothing is drawn meanwhile)
    next: () => (o.mv || o.cam ? 0 : o.part || still ? Infinity : Math.max(0, o.wait)),
    now: q => ({ p: P, rot: o.rot, view: view(q), dim: f => o.w[f] || 0 }),
    state: () => ({ n: o.n, part: o.part, at: o.at, rot: o.rot, moving: !!(o.mv || o.cam) }),
  };
  return api;
}
