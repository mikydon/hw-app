// 1.11.0 (Michael, Dec 23): the Profile's body = two 3D people in bodybuilder poses, muscles in the colours of their
// ranks. A part's icon (or a tap on the muscle) brings it closer, the other person gets small, "Whole body" goes back.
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
const FAM = ["chest", "back", "shoulders", "arms", "quads", "hams", "glutes", "calves", "core"], hook = () => { window.__hwTestHooks = 1; };
const ink = p => p.locator("[data-flex]").evaluate(c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0, l = 0, r = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; h = (h * 31 + d[i] + d[i + 1]) | 0; if ((i / 4) % c.width < c.width / 2) l++; else r++; } return { part: n / (d.length / 4), h, l, r }; });
const open = async (h) => { const p = h.page; await p.click("[data-menu-btn]"); await p.click('[data-screen="profile"]'); await p.waitForSelector("[data-body-more]"); await p.waitForTimeout(500); if (h.sheet !== false) { await p.click("[data-body-more]"); /* 2.0.0: the two people are in a sheet, the mirror is on the screen (people200) */ await p.waitForSelector("[data-flex]"); await p.waitForTimeout(800); } return p; };
await Promise.all([
  (async () => {
    const h = await start({ init: hook, seed: { history: hist, profile: { name: "M" } } }), p = await open(h);
    const a = await ink(p); T.ok(a.l > 800 && a.r > 800, "two people next to each other");
    await p.waitForTimeout(4600); T.ok((await ink(p)).h !== a.h, "they change their poses");
    T.eq(await p.locator("[data-body-all] [data-body-fam]").count(), 9, "nine tiles");
    await p.click('[data-body-fam="back"]'); await p.waitForTimeout(1100);
    T.eq(await p.getAttribute("[data-flex]", "data-flex"), "back", "the back comes closer"); T.eq(await p.evaluate(() => { const s = window.__hwFlex.state(); return [s.z, s.k[1]]; }), [1, 1], "the camera and the person arrived");
    T.ok(await p.locator('[data-body-panel="back"] [data-body-ex="row1"]').isVisible(), "its exercises are right under it, no sheet over the picture"); T.eq(await p.locator(".sheetBox").count(), 1, "no second sheet");
    await shot(p, "flex111_back");
    for (const f of FAM) { if (f !== "back") await p.click(`[data-body-part="${f}"]`); await p.waitForTimeout(820); const b = await p.locator("[data-flex]").boundingBox(); await p.waitForTimeout(60);
      const hit = await p.evaluate(([w, hh]) => { const c = document.querySelector("[data-flex]"), d = c.width / w; let n = 0, all = 0; for (let y = 0.2; y < 0.95; y += 0.05) for (let x = 0.1; x < 0.78; x += 0.04) { const m = window.__hwFlex.pick(x * w * d, y * hh * d).m; if (m) { all++; n += (window.__hwMF[m] === c.dataset.flex); } } return n; }, [b.width, b.height]); T.ok(hit > 12, `${f}: the part is in the picture (${hit} points)`); }
    await p.click("[data-body-both]"); await p.waitForTimeout(700); T.eq(await p.getAttribute("[data-flex]", "data-flex"), "both", "back to both"); T.eq(await p.locator("[data-body-strip]").count(), 0, "the strip is gone");
    const b = await p.locator("[data-flex]").boundingBox(); await p.waitForTimeout(500); /* a place in the middle of the chest, not the last point of its edge, where a rounded tap can land on the shoulder */ const at = await p.evaluate(([w, hh]) => { const c = document.querySelector("[data-flex]"), d = c.width / w; const is = (x, y) => window.__hwFlex.pick(x * w * d, y * hh * d).m === "chest"; for (let y = 0.2; y < 0.6; y += 0.02) for (let x = 0.15; x < 0.4; x += 0.01) if ([-0.015, 0, 0.015].every(i => [-0.015, 0, 0.015].every(j => is(x + i, y + j)))) return [x, y]; }, [b.width, b.height]);
    await p.mouse.click(b.x + at[0] * b.width, b.y + at[1] * b.height); await p.waitForTimeout(800); T.eq(await p.getAttribute("[data-flex]", "data-flex"), "chest", "a tap on the chest brings it closer");
    await p.mouse.click(b.x + b.width * 0.9, b.y + b.height * 0.8); await p.waitForTimeout(300); T.eq(await p.getAttribute("[data-flex]", "data-flex"), "both", "a tap on the small person goes back");
    T.eq(h.errors, [], "no page errors"); await h.close();
  })(),
  (async () => { // at rest nothing is drawn, off the screen neither
    const h = await start({ init: () => { window.__hwTestHooks = 1; window.__d = 0; const o = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (...a) { if (this.canvas.dataset.flex) window.__d++; return o.apply(this, a); }; }, seed: { history: hist } }), p = await open(h);
    await p.waitForTimeout(300); let drawn = 99; /* a busy computer can be late: one quiet window between two poses is enough */ for (let i = 0; i < 6 && drawn > 4; i++) { const a = await p.evaluate(() => window.__d); await p.waitForTimeout(900); drawn = await p.evaluate(() => window.__d) - a; } T.ok(drawn <= 4, `between two poses nothing is drawn (${drawn})`);
    await p.evaluate(() => { const e = document.querySelector(".sheetBox"); e.style.maxHeight = "240px"; e.scrollTop = 9999; }); await p.waitForTimeout(400); const c = await p.evaluate(() => window.__d); await p.waitForTimeout(5200); T.eq(await p.evaluate(() => window.__d) - c, 0, "off the screen nothing is drawn");
    T.eq(h.errors, [], "no page errors (rest)"); await h.close();
  })(),
  ...[["de", 320, "light"], ["uk", 360, "navy"], ["ja", 360, "wine"]].map(async ([lang, width, theme]) => {
    const h = await start({ lang, viewport: { width, height: 740 }, init: hook, seed: { history: hist, settings: { theme } } }), p = await open(h); await p.click('[data-body-fam="quads"]'); await p.waitForTimeout(900);
    T.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang} ${width}px: nothing sticks out`); await shot(p, "flex111_" + lang); T.eq(h.errors, [], lang + ": no page errors"); await h.close();
  }),
  (async () => { const h = await start({ init: hook, seed: { history: hist } }); await h.page.emulateMedia({ reducedMotion: "reduce" }); const p = await open(h), a = await ink(p); await p.waitForTimeout(5000); T.eq((await ink(p)).h, a.h, "fewer animations: they stand still"); await h.close(); })(),
]);
T.done();
