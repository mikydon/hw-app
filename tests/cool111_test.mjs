// 1.11.0: Friends before signing in, the workout header on small phones, the guided stretching and the moving warm-up.
import { start, T, shot, entry } from "./harness.mjs";
const ses = (x) => ({ day: "A", rounds: 3, base: {}, swaps: {}, startTs: Date.now() - 6e5, warm: [false, false, false, false], cool: [], results: {}, ...x });
const nav = async (p, s) => { await p.click("[data-menu-btn]"); await p.waitForTimeout(350); await p.click(`[data-nav-box] [data-screen="${s}"]`); await p.waitForTimeout(600); };
await Promise.all([["sk", 360, "black"], ["de", 320, "light"], ["uk", 340, "navy"], ["hu", 360, "black"]].map(async ([lang, width, theme]) => {
  const h = await start({ lang, viewport: { width, height: 740 }, seed: { settings: { theme }, profile: { name: "Janko" } } }), p = h.page;
  await nav(p, "friends");
  T.eq(await p.locator("[data-fr-feat]").count(), 4, lang + ": Friends says in four points what it is for");
  T.ok(/Janko/.test(await p.locator("[data-fr-preview]").innerText()), lang + ": your own row in the preview, nobody made up");
  T.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("[data-fr-feat]")].every(e => e.scrollWidth <= e.clientWidth + 1 && e.querySelector("svg").innerHTML.length > 20)), lang + ": fits, every point has its icon");
  T.eq(h.errors, [], lang + ": no page errors"); await h.close();
  const g = await start({ lang, viewport: { width, height: 740 }, seed: { settings: { theme }, session: ses({ phase: "work", pos: 1, results: { k1: [12] } }) } });
  await g.page.waitForSelector("[data-ses-back]");
  const box = await g.page.evaluate(() => { const e = document.querySelector("[data-ses-head]"), t = e.firstChild, r = document.createRange(); r.selectNodeContents(t); return { lines: Math.round(r.getBoundingClientRect().height / 18), w: document.documentElement.scrollWidth <= innerWidth }; });
  T.ok(box.lines <= (width < 360 ? 2 : 1) && box.w, `${lang} ${width}px: the workout header fits (${box.lines} line)`);
  await g.page.click("[data-ses-back]"); await g.page.waitForTimeout(400); T.eq(await g.page.evaluate(() => JSON.parse(localStorage["domaci-trening-v1"]).session.pos), 0, lang + ": the arrow goes one exercise back"); await g.close();
}));
// a workout from an own plan: name (a long one ends with …) on one line, "Set 1 of 4" and the time on the next, never "1 of" / "4" apart
await Promise.all([["sk", 412, ""], ["uk", 360, ""], ["uk", 320, ""], ["de", 360, "Montag: schwere Beine, Rumpf und Schultern"]].map(async ([lang, width, name]) => {
  const plan = { id: "pH", n: 2, name, grp: null, ts: 1, mts: 1, items: [{ id: "fw_goblet_squat", sets: 4 }], days: {}, ds: "{}" }, wd = new Date().getDay() || 7;
  const g = await start({ lang, viewport: { width, height: 740 }, seed: { profile: { name: "Janko", plans: { v: 2, list: [plan], groups: [], seq: 2, del: {}, week: { [wd]: "pH" }, wmts: 1 } } } }), p = g.page;
  await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]"); await p.waitForSelector("[data-ses-set]");
  const b = await p.evaluate(() => { const q = s => document.querySelector(s), l = e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].filter(x => x.width > 1).map(x => Math.round((x.top + x.bottom) / 8))).size; }; return { h: q("[data-ses-head]").getBoundingClientRect().height, set: l(q("[data-ses-set] span")), time: !!q("[data-ses-set] [data-elapsed]"), cut: q("[data-ses-name]").scrollWidth > q("[data-ses-name]").clientWidth, w: document.documentElement.scrollWidth <= innerWidth }; });
  T.ok(b.h < (width < 340 ? 62 : 46) && b.set === 1 && b.time && b.w && (!name || b.cut), `${lang} ${width}px: own plan, the header is tidy: name, set and time, nothing broken in two (${Math.round(b.h)} px)`);
  await shot(p, "seshead_" + lang + width); T.eq(g.errors, [], lang + ": no page errors"); await g.close();
}));
// guided stretching: one tap, 4 × (5 s + 30 s); pause, skip, one of them alone
{ const now = new Date(2026, 11, 23, 17, 30).getTime(), full = { k1: [14, 13, 12], row1: [12, 12, 12], n1: [20, 20, 20], b5: [40, 40, 40] };
  const h = await start({ lang: "en", viewport: { width: 360, height: 740 }, clock: now, seed: { session: ses({ startTs: now - 6e5, phase: "cool", pos: 12, results: full }) } }), p = h.page;
  await p.waitForSelector("[data-cool-go]"); const st = () => p.evaluate(() => { const r = document.querySelector("[data-cool-run]"); return r ? [r.dataset.coolRun, r.dataset.ph, +r.querySelector("[data-cool-left]").textContent, +r.dataset.paused] : null; }), done = () => p.$$eval('[data-cool-row][data-done="1"]', e => e.map(x => x.dataset.coolRow));
  T.eq(await p.$$eval("[data-cool-row] [data-fig-move]", e => e.length), 4, "every stretch has its figure");
  await p.click("[data-cool-go]"); await p.waitForTimeout(80); let s = await st(); T.ok(s[0] === "c1" && s[1] === "prep" && s[2] >= 4, "one tap starts the first one with 5 s to get into position (" + s + ")");
  await p.clock.runFor(6500); s = await st(); T.ok(s[0] === "c1" && s[1] === "hold" && s[2] >= 26 && s[2] <= 30, "then 30 s hold (" + s + ")");
  await p.click("[data-cool-pause]"); const a = await st(); await p.clock.runFor(20000); const b = await st(); T.ok(a[3] === 1 && a[2] === b[2], "pause stops the time"); await p.click("[data-cool-pause]");
  await p.clock.runFor(31000); s = await st(); T.ok(s[0] === "c2", "the next one comes by itself (" + s + ")"); T.eq(await done(), ["c1"], "the first one is done");
  await shot(p, "cool111_run");
  await p.click("[data-cool-next]"); await p.waitForTimeout(80); T.eq((await st())[0], "c4", "› skips to the next one"); T.eq(await done(), ["c1"], "one skipped before it began is not done");
  await p.clock.runFor(37000); T.eq((await st())[0], "c3", "cobra held, child's pose is next"); await p.clock.runFor(37000); T.eq((await st())[0], "c2", "then the skipped one again");
  await p.clock.runFor(37000); T.eq([await st(), (await done()).length, await p.locator("[data-cool-go]").count()], [null, 4, 0], "all four done: it stops, nothing left to start");
  await p.click("[data-cool-finish]"); await p.waitForTimeout(500); T.eq(await p.evaluate(() => JSON.parse(localStorage["domaci-trening-v1"]).history.slice(-1)[0].cool), true, "the workout is saved with the stretching"); T.eq(h.errors, [], "no page errors"); await h.close(); }
{ const h = await start({ lang: "en", viewport: { width: 360, height: 740 }, seed: { session: ses({ phase: "cool", pos: 12, results: { k1: [14, 13, 12] } }) } }), p = h.page;
  await p.click('[data-cool-row="c4"] [data-cool-one]'); await p.waitForTimeout(80); T.eq(await p.locator("[data-cool-run]").getAttribute("data-cool-run"), "c4", "▶ of one stretch starts that one");
  await p.click("[data-cool-finish]"); await p.waitForTimeout(500); T.eq(await p.evaluate(() => JSON.parse(localStorage["domaci-trening-v1"]).history.slice(-1)[0].cool), false, "nothing held = saved without stretching"); await h.close(); }
await Promise.all([["de", 320, "light"], ["uk", 340, "navy"], ["ja", 360, "black"]].map(async ([lang, width, theme]) => {
  for (const [ph, o] of [["warm", { phase: "warmup", pos: 0 }], ["cool", { phase: "cool", pos: 12, results: { k1: [14, 13, 12] } }]]) {
    const h = await start({ lang, viewport: { width, height: 740 }, seed: { settings: { theme }, session: ses(o) } }), p = h.page; await p.waitForTimeout(500);
    if (ph === "cool") await p.click("[data-cool-go]"); else T.eq(await p.$$eval("[data-warm-fig] [data-fig-run='1']", e => e.length), 4, lang + ": the four warm-up figures move");
    await p.waitForTimeout(400); T.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && ![...document.querySelectorAll("[data-fig-move]")].some(x => /NaN|undefined/.test(x.innerHTML))), `${lang} ${width}px ${ph}: fits, no broken picture`); await shot(p, `cool111_${ph}_${lang}`); T.eq(h.errors, [], lang + ": no page errors"); await h.close(); }
}));
T.done();
