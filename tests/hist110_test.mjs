// 1.10.0 History: the calendar is the way in. A workout day is a filled cell, a tap opens that day's workout below;
// an empty day offers to add one with that date; the list follows the month; the Progress page has the all-time
// numbers and the chart; the guide chapter walks both pages.
import { start, T, shot, entry, openStone, closeSheet } from "./harness.mjs";
const clock = new Date(2026, 10, 11, 18).getTime();
const push = (res, x = {}) => ({ id: "k1", name: "Push-up", unit: "", res, ...x });
const history = [
  entry("2026-10-20", "A", [push([8, 8])]),
  entry("2026-10-28", "B", [push([9, 9])]),
  entry("2026-11-03", null, [{ id: "fw_goblet_squat", name: "Goblet squat", unit: "", res: [10, 10], kg: [16, 16] }], { plan: { id: "p", name: "Gym day", grp: "Gym", wd: 2 } }),
  entry("2026-11-07", "C", [push([10, 11])], { prs: ["k1"] }),
  entry("2026-11-11", "A", [push([12, 12], { note: "felt strong" })], { manual: true }),
];
const openHist = async p => { await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="history"]'); await p.waitForTimeout(600); };
{
  const h = await start({ clock, seed: { history, kcal: { sex: "m", weight: 80 }, profile: { skips: { "2026-11-05": { r: "sick", note: "flu" } } } } });
  const p = h.page;
  await openHist(p);
    T.eq(await p.locator('[data-cal-train="1"]').count(), 3, "three workout days filled in the calendar");
  T.ok((await p.locator("[data-cal-month-sum]").getAttribute("aria-label")).startsWith("3 workouts"), "month line counts the month");
  T.eq(await p.locator("[data-cal-cell]:disabled").count(), 19, "future days can't be picked");
  // a workout day → its row opens
  await p.click('[data-cal-day="2026-11-03"]'); await p.waitForTimeout(500);
  const row = p.locator('[data-workout-row][data-date="2026-11-03"]');
  T.eq(await row.count(), 1, "tapping a workout day opens that workout");
  T.ok((await row.innerText()).includes("16 kg × 10") && (await p.locator(".sheetBox").innerText()).includes("Gym day · Gym"), "plan name and weights in it");
  await closeSheet(p);
  T.eq(await p.locator('[data-cal-day="2026-11-03"]').getAttribute("aria-pressed"), "true", "the day is marked as picked");
  // a skipped day → reason; an empty day → add with that date
  await p.click('[data-cal-skip="2026-11-05"]'); await p.waitForTimeout(300);
  T.ok((await p.locator("[data-day-empty]").innerText()).includes("flu"), "a skipped day shows its reason");
  await p.click('[data-cal-day="2026-11-06"]'); await p.waitForTimeout(300);
  T.ok((await p.locator("[data-day-empty]").innerText()).includes("No workout"), "an empty day says so");
  await shot(p, "hist110_empty");
  await p.click("[data-day-add]"); await p.waitForTimeout(400);
  const boxes = p.locator("[data-edit-val]");
  await boxes.nth(0).fill("7");
  await p.click("[data-edit-save]"); await p.waitForTimeout(500);
  const hs = await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).history);
  T.ok(hs.some(e => e.date === "2026-11-06" && e.manual), "the added workout got the picked day's date");
  await closeSheet(p);
  T.eq(await p.locator('[data-cal-day="2026-11-06"]').getAttribute("data-cal-train"), "1", "and in the calendar");
  // previous month
  await p.click('[data-cal-nav="-1"]'); await p.waitForTimeout(400);
  T.eq(await p.locator('[data-cal-train="1"]').count(), 2, "October has October's workouts");
  T.ok((await p.locator("[data-cal-title]").innerText()).includes("October 2026"), "month title");
  await p.click('[data-cal-nav="-1"]'); await p.waitForTimeout(300);
  await p.click('[data-cal-nav="1"]'); await p.click('[data-cal-nav="1"]'); await p.waitForTimeout(300);
  T.ok(await p.locator('[data-cal-nav="1"]').isDisabled(), "no months in the future");
  // delete from the workout's sheet
  await p.click('[data-cal-day="2026-11-06"]'); await p.waitForTimeout(500);
  await p.locator('[data-workout-row][data-date="2026-11-06"] [data-hist-delete]').click();
  await p.click("[data-del-workout-yes]"); await p.waitForTimeout(500);
  T.eq(await p.locator('[data-cal-train="1"]').count(), 3, "deleted through the confirmation box");
  // legend behind the "?"
  await p.locator("[data-month-cal] .exq").first().click(); await p.waitForTimeout(300);
  T.ok((await p.locator("[data-cal-legend]").innerText()).includes("Calories: target hit"), "the legend is behind the ?");
  await p.keyboard.press("Escape"); await p.waitForTimeout(400); // 1.11.0: ⓘ is a pop-up next to it now (InfoPop), not a sheet
  // Level page
  await openStone(p, 0); T.ok((await p.locator("[data-workout-row]").innerText()).includes("felt strong"), "a workout shows its note"); await closeSheet(p);
  await p.click('[data-hist-tab="2"]'); await p.waitForTimeout(700);
  T.ok(await p.locator("[data-trail-lvl]").isVisible() && await p.locator("[data-pc-chart], [data-stat-grid]").count() === 0, "Level: only the mountain and the level, the numbers are in Statistics (2.0.0)");
  await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click("[data-menu-me]"); await p.waitForTimeout(700); await p.click('[data-pf-tab="3"]'); await p.waitForTimeout(1200); await p.locator("[data-pc-chart]").scrollIntoViewIfNeeded();
  T.eq(await p.locator("[data-pc-chart]").getAttribute("data-pc-chart"), "k1", "the most used exercise first");
  T.ok((await p.locator("[data-pc-val]").innerText()).includes("12"), "the newest point is picked");
  T.ok((await p.locator("[data-pc-delta]").innerText()).includes("+4"), "change from the first to the last point");
  await p.click('[data-pc-ex="fw_goblet_squat"]'); await p.waitForTimeout(300);
  T.eq(await p.locator("[data-pc-chart]").getAttribute("data-pc-chart"), "fw_goblet_squat", "another exercise");
  await shot(p, "hist110_progress");
  T.eq(h.errors, [], "no page errors");
  await h.close();
}
// guide chapter 5: trail200_test (part guide)
T.done();
