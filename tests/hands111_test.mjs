// 1.11.0 (Michael, Dec 24, seventh review: "most of the machines have odd handles, or the hands go through each other"): in every 3D
// exercise the hands never go through each other, through the body or through the bar they hold; on the machines every closed hand
// really holds something that lies along the fist; and no part of a machine hangs in the air: all of them are joined to each other.
import { build } from "esbuild"; import { who } from "./who.mjs"; import { T } from "./harness.mjs"; import { tmpdir } from "os"; import { join } from "path"; import { pathToFileURL, fileURLToPath } from "url";
const src = fileURLToPath(new URL("../src/", import.meta.url)), out = join(tmpdir(), `hwhands_${process.pid}.mjs`);
await build({ stdin: { contents: 'export * from "./fig3d.js"; export * from "./scene3d.js"; export { FIGS3 } from "./poses3d.js"; export { BODY } from "./body3d.js";', resolveDir: src }, bundle: true, plugins: [who], format: "esm", outfile: out, logLevel: "error" });
const { solve, poseAt3, baseCount, FIGS3, skinPoints, gearOf, BODY } = await import(pathToFileURL(out));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), mm = x => Math.round(x * 1000);
const DIR = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) { const l = Math.hypot(x, y, z); DIR.push([x / l, y / l, z / l]); }
const raw = Uint8Array.from(atob(BODY.data), c => c.charCodeAt(0)), tri = new Uint16Array(raw.buffer.slice(BODY.n * 6, BODY.n * 6 + BODY.t * 6));
const HAND = /^(hand|fin\d|thb2?)[RL]$/, ARM = /^(hand|fin\d|thb2?|fore\w*)[RL]$/, TRUNK = /^(head|neck|chest|belly|spine|pelvis|thigh[RL]|shin[RL])$/;
// how deep the hand lies in the parts `re` (each part = the space between 26 planes around it)
const deep = (G, re, skip, ok) => { const H = {}; for (const b in G) if (re.test(b)) H[b] = DIR.map(d => Math.max(...G[b].map(p => dot(p, d)))); let best = [0, ""]; for (const a in G) if (HAND.test(a)) for (const b in H) if (!skip(a, b)) for (const p of G[a]) { let m = 9; for (let i = 0; i < 26 && m > best[0]; i++) m = Math.min(m, H[b][i] - dot(p, DIR[i])); if (m > best[0] && ok) m = Math.min(m, ok(p, a)); if (m > best[0]) best = [m, `${a} in ${b}`]; } return best; };
const inBar = (p, g) => { const u = sub(g[2], g[1]), t = dot(sub(p, g[1]), u) / dot(u, u); return t < 0 || t > 1 ? 9 : len(sub(p, g[1].map((v, i) => v + u[i] * t))); };
// how far a point is under the skin of the body without this arm (0 = outside)
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mv = (a, u, k) => [a[0] + u[0] * k, a[1] + u[1] * k, a[2] + u[2] * k], cl = x => Math.max(0, Math.min(1, x));
const toTri = (p, a, b, c) => { const u = sub(b, a), v = sub(c, a), n = cr(u, v), nn = dot(n, n), w = sub(p, a); if (nn > 1e-16) { const s = dot(cr(w, v), n) / nn, t = dot(cr(u, w), n) / nn; if (s >= 0 && t >= 0 && s + t <= 1) return Math.abs(dot(w, n)) / Math.sqrt(nn); } return Math.min(...[[a, b], [b, c], [c, a]].map(([x, y]) => { const e = sub(y, x); return len(sub(p, mv(x, e, cl(dot(sub(p, x), e) / (dot(e, e) || 1))))); })); };
// (how many times the skin goes around the point; a line through the skin counted a seam twice and gave false hits)
const under = (p, P, bone, side) => { const own = new RegExp("^(hand|fin.*|thb.*|fore.*|elb.*|arm.*)" + side + "$"), v = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], F = []; let W = 0; for (let t = 0; t < BODY.t; t++) { const q = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]; if (own.test(bone[q[0]]) || own.test(bone[q[1]]) || own.test(bone[q[2]])) continue; const f = q.map(v), [a, b, c] = f.map(x => sub(x, p)), la = len(a), lb = len(b), lc = len(c); F.push(f); W += 2 * Math.atan2(dot(a, cr(b, c)), la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb); } return Math.abs(W) > 2 * Math.PI ? Math.min(...F.map(f => toTri(p, ...f))) : 0; };
// distance of a point from a part (0 = inside)
const far = (g, p) => { if (g[0] === "ball") return Math.max(0, len(sub(p, g[1])) - g[2]); if (g[0] === "bar") { const u = sub(g[2], g[1]), t = Math.max(0, Math.min(1, dot(sub(p, g[1]), u) / dot(u, u))); return Math.max(0, len(sub(p, g[1].map((v, i) => v + u[i] * t))) - g[3]); }
  const e = g[4], R = typeof e === "number" ? [Math.cos(e * Math.PI / 180), Math.sin(e * Math.PI / 180), 0, -Math.sin(e * Math.PI / 180), Math.cos(e * Math.PI / 180), 0, 0, 0, 1] : e || [1, 0, 0, 0, 1, 0, 0, 0, 1], d = sub(p, g[1]); return Math.hypot(...[0, 1, 2].map(i => Math.max(0, Math.abs(dot(d, R.slice(i * 3, i * 3 + 3))) - g[2][i] / 2))); };
