// 1.11.0 (Michael, Dec 25: "the bell has a lot more than what was on Home, so have it everywhere, not only on the main
// screen"): the bell is on every screen, and next to it the title is never cut off, in every language, on a 360 px and a
// 320 px phone, with a two-digit streak and level. BELL_LANGS=sk,de runs only those.
import { start, T, entry } from "./harness.mjs";
const LANGS = (process.env.BELL_LANGS || "en,sk,cs,pl,hu,uk,de,es,fr,it,pt,zh,ja,ko,id").split(",");
const SCR = ["plans", "calories", "history", "profile", "friends", "game", "shop", "settings", "train"];
const it = [{ id: "k1", name: "Push-up", unit: "", res: [12, 10] }], pad = n => String(n).padStart(2, "0");
const history = Array.from({ length: 30 }, (_, i) => { const d = new Date(2026, 10, 14 - 2 * (29 - i)); return entry(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, "ABC"[i % 3], it, { dur: 1100 }); });
async function one(lang) {
  const h = await start({ lang, clock: new Date(2026, 10, 16, 10, 0).getTime(), viewport: { width: 360, height: 760 }, seed: { history, profile: { name: "M" } } });
  const p = h.page, bad = []; await p.waitForSelector("[data-bell]");
  await p.evaluate(() => document.fonts.ready);
  for (const s of SCR) {
    await p.evaluate(() => document.querySelector("[data-menu-btn]").click());
    await p.waitForSelector(`:is([data-nav-box] [data-screen="${s}"], [data-menu-me][data-screen="${s}"])`);
    await p.evaluate(x => document.querySelector(`:is([data-nav-box] [data-screen="${x}"], [data-menu-me][data-screen="${x}"])`).click(), s);
    for (const w of [360, 320]) {
      await p.setViewportSize({ width: w, height: 760 }); await p.waitForTimeout(160); /* a busy computer needs longer for the second pass of the fitting */ await p.waitForFunction(() => { const t = document.querySelector("[data-topbar] .titleIn"); return t.scrollWidth <= t.clientWidth + 1; }, null, { timeout: 2000 }).catch(() => {});
      const r = await p.evaluate(() => { const b = document.querySelector("[data-topbar] [data-bell]"), t = document.querySelector("[data-topbar] .titleIn"), m = document.querySelector("[data-menu-btn]").getBoundingClientRect(); return { bell: !!b, cut: t.scrollWidth > t.clientWidth + 1, w: [t.scrollWidth, t.clientWidth], right: m.right, page: document.documentElement.scrollWidth, title: t.textContent }; });
      if (!r.bell) bad.push(`${s}@${w}: no bell`);
      if (r.cut) bad.push(`${s}@${w}: "${r.title}" cut ${r.w}`);
      if (r.right > w || r.page > w) bad.push(`${s}@${w}: bar too wide`);
    }
  }
  T.eq(bad, [], `${lang}: the bell on all ${SCR.length} screens, titles whole, 360 and 320 px`);
  T.eq(h.errors, [], `${lang}: no page errors`);
  await h.close();
}
for (let i = 0; i < LANGS.length; i += 3) await Promise.all(LANGS.slice(i, i + 3).map(one));
T.done();
