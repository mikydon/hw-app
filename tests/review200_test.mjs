// 2.0.0, what Michael asked for when he went through the app part by part (Dec 28, 2026). Parts: lamp, menu, cards, signs, rest, sale, walls.
import { start, entry } from "./harness.mjs";
const only = process.argv[2]; let bad = 0; const ok = (c, n, x = "") => { if (!c) bad++; console.log(`${c ? "ok" : "FAIL"}  ${n}${c ? "" : "  " + JSON.stringify(x)}`); };
const clock = () => { const q = location.search, N = Date, d0 = new N(2026, 10, 7, /nite/.test(q) ? 20 : 14, 20).getTime() - N.now(); class F extends N { constructor(...a) { a.length ? super(...a) : super(N.now() + d0); } static now() { return N.now() + d0; } } window.Date = F; };
const day = i => new Date(Date.UTC(2026, 10, 7 - i)).toISOString().slice(0, 10), H = n => Array.from({ length: n }, (_, k) => entry(day((n - k) * 2), "ABC"[k % 3], [["k1", 20], ["row1", 18], ["n1", 25]].map(([id, r]) => ({ id, name: id, unit: "", res: [r, r - 1, r - 2] }))));
const tap = (p, s) => p.evaluate(s => { const b = document.querySelector(s); b?.click(); return !!b; }, s), wait = (p, ms) => p.waitForTimeout(ms), has = (p, s) => p.evaluate(s => !!document.querySelector(s), s), LS = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem("domaci-trening-v1" + k) || "null"), k);
const open = async (o = {}) => { const h = await start({ viewport: { width: o.w || 390, height: o.h || 844 }, dpr: 1, gl: 1, mobile: (o.w || 390) < 900, lang: o.lang || "en", query: "?" + (o.q || "day"), init: o.init || clock, seed: { history: H(12), profile: { name: "Michael", ...(o.profile || {}) }, settings: o.settings || {}, ui: { tour111: 1, tour200: 1, tourOff: true, whatsNew: 1 }, ...(o.seed || {}) } }); await wait(h.page, 900); return h; };
const go = async (p, s) => { if (!(await has(p, "[data-side-nav]"))) { await tap(p, "[data-menu-btn]"); await wait(p, 500); } await tap(p, `:is([data-nav-box] [data-screen="${s}"], [data-menu-me][data-screen="${s}"])`); await wait(p, 1100); };

