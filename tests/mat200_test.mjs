// 2.0.0, measured without a browser: (1) every exercise, warm-up and stretch keeps everything that touches the floor on its mat
// (Michael, Dec 28, 2026: "sometimes they are off the mat"); (2) between the sets he drinks from a bottle: the fingers hold it, nothing
// goes into it, the spout meets the mouth, joints stay within what people's joints can do and the hand never jerks.
import { build } from "esbuild"; import { who } from "./who.mjs"; import { tmpdir } from "os"; import { join } from "path"; import { pathToFileURL, fileURLToPath } from "url";
const W = fileURLToPath(new URL("..", import.meta.url)), o = join(tmpdir(), `hw-mat-${process.pid}.mjs`); let bad = 0; const ok = (c, n, x = "") => { if (!c) bad++; console.log(`${c ? "ok" : "FAIL"}  ${n}${c ? "" : "  " + JSON.stringify(x)}`); };
await build({ stdin: { contents: `export * from "./src/drink3d.js"; export { matOf, poseAt3, baseCount } from "./src/scene3d.js"; export { FIGS3 } from "./src/poses3d.js"; export { solve, skinPoints } from "./src/fig3d.js";`, resolveDir: W }, bundle: true, plugins: [who], format: "esm", platform: "node", outfile: o });
const D = await import(pathToFileURL(o).href), { matOf, FIGS3, poseAt3, baseCount, solve, skinPoints } = D;
const only = process.argv[2];
if (!only || only === "mat") {
  const none = [], off = [], big = []; let n = 0;
  for (const id of Object.keys(FIGS3)) { const m = matOf(id); if (!m) { none.push(id); continue; } n++; let worst = 9; const c = baseCount(id);
    for (let i = 0; i < c; i++) for (const k of c < 2 ? [0] : [0, 0.25, 0.5, 0.75]) { const { P } = skinPoints(solve(poseAt3(id, i, (i + 1) % c, k))); for (let v = 0; v < P.length; v += 3) if (P[v + 1] < 0.05) worst = Math.min(worst, P[v] - m.x[0], m.x[1] - P[v], P[v + 2] - m.z[0], m.z[1] - P[v + 2]); }
    if (worst < 0.015) off.push([id, +worst.toFixed(3)]); if (m.x[1] - m.x[0] > 3.2 || m.z[1] - m.z[0] > 2.2) big.push([id, m]); }
  ok(!off.length, `${n} figures: hands, feet and body stay at least 1.5 cm inside the mat`, off); ok(!big.length, "no mat is as big as the room", big); ok(none.length < 70, `${none.length} on machines and in door frames have none`, none);
}
if (!only || only === "drink") {
  const base = { ...poseAt3("wallsit", 0, 0, 0), tor: 3 }, B = D.BOTTLE, R = t => { if (t < 0 || t > 0.24) return -1; for (let i = 1; i < B.length; i++) { const a = B[i - 1], b = B[i]; if (t <= b[0] && b[0] > a[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return 0; };
  let pr = null, v0 = null, sp = 0, ac = 0, deep = [], miss = [], hold = 999, el = [180, 0], tip = -9; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
  for (let t = 0; t < D.ROUND; t += 1 / 20) { const s = solve(D.drinkAt(base, t)), { u, foot, top } = D.bottleOf(s), { P, bone } = skinPoints(s); let near = 0;
    for (let v = 0; v < bone.length; v++) { const d = [P[v * 3] - foot[0], P[v * 3 + 1] - foot[1], P[v * 3 + 2] - foot[2]], h = dot(d, u), r = Math.hypot(d[0] - u[0] * h, d[1] - u[1] * h, d[2] - u[2] * h), mine = /hand|fin|thb/.test(bone[v]) && /R$/.test(bone[v]); if (mine && h > 0 && h < 0.24 && Math.abs(r - R(h)) < 0.006) near++; if (h < 0 || h > 0.24) continue; const q = Math.min(R(h) - r, h, 0.24 - h); if (q > (mine ? 0.009 : 0.006)) deep.push([bone[v], +q.toFixed(4), +t.toFixed(2)]); }
    hold = Math.min(hold, near); const w = s.wr[0]; if (pr) { const v = w.map((x, i) => (x - pr[i]) * 20); sp = Math.max(sp, len(v)); if (v0) ac = Math.max(ac, len(v.map((x, i) => x - v0[i])) * 20); v0 = v; } pr = w;
    const ua = s.el[0].map((x, i) => x - s.sh[0][i]), fa = w.map((x, i) => x - s.el[0][i]), e = Math.acos(dot(ua, fa) / len(ua) / len(fa)) * 57.3; el = [Math.min(el[0], e), Math.max(el[1], e)]; tip = Math.max(tip, Math.asin(-u[1]) * 57.3);
    const g0 = D.T.lap + D.T.up, g1 = g0 + D.T.gulp * D.T.n; if (t > g0 + 0.1 && t < g1 - 0.1) { const hd = s.M ? s.hd : null; let m = 9; for (let v = 0; v < bone.length; v++) if (bone[v] === "head") m = Math.min(m, Math.hypot(P[v * 3] - top[0], P[v * 3 + 1] - top[1], P[v * 3 + 2] - top[2])); if (m > 0.03) miss.push([+t.toFixed(2), +m.toFixed(3)]); } }
  ok(hold >= 60, `the hand holds the bottle all the time (at least ${hold} points of the skin on it)`, hold); ok(!deep.length, "nothing goes into the bottle", deep.slice(0, 6)); ok(!miss.length, "while he drinks the spout is at his mouth", miss.slice(0, 5));
  ok(sp > 0.3 && sp < 1.1 && ac < 6, `the hand moves calmly (${sp.toFixed(2)} m/s, ${ac.toFixed(1)} m/s²)`, [sp, ac]); ok(el[1] < 148, `the elbow bends ${el[0].toFixed(0)}–${el[1].toFixed(0)}° (people: up to about 150)`, el); ok(tip > 5, `he tips the bottle up (${tip.toFixed(0)}° above level)`, tip);
}
console.log(bad ? `${bad} FAILED` : "ALL OK"); process.exit(bad ? 1 : 0);
