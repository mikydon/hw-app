// 1.9.1 (Michael, Nov 7, screenshot): the phone's safe-area inset (--sat) arrives after the first frame; the top bar, the tabs
// under it and the screen must follow it then (2.0.0: the bar is a still board, nothing is redrawn by hand).
import { start, T } from "./harness.mjs";
const h = await start({ viewport: { width: 412, height: 860 } }), p = h.page;
await p.waitForTimeout(800);
const at = () => p.evaluate(() => ({ bar: document.querySelector("[data-topbar]").getBoundingClientRect().bottom, menu: document.querySelector("[data-menu-btn]").getBoundingClientRect().top, tabs: document.querySelector("[data-ftabs] [role=tab]")?.getBoundingClientRect().top || 0 }));
const inset = v => p.evaluate(v => document.documentElement.style.setProperty("--safe-area-inset-top", v), v);
for (const s of ["train", "profile"]) {
  if (s !== "train") { await p.click("[data-menu-btn]"); await p.click(`:is([data-nav-box] [data-screen="${s}"], [data-menu-me][data-screen="${s}"])`); await p.waitForTimeout(800); }
  await inset("0px"); await p.waitForTimeout(300); const a = await at(); await inset("40px"); await p.waitForTimeout(400); const b = await at();
  T.ok(b.menu - a.menu === 40, `${s}: the inset arrives later: the buttons move down (${a.menu} → ${b.menu})`);
  if (s === "profile") T.ok(b.tabs - a.tabs === 40 && b.tabs > b.menu + 40, `the tabs stay under the bar (${a.tabs} → ${b.tabs})`);
}
T.eq(h.errors, [], "no page errors"); await h.close();
T.done();
