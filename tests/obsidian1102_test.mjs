// 1.10.2 (Michael, Dec 21: "the Obsidian cards lag the game"): measured with Chrome's trace (3 s idle at the table):
// Obsidian 1.69 s of drawing → 0.45 s, classic cards 0.88 s → 0.04 s. Causes: the card shine was mix-blend-mode
// soft-light (re-blended with the moving background every frame), the table's ambient light drifted forever (the
// whole screen redrawn every frame), the hint glow animated box-shadow. This test keeps them out.
import { start, T, entry } from "./harness.mjs";
const it = [{ id: "k1", name: "Push-up", unit: "", res: [20, 18] }];
const buys = ["c_obsidian"].map((w, i) => ({ i: "cd" + i, w, p: 0, ts: 1 + i }));
const h = await start({ viewport: { width: 380, height: 820 }, seed: { history: [entry("2026-11-02", "A", it)], profile: { name: "Michael", shop: { buys }, look: { card: "c_obsidian" } } } });
const p = h.page;
await p.click("[data-menu-btn]"); await p.waitForTimeout(350); await p.click(`[data-nav-box] [data-screen="game"]`); await p.waitForTimeout(800);
await p.evaluate(() => { const b = document.querySelector('[data-gm-mode="run"]'); if (b) b.click(); }); await p.waitForTimeout(600);
const goBtn = p.locator("[data-gm-go]"); if (await goBtn.count()) await goBtn.first().click();
await p.waitForSelector("[data-card]", { timeout: 8000 }); await p.waitForTimeout(1200);
T.ok(await p.locator("[data-card] .cdShine").count() > 0, "Obsidian cards still have their shine");
T.ok(await p.$$eval("[data-card] .cdShine", e => e.every(x => getComputedStyle(x).mixBlendMode === "normal")), "no blend mode on the shine");
T.ok(await p.$$eval(".gmAmb", e => e.every(x => getComputedStyle(x).animationName === "none")), "the table's ambient light does not drift");
const run = await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running").map(a => a.animationName));
T.ok(!run.includes("gmAmb"), "no endless full-screen animation: " + [...new Set(run)].join(","));
const kf = await p.evaluate(() => { for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.name === "gmGlowCard") return r.cssText; } catch (_) {} } return ""; });
T.ok(kf && !/box-shadow/.test(kf), "the hint glow animates opacity, not box-shadow");
const sh = await p.evaluate(() => { for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.name === "cdShine") return r.cssText; } catch (_) {} } return ""; });
T.ok(/28%/.test(sh), "the shine sweeps once and rests");
T.eq(h.errors, [], "no page errors"); await h.close();
T.done();
