// 1.11.0: the exercise figures move (how-to, workout, rest). Limbs that are straight in both poses stay straight on
// the way, feet of a push-up stay on the floor, "wrong" pictures don't move, fewer animations = still pictures.
import { start, T, shot, entry } from "./harness.mjs";
const hooks = () => { window.__hwTestHooks = 1; };
const lines = (p, sel) => p.locator(`${sel} polyline`).evaluateAll(a => a.map(e => e.getAttribute("points")));
const bend = pts => { const q = pts.split(" ").map(x => x.split(",").map(Number)); if (q.length < 3) return 0; const a = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]), b = Math.atan2(q[2][1] - q[1][1], q[2][0] - q[1][0]); let d = Math.abs(a - b) * 180 / Math.PI; return d > 180 ? 360 - d : d; };
await Promise.all([
  (async () => {
    const h = await start({ init: () => { window.__hwTestHooks = 1; window.__hwNo3d = 1; } }); const p = h.page; // the drawn figures (phones without WebGL)
    for (const [id, leg] of [["k1", 1], ["legraise", 1], ["kIncl", 1]]) {
      await p.evaluate(i => window.__hwHowTo(i), id); await p.waitForSelector(".sheetBox [data-fig-move]"); 
      const seen = new Set(); let worst = 0;
      for (let i = 0; i < 16; i++) { const l = (await lines(p, ".sheetBox [data-fig-move]")).filter(x => x.split(" ").length === 3); seen.add(l.join("|")); const legs = l.map(x => [x, bend(x), x.split(" ").map(q => +q.split(",")[0])]); const lg = legs.find(x => Math.min(...x[2]) === Math.min(...legs.flatMap(y => y[2]))); if (lg) worst = Math.max(worst, lg[1]); await p.waitForTimeout(170); }
      T.ok(seen.size > 6, `${id}: the figure moves (${seen.size} different pictures)`);
      T.ok(worst < 12, `${id}: the straight leg stays straight (bends at most ${worst.toFixed(1)}°)`);
      if (id === "k1") { await shot(p, "fig111_howto"); await p.click("[data-fig-toggle]"); T.eq(await p.locator('[data-fig="stills"] svg[viewBox="0 0 120 100"]').count(), 2, "a button shows both positions next to each other"); await p.click("[data-fig-toggle]"); T.eq(await p.locator('[data-fig="move"]').count(), 1, "and back to the movement"); }
      await p.evaluate(() => window.__hwHowTo(null)); await p.waitForTimeout(400);
    }
    await p.evaluate(() => window.__hwHowTo("b5")); await p.waitForTimeout(500);
    T.eq(await p.locator(".sheetBox [data-fig-move]").count(), 0, "plank (right / wrong) stays two pictures");
    T.eq(h.errors, [], "no page errors (how-to)"); await h.close();
  })(),
  (async () => {
    const h = await start({ init: hooks }); const p = h.page; await p.emulateMedia({ reducedMotion: "reduce" });
    await p.evaluate(() => window.__hwHowTo("k1")); await p.waitForTimeout(500);
    T.eq(await p.locator('[data-fig="stills"]').count(), 1, "fewer animations: still pictures first");
    await h.close();
  })(),
  (async () => {
    const h = await start({ init: hooks, seed: { history: [entry("2026-12-19", "A", [{ id: "k1", name: "k1", unit: "", res: [12, 11] }])] } }); const p = h.page;
    await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]"); await p.waitForSelector("[data-work-fig]");
    T.eq(await p.locator("[data-work-fig] [data-fig-run='1']").count(), 1, "workout: the figure moves next to the name");
    await shot(p, "fig111_work");
    const name = await p.locator("[data-work-name]").innerText();
    await p.click("[data-work-fig]"); await p.waitForSelector(".sheetBox"); T.ok((await p.locator(".sheetBox").innerText()).toLowerCase().includes(name.toLowerCase().slice(0, 5)), "a tap opens the how-to"); await p.keyboard.press("Escape"); 
    await p.locator(".sheetBox button[aria-label]").first().click().catch(() => {}); await p.waitForTimeout(450);
    await p.click("[data-work-swap]"); await p.waitForTimeout(400); T.ok(await p.locator(".sheetBox").isVisible(), "Swap still opens the list"); await p.locator(".sheetBox button[aria-label]").first().click(); await p.waitForTimeout(450);
    if (await p.locator("[data-side-next]").count()) await p.click("[data-side-next]");
    await p.click("[data-done-btn]"); await p.waitForSelector("[data-rest-timer]"); await p.waitForTimeout(400);
    T.eq(await p.locator("[data-rest-next] [data-rest-fig], [data-rest-fig]").count(), 1, "rest: the next exercise shows itself");
    await shot(p, "fig111_rest"); T.eq(h.errors, [], "no page errors (workout)"); await h.close();
  })(),
  (async () => { // the guide
    const h = await start({ seed: { tour: true, ui: { tour3: true, tourPl3: 1, tour110: 1, tour111: 0, tourAuto: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, profile: { tourDone: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } } }); const p = h.page;
    await p.waitForTimeout(800);
    const ui = await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-ui")));
    T.ok(ui.tour111 === 1 && !ui.tourAuto.includes(3) && ui.tourAuto.includes(2), "people who saw the Workout chapter get it once more");
    await p.waitForSelector("[data-tour-bubble]", { timeout: 9000 }); T.ok(/HOME/.test(await p.locator("[data-tour-bubble]").innerText()), "Home's chapter comes first"); await h.close();
  })(),
  (async () => { // the guide: the Workout chapter
    const h = await start({ seed: { tour: true, ui: { tour3: true, tourPl3: 1, tour110: 1, tour111: 1, tourAuto: [1, 2, 4, 5, 6, 7, 8, 9, 10] }, profile: { tourDone: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } } }); const p = h.page; await p.waitForTimeout(800);
    await p.click("[data-fstart-go]"); let saw = false;
    for (let i = 0; i < 9 && !saw; i++) { await p.waitForSelector("[data-tour-bubble]", { timeout: 9000 }); await p.waitForTimeout(500); const t = await p.locator("[data-tour-bubble]").innerText(); if (t.includes("The figure shows the exercise")) { saw = true; await shot(p, "fig111_guide"); break; } if (t.includes("When you're warmed up, tap here")) await p.click("[data-warmup-go]", { force: true }); else await p.click("[data-tour-next]"); }
    T.ok(saw, "guide: a bubble for the moving figure"); T.eq(h.errors, [], "no page errors (guide)"); await h.close();
  })(),
]);
T.done();
