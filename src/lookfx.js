// How the things of the profile effects move (1.11.0, Michael, Dec 26: "some have more fps, some are stuck; random, but
// thought through, so that three lanterns aren't inside each other"). Pure numbers, no DOM: tests/lookfx111_test.mjs
// plays every effect for minutes and measures it.
// - Every thing gets a whole path in advance: it comes in from outside the box and leaves outside it, or (sparkles,
//   fireflies, rings) it opens and closes at its place. Nothing pops up or vanishes in the middle.
// - Before a thing starts, many random paths are tried against the paths of all the others; only one that keeps its
//   distance the whole time is used. When there is no room, it starts a little later.
// - The app plays a path as one Web Animation (transform + opacity), so every effect runs at the screen's own speed.
const { sin, cos, PI, abs, max, min, atan2 } = Math;
const mix = (a, b, u) => a + (b - a) * u, rad = PI / 180;
const ease = u => u * u * (3 - 2 * u);
// One line = one kind of thing. n = how many on a big profile card (fewer on a small one), s = size in px,
// a = half of its box (part of the size), mv = the way it moves, v = px a second, sw = sway in px, T = seconds of one
// sway, r = how it turns, l = seconds of life (things that stay in one place), wait = a random pause before it starts.
export const FX = {
  fx_snow: [{ k: "flake", n: 8, mv: "fall", s: [10, 19], v: [17, 30], sw: [4, 9], T: [4, 7] }, { k: "dot", n: 12, mv: "fall", s: [2, 5], v: [15, 34], sw: [3, 8], T: [4, 7] }],
  fx_sparkle: [{ k: "spark", n: 12, mv: "spot", s: [8, 18], l: [1.8, 3.4], wait: 1.5, open: 1 }],
  fx_petals: [{ k: "petal", n: 11, mv: "fall", s: [12, 21], v: [20, 34], sw: [8, 18], T: [3.4, 5.4], r: "flutter" }],
  fx_embers: [{ k: "ember", n: 18, mv: "rise", s: [3, 6], v: [34, 70], sw: [2, 7], T: [2, 4], fade: 1 }],
  fx_confetti: [{ k: "confetti", n: 20, mv: "fall", s: [9, 9], v: [32, 60], sw: [2, 7], T: [2, 4], r: "tumble" }],
  fx_lightning: [{ k: "drop", n: 30, mv: "rain", s: [12, 24], a: [0.1, 0.5], v: [290, 400], y0: 18, gap: 1 }],
  fx_frost: [{ k: "frostk", n: 7, mv: "fall", s: [9, 15], v: [14, 26], sw: [3, 8], T: [4, 7] }],
  fx_rain: [{ k: "drop", n: 28, mv: "rain", s: [12, 22], a: [0.1, 0.5], v: [260, 370], gap: 2 }],
  fx_bubbles: [{ k: "bubble", n: 12, mv: "rise", s: [6, 16], v: [22, 42], sw: [3, 8], T: [2.6, 4.4] }],
  fx_hearts: [{ k: "heart", n: 9, mv: "rise", s: [14, 25], v: [26, 44], sw: [4, 9], T: [3, 5], r: "nod", fade: 1 }],
  fx_leaves: [{ k: "maple", n: 9, mv: "fall", s: [18, 29], v: [26, 42], sw: [9, 20], T: [3.4, 5.4], r: "flutter" }],
  fx_code: [{ k: "code", n: 15, mv: "fall", s: [22, 48], a: [0.05, 0.5], v: [70, 130], gap: 6 }],
  fx_aura: [{ k: "mote", n: 12, mv: "rise", s: [3, 6], v: [38, 66], sw: [2, 6], T: [2, 4], fade: 1 }],
  fx_fireflies: [{ k: "firefly", n: 9, mv: "roam", s: [5, 5], l: [5, 9], wait: 1.5, sw: [9, 18], gap: 8 }],
  fx_stars: [{ k: "star", n: 12, mv: "spot", s: [2.5, 5], l: [2.4, 4.6], wait: 1.5, top: 0.75, gap: 14 }, { k: "shoot", n: 2, mv: "dive", s: [44, 44], ang: 27, v: [230, 300], wait: 4 }],
  fx_bokeh: [{ k: "bokeh", n: 7, mv: "roam", s: [16, 36], l: [6, 10], wait: 2, sw: [6, 14], gap: 2 }],
  fx_clouds: [{ k: "cloud", n: 4, mv: "drift", s: [66, 112], a: [0.5, 0.23], v: [7, 13], gap: 4 }],
  fx_rings: [{ k: "ring", n: 4, mv: "spot", s: [96, 130], a: [0.5, 0.25], l: [3.6, 4.4], wait: 1.4, grow: 1, gap: 2 }],
  fx_comet: [{ k: "comet", n: 3, mv: "dive", s: [74, 74], ang: 27, v: [150, 210], wait: 1.4 }],
  fx_shine: [{ k: "goldspark", n: 8, mv: "spot", s: [7, 15], l: [2, 3.4], wait: 1.5, open: 1 }],
  fx_plates: [{ k: "plate", n: 8, mv: "fall", s: [19, 31], v: [34, 56], sw: [2, 6], T: [3, 5], r: "roll" }],
  fx_notes: [{ k: "note", n: 8, mv: "rise", s: [19, 29], v: [26, 44], sw: [5, 11], T: [3, 5], r: "nod", fade: 1 }],
  fx_rays: [{ k: "dust", n: 15, mv: "roam", s: [2, 4], l: [5, 9], wait: 1.5, sw: [6, 14], gap: 8 }],
  fx_feathers: [{ k: "feather", n: 7, mv: "fall", s: [26, 38], v: [15, 24], sw: [16, 28], T: [4.6, 6.6], r: "swing" }],
  fx_meteors: [{ k: "meteor", n: 4, mv: "dive", s: [58, 58], ang: 52, v: [120, 175], wait: 2, gap: 4 }, { k: "ember", n: 9, mv: "rise", s: [3, 5], v: [34, 62], sw: [2, 6], T: [2, 4], fade: 1, free: 1 }],
  fx_lanterns: [{ k: "lantern", n: 8, mv: "rise", s: [14, 31], v: [15, 27], sw: [4, 9], T: [5, 8], r: "nod", gap: 5 }],
  fx_gems: [{ k: "gem", n: 8, mv: "fall", s: [15, 26], v: [30, 50], sw: [2, 6], T: [3, 5], r: "rock" }, { k: "icespark", n: 5, mv: "spot", s: [7, 14], l: [1.8, 3], wait: 1.5, open: 1 }],
  fx_butterflies: [{ k: "butterfly", n: 5, mv: "fly", s: [27, 40], v: [32, 48], sw: [8, 14], T: [2.6, 4.2], wait: 1.5, gap: 6 }],
  fx_dumbbells: [{ k: "dumbbell", n: 8, mv: "fall", s: [22, 34], v: [32, 52], sw: [2, 5], T: [3, 5], r: "roll" }],
  fx_cards: [{ k: "card", n: 8, mv: "fall", s: [21, 31], v: [30, 48], sw: [5, 11], T: [3, 5], r: "flip" }],
  // what falls over a banner
  b_petals: [{ k: "petal", n: 7, mv: "fall", s: [10, 16], v: [13, 21], sw: [7, 14], T: [3.4, 5.4], r: "flutter" }],
  b_flakes: [{ k: "dotw", n: 16, mv: "fall", s: [2, 5], v: [11, 22], sw: [3, 8], T: [4, 7] }],
  b_bubbles: [{ k: "bubblec", n: 13, mv: "rise", s: [6, 20], v: [12, 24], sw: [3, 7], T: [3, 5] }],
};
// how a thing turns: angles in degrees at time t (z in the picture, x and y in depth); smooth waves, never edge-on
// except the card, which really turns over
function turns(kind, q) {
  const p = q() * 2 * PI, p2 = q() * 2 * PI, sg = q() < 0.5 ? -1 : 1, w = (2 * PI) / mix(3.4, 5.6, q()), w2 = (2 * PI) / mix(2.6, 4.2, q()), z0 = q() * 360, d = sg * mix(6, 16, q());
  switch (kind) {
    case "flutter": return t => [z0 + d * t + 30 * sin(w * t + p), 46 * sin(w2 * t + p2), 40 * sin(w * t + p2)];
    case "roll": return t => [z0 + sg * (26 + abs(d) * 2.4) * t, 18 * sin(w2 * t + p2), 34 * sin(w * t + p)];
    case "tumble": return t => [z0 + d * 5 * t, sg * (150 + abs(d) * 9) * t + p * 57, 0];
    case "flip": return t => { const f = sg * (52 + abs(d) * 2.4) * rad * t + p; return [12 * sin(w * t + p2), 0, (f - 0.4 * sin(2 * f)) / rad]; }; // slower when a side shows, faster on the edge
    case "rock": return t => [15 * sin(w * t + p), 0, 26 * sin(w2 * t + p2)];
    case "nod": return t => [7 * sin(w * t + p), 0, 0];
    default: return null;
  }
}
// one random path in a box W × H; k = everything smaller on a small card
function path(g, W, H, k, q) {
  const u = q(), s = mix(g.s[0], g.s[1], u) * k, a = g.a || [0.5, 0.5], hx = a[0] * s, hy = a[1] * s, kv = min(1, max(0.55, H / 300));
  const v = g.v ? mix(g.v[0], g.v[1], u * 0.6 + q() * 0.4) * kv : 0, sw = g.sw ? mix(g.sw[0], g.sw[1], q()) * k : 0, w = g.T ? (2 * PI) / mix(g.T[0], g.T[1], q()) : 0, p = q() * 2 * PI, rot = g.r && g.r !== "swing" ? turns(g.r, q) : null;
  const P = { g, s, hx, hy };
  if (g.mv === "fall" || g.mv === "rise") {
    const up = g.mv === "rise", m = hy * 1.45 + 2, L = H + 2 * m, x0 = mix(min(W / 2, hx * 0.6), max(W / 2, W - hx * 0.6), q());
    P.dur = L / v; P.lin = !sw && !rot;
    P.at = t => {
      const y = up ? H + m - v * t : -m + v * t, h = 1 - y / H, r = rot ? rot(t) : g.r === "swing" ? [-34 * cos(w * t + p) - 6, 0, 22 * sin(w * t + p)] : [0, 0, 0];
      return { x: x0 + (sw ? sw * sin(w * t + p) : 0), y, z: r[0], rx: r[1], ry: r[2], c: 1, o: g.fade && up ? 1 - ease(min(1, max(0, (h - 0.55) / 0.45))) : 1 };
    };
  } else if (g.mv === "rain") {
    const y0 = (g.y0 || 0) * k - (g.y0 ? 0 : hy + 2), L = H + hy + 2 - y0, sl = Math.tan(9 * rad), x0 = mix(-0.02, 1.12, q()) * W;
    P.dur = L / (v || 1); P.lin = true; P.at = t => ({ x: x0 - sl * v * t, y: y0 + v * t, z: 9, rx: 0, ry: 0, c: 1, o: 1 });
  } else if (g.mv === "drift") {
    const L = W + 2 * hx + 6, y0 = mix(hy * 0.8, H - hy, q());
    P.dur = L / v; P.lin = true; P.at = t => ({ x: -hx - 3 + v * t, y: y0, z: 0, rx: 0, ry: 0, c: 1, o: 1 });
  } else if (g.mv === "dive") { // a straight line through the box, the head first, its tail behind it
    const an = (g.ang + (q() - 0.5) * 4) * rad, dx = -cos(an), dy = sin(an); P.hx = (s / 2) * cos(an) + 4 * k; P.hy = (s / 2) * sin(an) + 4 * k;
    const cx = mix(0.12, 0.95, q()) * W, cy = mix(0.1, 0.8, q()) * H, back = min((W + P.hx - cx) / -dx, (cy + P.hy) / dy), on = min((cx + P.hx) / -dx, (H + P.hy - cy) / dy);
    const sx = cx - dx * back, sy = cy - dy * back; P.dur = (back + on) / v; P.lin = true; P.dir = [dx, dy];
    P.at = t => ({ x: sx + dx * v * t, y: sy + dy * v * t, z: -an / rad, rx: 0, ry: 0, c: 1, o: 1 });
  } else if (g.mv === "fly") { // head first along a wavy line; the head (up in the picture) always points where it flies
    const sd = q() < 0.5 ? -1 : 1, an = mix(-34, 16, q()) * rad, dx = sd * cos(an), dy = sin(an), m = s * 0.75 + sw + 2, cx = mix(0.2, 0.8, q()) * W, cy = mix(0.2, 0.8, q()) * H;
    const out = (ux, uy) => min(ux ? ((ux > 0 ? W + m - cx : cx + m) / abs(ux)) : 1e9, abs(uy) > 0.01 ? ((uy > 0 ? H + m - cy : cy + m) / abs(uy)) : 1e9), back = out(-dx, -dy), on = out(dx, dy);
    const pos = t => { const d = v * t + 0.22 * (v / w) * sin(2 * w * t + p) - back, o = sw * sin(w * t + p) + sw * 0.35 * sin(2.3 * w * t + p * 2); return [cx + dx * d - dy * o, cy + dy * d + dx * o]; };
    P.dur = (back + on) / v + 0.3; 
    const head = t => { const [x1, y1] = pos(t - 0.02), [x2, y2] = pos(t + 0.02); return atan2(y2 - y1, x2 - x1) / rad + 90; }, h0 = atan2(dy, dx) / rad + 90;
    P.at = t => { const [x, y] = pos(t), h = head(t), z = h0 + ((((h - h0 + 180) % 360) + 360) % 360) - 180; return { x, y, z, rx: 0, ry: 0, c: 1 + 0.05 * sin(2 * w * t), o: 1 }; };
  } else { // spot, roam: opens and closes at its place
    const life = mix(g.l[0], g.l[1], q()), m = g.mv === "roam" ? sw * 1.2 : 0, lo = hx + m + 1, x0 = mix(min(W / 2, lo), max(W / 2, W - lo), q()), y0 = mix(min(H / 2, hy + m + 1), max(H / 2, H * (g.top || 1) - hy - m - 1), q()), z0 = q() * 20 - 10, w2 = w || (2 * PI) / mix(3, 5, q()), dx = q() < 0.5 ? -1 : 1;
    if (m) { P.hx = hx + m * 0.4; P.hy = hy + m * 0.4; }
    P.dur = life; P.at = t => {
      const e = t / life, o = g.mv === "roam" ? ease(min(1, e / 0.22)) * ease(min(1, (1 - e) / 0.28)) : sin(PI * e) ** 1.2;
      const x = x0 + (m ? dx * sw * sin(w2 * 0.6 * t + p) : 0), y = y0 + (m ? sw * 0.7 * sin(w2 * 0.8 * t + p * 1.7) : 0);
      if (g.grow) return { x, y, z: 0, rx: 0, ry: 0, c: mix(0.15, 1, 1 - (1 - e) ** 2.2), o: 0.85 * min(1, e / 0.12) * (1 - ease(e)) };
      return { x, y, z: g.open ? z0 + 45 * e : 0, rx: 0, ry: 0, c: g.open ? max(0.01, sin(PI * e) ** 0.8) : 1, o };
    };
  }
  return P;
}
// The planner of one box. `next(i, now)` gives thing i its next path: `t0` = when it starts (seconds of the field's own
// clock), so that it never comes closer to another one than `gap`. `first` = already on its way.
export function field(id, W, H, { rnd = Math.random, few = false } = {}) {
  const G = FX[id], k = min(1, max(0.5, min(W, H) / 145)), part = min(1, max(few ? 0.25 : 0.42, (W * H) / 60000) ** 0.7), live = [], L = [];
  G.forEach((g, q) => { const n = max(g.mv === "dive" ? (g.n > 2 ? 3 : 1) : g.grow ? 1 : g.mv === "roam" ? 2 : min(3, g.n), Math.round(g.n * part)); for (let j = 0; j < n; j++) L.push({ g, q, j }); });
  const room = (P, t0, i, stop) => { // the smallest distance to all the others; < 0 = they touch
    let best = 1e9; const t1 = t0 + P.dur;
    for (let m = 0; m < live.length; m++) {
      const o = live[m]; if (m === i || !o || o.P.g.free || P.g.free) continue;
      const a = max(t0, o.t0), b = min(t1, o.t0 + o.P.dur); if (b <= a) continue;
      const n = max(2, Math.ceil((b - a) / (P.lin && o.P.lin && P.g.v[1] > 100 ? 0.03 : 0.12)));
      for (let c = 0; c <= n; c++) {
        const t = a + ((b - a) * c) / n, A = P.at(t - t0), B = o.P.at(t - o.t0), d = max(abs(A.x - B.x) - P.hx - o.P.hx, abs(A.y - B.y) - P.hy - o.P.hy) - ((P.g.gap ?? 3) + (o.P.g.gap ?? 3)) * k * 0.5;
        if (d < best) { best = d; if (best < stop) return best; }
      }
    }
    return best;
  };
  const next = (i, now, first) => {
    const { g } = L[i]; let top = null;
    for (let c = 0; c < 260; c++) {
      const P = path(g, W, H, k, rnd), late = (c / 260) ** 2 * 9;
      const t0 = first && c < 90 ? now - rnd() * P.dur * (g.wait ? 0.8 : 0.96) : now + 0.02 + rnd() * ((g.wait || 0.25) + late), r = room(P, t0, i, 0);
      if (r >= 0) { top = { P, t0 }; if (first || !g.v || r > 6 * k || c > 14) break; }
    }
    if (!top) top = { P: path(g, W, H, k, rnd), t0: now + 9 + rnd() * 4, late: true }; // no room at all: wait for the others
    if (top.late) { let m = 0; while (room(top.P, top.t0, i, 0) < 0 && m++ < 60) top.t0 += 1; }
    live[i] = top; return top;
  };
  return { n: L.length, list: L, k, next, live };
}
// (opacity only where it changes: an animated opacity would flatten the card's two sides into one)
// the pictures of a path for the Web Animation: a straight line needs two, a curve one every `dt` seconds
const F = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toString();
export function frames(P, S, dt = 0.07) {
  const n = P.lin ? 1 : max(8, Math.ceil(P.dur / dt)), deep = !!P.g.r && P.g.r !== "nod", fade = !!P.g.fade || !P.g.v, out = [];
  for (let i = 0; i <= n; i++) { const a = P.at((P.dur * i) / n); out.push({ transform: `translate(${F(a.x)}px, ${F(a.y)}px)${deep ? " perspective(240px)" : ""} rotate(${F(a.z)}deg)${deep ? ` rotateX(${F(a.rx)}deg) rotateY(${F(a.ry)}deg)` : ""} scale(${F(a.c * S, 4)})`, ...(fade ? { opacity: F(a.o, 3) } : {}) }); }
  return out;
}
