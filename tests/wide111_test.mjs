// 1.11.0 (Michael, Dec 23: "so people can train on notebooks and tablets"): during a workout a wide screen shows the figure
// big and the numbers next to it, what you need is on the screen without scrolling, and a keyboard is enough to train.
import { start, T, entry } from "./harness.mjs";
const hist = [entry("2026-12-19", "C", [{ id: "k1", name: "k1", unit: "", res: [12, 11] }, { id: "row1", name: "row1", unit: "", res: [12, 11] }])];
const seed = { history: hist };
await Promise.all([[1366, 768], [1920, 1080], [1024, 768], [820, 1180], [768, 1024], [844, 390]].map(async ([w, hh]) => {
  const h = await start({ viewport: { width: w, height: hh }, gl: true, seed }), p = h.page, n = `${w}x${hh}`;
  const fits = sel => p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; });
  const noSide = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await p.click("[data-fstart-go]"); await p.waitForTimeout(500); T.ok(await noSide(), `${n}: warm-up isn't wider than the screen`);
  await p.click("[data-warmup-go]"); await p.waitForTimeout(700);
  const f = await p.locator("[data-work-fig]").boundingBox();
  T.ok(f.width >= Math.min(600, w * 0.36), `${n}: the figure is big (${Math.round(f.width)} px)`);
  T.ok(await fits("[data-done-btn]") && await fits("[data-reps]") && await fits("[data-work-fig]"), `${n}: figure, number and Done on the screen without scrolling`);
  T.ok(await p.evaluate(() => { const a = document.querySelector("[data-reps]").getBoundingClientRect(), b = document.querySelector("[data-done-btn]").getBoundingClientRect(); return b.top >= a.bottom - 2; }), `${n}: Done doesn't cover the number`);
  T.ok(await noSide(), `${n}: the workout isn't wider than the screen`);
  await p.click("[data-done-btn]"); await p.waitForTimeout(600);
  T.ok(await fits("[data-rest-ready]") && await fits("[data-rest-timer]") && await fits("[data-rest-next]"), `${n}: rest: timer, Ready and the next exercise on the screen`);
  T.eq(h.errors, [], `${n}: no page errors`); await h.close();
}));
const wplan = { id: "pW", n: 1, name: "", grp: null, ts: 1, mts: 1, items: [{ id: "fw_goblet_squat", sets: 3 }], days: {}, ds: "{}" }, week = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(d => [d, "pW"]));
await Promise.all([[960, 540], [1280, 720], [820, 1180], [844, 390]].map(async ([w, hh]) => { // an exercise with weights has one more number
  const h = await start({ viewport: { width: w, height: hh }, seed: { history: [entry("2026-12-19", null, [{ id: "fw_goblet_squat", name: "x", unit: "", res: [12, 11, 10], kg: [24, 24, 24] }])], profile: { plans: { v: 2, list: [wplan], groups: [], seq: 2, del: {}, week, wmts: 1 } } } }), p = h.page;
  await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]"); await p.waitForTimeout(500);
  const m = await p.evaluate(() => ["[data-kg]", "[data-reps]", "[data-done-btn]"].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }));
  T.ok(m[0][0] >= 0 && m[0][1] <= m[1][0] + 4 && m[1][1] <= m[2][0] + 4 && m[2][1] <= hh, `${w}x${hh}: weight, reps and Done under each other on the screen (${JSON.stringify(m)})`);
  await h.close();
}));
{ // the keyboard
  const h = await start({ viewport: { width: 1366, height: 768 }, seed }), p = h.page, key = async k => { await p.keyboard.press(k); await p.waitForTimeout(150); };
  await p.click("[data-fstart-go]"); await p.waitForTimeout(800); for (let i = 0; i < 4; i++) { await key("Space"); await p.waitForTimeout(700); } // 2.0.0: one warm-up exercise at a time
  T.ok(await p.locator("[data-done-btn]").count() === 1, "Space leaves the warm-up");
  const reps = async () => +(await p.locator("[data-reps]").getAttribute("aria-label")).split(".")[0], a = await reps();
  await key("ArrowUp"); await key("ArrowUp"); await key("ArrowDown"); T.eq(await reps(), a + 1, "↑ ↑ ↓ = one more");
  T.ok(await p.locator("[data-keys-hint]").count() === 1, "the hint about the keys is shown with a mouse");
  await p.locator("[data-work-fig]").click(); await p.waitForTimeout(500); await key("ArrowUp"); await key("Space");
  T.ok(await p.locator(".sheetWrap").count() === 1 && await reps() === a + 1, "with the how-to open the keys don't touch the workout");
  await key("Escape"); await p.waitForTimeout(400); T.eq(await p.locator(".sheetWrap").count(), 0, "Esc closes the how-to");
  await p.click("[data-reps]"); await p.keyboard.type("9"); await key("Enter"); T.eq(await reps(), 9, "typing a number: the keys belong to the field");
  await p.keyboard.press("Space"); await p.keyboard.press("Space"); await p.waitForTimeout(400); T.ok(await p.locator("[data-rest-ready]").count() === 1, "Space saves the set, a double press doesn't skip the rest");
  await p.waitForTimeout(600); await key("Enter"); await p.waitForTimeout(500); T.ok(await p.locator("[data-work-name]").count() === 1, "Enter ends the rest");
  T.eq(h.errors, [], "no page errors (keyboard)"); await h.close();
}
await Promise.all([[1366, 768], [820, 1180], [844, 390]].map(async ([w, hh]) => { // the whole workout with the main button only, up to the stretches
  const h = await start({ viewport: { width: w, height: hh }, seed }), p = h.page; await p.click("[data-fstart-go]");
  for (let i = 0; i < 220 && !await p.locator("[data-cool-go]").count(); i++) { const b = p.locator("[data-key-main]:not([data-cool-go])").first(); if (await b.count()) await b.click({ timeout: 700 }).catch(() => {}); await p.waitForTimeout(250); }
  await p.click("[data-cool-go]"); await p.waitForTimeout(900);
  T.ok(await p.evaluate(() => ["[data-cool-left]", "[data-cool-pause]"].every(q => { const r = document.querySelector(q).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }) && (() => { const r = document.querySelector("[data-room-fig]").getBoundingClientRect(); return r.height > 120 && (r.top + r.bottom) / 2 > 0 && (r.top + r.bottom) / 2 < innerHeight; })()), `${w}x${hh}: stretching: the figure, the countdown and pause on the screen`);
  T.eq(h.errors, [], `${w}x${hh}: no page errors (whole workout)`); await h.close();
}));
{ // a phone has no keyboard
  const h = await start({ viewport: { width: 390, height: 800 }, mobile: true, seed }), p = h.page;
  await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]"); await p.waitForTimeout(500);
  T.ok(await p.locator("[data-keys-hint]").count() === 0, "phone: no hint about keys");
  await h.close();
}
T.done();
