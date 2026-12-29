// 1.11.0 (Michael, Dec 21, 2026: "the day showed in weird brackets, like code, I think when I finish a workout"): after a
// workout from an own plan (no day A/B/C) the Home done card said "Day {day} is saved" and the next day's status line
// "You trained day {day} yesterday". Workouts without a day now get their own lines with the workout's name.
import { start, T, entry } from "./harness.mjs";
const LANGS = ["en", "sk", "cs", "pl", "hu", "uk", "de", "es", "fr", "it", "pt", "zh", "ja", "ko", "id"];
const plan = { id: "pA", name: "Push day", grp: null, wd: 1 };
const today = new Date(2026, 11, 21, 18, 0).getTime();
for (const lang of LANGS) {
  for (const [when, date] of [["today", "2026-12-21"], ["yesterday", "2026-12-20"]]) {
    const hist = [entry("2026-12-18", "A", [{ id: "k1", name: "k1", unit: "", res: [10, 9] }]), entry(date, null, [{ id: "k1", name: "k1", unit: "", res: [8, 8] }], { day: null, plan })];
    const h = await start({ lang, clock: today, seed: { history: hist, profile: { name: "M" } } });
    const p = h.page; await p.waitForTimeout(1100);
    if (when === "today") { await p.click("[data-bell]"); await p.waitForTimeout(600); } // 1.11.0: the done card waits behind the bell
    const txt = await p.evaluate(() => document.body.innerText);
    const code = (txt.match(/[^\n]*\{[a-z]+\}[^\n]*/g) || []);
    T.eq(code, [], `${lang}, plan workout ${when}: no {placeholder} left on Home or in the bell sheet`);
    // 2.0.0: Home has no line about yesterday any more, only the done card behind the bell names the workout
    if (when === "today") T.ok(txt.includes("Push day"), `${lang}, plan workout ${when}: the bell names the workout`);
    if (when === "today") T.ok(await p.locator("[data-done-card]").count() === 1, `${lang}: the done card is there`);
    T.eq(h.errors, [], `${lang} ${when}: no page errors`);
    await h.close();
  }
}
T.done();
