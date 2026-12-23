// 1.11.0 History → Progress: sets per muscle in the last 7 days, exercises as rows with small lines, a chart that uses
// its height; nothing sticks out in long languages.
import { start, T, shot, entry } from "./harness.mjs";
const clock = new Date(2026, 11, 20, 18).getTime(), day = n => { const d = new Date(clock - n * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const D = { A: ["k1", "row1", "n1", "b5"], B: ["r1", "row2", "n2", "b2"], C: ["k3", "row3", "n7", "b4"] }, history = [];
for (let i = 45; i >= 0; i--) { const d = "ABC"[i % 3], g = Math.floor((45 - i) / 4); history.push(entry(day(i * 2 + 1), d, D[d].map((id, j) => ({ id, name: id, unit: "", res: id === "b5" ? [`${30 + g * 2}s`, `${28 + g * 2}s`, "0s"] : [8 + g + j, 7 + g + (i % 2), 6 + g] })))); }
const open = async p => { await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="history"]'); await p.waitForTimeout(500); await p.click('[data-hist-tab="1"]'); await p.waitForTimeout(1100); };
await Promise.all([
  (async () => {
    const h = await start({ clock, seed: { history } }), p = h.page; await open(p);
    // the last 7 days: days 1, 3, 5 = A, B, C once each (history of every other day)
    const sets = await p.locator("[data-mw]").evaluateAll(a => Object.fromEntries(a.map(e => [e.dataset.mw, +e.dataset.sets])));
    T.eq(sets.chest, 6, "chest: push-up 3 + diamond 3 sets"); T.eq(sets.quads, 6, "front thighs: squat 3 + split squat 3"); T.eq(sets.back, 10.5, "back: 3 rows + the pike push-up helps with 3 × ½"); T.eq(sets.core, 2 + 3 + 3 + 1.5, "core: a set of 0 s isn't counted, the push-up helps with ½"); 
    T.eq(await p.locator("[data-mw]").count(), 9, "nine muscle groups");
    T.eq(await p.locator("[data-pc-ex]").count(), 5, "five exercises first"); await p.click("[data-pc-all]"); await p.waitForTimeout(200); T.eq(await p.locator("[data-pc-ex]").count(), 12, "all of them after a tap");
    await p.click('[data-pc-ex="k1"]'); await p.waitForTimeout(900); T.eq(await p.locator("[data-pc-chart]").getAttribute("data-pc-chart"), "k1", "a tap on a row opens it in the chart");
    const box = await p.evaluate(() => { const g = document.querySelector("[data-pc-chart] path.stDraw").getBBox(); return g.height; }); T.ok(box > 45, "the line uses the height (" + Math.round(box) + " px of 176)");
    await p.locator('[data-st-card="muscles"]').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await shot(p, "progress111"); await p.evaluate(() => scrollTo(0, 430)); await p.waitForTimeout(300); await shot(p, "progress111_b");
    T.eq(h.errors, [], "no page errors"); await h.close();
  })(),
  ...[["de", "light", 340], ["hu", "black", 340], ["uk", "navy", 340], ["ko", "black", 360]].map(async ([lang, theme, width]) => {
    const h = await start({ clock, lang, viewport: { width, height: 1300 }, seed: { history, settings: { theme } } }), p = h.page; await open(p);
    T.eq(await p.evaluate(() => [...document.querySelectorAll('[data-st-card] *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length), 0, lang + ": nothing sticks out");
    await shot(p, "progress111_" + lang); T.eq(h.errors, [], lang + ": no page errors"); await h.close();
  }),
  (async () => {
    const h = await start({ clock, viewport: { width: 1280, height: 900 }, mobile: false, seed: { history } }), p = h.page; await p.locator('[data-screen="history"]').first().click(); await p.waitForTimeout(1200);
    T.eq([await p.locator("[data-muscle-week]").count(), await p.locator("[data-pc-chart]").count()], [1, 1], "wide screen: both once"); await p.screenshot({ path: "tests/out/progress111_wide.png", fullPage: true }); await h.close();
  })(),
  (async () => {
    const h = await start({ clock, seed: { tour: true, history, profile: { tourDone: [1] } } }), p = h.page;
    await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click("[data-tour-open]"); await p.waitForTimeout(400); await p.click('[data-tour-ch="5"]'); let a = 0, b = 0;
    for (let i = 0; i < 9; i++) { await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }); await p.waitForTimeout(500); const t = await p.locator("[data-tour-bubble]").innerText(); if (t.includes("How many sets each muscle")) a = 1; if (t.includes("exercise by exercise")) { b = 1; break; } if (t.includes("Tap Progress")) await p.click('[data-hist-tab="1"]', { force: true }); else await p.click("[data-tour-next]"); }
    T.eq([a, b], [1, 1], "guide: sets per muscle, then the chart"); T.eq(h.errors, [], "no page errors (guide)"); await h.close();
  })(),
]);
T.done();
