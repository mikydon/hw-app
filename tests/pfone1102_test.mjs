// 1.10.2 (Michael, Dec 21, 23:04–23:11): one pencil, one editor: the name is typed right in the live preview, the
// photo in the preview picks a new one, looks under it, who sees as three icons with ⓘ, one Save for everything.
// ⓘ (everywhere): the ⓘ glows while its explanation pops up next to it; a tap elsewhere closes it.
import { start, T, shot, entry } from "./harness.mjs";
const it = (id, res) => ({ id, name: id, unit: "", res });
const buys = ["f_neon", "n_fire"].map((w, i) => ({ i: "lk" + i, w, p: 0, ts: 1 + i }));
const h = await start({ lang: "sk", viewport: { width: 360, height: 760 }, cloud: { friends: [] }, seed: { history: [entry("2026-12-20", "A", [it("k1", [20, 18])])], profile: { name: "Michael", shop: { buys } } } });
const p = h.page;
const prof = () => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-profile")));
await p.click("[data-menu-btn]"); await p.click('[data-screen="profile"]'); await p.waitForTimeout(900);
T.eq(await p.locator("[data-pf-hero] [data-pf-looks]").count(), 0, "the hero has only the pencil (no ✨ button)");
await p.click("[data-pf-edit]"); await p.waitForTimeout(700);
T.ok(await p.locator("[data-looks-preview] [data-name-input]").isVisible(), "the name field is inside the live preview");
T.ok(await p.locator("[data-looks-preview] [data-pf-photo]").isVisible(), "the photo in the preview picks a new one");
await p.fill("[data-name-input]", "Miky"); await p.waitForTimeout(200);
await p.click('[data-look-own="f_neon"]');
await p.click('[data-look-kind="name"]'); await p.click('[data-look-own="n_fire"]'); await p.waitForTimeout(200);
T.eq(await p.locator("[data-pv-who] [data-vis]").count(), 3, "who sees: three choices");
T.ok(await p.$$eval("[data-pv-who] [data-vis]", b => b.every(x => x.querySelector("svg") && !x.textContent.trim() && x.getAttribute("aria-label"))), "as icons with a name for screen readers");
await p.click('[data-vis="all"]'); await p.waitForTimeout(200);
T.ok(/Všetci/.test(await p.textContent("[data-pv-vis-desc]")), "the chosen one is named next to the icons");
await p.click('[data-info="pvWho"]'); await p.waitForTimeout(400);
T.eq(await p.getAttribute('[data-info="pvWho"]', "data-info-on"), "1", "the tapped ⓘ glows");
T.ok(await p.locator("[data-info-pop]").isVisible(), "its explanation pops up");
const near = await p.evaluate(() => { const a = document.querySelector('[data-info="pvWho"]').getBoundingClientRect(), b = document.querySelector("[data-info-pop]").getBoundingClientRect(); return Math.min(Math.abs(b.top - a.bottom), Math.abs(a.top - b.bottom)) < 20 && b.left >= 0 && b.right <= innerWidth; });
T.ok(near, "right next to the ⓘ and on screen");
T.ok(/Všetci|každý|ktokoľvek|všetci/i.test(await p.textContent("[data-info-pop]")) || (await p.textContent("[data-info-pop]")).length > 30, "with the explanation text");
await shot(p, "pfone_info");
await p.mouse.click(20, 200); await p.waitForTimeout(400);
T.eq(await p.locator("[data-info-pop]").count(), 0, "a tap elsewhere closes it");
T.eq(await p.getAttribute('[data-info="pvWho"]', "data-info-on"), null, "and the ⓘ stops glowing");
T.eq(await p.locator("[data-pf-edit-sheet]").count(), 1, "the editor stays open");
await p.click("[data-pf-save]"); await p.waitForTimeout(800);
const pr = await prof();
T.ok(pr.name === "Miky" && pr.look && pr.look.frame === "f_neon" && pr.look.name === "n_fire", "one Save keeps the name and the looks");
T.eq(await p.locator("[data-pf-edit-sheet]").count(), 0, "and closes the editor");
T.eq(h.errors, [], "no page errors"); await h.close();
T.done();
