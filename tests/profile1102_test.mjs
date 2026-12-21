// 1.10.2 (Michael, Dec 21, 2026: "the Profile tab lags terribly, it stutters, optimise it all"). Measured with a 170-workout
// history and a 4× slower CPU: opening took one 548 ms block, sitting on Profile kept the CPU ~49 % busy (endless shine /
// holo / sweep / pulse animations, also on hidden pages and below the screen, some on the main thread; a finished plate
// animation left a filter on 14 SVG paths), the worst scroll frames were 60–77 ms. Now: Badges, Ranks and Stats are built
// after the first page (idle, or at once when you go there), endless decoration pauses off the screen (data-off) and on
// hidden pages, the shine/holo slide with transform, the plates keep no filter. This test guards those parts.
import { start, T, entry } from "./harness.mjs";
const ids = ["k1", "r1", "s1", "c1"]; const hist = []; const d0 = new Date(2026, 0, 2);
for (let i = 0; i < 170; i++) { const d = new Date(d0.getTime() + i * 2 * 86400000); if (d > new Date(2026, 11, 20)) break; hist.push(entry(d.toISOString().slice(0, 10), "ABC"[i % 3], ids.map(id => ({ id, name: id, unit: "", res: [8 + (i % 5), 8, 7] })), { dur: 1100 + i })); }
const h = await start({ clock: new Date(2026, 11, 21, 17).getTime(), viewport: { width: 412, height: 915 }, mobile: true, seed: { history: hist, profile: { name: "Michael" } } });
const p = h.page; await p.waitForTimeout(1500);
await p.tap("[data-menu-btn]"); await p.waitForTimeout(700);
await p.tap('[data-nav-box] [data-screen="profile"]');
await p.waitForSelector('[data-pf-page="0"]');
const early = await p.evaluate(() => [1, 2, 3].map(i => document.querySelector(`[data-pf-page="${i}"]`).childElementCount));
T.ok(early[2] === 0, `right after opening Stats (the last page) is not built yet (${early})`);
await p.waitForTimeout(2500);
const late = await p.evaluate(() => [1, 2, 3].map(i => document.querySelector(`[data-pf-page="${i}"]`).childElementCount));
T.ok(late.every(n => n > 0), `the other pages follow by themselves (${late})`);
// endless decoration: paused below the screen and on hidden pages
const deco = await p.evaluate(() => document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).map(a => { const t = a.effect.target, r = t.getBoundingClientRect(), pg = t.closest(".swPage"); return { on: r.bottom > -120 && r.top < innerHeight + 120 && !(pg && pg.getAttribute("aria-hidden") === "true"), st: a.playState }; }));
T.ok(deco.filter(x => !x.on).every(x => x.st === "paused"), `endless animations off the screen or on hidden pages are paused (${deco.filter(x => !x.on).length})`);
T.eq(await p.evaluate(() => [...document.querySelectorAll("[data-fam]")].filter(e => getComputedStyle(e).filter !== "none").length), 0, "the body plates keep no filter after their animation");
// what still loops (on the screen) moves only with transform / opacity, which the GPU does without the main thread
const props = await p.evaluate(() => [...new Set(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k).filter(x => !["offset", "easing", "composite", "computedOffset"].includes(x)))))]);
T.ok(props.every(x => x === "transform" || x === "opacity"), `endless animations use only transform/opacity (${props})`);
// a looping card scrolled off the screen gets data-off and stops
const off = await p.evaluate(async () => { const el = document.querySelector(".cdShine, .foil"); if (!el) return "none"; el.scrollIntoView(); await new Promise(r => setTimeout(r, 400)); const on = !el.hasAttribute("data-off"); window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 600)); const r = el.getBoundingClientRect(); const away = r.top > innerHeight + 120; return { on, away, off: el.hasAttribute("data-off"), st: el.getAnimations({ subtree: true }).map(a => a.playState) }; });
if (off === "none") T.ok(true, "no looping card in this profile");
else { T.ok(off.on, "a looping card on the screen runs"); if (off.away) T.ok(off.off && off.st.every(x => x === "paused"), `scrolled off the screen it pauses (${off.st})`); }
// going straight to the last page builds it at once
await p.reload(); await p.waitForTimeout(1200);
await p.tap("[data-menu-btn]"); await p.waitForTimeout(600); await p.tap('[data-nav-box] [data-screen="profile"]'); await p.waitForTimeout(300);
await p.locator("[data-ftabs] [role=tab]").nth(3).tap(); await p.waitForTimeout(700);
T.ok(await p.evaluate(() => document.querySelector('[data-pf-page="3"]').childElementCount > 0), "a tab tap builds its page right away");
T.eq(h.errors, [], "no page errors");
await h.close();
T.done();
