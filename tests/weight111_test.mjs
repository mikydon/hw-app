// 1.11.0: body weight over time (Calories → Details): logging, trend, pace, editing, deletion, two devices, Health
// Connect weights that must stay on the phone, the guide bubble.
import { start, T, shot } from "./harness.mjs";
import { weightSeries, addWeight, delWeight, mergeWlog, weightPace, weightTrend } from "../src/weight.js";
import { mergeKcal, kcalShared } from "../src/sync.js";
const at = (y, m, d, h = 8) => new Date(y, m - 1, d, h).getTime();
// ─── data ───
{
  let k = { sex: "m", height: 180, weight: 82, wTs: at(2026, 11, 1), wSrc: "me", log: {} };
  T.eq(weightSeries(k).map(p => [p.d, p.kg]), [["2026-11-01", 82]], "the weight typed before 1.11.0 is the first point");
  k = addWeight(k, 81.44, "2026-11-08", at(2026, 11, 8));
  T.eq([k.weight, weightSeries(k).length], [81.4, 2], "a new entry is the current weight, the old one stays");
  k = addWeight(k, 83, "2026-10-20", at(2026, 11, 9));
  T.eq([k.weight, weightSeries(k)[0].d], [81.4, "2026-10-20"], "an entry for a past day doesn't change the current weight");
  const del = delWeight(k, "2026-11-08", at(2026, 11, 10));
  T.eq([del.weight, weightSeries(del).map(p => p.d)], [82, ["2026-10-20", "2026-11-01"]], "deleting the newest goes back to the one before");
  const m = mergeKcal(k, del, 1, 2, {}, false), m2 = mergeKcal(del, k, 2, 1, {}, false);
  T.eq([m.weight, m2.weight, m.wlog["2026-11-08"][0]], [82, 82, 0], "two devices: deleted stays deleted, both ways");
  const a = addWeight(k, 81, "2026-11-12", at(2026, 11, 12)), b = addWeight(k, 80.8, "2026-11-13", at(2026, 11, 13)), ab = mergeKcal(a, b, 5, 1, {}, false);
  T.eq([ab.weight, weightSeries(ab).length], [80.8, 5], "two devices: entries of both are kept, the newest day is current");
  T.eq(mergeWlog({ "2026-11-01": [80, 5] }, { "2026-11-01": [81, 9] }), { "2026-11-01": [81, 9] }, "same day: the later entry wins");
  const hc = addWeight(k, 79.9, null, at(2026, 11, 14), true), sh = kcalShared(hc);
  T.ok(hc.weight === 79.9 && hc.wSrc === "hc" && !JSON.stringify(sh).includes("79.9") && !sh.wlogHc, "a Health Connect weight shows on the phone and never goes to the account");
  T.eq(weightSeries({ wlog: { "x": [80, 1], "2026-11-01": [9999, 1], "2026-11-02": "80" }, wlogHc: null }), [], "broken entries are ignored");
  const line = Array.from({ length: 29 }, (_, i) => ({ d: new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10), kg: 80 - i * 0.5 / 7 + (i % 2 ? 0.4 : -0.4) }));
  T.ok(Math.abs(weightPace(line, "2026-11-29") + 0.5) < 0.06, "pace: half a kilo a week is found in jumping numbers (" + weightPace(line, "2026-11-29") + ")");
  T.eq(weightPace(line.slice(0, 3), "2026-11-03"), null, "no pace from 3 days");
  const t = weightTrend(line).map(p => p.t); T.ok(Math.max(...t.slice(1).map((v, i) => Math.abs(v - t[i]))) < 0.15, "the trend line is smooth");
}
const clock = at(2026, 12, 20, 9);
const wlog = {}; for (let i = 0; i < 26; i++) { const d = new Date(2026, 11, 19 - i * 3); wlog[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`] = [Math.round((79.6 + i * 0.17 + [0.4, -0.3, 0.1, -0.5, 0.3][i % 5]) * 10) / 10, d.getTime()]; }
const kc = { sex: "m", height: 181, weight: 80, wTs: at(2026, 12, 19), wSrc: "me", activity: "light", goal: { type: "lose", rate: 0.5 }, log: {} };
const seed = { profile: { name: "M", birth: { y: 1998, m: 4, d: 2 } } };
const open = async p => { await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="calories"]'); await p.waitForTimeout(500); await p.click('[data-kc-tab="2"]'); await p.waitForTimeout(700); };
const kcal = p => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-kcal")));
await Promise.all([
  (async () => {
    const h = await start({ clock, seed: { ...seed, kcal: { ...kc, wlog: {} } } }), p = h.page; await open(p);
    T.ok(await p.locator("[data-weight-empty]").isVisible(), "one weight: a line says when the chart appears");
    await p.click("[data-weight-log]"); await p.waitForTimeout(400);
    T.eq(await p.inputValue("[data-weight-input]"), "80", "the sheet starts at the last weight");
    await p.click("[data-weight-minus]"); await p.click("[data-weight-minus]"); T.eq(await p.inputValue("[data-weight-input]"), "79.8", "− takes 0.1 kg");
    await p.fill("[data-weight-input]", "9"); await p.click("[data-weight-save]"); T.ok(await p.locator(".sheetBox [role=alert]").isVisible(), "a wrong number is refused");
    await p.fill("[data-weight-input]", "79,4"); await p.click("[data-weight-save]"); await p.waitForTimeout(500);
    const k = await kcal(p); T.eq([k.weight, k.wlog["2026-12-20"][0], k.wlog["2026-12-19"][0]], [79.4, 79.4, 80], "saved: today's entry, the old weight kept, the calorie target uses the new one");
    T.eq(await p.locator("[data-weight-chart]").count(), 1, "two weights: the chart is here");
    await p.click("[data-weight-log]"); await p.waitForTimeout(400); await p.click('[data-weight-del="2026-12-20"]'); await p.waitForTimeout(300);
    T.eq((await kcal(p)).weight, 80, "deleted: back to the weight before"); T.eq(await p.locator("[data-weight-del]").count(), 0, "the last one can't be deleted");
    T.eq(h.errors, [], "no page errors (log)"); await h.close();
  })(),
  (async () => {
    const h = await start({ clock, seed: { ...seed, kcal: { ...kc, wlog } } }), p = h.page; await open(p);
    T.ok(+(await p.locator("[data-weight-pace]").getAttribute("data-weight-pace")) < -0.2, "pace of the last 4 weeks next to the goal");
    const n = +(await p.locator("[data-weight-chart]").getAttribute("data-weight-chart")); await p.click('[data-weight-range="30"]'); await p.waitForTimeout(200);
    T.ok(+(await p.locator("[data-weight-chart]").getAttribute("data-weight-chart")) < n, "30 days shows fewer weigh-ins"); await p.click('[data-weight-range="90"]');
    await p.locator("[data-weight-chart]").click({ position: { x: 60, y: 60 } }); T.ok(await p.locator("[data-weight-tip]").isVisible(), "a tap on the chart shows the day"); await shot(p, "weight111");
    T.eq(h.errors, [], "no page errors (chart)"); await h.close();
  })(),
  ...[["hu", "black"], ["de", "light"], ["uk", "navy"], ["ja", "black"]].map(async ([lang, theme]) => {
    const h = await start({ clock, lang, viewport: { width: 340, height: 700 }, seed: { ...seed, settings: { theme }, kcal: { ...kc, wlog } } }), p = h.page; await open(p);
    T.eq(await p.evaluate(() => [...document.querySelectorAll("[data-weight] *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length), 0, `${lang}: nothing sticks out on a narrow phone`);
    await shot(p, "weight111_" + lang); await p.click("[data-weight-log]"); await p.waitForTimeout(500); if (lang === "de") await shot(p, "weight111_sheet"); T.eq(h.errors, [], `${lang}: no page errors`); await h.close();
  }),
  (async () => {
    const h = await start({ clock, seed: { ...seed, tour: true, kcal: { ...kc, wlog }, profile: { ...seed.profile, tourDone: [1] } } }), p = h.page;
    await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click("[data-tour-open]"); await p.waitForTimeout(400); await p.click('[data-tour-ch="6"]'); let saw = false;
    for (let i = 0; i < 12; i++) { await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }); await p.waitForTimeout(450); const t = await p.locator("[data-tour-bubble]").innerText();
      if (t.includes("Your weight over time")) { saw = true; await shot(p, "weight111_guide"); break; } const tab = t.includes("And now") ? 2 : /Tap /.test(t) && await p.locator("[data-tour-next]").count() === 0 ? 1 : -1; const lit = t.match(/Tap Calendar/) ? 1 : t.match(/now Details|Tap Details/) ? 2 : tab;
      if (lit > 0) await p.click(`[data-kc-tab="${lit}"]`, { force: true }); else await p.click("[data-tour-next]"); }
    T.ok(saw, "guide: a bubble for the weight"); T.eq(h.errors, [], "no page errors (guide)"); await h.close();
  })(),
]);
T.done();
