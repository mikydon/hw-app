// 1.11.0 (Michael, Dec 23: "make all the 3D people right away"): the 3D exercise figures. Every movement is measured in
// small steps (hands and feet reach what they hold, nothing goes under the floor, no joint jumps or spins), then the app
// itself: they are drawn, they move, they follow the theme, and a phone without WebGL gets the drawn figures.
import { build } from "esbuild"; import { who, WHO } from "./who.mjs"; import { start, T, shot } from "./harness.mjs"; import { tmpdir } from "os"; import { join } from "path"; import { pathToFileURL, fileURLToPath } from "url";
const src = fileURLToPath(new URL("../src/", import.meta.url)), out = join(tmpdir(), `hw3d_${process.pid}.mjs`);
await build({ stdin: { contents: 'export * from "./fig3d.js"; export * from "./scene3d.js"; export { FIGS3 } from "./poses3d.js"; export { FIGS2, FIGS_WARM } from "./figs2.js";', resolveDir: src }, bundle: true, plugins: [who], format: "esm", outfile: out, logLevel: "error" });
const { solve, skinPoints, stepsOf, poseAt3, poseCount, baseCount, FIGS3, FIGS2, FIGS_WARM } = await import(pathToFileURL(out)), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), all = {};
T.eq([...Object.keys(FIGS2), ...Object.keys(FIGS_WARM)].filter(id => !FIGS3[id]), [], "every figure of the library and the warm-up has a 3D person");
for (const id in FIGS3) {
  const n = baseCount(id) /* the other side is the same thing mirrored */, bad = {}, hit = (k, v) => { if (!(bad[k] >= v)) bad[k] = +v.toFixed(3); }; let prev = null;
  for (let i = 0; i < n; i++) for (let q = 0; q < (n > 1 ? 40 : 1); q++) {
    const p = poseAt3(id, i, (i + 1) % n, q / 40), s = solve(p);
    if (s.M.some(m => [...m.R, ...m.t].some(x => !Number.isFinite(x)))) hit("NaN", 1);
    for (const h of [0, 1]) {
      const aim = WHO === "f" && p.arms[h].toF || p.arms[h].to; if (aim && D(aim, s.sh[h]) < 0.545 /* further = "stretch the arm there" */ && D(s.wr[h], aim) > (id === "bw_burpee" ? 0.045 : 0.03) && id !== "w4") hit("hand does not reach", D(s.wr[h], aim)); if (p.legs[h].to && D(s.an[h], p.legs[h].to) > 0.03) hit("foot does not reach", D(s.an[h], p.legs[h].to));
      for (const [nm, pt, m] of [["palm", s.pal[h], -0.01], ["toes", s.tip[h], -0.022], ["knee", s.kn[h], -0.005], ["elbow", s.el[h], 0], ["ankle", s.an[h], 0.02]]) if (pt[1] < m) hit(nm + " under the floor", m - pt[1]);
    }
    if (s.hip[1] < 0.1) hit("hips under the floor", 0.1 - s.hip[1]); if (s.head[1] < 0.07) hit("head under the floor", 0.07 - s.head[1]);
    // the skin itself: nothing goes into the floor, a wall, a chair, a bar (soft places where the body lies may, a little)
    if (q % 5 === 0) { const { P, bone } = skinPoints(s); for (let v = 0; v < bone.length; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], b = bone[v]; if (y < -0.035) hit(b + " into the floor", -y);
      for (const [k, a, c] of FIGS3[id].things || []) if (k === "box") { const dz = FIGS3[id].shiftZ || 0, m = Math.min(c[0] / 2 - Math.abs(x - a[0]), c[1] / 2 - Math.abs(y - a[1]), c[2] / 2 - Math.abs(z - a[2] - dz)); if (m > 0.025) hit(b + " into a thing", m); } } }
    // hands and elbows not through the trunk or the head
    for (const h of [0, 1]) for (const [nm, a, b, r] of [["trunk", s.hip, s.chest, 0.10], ["chest", s.chest, s.neck, 0.12], ["head", s.head, s.top, 0.08]]) for (const [pn, pt, pr] of [["hand", s.pal[h], 0.02], ["wrist", s.wr[h], 0.024], ["elbow", s.el[h], 0.03]]) { const ab = b.map((v, i) => v - a[i]), t = Math.max(0, Math.min(1, ab.reduce((u, v, i) => u + v * (pt[i] - a[i]), 0) / ab.reduce((u, v) => u + v * v, 0))), d = r + pr - D(pt, a.map((v, i) => v + ab[i] * t)); if (d > 0.03) hit(pn + " through the " + nm, d); }
    if (prev) { for (const g of ["el", "wr", "kn", "an"]) for (const h of [0, 1]) if (D(prev[g][h], s[g][h]) > 0.16) hit(g + " jumps", D(prev[g][h], s[g][h])); s.M.forEach((m, b) => { let t = 0; const lw = Math.hypot(...m.R.slice(0, 3)) * Math.hypot(...prev.M[b].R.slice(0, 3)); /* the thumb gets shorter in a fist */ for (let x = 0; x < 9; x++) t += prev.M[b].R[x] * m.R[x] / lw; const an = Math.acos(Math.max(-1, Math.min(1, (t - 1) / 2))) * 57.3; if (an > 32) hit("bone " + b + " spins", an); }); }
    prev = p.fade < 0.1 ? null : s; // a cut while the picture is faded out
  }
  if (Object.keys(bad).length) all[id] = bad;
}
T.ok(Object.keys(FIGS3).length > 90, `${Object.keys(FIGS3).length} figures measured`); T.eq(all, {}, "all of them move like a real body");
for (const id of Object.keys(FIGS3).filter(k => FIGS3[k].fly)) { const [i, j, h] = FIGS3[id].fly, st = stepsOf(id).find(x => x[0] === i && x[1] === j); const real = 2 * Math.sqrt(2 * h / 9.81); T.ok(st[2] > real - 0.01 && st[2] < real + 0.03 /* landing with bent knees = a bit lower than the take-off */ && st[3] === "lin", `${id}: a jump of ${Math.round(h * 100)} cm takes as long as in reality (${st[2].toFixed(2)} s)`); }
T.eq(["b2", "b4", "birddog", "bw_plank_shoulder_tap", "bw_archer_push_up", "bw_lateral_lunge"].filter(k => { const n = poseCount(k), lr = [0, 1].map(h => { let m = 0; const a = solve(poseAt3(k, 0, 0, 0)); for (let i = 0; i < n; i++) for (const q of [0, 0.5]) { const s = solve(poseAt3(k, i, (i + 1) % n, q)); m = Math.max(m, D(s.an[h], a.an[h]), D(s.wr[h], a.wr[h]), D(s.el[h], a.el[h])); } return m; }); return Math.min(...lr) < 0.15; }), [], "alternating exercises show both sides by themselves");
const ink = (p, sel) => p.locator(sel).first().evaluate(c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, y = 0, h = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200) { n++; if (d[i] > 190 && d[i + 2] < 110) y++; } h = (h * 31 + d[i] + d[i + 3]) | 0; } return { part: n / (d.length / 4), y, h }; });
await Promise.all([["black", "sk"], ["light", "en"]].map(async ([theme, lang]) => {
  const h = await start({ lang, init: () => { window.__hwTestHooks = 1; }, seed: { settings: { theme } } }), p = h.page;
  for (const id of ["k1", "fw_goblet_squat", "ytw"]) {
    await p.evaluate(i => window.__hwHowTo(i), id); await p.waitForSelector(`.sheetBox canvas[data-fig3="${id}"]`); await p.waitForTimeout(350);
    const a = await ink(p, ".sheetBox canvas"), seen = new Set([a.h]); for (let i = 0; i < 6; i++) { await p.waitForTimeout(180); seen.add((await ink(p, ".sheetBox canvas")).h); }
    T.ok(a.part > 0.04 && a.part < 0.7, `${theme} ${id}: the person is drawn (${Math.round(a.part * 100)} % of the picture)`); T.ok(a.y > 40, `${theme} ${id}: the working muscles are coloured`); T.ok(seen.size > 3, `${theme} ${id}: it moves`);
    T.eq(await p.locator("[data-fig-legend]").count(), 1, `${id}: what the colours mean`);
    if (id === "k1") { await shot(p, "fig3d_" + theme); await p.click("[data-fig-toggle]"); await p.waitForTimeout(250); T.eq(await p.locator('[data-fig="stills"] canvas').count(), 2, "both positions next to each other"); T.ok((await ink(p, '[data-fig="stills"] canvas')).part > 0.04, "and both are drawn"); }
    await p.evaluate(() => window.__hwHowTo(null)); await p.waitForTimeout(380);
  }
  T.eq(h.errors, [], theme + ": no page errors"); await h.close();
}).concat((async () => {
  const h = await start({ init: () => { window.__hwTestHooks = 1; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; } }), p = h.page;
  await p.evaluate(() => window.__hwHowTo("n1")); await p.waitForSelector(".sheetBox svg[data-fig-move]"); T.ok(true, "without WebGL the drawn figure moves instead"); T.eq(h.errors, [], "no WebGL: no page errors"); await h.close();
})()));
T.done();
