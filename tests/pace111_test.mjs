// 1.11.0 (Michael, Dec 25: "some animations had more FPS, others less"): every 3D figure costs about the same to draw (the shapes
// of a machine are made once and only move) and all of them draw at the same moments; a slow phone slows all of them down together.
import { build } from "esbuild"; import path from "path"; import os from "os"; import fs from "fs"; import { fileURLToPath, pathToFileURL } from "url"; import { T } from "./harness.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), dir = fs.mkdtempSync(path.join(os.tmpdir(), "pace")), out = path.join(dir, "b.mjs");
await build({ stdin: { contents: 'export { poseCount, poseAt3, thingsOf } from "./src/scene3d.js"; export { FIGS3 } from "./src/poses3d.js"; export { solve } from "./src/fig3d.js"; export { pace } from "./src/pace3d.js";', resolveDir: root }, bundle: true, format: "esm", outfile: out, logLevel: "error" });
globalThis.window = {}; const { poseCount, poseAt3, thingsOf, FIGS3, solve, pace } = await import(pathToFileURL(out));
const sigCol = {}; for (const [i, k] of [...new Set((fs.readFileSync(path.join(root, "src/App.jsx"), "utf8").match(/const LOOK_D = \{[^}]*\}/)[0] + " wood wood2 pad cush seam wall metal steel weight iron cap rubber foot towel band rope knob wheel cable pipe").match(/\b[a-z]\w*\b/gi))].entries()) sigCol[k] = "#8080" + (16 + i).toString(16); const col = sigCol, ids = Object.keys(FIGS3);
let worst = ["", 0], big = ["", 0], again = [];
for (const id of ids) { const n = poseCount(id), at = f => { const i = Math.floor(f) % n, p = poseAt3(id, i, (i + 1) % n, f % 1); return thingsOf(id, solve(p), col, p); };
  for (let f = 0; f < n * 2; f += 0.13) at(f); let last = null, made = 0, m; // the first rounds find out which parts change their length
  for (let f = 0; f < n; f += 0.17) { m = at(f); const g = (m.parts || []).map(x => x.geo); if (last && (g.length !== last.length || g.some((x, i) => x !== last[i]))) made++; last = g; big = m.v.length / 9 > big[1] ? [id, m.v.length / 9] : big; }
  if (made) again.push(id + ":" + made); const t = []; for (let k = 0; k < 15; k++) { const a = performance.now(); at((k * 0.31) % n); t.push(performance.now() - a); } const c = t.sort((a, b) => a - b)[7]; if (c > worst[1]) worst = [id, c]; }
T.ok(ids.length >= 148, ids.length + " figures"); T.eq(again, [], "no machine is made anew while the exercise moves");
T.ok(big[1] < 6000, `only ropes and straps are made for every picture (most: ${big[0]}, ${big[1]} points)`); T.ok(worst[1] < 8, `the heaviest figure takes ${worst[1].toFixed(1)} ms before drawing (${worst[0]}; a machine took 20–38 ms)`);
// the pace: a screen with 60, 90 and 120 pictures a second
const run = (hz, sec, cost, t0 = 0) => { let n = 0; for (let t = 1; t < sec * 1000; t += 1000 / hz) { const a = pace.due(t0 + t), b = pace.due(t0 + t); if (a !== b) throw new Error("two figures, two answers"); if (a) { n++; pace.add(cost(t) / 2); pace.add(cost(t) / 2); } } return n / sec; };
for (const [hz, want] of [[60, 60], [120, 60], [90, 90]]) { pace.reset(); const f = run(hz, 4, () => 4, hz * 1e6); T.ok(Math.abs(f - want) < 2, `${hz} Hz: ${f} pictures a second`); }
pace.reset(); run(60, 3, t => (t % 1000 < 17 ? 80 : 4), 1e9); T.eq(pace.level, 0, "one long picture now and then changes nothing");
pace.reset(); run(60, 0.75, () => 14, 2e9); T.eq([pace.level, pace.res], [1, 1.4], "too slow: a coarser picture first"); const f2 = run(60, 4, () => 14, 2.1e9); T.ok(pace.level === 2 && f2 < 40, "still too slow: 30 a second, the same for all (" + f2 + ")");
run(60, 6, () => 3, 2.2e9); T.eq(pace.level, 0, "fast again: back to the full pace"); pace.reset(); for (let i = 0; i < 6; i++) { run(60, 3, () => 14, 3e9 + i * 1e6); run(60, 12, () => 5, 3.5e9 + i * 1e6); } const l = pace.level; run(60, 12, () => 5, 4e9); T.eq(pace.level, l, "it doesn't go up and down for ever");
pace.reset(); { let q = 0; run(60, 1.5, t => (++q < 9 ? 160 : 3), 4.5e9); T.eq(pace.level, 0, "the first pictures of a screen that has just opened (slow, everything is being made) change nothing"); run(60, 1.6, () => 50, 4.6e9); const w = pace.level; run(60, 7, () => 3, 4.61e9); T.eq([w, pace.level], [3, 0], "after a slow moment the full pace is back within seven seconds (it took over twenty)"); }
pace.reset(); run(30, 4, () => 3, 5e9); T.ok(pace.level === 2, "a phone that shows only 30 a second (the graphics chip is behind): the steady 30"); pace.reset(); run(60, 30, () => 200, 6e9); T.ok(pace.slow, "not even 15 a second: the drawn figures");
fs.rmSync(dir, { recursive: true }); T.done();
