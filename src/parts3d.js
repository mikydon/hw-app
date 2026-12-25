// What the parts of a gym machine look like (1.11.0, Michael, Dec 24: "the machines look odd and unfinished"). gym3d.js says where a
// part is and what it is made of, here it gets its shape: "pad" = upholstery with round edges and a seam, or a foam roller,
// "steel" = the frame (thick ones are square tubes, thin ones pipes), "rubber" = the black grip in the hand with its collars,
// "metal" = chrome, "wheel" = a pulley, "weight" = a plate with a hub, or one plate of the stack with its label, "foot" = a
// rubber foot, "plate" = the ribbed steel a shoe stands on, "cap" = a cover, "shell" = a cover with round corners, "pipe" = a round tube of the
// frame (bent ones are several short ones), "sole" = the round rubber under it, "cuff" = the padded cuff around an ankle, "belt" = a flat strap. The numbers of a part mean the same as before.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = a => Math.hypot(a[0], a[1], a[2]), RAD = Math.PI / 180;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = len(a) || 1; return a.map(v => v / l); }, dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const turn = d => (typeof d === "number" ? [Math.cos(d * RAD), Math.sin(d * RAD), 0, -Math.sin(d * RAD), Math.cos(d * RAD), 0, 0, 0, 1] : d || undefined);
// a square tube from a to b: `h` high, `w` wide, the edges broken; the ends reach half a tube further, so two of them close a corner
const tube = (m, a, b, w, h, col, more = 0) => { const x = unit(sub(b, a)), z = Math.abs(x[1]) > 0.999 ? [0, 0, 1] : unit(cross(x, [0, 1, 0])), y = cross(z, x), l = len(sub(b, a)) + more * 2, e = Math.min(w, h) * 0.2, c = add(a, sub(b, a), 0.5); m.beam(c, [l, h, w], col, [...x, ...y, ...z], e); };
// a piece of a rope of three twisted strands: e = [one side of it at a, the same at b, how far along the rope a and b are]
const hexOf = h => { const v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; };
const rope = (m, a, b, r, [n0, n1, p0, p1], col) => { const x = unit(sub(b, a)), n = Math.max(1, Math.ceil((p1 - p0) / 0.011)), S = 9, hi = hexOf(col.rope), lo = hi.map(v => v * 0.42), R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, c = add(a, sub(b, a), t), u = unit(add(n0.map(v => v * (1 - t)), n1, t)), w = cross(x, u), ph = (p0 + (p1 - p0) * t) / 0.11 * 2 * Math.PI; R.push(Array.from({ length: S }, (_, j) => { const g = ph + j / S * 2 * Math.PI, d = add(u.map(v => v * Math.cos(g)), w, Math.sin(g)), f = j % 3; return [add(c, d, r * (f ? 1.04 : 0.80)), d, f ? hi : lo]; })); }
  for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const q = (j + 1) % S, A = R[i][j], B = R[i][q], C = R[i + 1][q], D = R[i + 1][j]; for (const [p, d, k] of [A, B, C, A, C, D]) m.v.push(...p, ...d, ...k); } };
