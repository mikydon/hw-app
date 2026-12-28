// 2.0.0: the page switches are tabs under the top bar (before: icons floating at the bottom). On every screen that has them, in
// long languages and on small phones: every name is whole, a finger fits (44 px), the open one is lit, nothing lies under them.
import { start, T, shot, entry } from "./harness.mjs";
const hist = [entry("2026-11-02", "A", [{ id: "k1", name: "k1", unit: "", res: [20, 18] }])], N = { history: 3, profile: 4, plans: 3, calories: 3, shop: 3 };
await Promise.all([["en", 360], ["de", 320], ["uk", 360], ["hu", 320]].map(async ([lang, width]) => {
  const h = await start({ lang, viewport: { width, height: 700 }, clock: new Date(2026, 10, 4, 18).getTime(), seed: { history: hist, profile: { name: "Michael", birth: { y: 1995, m: 5, d: 5 } }, kcal: { sex: "m", weight: 80, height: 180, activity: "light", goal: { type: "maintain", rate: 0 }, log: {} } } }), p = h.page;
  for (const s of Object.keys(N)) {
    await p.click("[data-menu-btn]"); await p.click(`:is([data-nav-box] [data-screen="${s}"], [data-menu-me][data-screen="${s}"])`); await p.waitForTimeout(700);
    const L = p.locator("[data-ftabs] [role=tab], [data-hist-tab]"), n = await L.count(); T.eq(n, N[s], `${lang} ${s}: ${N[s]} tabs`);
    for (let i = 0; i < n; i++) {
      await L.nth(i).click(); await p.waitForTimeout(550);
      const r = await p.evaluate(i => { const b = [...document.querySelectorAll("[data-ftabs] [role=tab], [data-hist-tab]")], q = b.map(e => e.getBoundingClientRect()), last = q[q.length - 1]; return { cut: b.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent), low: q.filter(x => x.height < 44).length, out: q[0].left < 0 || last.right > innerWidth, on: b.findIndex(e => e.getAttribute("aria-selected") === "true") === i, top: scrollY }; }, i);
      T.ok(!r.cut.length && !r.low && !r.out && r.on && r.top === 0, `${lang} ${width} ${s} ${i}: whole names, 44 px, lit, from the top ${JSON.stringify(r)}`);
    }
  }
  await shot(p, "ftabs_" + lang);
  await p.click("[data-menu-btn]"); await p.click('[data-nav-box] [data-screen="settings"]'); await p.waitForTimeout(500); T.eq(await p.locator("[data-ftabs]").count(), 0, lang + ": Settings has no tabs");
  T.eq(h.errors, [], lang + ": no page errors"); await h.close();
}));
T.done();
