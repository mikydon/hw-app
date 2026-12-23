// 1.10.2 (Michael, Dec 21, 22:45: "tips at the bottom as a tile that doesn't change, so it doesn't jump; and add many more"):
// one tip tile at the end of Home's Today page, 32 tips. In every language on a 360 px phone: the tile keeps the same
// height for every tip and no tip is cut (it fits its 4 lines); › opens the screen the tip is about.
import { start, T } from "./harness.mjs";
const LANGS = ["en", "sk", "cs", "pl", "hu", "uk", "de", "es", "fr", "it", "pt", "zh", "ja", "ko", "id"];
for (const lang of LANGS) {
  const h = await start({ lang, viewport: { width: 360, height: 800 }, mobile: true, seed: { profile: { name: "M" } } });
  const p = h.page; await p.waitForTimeout(1000);
  const tile = p.locator("[data-tip-tile]");
  T.ok(await tile.count() === 1, `${lang}: the tip tile is on Home`);
  const h0 = (await tile.boundingBox()).height, seen = new Set(), cut = [], hs = new Set();
  for (let i = 0; i < 32; i++) {
    const r = await p.evaluate(() => { const t = document.querySelector("[data-tip-tile]"), x = t.querySelector("[data-tip-text]"); return { k: t.getAttribute("data-tip-tile"), h: Math.round(t.getBoundingClientRect().height), cut: x.scrollHeight > x.clientHeight + 1 }; });
    seen.add(r.k); hs.add(r.h); if (r.cut) cut.push(r.k);
    await p.click("[data-tip-next]");
  }
  T.eq(seen.size, 32, `${lang}: ↻ goes through all 32 tips`);
  T.eq([...hs], [Math.round(h0)], `${lang}: the tile never changes its height`);
  T.eq(cut, [], `${lang}: no tip is cut`);
  if (lang === "en") {
    for (let i = 0; i < 40 && (await tile.getAttribute("data-tip-tile")) !== "plans"; i++) await p.click("[data-tip-next]");
    await p.click("[data-tip-go]"); await p.waitForTimeout(900);
    T.ok(await p.evaluate(() => /Workout plans/.test(document.querySelector("[data-topbar]").innerText)), "› on the plans tip opens Workout plans");
  }
  T.eq(h.errors, [], `${lang}: no page errors`);
  await h.close();
}
T.done();
