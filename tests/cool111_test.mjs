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
//COOL
T.done();