const P = {
  // the lamp is a secret: the first tap gives a badge, only once; nothing in the guide says that it can be tapped
  lamp: async () => {
    const h = await open({ init: () => { window.__hwNoReveal = 0; } }), p = h.page; await p.evaluate(() => { window.__hwNoReveal = 0; });
    const n0 = await p.evaluate(() => document.querySelector("[data-room-lamp]").dataset.roomLamp); await tap(p, "[data-room-lamp]"); await wait(p, 300);
    ok(await p.evaluate(n => document.querySelector("[data-room-lamp]").dataset.roomLamp !== n, n0), "the lamp switches the room"); ok(!(await has(p, "[data-reveal]")), "first the room changes"); await wait(p, 1200); ok(await has(p, "[data-reveal]"), "then the card of the badge comes");
    await tap(p, "[data-reveal]"); await wait(p, 900); ok(await p.evaluate(() => document.querySelector("[data-reveal]").textContent.includes("Sun switch")), "it is Sun switch", await p.evaluate(() => document.querySelector("[data-reveal]")?.textContent)); await tap(p, "[data-reveal]"); await wait(p, 700); if (await has(p, "[data-reveal]")) { await tap(p, "[data-reveal] [data-reveal-next], [data-reveal]"); await wait(p, 700); }
    ok(!(await has(p, "[data-reveal]")), "and goes away"); const pr = await LS(p, "-profile"); ok(pr.lamp > 0 && pr.claim2 && pr.claim2.a.lamp === 5, "saved as found and opened", [pr.lamp, pr.claim2]);
    await tap(p, "[data-room-lamp]"); await wait(p, 1500); ok(!(await has(p, "[data-reveal]")), "only once"); ok(!h.errors.length, "lamp: no errors", h.errors); await h.close();
    const S = await import("../src/sync.js"); ok(S.mergeProfile({ name: "a", lamp: 5 }, { name: "a" }, 1, 2).lamp === 5 && S.mergeProfile({ name: "a" }, { name: "a", lamp: 7 }, 2, 1).lamp === 7, "it stays when two devices join");
    const fs = await import("fs"), W = { en: /\blamp\b/i, sk: /lamp/i, cs: /lamp/i, de: /lampe/i, es: /lámpara/i, fr: /lampe/i, pl: /lamp/i, it: /lampada/i, pt: /luminária/i }; for (const l of Object.keys(W)) { const m = fs.readFileSync(new URL(`../src/i18n/${l}.js`, import.meta.url), "utf8").split("\n").filter(x => /^\s+(tour|hint_|welcome|ob)\w*:/.test(x) && W[l].test(x)); ok(!m.length, `${l}: the guide and the tips say nothing about the lamp`, m); }
  },
  // the menu has no board for Profile; the plate with the name opens it and carries what waits there
  menu: async () => {
    for (const [w, hh] of [[390, 844], [1280, 800]]) { const h = await open({ w, h: hh }), p = h.page; if (w < 900) { await tap(p, "[data-menu-btn]"); await wait(p, 600); }
      const r = await p.evaluate(() => ({ rows: [...document.querySelectorAll("[data-nav-row]")].map(e => e.dataset.navRow), me: !!document.querySelector("[data-menu-me]") })); ok(r.me && !r.rows.includes("profile") && r.rows.length === 8, `${w}: eight boards, none for Profile`, r); await tap(p, "[data-menu-me]"); await wait(p, 1200); ok(await has(p, "[data-pf-hero]"), `${w}: the name opens the Profile`);
      if (w > 900) ok(await p.evaluate(() => document.querySelector("[data-menu-me]").getAttribute("aria-current") === "page"), "the plate is lit on the Profile"); ok(!h.errors.length, `${w}: no errors`, h.errors); await h.close(); }
    const h = await open({ settings: { menuOrder: ["profile", "calories", "train"] } }); ok(await h.page.evaluate(() => !!document.querySelector("[data-topbar]") && document.querySelector("[data-topbar]").innerText.includes("Calories")), "an older order with Profile first opens on the next one"); await h.close();
  },
  // cards of the Profile: one big on the table, arrows, all of them under the arrow down
  cards: async () => {
    const h = await open({ profile: { shop: { buys: [{ i: "a", w: "c_gold", p: 0, ts: 1 }, { i: "b", w: "c_neon", p: 0, ts: 2 }] }, look: { card: "c_neon" } } }), p = h.page; await go(p, "profile"); await wait(p, 700); const top = () => p.evaluate(() => document.querySelector("[data-pf-card-big]").dataset.pfCardBig);
    ok(await top() === "c_neon", "the one in use lies on top", await top()); const s = await p.evaluate(() => { const b = document.querySelector("[data-pf-card-big]").getBoundingClientRect(), a = [...document.querySelectorAll("[data-pf-card-go]")].map(x => x.getBoundingClientRect()); return { w: b.width, a: a.map(r => [r.width, r.height, r.left, r.right]) }; }); ok(s.w >= 200 && s.a.every(r => r[0] >= 48 && r[1] >= 48 && r[2] >= 0 && r[3] <= 390), "big, the arrows are big enough and on the screen", s);
    const seen = [await top()]; for (let i = 0; i < 16; i++) { await tap(p, '[data-pf-card-go="1"]'); await wait(p, 60); seen.push(await top()); } ok(new Set(seen).size === 17, "the arrow goes through all 17", seen); await tap(p, '[data-pf-card-go="1"]'); ok(await top() === "c_neon", "and around"); await tap(p, '[data-pf-card-go="-1"]'); ok(await top() === seen[16], "and back");
    ok(seen.slice(0, 3).join() === "c_neon,classic,c_gold", "the ones I have come first", seen.slice(0, 4)); ok(!(await has(p, "[data-pf-card]")), "the rest is put away"); await tap(p, "[data-pf-cards-all]"); await wait(p, 500); ok(await p.evaluate(() => document.querySelectorAll("[data-pf-card]").length) === 17, "the arrow down shows all of them"); await tap(p, '[data-pf-card="c_lava"]'); await wait(p, 700); ok(await top() === "c_lava", "a tap puts one on top");
    ok(await p.evaluate(() => document.querySelector("[data-pf-pager]").scrollTop) === 0, "the page itself did not move in its strip"); ok(!h.errors.length, "cards: no errors", h.errors); await h.close();
    const g = await open({ w: 320, h: 640, lang: "hu" }); await go(g.page, "profile"); ok(await g.page.evaluate(() => [...document.querySelectorAll("[data-pf-card-go]")].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })), "320 px: both arrows fit"); await g.close();
  },
  // signs: every ranked exercise, every joker and every hand has its own
  signs: async () => {
    const A = await import("../src/jokerart.js"), G = await import("../src/game/engine.js"), ids = Object.keys(G.JOKERS), pics = ids.map(A.jokerArt), hs = G.HANDS.map(A.handArt); ok(pics.every(Boolean) && new Set(pics).size === ids.length, `${ids.length} jokers, ${ids.length} pictures`, ids.filter(i => !A.jokerArt(i))); ok(hs.every(Boolean) && new Set(hs).size === 10, "10 drills, 10 pictures");
    ok(pics.every(x => !/NaN|undefined/.test(x)) && hs.every(x => !/NaN|undefined/.test(x)), "no broken shape");
    const h = await open(), p = h.page; await go(p, "profile"); await p.evaluate(() => [...document.querySelectorAll('[role="tab"]')][2].click()); await wait(p, 2500); const r = await p.evaluate(() => [...document.querySelectorAll("[data-ex-sign]")].map(e => [e.dataset.exSign, e.dataset.signOn, getComputedStyle(e).maskImage.length])); ok(r.length >= 3 && r.every(x => x[1] === "1" && x[2] > 500), "the weights show the exercise", r); ok(!h.errors.length, "signs: no errors", h.errors); await h.close();
  },
};
for (const k of Object.keys(P)) if (!only || only === k) await P[k]();
console.log(bad ? `${bad} FAILED` : "ALL OK"); process.exit(bad ? 1 : 0);
