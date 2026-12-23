// 1.11.0 (Michael, Dec 21, 2026: "the tips and the motivational lines on top make the UI jump; keep them only during or
// after the workout, and add more"): Home shows neither the helper hint nor the daily line any more; the rest screen
// draws its line from the motivation lines + the old daily quotes, its tip from the (now 14) facts.
import { start, T, entry } from "./harness.mjs";
import en from "../src/i18n/en.js";
const hist = [entry("2026-12-14", "A", [{ id: "k1", name: "k1", unit: "", res: [10, 9] }]), entry("2026-12-16", "B", [{ id: "r1", name: "r1", unit: "", res: [8, 8] }])];
for (const d of [20, 21]) {
  const h = await start({ clock: new Date(2026, 11, d, 10, 0).getTime(), seed: { history: hist, profile: { name: "M" } } });
  const p = h.page; await p.waitForTimeout(1200);
  T.eq(await p.locator("[data-daily], [data-topbar] ~ * [data-hint]").count(), 0, `Dec ${d}: no daily line, no helper hint on Home`);
  const txt = await p.evaluate(() => document.body.innerText);
  T.ok(![...en.quotes, ...en.restDay].some(q => txt.includes(q)), `Dec ${d}: none of the daily quotes on Home`);
  if (d === 21) {
    await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]");
    await p.locator("[data-reps]").first().click(); await p.locator("[data-reps-input]").first().fill("8"); await p.locator("[data-reps-input]").first().press("Enter");
    await p.click("[data-done-btn]"); await p.waitForTimeout(500);
    const rest = await p.evaluate(() => document.body.innerText);
    T.ok([...en.moti, ...en.quotes].some(q => rest.includes(q.replace(/ 💪$/, ""))), "rest screen: a motivation line (moti + quotes)");
    T.ok(en.facts.some(f => rest.includes(f)), "rest screen: a fact");
  }
  T.eq(h.errors, [], `Dec ${d}: no page errors`);
  await h.close();
}
T.eq([en.facts.length, en.moti.length, en.cheers.length, en.finish.length], [14, 12, 13, 11], "more lines: 14 facts, 12 motivation, 13 cheers, 11 after the workout");
T.done();