const rad = g => g[0] === "bar" ? g[3] : g[0] === "ball" ? g[2] : 0; // how far the skin of a part is from its points
const points = g => { if (g[0] === "ball") return [g[1]]; if (g[0] === "bar") return Array.from({ length: 41 }, (_, i) => g[1].map((v, q) => v + (g[2][q] - v) * i / 40)); const e = g[4], R = typeof e === "number" ? [Math.cos(e * Math.PI / 180), Math.sin(e * Math.PI / 180), 0, -Math.sin(e * Math.PI / 180), Math.cos(e * Math.PI / 180), 0, 0, 0, 1] : e || [1, 0, 0, 0, 1, 0, 0, 0, 1], L = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) L.push([0, 1, 2].map(i => g[1][i] + R[i] * x * g[2][0] / 4 + R[3 + i] * y * g[2][1] / 4 + R[6 + i] * z * g[2][2] / 4)); return L; };
const hands = {}, body = {}, bars = {}, loose = {}, floats = {}, ids = Object.keys(FIGS3), gym = ids.filter(i => FIGS3[i].gear);
for (const id of ids) { const j = Math.min(1, baseCount(id) - 1), F = FIGS3[id];
  for (const k of [0, 0.25, 0.5, 0.75, 1]) { const p = poseAt3(id, 0, j, k), s = solve(p), { P, bone } = skinPoints(s), G = {}; bone.forEach((b, i) => (G[b] = G[b] || []).push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]));
    const a = deep(G, ARM, (x, y) => x.slice(-1) === y.slice(-1), (q, n) => under(q, P, bone, n.slice(-1))), b = deep(G, TRUNK, () => false, (q, n) => under(q, P, bone, n.slice(-1))); if (a[0] > 0.004 + (/^k3e?$/.test(id) ? 0.006 : 0)) hands[id] = `${a[1]} ${mm(a[0])} mm`; // diamond push-ups: the fingers touch
    if (b[0] > (/^thb/.test(b[1]) ? 0.014 : 0.008)) body[id] = `${b[1]} ${mm(b[0])} mm`;
    if (!F.gear) continue; const gear = gearOf(id, s, p);
    for (const g of gear) if (g[0] === "bar" && !["cable", "weight", "grip"].includes(g[4])) for (const n in G) if (HAND.test(n)) for (const q of G[n]) { const d = g[3] - inBar(q, g); if (d > 0.006) bars[id] = `${n} in ${g[4]} ${mm(d)} mm`; }
    // a closed hand (its fingers are bent) holds a bar that lies along the fist
    for (const h of [0, 1]) { const S = "RL"[h], tip = G["fin2" + S].reduce((m, q) => m.map((v, i) => v + q[i] / G["fin2" + S].length), [0, 0, 0]); if (len(sub(tip, s.wr[h])) > 0.115) continue; // open
      if (!gear.some(g => { if (g[0] !== "bar" || g[3] > 0.02) return false; const u = sub(g[2], g[1]); return Math.abs(dot(u, s.Rh[h][2])) / len(u) > 0.94 && inBar(s.gr[h], g) < 0.012; })) if (F.hold !== "db") loose[id] = `${S} at ${k}`; }
    if (k !== 0 && k !== 1) continue; // joined: from the floor over every part that touches the next one
    const on = gear.map(g => points(g).some(q => q[1] < 0.075)); for (let more = true; more;) { more = false; gear.forEach((g, i) => { if (!on[i] && gear.some((o, n) => on[n] && (points(g).some(q => far(o, q) < 0.02 + rad(g)) || points(o).some(q => far(g, q) < 0.02 + rad(o))))) on[i] = more = true; }); }
    const off = gear.filter((g, i) => !on[i]); if (off.length) floats[id] = off.length + ": " + off.slice(0, 2).map(g => `${g[0]} ${g[0] === "bar" ? g[4] : g[3]} [${g[1].map(v => v.toFixed(2))}]`).join(", "); } }
T.ok(ids.length > 140 && gym.length === 55, ids.length + " exercises and stretches measured, " + gym.length + " of them machines");
T.eq(hands, {}, "the hands never go through each other"); T.eq(body, {}, "or into the body"); T.eq(bars, {}, "or through the bar they hold (the thumb goes around it)");
T.eq(loose, {}, "on a machine every closed hand holds a grip that lies along the fist"); T.eq(floats, {}, "no part of a machine hangs in the air");
T.done();
