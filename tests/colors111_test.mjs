// 1.11.0 (Michael, Dec 23: "system things in one colour, other things in another"): what only runs the app stays grey
// whatever the main colour is; blue is for XP and rest, never for a button.
import { start, T, entry } from "./harness.mjs";
const hist = [entry("2026-12-19", "A", [{ id: "k1", name: "k1", unit: "", res: [12, 11] }])];
await Promise.all(["yellow", "pink", "cyan"].map(async accent => {
  const h = await start({ init: () => { window.__hwTestHooks = 1; }, seed: { history: hist, settings: { accent } } }), p = h.page, col = sel => p.locator(sel).first().evaluate(e => getComputedStyle(e).color), bad = [];
  const grey = async (sel, what) => { const m = (await col(sel)).match(/\d+/g).map(Number); if (m.slice(0, 3).join() === "251,243,226") return; /* the room's cream */ if (Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) > 22) bad.push(`${what} ${m}`); };
  const blue = () => p.evaluate(() => [...document.querySelectorAll("button")].filter(b => b.offsetParent && b.innerText.trim() && getComputedStyle(b).color === "rgb(124, 196, 255)" && !b.matches("[data-chip]")).map(b => b.innerText.trim().slice(0, 30)));
  const seen = []; seen.push(...await blue());
  await p.evaluate(() => window.__hwHowTo("k1")); await p.waitForTimeout(500); await grey("[data-fig-toggle]", "show positions"); seen.push(...await blue()); await p.evaluate(() => window.__hwHowTo(null)); await p.waitForTimeout(400);
  for (const s of ["calories", "history", "profile", "settings"]) { await p.click("[data-menu-btn]"); await p.click(`[data-screen="${s}"]`); await p.waitForTimeout(500); seen.push(...await blue()); }
  await grey("[data-row-ico] svg", "settings icon"); await grey("[data-row-ico] ~ * ", "settings row");
  await p.click("[data-menu-btn]"); await p.click('[data-screen="train"]'); await p.waitForTimeout(400); await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]"); await p.waitForTimeout(400); await grey("[data-work-swap]", "swap"); seen.push(...await blue());
  T.eq(bad, [], `${accent}: system things are grey`); T.eq([...new Set(seen)], [], `${accent}: no blue buttons`); T.eq(h.errors, [], accent + ": no page errors"); await h.close();
}));
T.done();
