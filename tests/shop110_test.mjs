// 1.10.0 Shop: diamonds on top, three swipe pages (Shop | Looks | Earned); the season pass, ads, buying diamonds and
// "suggest a look" are shown locked as "coming soon" and do nothing; the guide chapter walks all three pages.
import { start, T, shot, entry } from "./harness.mjs";
const clock = new Date(2026, 10, 11, 18).getTime();
const history = Array.from({ length: 12 }, (_, i) => entry(`2026-10-${String(8 + i * 2).padStart(2, "0")}`, "ABC"[i % 3], [{ id: "k1", name: "Push-up", unit: "", res: [10, 10] }]));
const openShop = async p => { await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="shop"]'); await p.waitForTimeout(600); };
{
  const h = await start({ clock, seed: { history } });
  const p = h.page;
  await openShop(p);
  T.ok(await p.locator("[data-shop-bal]").isVisible(), "diamonds on top");
  T.eq(await p.locator("[data-shop-tab]").count(), 2, "two pages: the Shop and the Inventory (2.0.0)");
  T.ok(await p.locator("[data-shop-chest]").isVisible() && await p.locator('[data-shop-item="boost"]').isVisible(), "Shop page: chest, freezes and boosts");
  T.eq(await p.locator("[data-shop-soon], [data-shop-pass]").count(), 0, "nothing that can't be bought yet");
  T.ok(!/patreon|paypal|ko-fi/i.test(await p.locator("[data-shop]").innerText()), "no other payment names anywhere in the Shop");
  // 1.10.0 speed: look effects stand still unless their card is mostly on screen (before: ~100 animations always ran)
  const onN = () => p.locator('[data-shop-look] [data-look-on="1"], [data-shop-look][data-look-on="1"]').count();
  await shot(p, "shop110_a");
  await p.locator("[data-shop-code]").first().click(); await p.waitForTimeout(400);
  T.ok(await p.locator(".sheetBox").isVisible(), "codes still open their sheet");
  await p.locator(".sheetBox button[aria-label]").first().click(); await p.waitForTimeout(500);
  await p.locator("[data-shop-look]").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
  const all = await p.locator("[data-shop-look]").count(), on = await onN(); T.ok(all > 2 && on >= 1 && on < all, `only the looks on screen are switched on (${on} of ${all})`);
  await p.locator("[data-shop-look]").first().click(); await p.waitForTimeout(500);
  T.ok(await p.locator("[data-look-sheet]").isVisible(), "a look opens on your profile");
  await p.locator(".sheetBox button[aria-label]").first().click(); await p.waitForTimeout(500);
  await p.click('[data-shop-tab="1"]'); await p.waitForTimeout(700);
  T.ok(await p.locator("[data-inv-list]").first().isVisible(), "Inventory: the list of what is yours");
  await shot(p, "shop110_c");
  T.eq(h.errors, [], "no page errors");
  await h.close();
}
{
  const h = await start({ clock, seed: { tour: true, history, profile: { tourDone: [1, 2, 4, 5, 6, 7, 8, 10] } } });
  const p = h.page;
  const bubble = async () => { await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }); await p.waitForTimeout(500); return p.locator("[data-tour-bubble]").innerText(); };
  await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click("[data-tour-open]"); await p.waitForTimeout(400); await p.click('[data-tour-ch="9"]');
  const seen = [];
  for (let i = 0; i < 12; i++) {
    const t = await bubble(); seen.push(t);
    if (/tap .*inventory/i.test(t)) { await p.click('[data-shop-tab="1"]', { force: true }); continue; }
    await p.click("[data-tour-next]"); await p.waitForTimeout(900);
    if (!(await p.waitForSelector("[data-tour-bubble]", { timeout: 4000 }).catch(() => null))) break;
  }
  const all = seen.join("\n---\n");
  T.ok(all.includes("Diamonds: you earn them") && all.includes("a chest opens here") && all.includes("Streak freezes and XP boosts"), "guide: diamonds, chest, items");
  T.ok(!/on the way/i.test(all), "guide: nothing about things that are only coming");
  T.ok(all.includes("Got a code?"), "guide: codes"); T.ok(/inventory/i.test(all) && /can't be bought/.test(all), "guide: the Inventory and what can't be bought"); if (process.env.SHOW) console.log(all);
  await p.waitForTimeout(700);
  T.eq(await p.locator('[data-shop-tab="0"]').getAttribute("aria-selected"), "true", "guide ends back on the Shop page");
  T.eq(h.errors, [], "no page errors (guide)");
  await h.close();
}
T.done();
