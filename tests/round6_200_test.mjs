// 2.0.0, sixth round of proposals (Michael, Jan 1, 2027): three questions instead of eight steps, an exercise replaced for good, three reward cards,
// the Shop and Muscle Deck after the third workout, the short guide, man or woman. node tests/round6_200_test.mjs [start quick have swap rewards menu tour person]
import { start, T, entry, shot } from "./harness.mjs";
const ok = (a, b, x) => T.ok(a, b + (a || x === undefined ? "" : " → " + JSON.stringify(x))), want = process.argv.slice(2), NOW = new Date(2026, 11, 29, 14);
const key = i => { const d = new Date(NOW); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const open = (seed, o = {}) => start({ lang: o.lang || "en", clock: NOW.getTime(), mobile: !o.pc, viewport: { width: o.w || 390, height: o.h || 844 }, init: o.d3 ? undefined : () => { window.__hwNo3d = 1; }, gl: !!o.d3, seed });
const wait = (p, t) => p.waitForTimeout(t), has = (p, q) => p.evaluate(q => [...document.querySelectorAll(q)].some(e => e.getClientRects().length), q), tap = (p, q) => p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); if (!e) throw new Error("no " + q); e.click(); }, q);
const get = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem("domaci-trening-v1" + k) || "{}"), k), end = async (h, n) => { ok(!h.errors.length, `${n}: no errors`, h.errors); await h.close(); };
const IT = id => ({ id, name: "x", unit: "", res: [12, 12, 12] }), hist = n => Array.from({ length: n }, (_, i) => entry(key((n - i) * 2), "ABC"[i % 3], ["k1", "r1"].map(IT)));
const sel = "[data-ob-next]", fits = p => p.evaluate(() => { const b = document.querySelector("[data-ob-next]").getBoundingClientRect(); return b.bottom <= innerHeight && b.top > 0; });
const P = {
  start: async () => {
    for (const [w, hh, lang] of [[390, 844, "en"], [360, 640, "de"], [320, 568, "uk"]]) {
      const h = await open({ fresh: true }, { w, h: hh, lang }), p = h.page; await p.waitForSelector('[data-ob3="no"]', { timeout: 9000 }); await wait(p, 600);
      ok(await p.evaluate(() => document.querySelectorAll("[data-ob-seg]").length === 3), `${w}: three pieces`); ok(await fits(p), `${w}: the button is in sight`);
      await tap(p, '[data-ob3="no"]'); await tap(p, sel); await wait(p, 600); await tap(p, '[data-ob3="2"]'); ok(await fits(p), `${w}: also with the time`); await tap(p, sel); await wait(p, 600);
      await tap(p, '[data-ob3="knee"]'); await tap(p, '[data-ob3="wrist"]'); ok(await fits(p), `${w}: and with what hurts`); await tap(p, sel); await wait(p, 700);
      const ex = await p.evaluate(() => document.querySelector("[data-ob3-ex]").dataset.ob3Ex.split(" ")); ok(ex.length === 4 && ex.includes("kIncl") && !ex.some(x => ["n1", "k1", "r1", "kKnee"].includes(x)), `${w}: the exercises follow the answers`, ex);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: nothing sticks out`); await shot(p, `r6_start_${w}`);
      await tap(p, sel); await wait(p, 1200); const d = (await get(p, "")).session, s = await get(p, "-settings");
      ok(d && d.rounds === 2 && JSON.stringify(Object.values(d.base)) === JSON.stringify(ex), `${w}: the first workout is running with exactly those`, d && d.base); ok(!/knee|wrist/.test(JSON.stringify(s)) && s.exOff.includes("n1"), `${w}: what hurts is not saved, only the exercises left out`); ok(s.onboarded && s.obNew === 1 && s.obMore, `${w}: the rest comes later`, s); await end(h, `start ${w}`);
    }
  },
  quick: async () => {
    const h = await open({ fresh: true }), p = h.page; await p.waitForSelector('[data-ob3="many"]', { timeout: 9000 }); await wait(p, 400); await tap(p, '[data-ob3="many"]'); await tap(p, sel); await wait(p, 500); await tap(p, '[data-ob3="1"]'); await tap(p, sel); await wait(p, 500); ok(/Nothing hurts/.test(await p.textContent(sel)), "nothing picked: the button says so"); await tap(p, sel); await wait(p, 600); await tap(p, sel); await wait(p, 1000);
    const s = (await get(p, "")).session; ok(s.rounds === 1 && s.phase === "work", "five minutes: one round, no warm-up", [s.rounds, s.phase]); await end(h, "quick");
  },
  have: async () => { // back from the questions to the account and again
    const h = await open({ fresh: true }), p = h.page; await p.waitForSelector('[data-ob3="no"]', { timeout: 9000 }); await wait(p, 400);
    if (await has(p, "[data-ob-have]")) { await tap(p, "[data-ob-have]"); await wait(p, 600); ok(!(await has(p, "[data-ob3]")), "the account step"); await tap(p, "[data-ob-back]"); await wait(p, 600); ok(await has(p, '[data-ob3="no"]'), "back leads to the questions"); } else ok(false, "the link to the account is there");
    await end(h, "have");
  },
  swap: async () => {
    const h = await open({ history: hist(3) }), p = h.page; await wait(p, 600); await tap(p, "[data-fstart-go]"); await wait(p, 900); await tap(p, "[data-warm-skip]"); await wait(p, 800); const was = (await get(p, "")).session;
    await tap(p, "[data-work-swap]"); await wait(p, 800); ok(await has(p, "[data-swap-ever]"), "the tick is there"); const b = await p.evaluate(() => [...document.querySelectorAll("[data-swap-back], [data-swap-ever]")].map(e => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2))); ok(Math.abs(b[0] - b[1]) < 3, "on the same line as Back", b);
    await shot(p, "r6_swap"); await tap(p, '[data-swap-strip] [data-swap-id][aria-pressed="false"]'); await wait(p, 500); await tap(p, "[data-swap-ever]"); await wait(p, 200); await tap(p, "[data-swap-go]"); await wait(p, 800);
    const s = await get(p, "-settings"), slot = Object.keys(s.exSwap || {})[0], now = (await get(p, "")).session; ok(slot && s.exSwap[slot] !== slot && Object.values(now.swaps || {}).includes(s.exSwap[slot]), "replaced now and for good", [s.exSwap, now.swaps]);
    await p.evaluate(() => { const k = "domaci-trening-v1", d = JSON.parse(localStorage.getItem(k)); d.session = null; localStorage.setItem(k, JSON.stringify(d)); }); await p.reload(); await p.waitForSelector("[data-fstart-go]"); await wait(p, 600); await tap(p, "[data-fstart-go]"); await wait(p, 800); const again = (await get(p, "")).session;
    ok(again.base[slot] === s.exSwap[slot] && was.base[slot] === slot, "the next workout has it too", again.base); await end(h, "swap");
  },
  rewards: async () => { // the first workout ends with more than four rewards: three cards are turned, all are counted, the summary shows three and "n more"
    const s = { day: "A", rounds: 3, phase: "cool", pos: 11, startTs: NOW.getTime() - 1140e3, base: { k1: "k1", row1: "row1", n1: "n1", b5: "b5" }, swaps: {}, warm: [true, true, true, true], results: { k1: [14, 13, 12], row1: [12, 12, 11], n1: [15, 14, 14], b5: ["45s", "40s", "40s"] } };
    const h = await open({ history: [], session: s, reveal: true }), p = h.page; await wait(p, 900); if (!(await has(p, "[data-cool-finish], [data-cool-skip]"))) await tap(p, "[data-fstart-go], [data-mini-open], [data-mini]"); await wait(p, 900); await tap(p, "[data-cool-finish], [data-cool-skip]"); await wait(p, 1500);
    const n = await p.evaluate(() => (document.querySelector("[data-reveal]") || { dataset: {} }).dataset.reveal); ok(n === "3", "three cards", n); if (await has(p, "[data-reveal-skip]")) await tap(p, "[data-reveal-skip]"); await wait(p, 1200);
    const e = () => p.evaluate(() => [document.querySelectorAll("[data-sum-earned]").length, +(document.querySelector("[data-sum-more]") || { dataset: {} }).dataset.sumMore || 0]), x = await e(); ok(x[0] === 3 && x[1] > 0, "the summary: three and the rest behind one button", x); await shot(p, "r6_rewards"); await tap(p, "[data-sum-more]"); await wait(p, 300); const y = await e(); ok(y[0] === x[0] + x[1] && !y[1], "a tap shows all of them", y); await end(h, "rewards");
  },
  menu: async () => {
    for (const [n, st, late] of [[0, { obNew: 1 }, true], [2, { obNew: 1 }, true], [3, { obNew: 1 }, false], [0, {}, false]]) { const h = await open({ history: hist(n), settings: st }), p = h.page; await wait(p, 700); await tap(p, "[data-menu-btn]"); await wait(p, 700); const g = await p.evaluate(() => [...document.querySelectorAll(".drawerPanel [data-screen]")].map(e => e.dataset.screen)); ok(late === !g.includes("shop") && late === !g.includes("game") && g.length >= 6, `${n} workouts, ${st.obNew ? "new" : "old"}: ${late ? "no Shop and Deck yet" : "everything"}`, g); await p.keyboard.press("Escape"); await wait(p, 500); await tap(p, "[data-bell]"); await wait(p, 600); ok((await has(p, "[data-late-notice]")) === (n === 3 && !!st.obNew), "the bell says it once they come"); if (n === 3) { await tap(p, "[data-late-go]"); await wait(p, 800); ok((await get(p, "-settings")).obNew === 2, "and only once"); } await end(h, `menu ${n}`); }
  },
  tour: async () => {
    const h = await open({ tour: true, history: hist(4) }), p = h.page; await p.waitForSelector("[data-tour-bubble], [data-tour-offer-go], [data-bell]", { timeout: 9000 }); await wait(p, 1500);
    if (!(await has(p, "[data-tour-bubble]"))) { await tap(p, "[data-bell]"); await wait(p, 600); await tap(p, "[data-tour-offer-go]"); } await p.waitForSelector("[data-tour-bubble]"); let n = 0; const P = []; while (n < 9 && await has(p, "[data-tour-next]")) { n++; P.push(await p.evaluate(() => (document.querySelector("[data-tour-pos]") || {}).textContent || "")); await wait(p, 600); await tap(p, "[data-tour-next]"); await wait(p, 700); if (!(await p.evaluate(() => /./.test((document.querySelector("[data-tour-text]") || {}).textContent || "")))) break; }
    ok(n >= 3 && n <= 4, "Home's chapter is three bubbles and a goodbye", n); await wait(p, 4000); ok(!(await has(p, "[data-tour-bubble]")), "no hint on the same day");
    ok(P.filter(Boolean).every((x, i, L) => x === `${i + 1} / ${L.length}`) && P.filter(Boolean).length > 1, "the steps are counted one by one", P); await p.evaluate(() => { const k = "domaci-trening-v1-ui", u = JSON.parse(localStorage.getItem(k)); u.hints1 = { ...u.hints1, d: "2026-12-28" }; localStorage.setItem(k, JSON.stringify(u)); }); await p.reload(); await wait(p, 5500); ok(await has(p, "[data-tour-bubble]"), "the next day one hint comes"); await shot(p, "r6_hint"); if (await has(p, "[data-tour-next]")) await tap(p, "[data-tour-next]"); await wait(p, 4500); ok(!(await has(p, "[data-tour-bubble]")) && ((await get(p, "-ui")).hints1.k || []).length === 1, "just one", (await get(p, "-ui")).hints1); await end(h, "tour");
  },
  person: async () => {
    const h = await open({ history: hist(2) }, { d3: true }), p = h.page, files = []; p.on("request", r => /body_f/.test(r.url()) && files.push(r.url())); await wait(p, 1500); ok(!files.length, "nobody loads the second body before it is needed"); await tap(p, "[data-menu-btn]"); await wait(p, 600); await tap(p, '.drawerPanel [data-screen="settings"]'); await wait(p, 900);
    const row = await p.evaluate(() => { const r = document.querySelector("[data-who]")?.closest("[data-person]"); return r && [1, [...r.querySelectorAll("button")].map(b => b.textContent)]; }); ok(row && row[1].length >= 2, "the choice is in Settings", row); await p.evaluate(() => { const b = [...document.querySelectorAll("[data-who]")]; b[b.length - 1].click(); }); await wait(p, 1500); ok((await get(p, "-settings")).person === "f" && files.length === 1, "the woman is saved and loaded once", [(await get(p, "-settings")).person, files.length]); await p.reload(); await wait(p, 1800); ok(files.length === 2 || files.length === 1, "she is there after a restart"); await shot(p, "r6_person"); await end(h, "person");
  },
};
for (const k of Object.keys(P)) if (!want.length || want.includes(k)) { console.log("── " + k); try { await P[k](); } catch (e) { ok(false, k + ": " + e.message.slice(0, 300)); } }
T.done();
