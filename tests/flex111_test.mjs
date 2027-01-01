// 1.11.0 (Michael, Dec 23): the Profile's body = two 3D people in bodybuilder poses, muscles in the colours of their
// ranks. 2.0.0: one person in front of the mirror; a part's icon (or a tap on the muscle) and the camera walks up to it, he turns round for the back.
import { start, T, shot, entry } from "./harness.mjs";
const it = (id, res) => ({ id, name: id, unit: "", res }), hist = [entry("2026-12-18", "A", [it("k1", [60, 50]), it("row1", [14, 12])]), entry("2026-12-20", "A", [it("k3", [25, 20]), it("bridge", [30, 28]), it("n2", [14, 12])])];
import { build } from "esbuild"; import { tmpdir } from "os"; import { join } from "path"; import { pathToFileURL, fileURLToPath } from "url";
{ // the competition poses: on the way from one to the next no arm goes through the body or jumps
  const src = fileURLToPath(new URL("../src/", import.meta.url)), out = join(tmpdir(), `hwflex_${process.pid}.mjs`); await build({ stdin: { contents: 'export * from "./fig3d.js"; export * from "./flex3d.js";', resolveDir: src }, bundle: true, format: "esm", outfile: out, logLevel: "error" });
  const { solve, FRONT, BACK, path } = await import(pathToFileURL(out)), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), bad = [];
  const seg = (p, a, b) => { const ab = b.map((v, i) => v - a[i]), t = Math.max(0, Math.min(1, ab.reduce((u, v, i) => u + v * (p[i] - a[i]), 0) / ab.reduce((u, v) => u + v * v, 0))); return D(p, a.map((v, i) => v + ab[i] * t)); };
  T.eq([FRONT.length, BACK.length], [6, 2], "the eight mandatory poses"); for (const h of [0, 1]) { const s = solve(FRONT[0]); T.ok(Math.abs(s.el[h][1] - s.sh[h][1]) < 0.09, "double biceps: elbows as high as the shoulders"); }
  [FRONT, BACK].forEach((L, i) => L.forEach((p, n) => { let prev = null; for (let k = 0; k <= 60; k++) { const s = solve(path(i, p, k / 60)); for (const h of [0, 1]) { for (const [nm, a, b, r] of [["trunk", s.hip, s.chest, 0.10], ["chest", s.chest, s.neck, 0.12], ["head", s.head, s.top, 0.08]]) for (const q of [s.pal[h], s.wr[h], s.el[h]]) if (r + 0.024 - seg(q, a, b) > 0.03) bad.push(`${i}/${n} arm in the ${nm} at ${k}`); if (prev && D(prev.el[h], s.el[h]) > 0.05) bad.push(`${i}/${n} elbow jumps at ${k}`); if (prev && D(prev.pal[h], s.pal[h]) > 0.07) bad.push(`${i}/${n} hand jumps at ${k}`); } if (seg(s.wr[0], s.el[1], s.wr[1]) < 0.035) bad.push(`${i}/${n} arms through each other at ${k}`); prev = s; } })); T.eq(bad, [], "between the poses the arms go around the body");
}
const FAM = ["chest", "back", "shoulders", "arms", "quads", "hams", "glutes", "calves", "core"], hook = () => { window.__hwTestHooks = 1; }, F3 = '[data-pf-page="0"] [data-room-fig="mirror"]';
const ink = p => p.locator(F3).evaluate(c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; h = (h * 31 + d[i] + d[i + 1]) | 0; } return { n, h }; });
const open = async h => { const p = h.page; await p.click("[data-menu-btn]"); await p.click("[data-menu-me]"); await p.waitForSelector(F3); await p.waitForTimeout(900); return p; }, st = p => p.evaluate(() => window.__hwMirror.state());
const still = async p => { for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); if (!(await st(p)).moving) return; } };
await Promise.all([
  (async () => {
    const h = await start({ init: hook, seed: { history: hist, profile: { name: "M" } } }), p = await open(h), a = await ink(p); T.ok(a.n > 3000, "he stands in front of the mirror"); await p.waitForTimeout(4600); T.ok((await ink(p)).h !== a.h, "he changes his poses");
    await p.click("[data-body-more]"); await still(p); T.eq(await p.locator("[data-body-near] [data-body-fam]").count(), 9, "nine tiles");
    for (const f of FAM) { await p.click(await p.locator(`[data-body-part="${f}"]`).count() ? `[data-body-part="${f}"]` : `[data-body-fam="${f}"]`); await p.waitForTimeout(200); await still(p); const s = await st(p); T.eq([s.part, await p.getAttribute(F3, "data-room-near")], [f, f], `${f}: the camera is there`);
      const r = await p.evaluate(f => { const c = document.querySelector('[data-pf-page="0"] [data-room-fig="mirror"]').getBoundingClientRect(), M = window.__hwMirror; let n = 0, all = 0; for (let y = 90; y < Math.min(innerHeight, c.bottom); y += 14) for (let x = 6; x < innerWidth; x += 12) { const m = M.pickAt(x, y - (c.top - document.querySelector('[data-room-stage]').getBoundingClientRect().top) * 0); if (m) { all++; if (M.fam[m] === f) n++; } } return [n, all]; }, f); T.ok(r[0] > 14, `${f}: a big part of the picture (${r})`); if (f === "back") { T.ok(await p.locator('[data-body-panel="back"] [data-body-ex="row1"]').isVisible(), "its exercises are under it, no window over the picture"); T.eq(await p.locator(".sheetBox").count(), 0, "no window"); await shot(p, "flex111_back"); } }
    await p.keyboard.press("Escape"); await p.waitForTimeout(300); await still(p); T.eq([await p.locator("[data-body-near]").count(), (await st(p)).part], [0, null], "Esc: the whole room again"); T.eq(h.errors, [], "no page errors"); await h.close();
  })(),
  (async () => { // at rest nothing is drawn, off the screen neither
    const h = await start({ init: () => { window.__hwTestHooks = 1; window.__d = 0; const o = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (...a) { if (this.canvas.dataset.roomFig === "mirror") window.__d++; return o.apply(this, a); }; }, seed: { history: hist } }), p = await open(h);
    let drawn = 99; for (let i = 0; i < 6 && drawn > 6; i++) { const a = await p.evaluate(() => window.__d); await p.waitForTimeout(700); drawn = await p.evaluate(() => window.__d) - a; } T.ok(drawn <= 6, `between two poses nothing is drawn (${drawn})`);
    await p.evaluate(() => window.scrollTo(0, 5000)); await p.waitForTimeout(500); T.ok(await p.evaluate(() => document.querySelector('[data-pf-page="0"] [data-room-fig="mirror"]').getBoundingClientRect().bottom < 0), "scrolled away"); const c = await p.evaluate(() => window.__d); await p.waitForTimeout(5200); T.eq(await p.evaluate(() => window.__d) - c, 0, "off the screen nothing is drawn"); T.eq(h.errors, [], "no page errors (rest)"); await h.close();
  })(),
  ...[["de", 320, "light"], ["uk", 360, "navy"], ["ja", 360, "wine"]].map(async ([lang, width, theme]) => {
    const h = await start({ lang, viewport: { width, height: 740 }, init: hook, seed: { history: hist, settings: { theme } } }), p = await open(h); await p.click("[data-body-more]"); await p.waitForTimeout(500); await p.click('[data-body-fam="quads"]'); await p.waitForTimeout(900);
    T.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang} ${width}px: nothing sticks out`); await shot(p, "flex111_" + lang); T.eq(h.errors, [], lang + ": no page errors"); await h.close();
  }),
  (async () => { const h = await start({ init: hook, seed: { history: hist } }); await h.page.emulateMedia({ reducedMotion: "reduce" }); const p = await open(h), a = await ink(p); await p.waitForTimeout(5000); T.eq((await ink(p)).h, a.h, "fewer animations: he stands still"); await h.close(); })(),
]);
T.done();
