// 1.11.0 (Michael, Dec 21, 2026: the cards on top of Home made it jump; "important info like an update should appear
// like in idea 1, the bell in the top bar"): Home keeps only the first-start welcome; everything else (update, setup,
// chest, weekly / yearly recap, birthday, freezes, guide offer, done today) waits behind the bell. The bell shows how
// many are new (opening the sheet marks them seen) and rings for an update. Since Dec 25 it is on EVERY screen (Michael: "it has
// a lot more than what was on Home, so have it everywhere"), next to ☰, in every language and on narrow phones.
import { start, T, shot, entry } from "./harness.mjs";
const it = [{ id: "k1", name: "Push-up", unit: "", res: [12, 10] }];
const history = [entry("2026-11-09", "A", it, { dur: 1100 }), entry("2026-11-11", "B", it, { dur: 1200 }), entry("2026-11-14", "C", it, { dur: 1000 })];
const mon = new Date(2026, 10, 16, 10, 0).getTime(); // Monday: last week's recap is due
{
  const h = await start({ clock: mon, viewport: { width: 380, height: 820 }, seed: { history, profile: { name: "M" } } });
  const p = h.page; await p.waitForTimeout(1100);
  T.eq(await p.getAttribute("[data-notice]", "data-notice"), "none", "no card on top of Home");
  const n0 = Number(await p.getAttribute("[data-bell]", "data-bell"));
  T.ok(n0 >= 1, `the bell counts what is new (${n0})`);
  T.ok(await p.locator("[data-bell-badge]").count() === 1, "and shows the number");
  T.ok(await p.locator("[data-bell-hot]").count() === 0, "no ring without an update");
  await shot(p, "bell_home");
  await p.click("[data-bell]"); await p.waitForTimeout(600);
  T.ok((await p.getAttribute("[data-inbox]", "data-inbox")).split(" ").includes("recap"), "the sheet lists last week's recap");
  T.ok(await p.locator("[data-inbox] [data-recap]").count() === 1, "with the whole recap card");
  await shot(p, "bell_sheet");
  // Michael (Dec 21, 22:43): notifications come from the top in every app: the panel hangs right under the bell
  const bb = await p.locator("[data-bell]").boundingBox(), pb = await p.locator("[data-inbox-panel] .ibBox").boundingBox();
  T.ok(pb.y >= bb.y + bb.height && pb.y - (bb.y + bb.height) <= 16, `the panel starts right under the bell (${Math.round(pb.y)} px, bell ends ${Math.round(bb.y + bb.height)})`);
  T.ok(pb.x + pb.width <= 380 && pb.x >= 0, "and stays on the screen");
  T.eq(await p.getAttribute("[data-bell]", "data-bell"), "0", "opened = seen: the number is gone");
  await p.click("[data-recap-share]").catch(() => {}); await p.waitForTimeout(400);
  T.ok(await p.locator("[data-inbox]").count() === 1, "sharing keeps the sheet open");
  await p.mouse.click(190, 800); await p.waitForTimeout(500);
  T.eq(await p.locator("[data-inbox-panel]").count(), 0, "a tap outside closes the panel");
  await p.reload(); await p.waitForTimeout(1100);
  T.eq(await p.getAttribute("[data-bell]", "data-bell"), "0", "after a reload it stays seen");
  await p.tap("[data-menu-btn]").catch(() => p.click("[data-menu-btn]")); await p.waitForTimeout(500);
  await p.click('[data-nav-box] [data-screen="history"]'); await p.waitForTimeout(900);
  T.eq(await p.locator("[data-bell]").count(), 1, "the bell is on other screens too (History)");
  T.eq(await p.getAttribute("[data-bell]", "data-bell"), "0", "with the same number");
  await p.click("[data-bell]"); await p.waitForTimeout(600);
  T.ok(await p.locator("[data-inbox] [data-recap]").count() === 1, "and opens the same panel there");
  await p.click("[data-bell]"); await p.waitForTimeout(400);
  T.eq(h.errors, [], "no page errors (recap)");
  await h.close();
}
{ // a small update: the bell rings, the card opens What's new and closes the sheet
  const h = await start({ version: "1.10.1", seed: { history, settings: { seenVersion: "1.10.0" } } });
  const p = h.page; await p.waitForTimeout(1100);
  T.ok(await p.locator("[data-bell-hot]").count() === 1, "update: the bell rings");
  await p.click("[data-bell]"); await p.waitForTimeout(500);
  await p.click("[data-update-open]"); await p.waitForTimeout(800);
  T.eq(await p.locator("[data-inbox]").count(), 0, "the update card closes the sheet");
  T.ok(await p.locator('[data-news-page="1.10.1"]').count() === 1, "and opens What's new 1.10.1");
  T.eq(h.errors, [], "no page errors (update)");
  await h.close();
}
{ // nothing new, narrow phone: the bell is there, the sheet says so, the top bar still fits
  const h = await start({ viewport: { width: 360, height: 760 }, mobile: true, seed: { history: [], ui: { welcomeHidden: true, setupHidden: true } } });
  const p = h.page; await p.waitForTimeout(1100);
  T.eq(await p.getAttribute("[data-bell]", "data-bell"), "0", "nothing new: 0");
  const b = await p.locator("[data-bell]").boundingBox(), m = await p.locator("[data-menu-btn]").boundingBox();
  T.ok(b.x + b.width <= m.x && m.x + m.width <= 360, "360 px: bell and menu side by side, on the screen");
  T.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360), "the page stays 360 px wide");
  await p.tap("[data-bell]"); await p.waitForTimeout(600);
  T.ok(await p.locator("[data-inbox-none]").count() === 1, "the sheet says there's nothing new");
  T.eq(h.errors, [], "no page errors (empty)");
  await h.close();
}
{ // first start: the welcome stays on Home
  const h = await start({ seed: { history: [], ui: { welcomeHidden: false } } });
  const p = h.page; await p.waitForTimeout(1100);
  T.eq(await p.getAttribute("[data-notice]", "data-notice"), "welcome", "first start: the welcome is on Home");
  await h.close();
}
{ // the guide: people who saw Home's chapter get it once more (one-time mark tour111), and it shows the bell
  const h = await start({ seed: { tour: true, history, profile: { name: "M", tourDone: [1, 2, 4, 5, 6, 7, 8, 9, 10] }, ui: { tourPl3: 1, tour110: 1, tour111: 0, tourAuto: [1, 2, 4, 5, 6, 7, 8, 9, 10] } } });
  const p = h.page; await p.waitForTimeout(900);
  const u = await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-ui")));
  T.ok(u.tour111 === 1 && !u.tourAuto.includes(1) && u.tourAuto.includes(7), "Home's chapter marked to show once more, the others not");
  for (let i = 0; i < 6 && await p.waitForSelector("[data-tour-bubble]", { timeout: i ? 1500 : 8000 }).catch(() => null); i++) { await p.waitForTimeout(400); await p.evaluate(() => (document.querySelector("[data-tour-next]") || document.querySelector("[data-tour-bubble] button:last-child")).click()); await p.waitForTimeout(300); } // 2.0.0: three bubbles; the whole chapter (with the bell) is in the list
  await p.evaluate(() => document.querySelector("[data-menu-btn]").click()); await p.waitForTimeout(450); await p.evaluate(() => document.querySelector("[data-tour-open]").click()); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-tour-ch="1"]').click());
  let seenBell = false;
  for (let i = 0; i < 4 && !seenBell; i++) {
    await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }); await p.waitForTimeout(500);
    if ((await p.locator("[data-tour-bubble]").innerText()).includes("The bell")) seenBell = true;
    else await p.click("[data-tour-bubble] button >> text=Next").catch(() => {});
  }
  T.ok(seenBell, "Home's chapter has a bubble for the bell");
  T.eq(h.errors, [], "no page errors (guide)");
  await h.close();
}
{ // from another screen: the bell closes when the screen changes, the chest card leads to the Shop
  const h = await start({ clock: mon, seed: { history, profile: { name: "M" } } });
  const p = h.page; await p.waitForTimeout(900);
  await p.click("[data-menu-btn]"); await p.waitForTimeout(300); await p.click('[data-nav-box] [data-screen="calories"]'); await p.waitForTimeout(700);
  await p.click("[data-bell]"); await p.waitForTimeout(500);
  if (await p.locator("[data-chest-go]").count()) { await p.click("[data-chest-go]"); await p.waitForTimeout(900); T.eq(await p.locator("[data-inbox-panel].ibOn").count(), 0, "a card that leads somewhere closes the panel"); }
  else { await p.goBack().catch(() => {}); T.ok(true, "no chest today"); }
  T.eq(h.errors, [], "no page errors (other screen)");
  await h.close();
}
T.done();
