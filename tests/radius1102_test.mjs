// 1.10.2 (Michael, Dec 21, 2026, design videos): a rounded box close to the corner of another rounded box (gap up to
// half the outer radius) has inner radius = outer − gap, so both arcs share a centre (fixed: the lit pill of the floating
// start bar 16 → 13, the look preview in a shop card 16 → 11). Further apart the inner box keeps its own radius
// (the videos: "never below half", then "its own"), so radius_scan.mjs still lists those, but they are not errors.
import { start, T } from "./harness.mjs";
import { radiusMisses } from "./radius_scan.mjs";
const close = gs => [...new Map(gs.filter(g => g.gap <= g.rOut / 2).map(g => [JSON.stringify(g), g])).values()];
const h = await start({ viewport: { width: 412, height: 915 }, mobile: true, seed: { profile: { name: "M" } } });
const p = h.page; await p.waitForTimeout(900);
T.eq(close(await radiusMisses(p)), [], "home: concentric corners");
T.eq(await p.$eval("[data-fstart-box] [data-ftabs-knob]", e => getComputedStyle(e).borderTopLeftRadius), "13px", "the lit pill of the start bar: 13 px (18 − 4 − 1)");
await p.tap("[data-menu-btn]"); await p.waitForTimeout(600);
T.eq(close(await radiusMisses(p)), [], "menu: concentric corners");
for (const scr of ["plans", "calories", "history", "profile", "friends", "game", "shop", "settings"]) {
  await p.tap(`[data-nav-box] [data-screen="${scr}"]`); await p.waitForTimeout(1300);
  T.eq(close(await radiusMisses(p)), [], `${scr}: concentric corners`);
  await p.tap("[data-menu-btn]"); await p.waitForTimeout(500);
}
await p.tap('[data-nav-box] [data-screen="shop"]'); await p.waitForTimeout(1300);
const lk = p.locator("[data-look-on] [data-look-demo]").first(); await lk.scrollIntoViewIfNeeded();
T.eq(await lk.evaluate(e => getComputedStyle(e).borderTopLeftRadius), "11px", "shop: the look preview inside its card is 11 px (20 − 8 − 1)");
T.eq(h.errors, [], "no page errors");
await h.close();
T.done();
