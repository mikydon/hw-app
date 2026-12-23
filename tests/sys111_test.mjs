// 1.11.0 (Michael, Dec 21, 23:42): system controls (edit pencil, ⓘ and its glow, camera, picked tick) keep one fixed
// neutral grey on every theme and main colour; they never take the theme's or the accent's colour.
import { start, T, shot, entry } from "./harness.mjs";
const it = (id, res) => ({ id, name: id, unit: "", res });
const buys = ["f_neon"].map((w, i) => ({ i: "lk" + i, w, p: 0, ts: 1 + i }));
const got = {};
for (const [theme, accent] of [["navy", "yellow"], ["plum", "violet"], ["wine", "pink"], ["forest", "cyan"]]) {
  const h = await start({ lang: "sk", viewport: { width: 360, height: 760 }, seed: { settings: { theme, accent }, history: [entry("2026-12-20", "A", [it("k1", [20, 18])])], profile: { name: "Michael", shop: { buys }, look: { frame: "f_neon" } } } });
  const p = h.page;
  await p.click("[data-menu-btn]"); await p.click('[data-screen="profile"]'); await p.waitForTimeout(800);
  const c = sel => p.$eval(sel, e => getComputedStyle(e).color);
  const r = { pencil: await c("[data-pf-edit]"), pencilBg: await p.$eval("[data-pf-edit]", e => getComputedStyle(e).backgroundColor), info: await c(".infoQ") };
  await p.click(".infoQ >> nth=0"); await p.waitForTimeout(400);
  r.infoOn = await c("[data-info-on]");
  await p.mouse.click(20, 700); await p.waitForTimeout(300);
  await p.click("[data-pf-edit]"); await p.waitForTimeout(700);
  r.tick = await p.$eval('[data-look-own="f_neon"] span[aria-hidden]:last-child', e => getComputedStyle(e).backgroundColor);
  await shot(p, `sys_${theme}`);
  got[theme] = JSON.stringify(r);
  T.eq(h.errors, [], `${theme}: no page errors`); await h.close();
}
const vals = Object.values(got);
T.ok(vals.every(v => v === vals[0]), `the same colours on every theme and accent: ${vals[0]}`);
T.done();
