// 1.11.0 (Michael, Dec 24, fifth review: "let's do all 55 at once"): the gym machines and cables in 3D. Every exercise has a
// figure; nobody goes through a machine, a lever keeps its length, the weights go up, one-sided exercises show both sides;
// the Pallof presses are also shown from above; the greatest stretch keeps its legs still. Without 3D the muscles stay, as before.
import { build } from "esbuild"; import { who } from "./who.mjs"; import { start, T, shot, entry } from "./harness.mjs"; import { tmpdir } from "os"; import { join } from "path"; import { pathToFileURL, fileURLToPath } from "url";
const src = fileURLToPath(new URL("../src/", import.meta.url)), out = join(tmpdir(), `hwgym3d_${process.pid}.mjs`);
await build({ stdin: { contents: 'export * from "./fig3d.js"; export * from "./scene3d.js"; export { FIGS3 } from "./poses3d.js"; export { LIB } from "./exlib.js";', resolveDir: src }, bundle: true, plugins: [who], format: "esm", outfile: out, logLevel: "error" });
const { solve, poseAt3, poseCount, FIGS3, LIB, skinPoints, stepsOf } = await import(pathToFileURL(out));
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0), len = a => Math.hypot(...a), D = (a, b) => len(sub(a, b));
const seg = (p, a, b) => { const v = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), v) / (dot(v, v) || 1))); return len(sub(sub(p, a), v.map(x => x * t))); };
const inBox = (p, [, c, size, , e]) => { let q = sub(p, c); if (typeof e === "number") { const C = Math.cos(e * Math.PI / 180), S = Math.sin(e * Math.PI / 180); q = [q[0] * C + q[1] * S, -q[0] * S + q[1] * C, q[2]]; } else if (e) q = [0, 1, 2].map(i => q[0] * e[i * 3] + q[1] * e[i * 3 + 1] + q[2] * e[i * 3 + 2]); return Math.min(...q.map((x, i) => size[i] / 2 - Math.abs(x))); };
const gym = Object.keys(FIGS3).filter(i => FIGS3[i].gear);
T.eq(Object.keys(LIB).filter(i => !FIGS3[i]), [], `every one of the ${Object.keys(LIB).length} exercises has a 3D figure`);
T.eq([gym.length, Object.keys(LIB).filter(i => LIB[i].eq === "machine" && !gym.includes(i) && /^m[cx]_/.test(i))], [55, []], "55 of them are machines and cables");
const through = {}, levers = {}, still = [], loose = [], FREE = { mc_45_back_extension: "arms crossed on the chest", mx_machine_lateral_raise: "pads on the arms", mx_chest_supported_row: "dumbbells" };
for (const id of gym) {
  const F = FIGS3[id], L = []; let held = 0, n = 0;
  for (let q = 0; q <= 12; q++) {
    const p = poseAt3(id, 0, 1, q / 12), s = solve(p), G = F.gear(s, p); L.push(G); n++;
    const near = Math.min(...[0, 1].map(h => Math.min(...G.map(g => (g[0] === "bar" ? seg(s.gr[h], g[1], g[2]) - g[3] : g[0] === "box" ? -inBox(s.gr[h], g) : D(s.gr[h], g[1]) - g[2]))))); if (near < 0.03) held++;
    if (q % 3) continue; const { P, bone } = skinPoints(s);
    for (let v = 0; v < bone.length; v++) { if (/^(fin|hand|thb)/.test(bone[v])) continue; const pt = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]];
      for (const g of G) { const col = g[0] === "bar" ? g[4] : g[3], soft = col === "pad" || col === "grip"; if (col === "cable") { if (seg(pt, g[1], g[2]) < g[3]) through[id] = bone[v] + " cable"; continue; } const m = g[0] === "box" ? inBox(pt, g) : g[0] === "bar" ? g[3] - seg(pt, g[1], g[2]) : g[2] - D(pt, g[1]); if (m > (soft ? 0.045 : 0.025)) through[id] = `${bone[v]} ${col} ${(m * 100).toFixed(1)} cm`; } } }
  if (new Set(L.map(g => g.length)).size > 1) levers[id] = "parts come and go";
  L[0].forEach((g, j) => { if (g[0] !== "bar" || g[4] === "cable" || g[4] === "grip") return; const d = L.map(x => D(x[j][1], x[j][2])), v = Math.max(...d) - Math.min(...d); if (v > 0.10) levers[id] = `${g[4]} changes by ${Math.round(v * 100)} cm`; });
  if (id !== "mx_captain_s_chair_knee_raise" && id !== "mc_45_back_extension" && id !== "mx_chest_supported_row" && id !== "mx_half_kneeling_pallof_press" /* its weights hang in the air all the time, see gymfix111 */ && !L[0].some((g, j) => { const c = x => (x[0] === "bar" ? x[1].map((v, i) => (v + x[2][i]) / 2) : x[1]); return (g[0] === "bar" ? g[4] : g[3]) === "weight" && Math.abs(c(L[12][j])[1] - c(L[0][j])[1]) > 0.02; })) still.push(id);
  if (!FREE[id] && held < n) loose.push(id + " " + held + "/" + n);
}
T.eq(through, {}, "nobody goes through a machine, no cable through the body"); T.eq(levers, {}, "bars and levers keep their length"); T.eq(still, [], "the weights move with the exercise"); T.eq(loose, [], "a hand always holds the machine");
const ONE = ["mc_cable_lateral_raise", "mx_cable_front_raise", "mx_cable_hip_abduction", "mx_cable_hip_adduction", "mx_cable_kickback", "mx_single_arm_cable_row", "mx_cable_woodchop", "mx_machine_glute_kickback", "mx_smith_machine_split_squat"];
T.eq(ONE.filter(id => { const a = poseAt3(id, 0, 1, 0.5), b = poseAt3(id, 3, 4, 0.5); return poseCount(id) !== 6 || a.flip || !b.flip || !stepsOf(id).some(x => poseAt3(id, x[0], x[1], 0.5).fade < 0.2); }), [], "one-sided machines show the right side, a cut, the left side");
T.eq(["fw_band_pallof_press", "mx_half_kneeling_pallof_press"].filter(i => !(FIGS3[i].view2 && FIGS3[i].view2.pitch > 70)), [], "the Pallof presses are also shown from above");
{ const n = poseCount("w3"), st = stepsOf("w3") || []; let knee = 0, prev = null; for (const [a, b, sec] of st) for (let q = 0; q <= 40; q++) { const s = solve(poseAt3("w3", a, b, a === b ? 0 : q / 40)); if (prev && sec) for (const h of [0, 1]) for (const [x, y] of [["hi", "kn"], ["kn", "an"]]) knee = Math.max(knee, Math.abs(D(s[x][h], s[y][h]) - D(prev[x][h], prev[y][h]))); prev = s; } T.ok(n > 1 && knee < 0.002, "the greatest stretch: the legs keep their length"); }
// in the app
const wplan = id => ({ plans: { v: 2, list: [{ id: "pW", n: 1, name: "", grp: null, ts: 1, mts: 1, items: [{ id, sets: 2 }, { id: "mc_leg_press", sets: 2 }], days: {}, ds: "{}" }], groups: [], seq: 2, del: {}, week: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(d => [d, "pW"])), wmts: 1 } });
const hist = [entry("2026-12-19", null, [{ id: "mc_lat_pulldown", name: "x", unit: "", res: [12, 11], kg: [40, 40] }])];
const ink = (p, sel) => p.locator(sel).first().evaluate(c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200) n++; h = (h * 31 + d[i] + d[i + 3]) | 0; } return [n / (d.length / 4), h]; });
const work = async p => { await p.click("[data-fstart-go]"); await p.waitForTimeout(450); await p.click("[data-warmup-go]"); await p.waitForTimeout(700); };
await Promise.all([["black", "sk"], ["light", "de"]].map(async ([theme, lang]) => {
  const h = await start({ lang, init: () => { window.__hwTestHooks = 1; }, seed: { settings: { theme }, history: hist, profile: wplan("mc_lat_pulldown") } }), p = h.page;
  for (const id of ["mc_leg_press", "mx_cable_kickback", "mx_half_kneeling_pallof_press"]) {
    await p.evaluate(i => window.__hwHowTo(i), id); await p.waitForSelector(`.sheetBox canvas[data-fig3="${id}"]`); await p.waitForTimeout(400); const a = await ink(p, ".sheetBox canvas"), seen = new Set([a[1]]); for (let i = 0; i < 30 && (i < 6 || seen.size < 4); i++) /* a Pallof press stands still for 2 s */ { await p.waitForTimeout(180); seen.add((await ink(p, ".sheetBox canvas"))[1]); }
    T.ok(a[0] > 0.05 && a[0] < 0.85 && seen.size > 3, `${theme} ${id}: drawn and it moves (${Math.round(a[0] * 100)} %)`); await shot(p, `gym3d_${theme}_${id}`);
    await p.click("[data-fig-toggle]"); await p.waitForTimeout(300); T.eq(await p.locator('[data-fig="stills"] canvas').count(), 2, id + ": two still pictures"); T.ok((await p.locator('[data-fig="stills"]').innerText()).match(/1\. \S+[\s\S]*2\. \S+/), id + ": with a word under each"); if (id === "mx_cable_kickback") await shot(p, `gym3d_${theme}_stills`);
    await p.evaluate(() => window.__hwHowTo(null)); await p.waitForTimeout(380); }
  await work(p); T.eq(await p.locator('[data-work-fig] canvas[data-fig3="mc_lat_pulldown"], canvas[data-fig3="mc_lat_pulldown"]').count(), 1, theme + ": the machine is there during the set"); await shot(p, `gym3d_${theme}_work`);
  await p.click("[data-done-btn]"); await p.waitForTimeout(600); T.ok(await p.locator("[data-rest-next]").count() > 0, theme + ": and the rest names the next one"); await shot(p, `gym3d_${theme}_rest`);
  T.eq(h.errors, [], theme + ": no page errors"); await h.close();
}).concat((async () => {
  const h = await start({ init: () => { window.__hwTestHooks = 1; window.__hwNo3d = 1; }, seed: { history: hist, profile: wplan("mc_lat_pulldown") } }), p = h.page;
  await p.evaluate(() => window.__hwHowTo("mc_leg_press")); await p.waitForTimeout(500); T.eq(await p.locator(".sheetBox [data-fig], .sheetBox canvas").count(), 0, "without 3D: the text of a machine exercise, no empty picture"); await p.evaluate(() => window.__hwHowTo(null)); await p.waitForTimeout(400);
  await work(p); T.ok(await p.locator("[data-muscle-icons]").count() > 0, "and its muscles during the set"); await p.click("[data-done-btn]"); await p.waitForTimeout(500); T.ok((await p.locator("[data-rest-next]").innerText()).trim().length > 3, "the rest names the next one, no empty box"); T.eq(h.errors, [], "without 3D: no page errors"); await h.close();
})()));
T.done();
