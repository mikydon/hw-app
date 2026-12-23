// 1.10.2 (Michael, Dec 21: "I tap the level, it takes me to the profile, but I don't know why"): the level / streak chip
// opens the profile's first page with that tile in view and glowing a moment (system white, not the theme colour).
import { start, T, shot, entry } from "./harness.mjs";
const it = (id, res) => ({ id, name: id, unit: "", res });
const h = await start({ lang: "sk", viewport: { width: 390, height: 700 }, seed: { history: [entry("2026-12-20", "A", [it("k1", [20, 18])])], profile: { name: "Michael" } } });
const p = h.page; await p.waitForTimeout(800);
const inView = sel => p.$eval(sel, e => { const r = e.getBoundingClientRect(); return r.top >= 60 && r.bottom <= innerHeight - 20; });
await p.click('[data-chip="level"]'); await p.waitForTimeout(700);
T.eq(await p.getAttribute("[data-pf-lv]", "data-jump"), "level", "the level chip: the Level tile is marked");
T.ok(await inView("[data-pf-lv]"), "and in view");
T.ok(await p.$eval("[data-pf-lv]", e => getComputedStyle(e).animationName === "pfJump"), "and glows");
await shot(p, "jump_level");
await p.waitForTimeout(1800);
T.eq(await p.getAttribute("[data-pf-lv]", "data-jump"), null, "the glow goes away by itself");
// from another profile page: back to the first one, the streak tile
await p.click('[data-pf-tab="3"]'); await p.waitForTimeout(700);
await p.click('[data-chip="streak"]'); await p.waitForTimeout(900);
T.eq(await p.getAttribute('[data-pf-tab="0"]', "aria-selected"), "true", "from Stats it goes back to the first page");
T.eq(await p.getAttribute("[data-pf-streak]", "data-jump"), "streak", "the streak chip: the Streak tile is marked");
T.ok(await inView("[data-pf-streak]"), "and in view");
await shot(p, "jump_streak");
await p.waitForTimeout(1500); // the glow of the last tap is over
await p.click("[data-menu-btn]"); await p.click('[data-screen="profile"]'); await p.waitForTimeout(700);
T.eq(await p.locator("[data-jump]").count(), 0, "opening the profile from the menu marks nothing");
T.eq(h.errors, [], "no page errors"); await h.close();
T.done();
