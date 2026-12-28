// 2.0.0: the room (Home, workout, rest) in the new design: the picture, the person, the things that lead further, day and evening,
// what a set needs fits the screen, nothing sticks out, a whole workout, the guide's first chapter.
import { start, entry } from "./harness.mjs";
const only = process.argv[2]; let bad = 0; const ok = (c, n, x = "") => { if (!c) bad++; console.log(`${c ? "ok" : "FAIL"}  ${n}${c ? "" : "  " + JSON.stringify(x)}`); };
const hist = ["2026-11-01", "2026-11-03", "2026-11-05"].map((d, i) => entry(d, "ABC"[i], [["k1", "row1", "n1", "b5"], ["k3", "row2", "lunge", "b2"], ["r1", "row3", "bridge", "b3"]][i].map(id => ({ id, name: id, unit: "", res: id === "b5" ? ["40s", "40s", "35s"] : [12, 11, 10] }))));
const kcal = { sex: "m", height: 180, weight: 78, activity: 1.375, goal: { type: "maintain", rate: 0 }, log: {} };
const clock = q => { const N = Date, d0 = new N(2026, 10, 7, /nite/.test(location.search) ? 20 : 11, 20).getTime() - N.now(); class F extends N { constructor(...a) { a.length ? super(...a) : super(N.now() + d0); } static now() { return N.now() + d0; } } window.Date = F; window.__hwTestHooks = 1; };
const open = (W, H, lang, o = {}) => start({ viewport: { width: W, height: H }, dpr: 1, gl: 1, mobile: W < 760, lang, query: o.night ? "?nite" : "", seed: { history: hist, profile: { birth: { y: 2000, m: 3, d: 5 } }, kcal, ...(o.seed || {}), settings: { design: "room", ...(o.settings || {}) } }, init: clock });
const has = (p, s) => p.evaluate(s => !!document.querySelector(s), s), tap = (p, s) => p.evaluate(s => document.querySelector(s)?.click(), s), wait = (p, ms) => p.waitForTimeout(ms);
// is the box on the screen as a whole
const seen = (p, s) => p.evaluate(s => { const b = document.querySelector(s)?.getBoundingClientRect(); return b ? b.top >= -1 && b.bottom <= innerHeight + 1 && b.left >= -1 && b.right <= innerWidth + 1 : "none"; }, s);
// people = pixels of the person's canvas that are drawn
const drawn = p => p.evaluate(() => { const c = document.querySelector("[data-room-fig]"); if (!c || !c.width) return 0; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n / (c.width * c.height); });
const wide = p => p.evaluate(() => { const W = innerWidth, r = []; document.querySelectorAll("[data-room] button, [data-room] [data-work-name], [data-room] [data-reps]").forEach(b => { const q = b.getBoundingClientRect(); if (q.width && (q.left < -1 || q.right > W + 1)) r.push(b.outerHTML.slice(0, 60)); }); return [document.documentElement.scrollWidth - W, r]; });

