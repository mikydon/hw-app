// 1.11.1 (Michael, Dec 26, 2026, after updating to 1.11.0: "What's new showed up and the guide started on top of it"):
// the guide never starts by itself over What's new, a shared plan or its own question. It comes when they are closed,
// and after the changed chapter the question "take the guide again?" is not asked any more.
import { start as go0, T } from "./harness.mjs";
const APP_VERSION = "1.11.2", start = o => go0({ version: APP_VERSION, ...o }); // what this test is about happened in 1.11.x
const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const hist = [{ date: "2026-11-05", ts: new Date(2026, 10, 5, 17).getTime(), day: "A", rounds: 3, items: [{ id: "k1", name: "Kľuk", unit: "", res: [12, 11, 10] }], prs: [], rankUps: [], warm: true, cool: true }];
const seed = (seen, ui) => ({ tour: true, history: hist, profile: { name: "M", tourDone: all }, settings: { seenVersion: seen, seenApp: true }, ui: { tourPl3: 1, tour110: 1, tour111: 0, tourAuto: all, ...ui } });
const st = p => p.evaluate(() => ({ news: !!document.querySelector("[data-news-track]"), tour: !!document.querySelector("[data-tour-bubble], [data-tour-wait]"), ask: !!document.querySelector("[data-tour-ask]") }));
const closeNews = async p => { await p.keyboard.press("Escape"); await p.waitForTimeout(500); };

// ─── after a big update: What's new alone, the guide only after it is closed, one at a time ───
{
  const h = await start({ seed: seed("1.10.1") }), p = h.page;
  await p.waitForSelector("[data-news-track]", { timeout: 8000 });
  let over = 0; for (let i = 0; i < 16; i++) { const s = await st(p); if (s.tour || s.ask) over++; await p.waitForTimeout(250); }
  T.eq(over, 0, "What's new stays alone for 4 s: no guide and no question on top of it");
  await closeNews(p);
  T.ok(!(await st(p)).news, "What's new is closed");
  await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }).catch(() => {});
  let s = await st(p); T.ok(s.tour && !s.ask, "then the guide shows what changed on Home");
  // walk through the chapter (or skip it): the question must not come after it
  await p.waitForTimeout(400); await p.locator("[data-tour-skip], [data-tour-x]").first().click().catch(() => {});
  await p.waitForTimeout(2200); s = await st(p);
  T.ok(!s.tour && !s.ask, "after the guide nothing else asks to start it again");
  T.eq(await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-ui")).tourAskV), APP_VERSION, "the question is marked as done for this version");
  T.eq(h.errors, [], "no page errors"); await h.close();
}
// ─── nothing changed in the guide: the question comes after What's new, as before ───
{
  const h = await start({ seed: seed("1.10.1", { tour111: 1 }) }), p = h.page;
  await p.waitForSelector("[data-news-track]", { timeout: 8000 }); await p.waitForTimeout(1800);
  let s = await st(p); T.ok(s.news && !s.ask && !s.tour, "the question waits for What's new too");
  await closeNews(p); await p.waitForTimeout(1500);
  s = await st(p); T.ok(s.ask && !s.tour, "and comes when it is closed");
  await p.click("[data-tour-ask-no]"); await p.waitForTimeout(1500);
  s = await st(p); T.ok(!s.ask && !s.tour, "Skip: nothing else opens"); await h.close();
}
// ─── a small update (no What's new window): the changed chapter starts by itself ───
{
  const h = await start({ seed: seed("1.11.0") }), p = h.page;
  await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }).catch(() => {});
  const s = await st(p); T.ok(s.tour && !s.news && !s.ask, "small update: the guide starts, nothing under it"); await h.close();
}
// ─── What's new opened by hand from the menu on a screen whose chapter is due ───
{
  const h = await start({ seed: { ...seed(APP_VERSION), settings: { seenVersion: APP_VERSION, seenApp: true } } }), p = h.page;
  await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }).catch(() => {});
  T.ok((await st(p)).tour, "no update: the due chapter still starts by itself"); T.eq(h.errors, [], "no page errors"); await h.close();
}
T.done();