// an ankle cuff: e = [the front of the shin, the side where the ring is]; padding with a thin edge, a strap around it whose end lies on top
const cuff = (m, a, b, r, [f, n], col) => { const u = unit(sub(b, a)), z = cross(f, u), L = len(sub(b, a)), S = 24, pad = hexOf(col.rubber), web = hexOf(col.cap), edge = pad.map(v => v * 0.7), sq = (r - 0.004) / r, s0 = Math.atan2(dotp(n, z), dotp(n, f)) + 0.9;
  const Q = [[0.004, -0.009, edge], [0, -0.005, edge], [0, -0.002, edge], [0.004, 0, edge], [0.007, 0, pad], [L * 0.37, 0.001, pad], [L * 0.37, 0.0035, web], [L * 0.80, 0.0035, web], [L * 0.80, 0.001, pad], [L - 0.007, 0, pad], [L - 0.004, 0, edge], [L, -0.002, edge], [L, -0.005, edge], [L - 0.004, -0.009, edge]];
  const at = ([h, d, c], j) => { const w = j / S * 2 * Math.PI, over = c === web && j % S < 7 ? 0.0022 : 0, C = Math.cos(w + s0), D = Math.sin(w + s0), k = d + over; return add(add(add(a, u, h), f, C * (r + k)), z, D * (r * sq + k)); };
  for (let j = 0; j < S; j++) for (let i = 0; i < Q.length - 1; i++) { const A = at(Q[i], j), B = at(Q[i], j + 1), C = at(Q[i + 1], j + 1), D = at(Q[i + 1], j); let N = cross(sub(B, A), sub(D, A)); if (len(N) < 1e-9) N = cross(sub(C, B), sub(D, B)); N = unit(N); const w = (j + 0.5) / S * 2 * Math.PI + s0, o = add(f.map(v => v * Math.cos(w)), z, Math.sin(w)), up = i < 3 ? -1 : i > Q.length - 5 ? 1 : 0; if (dotp(N, add(o, u, up)) < 0) N = N.map(v => -v); const c = Q[i + (i < 7 ? 1 : 0)][2]; for (const p of [A, B, C, A, C, D]) m.v.push(...p, ...N, ...c); } };