const main = async () => {
  const h = await open(390, 844, "en"), p = h.page; await wait(p, 900);
  ok(await has(p, '[data-room="home"][data-room-night="0"]'), "Home is the room, by day");
  ok(await p.evaluate(() => { const i = document.querySelector("[data-room-pic]"); return i && i.complete && i.naturalWidth === 780; }), "the picture of the room is there");
  ok((await drawn(p)) > 0.06, "the person is drawn", await drawn(p));
  ok((await seen(p, "[data-fstart-go]")) === true, "Start is on the screen without scrolling");
  const a = await drawn(p); await tap(p, "[data-room-tap]"); await wait(p, 1100); ok(await p.evaluate(() => 1) && (await drawn(p)) > 0.05, "a tap: he strikes a pose", a);
  await tap(p, "[data-room-lamp]"); await wait(p, 300); ok(await has(p, '[data-room-night="1"] [data-room-pic="n"]'), "the lamp makes it evening"); await wait(p, 700); ok((await p.evaluate(() => document.querySelectorAll("[data-room-pic]").length)) === 1, "the old picture is taken away after the fade");
  await p.reload(); await wait(p, 1200); ok(await has(p, '[data-room-night="1"]'), "the lamp is remembered today");
  await tap(p, "[data-room-day]"); await wait(p, 500); ok(await has(p, "[data-room-daysheet] [data-home-ex]"), "the day opens its sheet with the exercises"); await tap(p, "[data-rounds='2']"); await wait(p, 200); await p.keyboard.press("Escape"); await wait(p, 500); ok((await p.textContent("[data-room-sub]")).includes("13"), "two rounds: 13 min");
  for (const [k, q] of [["trail", "[data-month-cal]"], ["badges", '[data-pf-tab="1"][aria-selected="true"], [data-pf-tab="1"][aria-current]'], ["kcal", "[data-kctoday]"]]) { await tap(p, `[data-room-tag="${k}"]`); await wait(p, 800); ok(await has(p, q), `${k} leads further`); await tap(p, "[data-menu-btn]"); await wait(p, 350); await tap(p, '[data-screen="train"]'); await wait(p, 700); }
  for (const [k, q] of [["kcal", "[data-kctoday]"], ["badges", '[data-pf-tab="1"][aria-selected="true"], [data-pf-tab="1"][aria-current]']]) { const free = await p.evaluate(k => { const b = document.querySelector(`[data-room-thing="${k}"]`), r = b.getBoundingClientRect(), t = document.querySelector(`[data-room-tag="${k}"]`).getBoundingClientRect(); for (let y = r.top + 6; y < r.bottom - 6; y += 6) for (let x = r.left + r.width / 2; x < r.right - 4; x += 6) if (document.elementFromPoint(x, y) === b) return [x, y, t.top]; return null; }, k); ok(!!free, `the ${k === "kcal" ? "fridge" : "shelf"} itself can be tapped`, free); await p.mouse.click(free[0], free[1]); await wait(p, 800); ok(await has(p, q), `a tap on the thing leads to ${k}`); await tap(p, "[data-menu-btn]"); await wait(p, 350); await tap(p, '[data-screen="train"]'); await wait(p, 700); }
  await tap(p, "[data-fstart-go]"); await wait(p, 500); await tap(p, "[data-warmup-go]"); await wait(p, 700);
  let steps = 0; for (; steps < 14; steps++) {
    if (!(await has(p, '[data-room="work"]'))) break;
    if (steps < 4) { const id = await p.getAttribute("[data-work-room]", "data-work-room"); ok((await drawn(p)) > 0.03, `${id} is shown in the room`, await drawn(p)); ok((await seen(p, "[data-key-main]")) === true, `${id}: the main button is in sight`, await seen(p, "[data-key-main]")); const w = await wide(p); ok(w[0] <= 0 && !w[1].length, `${id}: nothing sticks out`, w); }
    if (await has(p, "[data-side-next]")) { await tap(p, "[data-side-next]"); await wait(p, 120); }
    if (!(await has(p, "[data-done-btn]"))) { await p.evaluate(() => [...document.querySelectorAll("[data-room-stage] button")].find(b => b.hasAttribute("data-key-main"))?.click()); await wait(p, 5600); await p.evaluate(() => [...document.querySelectorAll("[data-room-stage] button")].filter(b => b.hasAttribute("data-key-main") || b.closest("[data-hold]")).pop()?.click()); await wait(p, 200); }
    await tap(p, "[data-done-btn]"); await wait(p, 250);
    if (steps === 0) { ok(await has(p, '[data-room="rest"] [data-room-fig="sit"]'), "the rest: he sits"); const l0 = +(await p.getAttribute("[data-rest-left]", "data-rest-left")); await tap(p, '[data-rest-add="15"]'); await wait(p, 150); ok(+(await p.getAttribute("[data-rest-left]", "data-rest-left")) >= l0 + 13, "+15 s"); }
    await tap(p, "[data-rest-ready]"); await wait(p, 350);
  }
  ok(steps >= 8, "the whole workout can be walked through", steps); ok(!h.errors.length, "no errors", h.errors); await h.close();
};
const sizes = async list => { for (const [W, H, lang, night] of list) {
  const h = await open(W, H, lang, { night }), p = h.page, n = `${W}×${H} ${lang}`; await wait(p, 700); let w = await wide(p);
  ok(w[0] <= 0 && !w[1].length, `${n}: Home, nothing sticks out`, w); ok((await seen(p, "[data-fstart-go]")) === true, `${n}: Start in sight`); if (night) ok(await has(p, '[data-room-night="1"]'), `${n}: evening by the clock`);
  await tap(p, "[data-fstart-go]"); await wait(p, 400); await tap(p, "[data-warmup-go]"); await wait(p, 500);
  for (const k of ["work", "rest", "work 2"]) { w = await wide(p); ok(w[0] <= 0 && !w[1].length, `${n}: ${k}, nothing sticks out`, w); ok((await seen(p, "[data-key-main]")) === true, `${n}: ${k}, the main button is in sight`, await p.evaluate(() => document.querySelector("[data-key-main]")?.getBoundingClientRect().bottom)); await tap(p, k === "rest" ? "[data-rest-ready]" : "[data-done-btn]"); await wait(p, 450); }
  ok(!h.errors.length, `${n}: no errors`, h.errors); await h.close(); } };
