// 1.11.0 (Michael, Dec 21, 2026, after the design videos: "implement all of it"): a tap into the small gap between two
// rows of a list must hit a row, not nothing. Rows that sit apart get `.hitPad` (an invisible ::before that reaches
// half the gap up and down; --hp = half the gap + the row's border, because ::before starts inside the border).
// Scans the menu and every menu screen as a phone (gaps up to 8 px = lists; cards further apart are separate boxes).
import fs from "fs";
import { start, T } from "./harness.mjs";
import { deadGaps } from "./gaps_scan.mjs";
const list = gs => gs.filter(g => g.gap <= 8);
const h = await start({ viewport: { width: 412, height: 915 }, mobile: true, seed: { profile: { name: "M" } } });
const p = h.page; await p.waitForTimeout(900);
await p.tap("[data-menu-btn]"); await p.waitForTimeout(600);
T.eq(list(await deadGaps(p)), [], "menu: no dead gaps between the screens");
// a tap 1 px under a menu row opens that row's screen
const r = await p.locator('[data-nav-box] [data-screen="history"]').boundingBox();
await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height + 0.5); await p.waitForTimeout(1200);
T.ok(await p.locator("[data-hist-tab]").count() > 0, "menu: a tap into the upper half of the gap under History opens History");
for (const scr of ["train", "plans", "calories", "history", "profile", "friends", "game", "shop", "settings"]) {
  await p.tap("[data-menu-btn]"); await p.waitForTimeout(500);
  await p.tap(`:is([data-nav-box] [data-screen="${scr}"], [data-menu-me][data-screen="${scr}"])`); await p.waitForTimeout(1200);
  const all = [];
  for (let i = 0; i < 6; i++) { all.push(...list(await deadGaps(p))); await p.mouse.wheel(0, 700); await p.waitForTimeout(250); }
  T.eq([...new Map(all.map(g => [g.a + "|" + g.b, g])).values()], [], `${scr}: no dead gaps between list rows`);
}
// the first-start activity list (same rows as Calories, 7 px apart, 1.5 px border) is set up the same way
const src = fs.readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
T.ok(/className="hitPad" role="radio" aria-checked=\{activity === a\} data-ob-act=\{a\}[^\n]*\n\s*style=\{\{ \.\.\.btnBase, "--hp": "5px"/.test(src), "first start: the activity rows reach over their 7 px gaps");
T.eq(h.errors, [], "no page errors");
await h.close();
T.done();