// a piece of a flat strap or of a wide belt: e = [half of its width at a, at b, its outer side at a, at b], r = half of how thick it is
const belt = (m, a, b, r, [w0, w1, n0, n1], col) => { const out = hexOf(col.cap), rim = hexOf(col.rubber), R = [[a, w0, n0], [b, w1, n1]].map(([c, w, n]) => [[1, 1], [0.86, 1.25], [-0.86, 1.25], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => add(add(c, w, x), n, r * y)));
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, A = R[0][i], B = R[0][j], C = R[1][j], D = R[1][i], mids = add(add(a, sub(b, a), 0.5), [0, 0, 0]); let N = unit(cross(sub(B, A), sub(D, A))); if (dotp(N, sub(add(A, sub(C, A), 0.5), mids)) < 0) N = N.map(v => -v); for (const p of [A, B, C, A, C, D]) m.v.push(...p, ...N, ...(i === 1 ? out : rim)); } };
export function part(m, g, col) {
  const [k, a, b, c, d, e] = g;
  if (k === "box") { const R = turn(d), q = c === "pad" ? col.cush : col[c];
    const round = e || Math.min(0.05, Math.min(...[...b].sort((x, y) => x - y).slice(1)) * 0.3); // e = how round the corners are
    if (c === "pad") { const t = Math.min(...b), h = t / 2, s = col.seam; m.cushion(a, b, q, R, round, [[-h, t * 0.30], [-h + t * 0.10, t * 0.10], [-t * 0.12, 0], [-t * 0.07, -0.0025, s], [t * 0.00, -0.0025, s], [t * 0.05, 0], [h - t * 0.10, t * 0.10], [h, t * 0.30]]); return; }
    if (c === "weight") { m.beam(a, b, col.iron, R, 0.004); const w = b[0] < b[2] ? 0 : 2, s = [0, 0, 0]; s[w] = b[w] + 0.004; s[1] = b[1] * 0.42; s[2 - w] = 0.10; m.box(a, s, q); return; }
    if (c === "plate") { const t = Math.min(...b), h = t / 2; m.cushion(a, b, q, R, 0.03, [[-h, 0.006], [-h + 0.006, 0], [h - 0.006, 0], [h, 0.006]], 3); return; }
    if (c === "shell") { const t = Math.min(...b), h = t / 2, g = Math.min(0.02, t * 0.3); m.cushion(a, b, col.cap, R, round, [[-h, g], [-h + g, 0], [h - g, 0], [h, g]], 5); return; }
    m.beam(a, b, q, R, Math.min(0.012, Math.min(...b) * 0.2)); return; }
  if (k === "ball") { m.ball(a, b, c === "knob" ? col.rubber : col[c]); return; }
  const L = len(sub(b, a)), q = d === "pad" ? col.cush : col[d], r = c;
  if (d === "pad") { const o = Math.min(r * 0.35, L * 0.2), cap = col.cap; m.lathe(a, b, [[-0.004, 0, cap], [-0.004, r * 0.42, cap], [0, r * 0.42], [0, r * 0.72], [o * 0.3, r * 0.93], [o, r], [L - o, r], [L - o * 0.3, r * 0.93], [L, r * 0.72], [L, r * 0.42, cap], [L + 0.004, r * 0.42, cap], [L + 0.004, 0]], q, 18); return; }
  if (d === "rubber") { const w = 0.006, f = r + 0.0045; m.lathe(a, b, [[0, 0], [0, f - 0.002], [0.002, f], [w, f], [w, r], [L - w, r], [L - w, f], [L - 0.002, f], [L, f - 0.002], [L, 0]], q, 12); return; }
  if (d === "weight" && r >= 0.09) { const i = col.iron, z = col.metal, f = [[0, 0, z], [0, 0.026, z], [0.006, 0.026, i], [0.006, r * 0.36, i], [0.012, r * 0.40, i], [0.012, r * 0.74, q], [0.002, r * 0.80, q], [0, r * 0.84, q], [0, r * 0.95, q], [0.006, r, q]]; m.lathe(a, b, [...f, ...f.map(([t, x], n) => [L - t, x, n ? f[n - 1][2] : q]).reverse()], q, 26); return; }
  if (d === "weight") { const o = Math.min(0.008, L * 0.2); m.lathe(a, b, [[0, 0], [0, r - o], [o, r], [L - o, r], [L, r - o], [L, 0]], q, e || 14); return; }
  if (d === "wheel") { const i = col.metal, h = L / 2; m.lathe(a, b, [[-0.006, 0, i], [-0.006, r * 0.3, i], [0, r * 0.3], [0, r], [h * 0.35, r], [h, r * 0.8], [L - h * 0.35, r], [L, r], [L, r * 0.3, i], [L + 0.006, r * 0.3, i], [L + 0.006, 0]], q, 20); return; }
  if (d === "metal" && r >= 0.04) { const o = 0.006, h = col.cap; m.lathe(a, b, [[-0.004, 0], [-0.004, r * 0.35], [0, r * 0.4, h], [0, r - o, col.steel], [o, r, col.steel], [L - o, r, col.steel], [L, r - o, h], [L, r * 0.4], [L + 0.004, r * 0.35], [L + 0.004, 0]], q, 18); return; } // a hinge
  if (d === "steel" && r >= 0.024) { tube(m, a, b, r * 1.9, r * 2.1, q, r * 0.9); return; }
  if (d === "knob") { const o = L * 0.3; m.lathe(a, b, [[0, 0], [0, r * 0.72], [o * 0.4, r * 0.93], [o, r], [L - o, r], [L - o * 0.4, r * 0.93], [L, r * 0.70], [L, 0]], col.rubber, 16); return; }
  if (d === "rope") { rope(m, a, b, r, e, col); return; }
  if (d === "belt") { belt(m, a, b, r, e, col); return; }
  if (d === "band" && e && e.length) { belt(m, a, b, r, e, { cap: col.band, rubber: col.band }); return; }
  if (d === "cuff") { cuff(m, a, b, r, e, col); return; }
  if (d === "pipe") { m.bar(a, b, r, col.steel, 10); m.ball(a, r, col.steel, [1, 1, 1], 8, 5); m.ball(b, r, col.steel, [1, 1, 1], 8, 5); return; }
  if (d === "sole") { m.lathe(a, b, [[0, 0], [0, r], [L * 0.6, r], [L, r * 0.8], [L, 0]], col.foot, 14); return; }
  if (d === "foot") { tube(m, a, b, r * 2, r * 2, q, 0); return; }
  m.bar(a, b, c, q, e || 12); if (d === "steel" || (d === "metal" && r < 0.03)) { m.ball(a, c, q); m.ball(b, c, q); }
}