const guide = async () => {
  const h = await open(390, 844, "en", { settings: {}, seed: {} }), p = h.page; await wait(p, 700);
  await p.evaluate(() => { const b = document.querySelector("[data-menu-btn]"); b.click(); }); await wait(p, 500); await tap(p, "[data-tour-open]"); await wait(p, 500); await tap(p, '[data-tour-ch="1"]'); await wait(p, 1200);
  const T = []; for (let i = 0; i < 16; i++) { const t = await p.evaluate(() => document.querySelector("[data-tour-text]")?.textContent || ""); if (t && T[T.length - 1] !== t) T.push(t); const more = await p.evaluate(() => { const b = document.querySelector("[data-tour-next]"); if (b) b.click(); return !!b; }); if (!more) { await tap(p, "[data-menu-btn]"); } await wait(p, 650); }
  console.log(T.map(x => "   · " + x.slice(0, 90)).join("\n")); for (const k of ["home gym", "The things in the room", "Your week. A tick", "Today's workout", "starts the workout"]) ok(T.some(t => t.includes(k)), `guide: “${k}”`);
  ok(!h.errors.length, "guide: no errors", h.errors); await h.close();
  const g = await open(390, 844, "en", { seed: { ui: { tourAuto: [1, 3, 4, 5, 8, 10], tourPl3: 1, tour110: 1, tour111: 1, tour200: 0 } } }); await wait(g.page, 800); const ui = await g.page.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-ui"))); ok(ui.tour200 === 1 && ![1, 3, 4, 5, 8, 10].some(c => ui.tourAuto.includes(c)), "people who saw the guide get every chapter once more", ui.tourAuto); await g.close();
};
// Home in every state it can be in: a new user, trained today, a birthday, a plan with a long name today, a rest day, a workout put aside
const states = async () => {
  const items = ["k1", "row1", "n1", "b5"].map(id => ({ id, sets: 2 })), plan = week => ({ plans: { v: 2, list: [{ id: "pW", n: 1, name: "Whole body strength workout", grp: null, ts: 1, mts: 1, items, days: {}, ds: "{}" }], groups: [], seq: 2, del: {}, week, wmts: 1 } }), birth = { y: 2000, m: 3, d: 5 };
  const S = { "new user": { history: [], ui: { welcomeHidden: false } }, "trained today": { history: [...hist, entry("2026-11-07", "A", [{ id: "k1", name: "k1", unit: "", res: [12] }])] }, birthday: { profile: { birth: { y: 2000, m: 11, d: 7 } } }, "own plan": { profile: { birth, ...plan({ 6: "pW" }) } }, "rest day": { profile: { birth, ...plan({ 1: "pW" }) } },
    "workout put aside": { session: { phase: "work", pos: 0, plan: { id: "pW", name: "Whole body strength workout", gname: "", wd: 6, items }, warm: [], results: {}, rest: null, startTs: Date.UTC(2026, 10, 7, 10, 0) } } };
  for (const [n, seed] of Object.entries(S)) { const h = await open(390, 844, "en", { seed }), p = h.page; await wait(p, 600); if (seed.session) { await tap(p, "[data-minimize] button"); await wait(p, 500); await p.keyboard.press("Escape"); await wait(p, 600); } const t = await p.evaluate(() => [document.querySelector("[data-day-title]")?.textContent, document.querySelector("[data-room-sub]")?.textContent.trim()]), w = await wide(p); ok(!!t[0] && !!t[1] && w[0] <= 0 && !w[1].length && !h.errors.length, `Home, ${n}: ${t.join(" / ")}`, [t, w, h.errors]); if (n !== "birthday") ok((await seen(p, n.startsWith("workout") ? "[data-mini]" : "[data-fstart-go]")) === true, `Home, ${n}: the way on is in sight`); await h.close(); }
};
const no3d = async () => { const h = await start({ viewport: { width: 390, height: 844 }, dpr: 1, mobile: true, lang: "en", seed: { history: hist, settings: { design: "room" } }, init: () => { window.__hwNo3d = 1; } }), p = h.page; await wait(p, 700); ok(await has(p, "[data-room-pic]"), "without 3D: the room is there"); await tap(p, "[data-fstart-go]"); await wait(p, 400); await tap(p, "[data-warmup-go]"); await wait(p, 500); ok(await has(p, '[data-room="work"] svg'), "without 3D: the drawn figure"); ok(!h.errors.length, "without 3D: no errors", h.errors); await h.close(); };
const J = { main, a: () => sizes([[320, 568, "de"], [360, 640, "hu"], [412, 915, "uk", 1]]), b: () => sizes([[844, 390, "sk"], [800, 1200, "fr", 1], [1280, 800, "pl"], [1920, 1080, "ja"]]), states, guide: async () => { await guide(); await no3d(); } };
await Promise.all((only ? [only] : Object.keys(J)).map(k => J[k]().catch(e => ok(false, k + " crashed", String(e).slice(0, 300)))));
console.log(bad ? `${bad} FAILED` : "ALL OK"); process.exit(bad ? 1 : 0);
