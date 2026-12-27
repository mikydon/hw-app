// 1.11.0: food logged before, one tap away (Calories → Today → Log food).
import { start, T, shot } from "./harness.mjs";
const now = new Date(2026, 11, 20, 8, 0).getTime(), D = 86400000, log = {};
const put = (days, h, kcal, note) => { const t = new Date(now - days * D); t.setHours(h, 10, 0, 0); const k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; (log[k] = log[k] || []).push({ ts: t.getTime() + kcal, kcal, note }); };
for (let i = 1; i < 9; i++) { put(i, 8, 420, "Oatmeal with banana"); put(i, 13, 700, "Chicken with rice"); if (i % 3 === 0) put(i, 19, 550, "Pasta"); }
put(1, 8, 450, "oatmeal with banana"); put(2, 10, 200, ""); put(80, 8, 999, "Old cake");
const kcal = { sex: "m", height: 181, weight: 80, activity: "light", goal: { type: "lose", rate: 0.5 }, log };
const seed = { profile: { name: "M", birth: { y: 1998, m: 4, d: 2 } }, kcal };
const h = await start({ clock: now, seed }), p = h.page;
await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="calories"]'); await p.waitForTimeout(700); await p.click("[data-kc-open]"); await p.waitForTimeout(500); // 2.0.0: the form opens with a button
const names = () => p.locator("[data-quick-item]").allInnerTexts();
let n = await names(); T.ok(/^oatmeal with banana/i.test(n[0]) && n.length === 3, "breakfast first in the morning, each food once: " + n.join(" | "));
T.ok(!n.join().includes("Old cake"), "nothing from two months ago"); T.eq(await p.locator("[data-quick-item]").first().getAttribute("data-quick-item"), "450", "the newest number of calories");
await shot(p, "food111");
await p.locator("[data-quick-item]").first().dblclick(); await p.waitForTimeout(300);
const today = () => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-kcal")).log["2026-12-20"]);
T.eq((await today()).map(x => x.kcal), [450], "one tap logs it, a quick second tap doesn't log it twice");
await p.waitForTimeout(1000); if (!await p.locator("[data-kc-log]").count()) { await p.click("[data-kc-open]"); await p.waitForTimeout(500); } await p.locator("[data-kc-log] input").nth(1).fill("past"); await p.waitForTimeout(200);
T.eq((await names()).length, 1, "typing narrows the list"); T.eq(h.errors, [], "no page errors"); await h.close();
{ const h = await start({ clock: now, seed: { ...seed, kcal: { ...kcal, log: {} } } }), p = h.page; await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="calories"]'); await p.waitForTimeout(600); await p.click("[data-kc-open]"); await p.waitForTimeout(500); T.eq(await p.locator("[data-quick-food]").count(), 0, "nothing logged yet: nothing there"); await h.close(); }
{ const h = await start({ clock: now, seed: { ...seed, tour: true, profile: { ...seed.profile, tourDone: [1] } } }), p = h.page;
  await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click("[data-tour-open]"); await p.waitForTimeout(400); await p.click('[data-tour-ch="6"]'); let saw = false;
  for (let i = 0; i < 7 && !saw; i++) { await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }); await p.waitForTimeout(450); saw = (await p.locator("[data-tour-bubble]").innerText()).includes("What you eat often"); if (saw) await shot(p, "food111_guide"); else await p.click("[data-tour-next]"); }
  T.ok(saw, "guide: a bubble for it"); await h.close(); }
T.done();
