// 1.10.0 (idea 9, "Only 5 minutes" for lazy days): Home offers one round of today's day without the warm-up; it is a
// normal workout (history with rounds 1, streak). Not shown once you trained today.
import { start, T, shot } from "./harness.mjs";
const setReps = async p => { if (await p.locator("[data-reps]").count()) { await p.click("[data-reps]"); await p.fill("[data-reps-input]", "10"); await p.keyboard.press("Enter"); await p.waitForTimeout(150); } };
const h = await start({ viewport: { width: 380, height: 820 }, seed: { profile: { name: "Michael" } } });
const p = h.page;
await p.waitForSelector("[data-len]");
T.eq(await p.locator("[data-len] [data-rounds]").allTextContents(), ["5 min", "13 min", "19 min"], "Home offers 5, 13 and 19 minutes over Start"); // 2.0.0: one switch for the length
T.eq(await p.locator("[data-quick5]").count(), 0, "and no second button for 5 minutes");
await shot(p, "quick5_home");
await p.click('[data-rounds="1"]'); T.eq(await p.evaluate(() => (JSON.parse(localStorage.getItem("domaci-trening-v1-settings") || "{}")).rounds || 3), 3, "5 minutes is for today only"); await p.click("[data-fstart-go]");
await p.waitForSelector("[data-done-btn]", { timeout: 6000 });
T.eq(await p.locator("[data-warmup-go]").count(), 0, "no warm-up: straight to the first exercise");
const ses = await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).session);
T.eq([ses && ses.rounds, ses && ses.quick, ses && ses.phase], [1, true, "work"], "a one-round session, marked quick");
await setReps(p);
if (await p.locator("[data-side-next]").count()) { await p.click("[data-side-next]"); await setReps(p); }
await p.click("[data-done-btn]"); await p.waitForTimeout(400);
await p.click("[data-quit]"); await p.waitForTimeout(200); await p.click("[data-quit]");
await p.waitForSelector("[data-sum-home]", { timeout: 8000 });
const e = await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).history.pop());
T.eq(e.rounds, 1, "saved as one round");
T.ok(e.items.every(it => it.res.length <= 1), "at most one set per exercise: " + e.items.map(it => it.res.length).join(","));
await p.click("[data-sum-home]"); await p.waitForTimeout(700);
T.eq((await p.textContent('[data-chip="streak"]')).replace(/\D/g, ""), "1", "counts for the streak");
T.eq(await p.locator("[data-quick5], [data-len]").count(), 0, "trained today: no quick offer");
T.eq(h.errors, [], "no page errors");
await h.close();
// 1.11.0: with an own plan, 5 minutes is that plan: one set of its first 4 exercises
{
  const plans = { v: 2, list: [{ id: "pA", n: 1, name: "Mine", grp: null, ts: 1e12, mts: 1e12, items: ["k1", "r1", "n1", "row1", "b4"].map(id => ({ id, sets: 3 })), days: {}, ds: "{}" }], groups: [], seq: 1, del: {}, week: { 1: "pA", 2: "pA", 3: "pA", 4: "pA", 5: "pA", 6: "pA", 7: "pA" }, wmts: 1, sort: "date", dir: "asc" };
  const h2 = await start({ viewport: { width: 340, height: 820 }, seed: { profile: { name: "Michael", plans } } }), q = h2.page;
  await q.click("[data-quick5]"); await q.waitForSelector("[data-done-btn]", { timeout: 6000 });
  const s2 = await q.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).session);
  T.eq([s2.plan && s2.plan.id, s2.quick, s2.phase, s2.plan.items.map(x => x.id + x.sets)], ["pA", true, "work", ["k11", "r11", "n11", "row11"]], "own plan: its first 4 exercises, one set each");
  T.eq(await q.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-profile")).plans.list[0].items.map(x => x.sets)), [3, 3, 3, 3, 3], "the plan itself is not changed");
  T.eq(h2.errors, [], "no page errors (own plan)"); await h2.close();
}
T.done();
