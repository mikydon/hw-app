// 2.0.0, seventh round of proposals (Michael, Jan 1, 2027): how-to in steps, a warm-up that runs by itself, "does it hold?", an easier exercise after a
// set that was too hard, and one question at the end whether a swapped exercise stays. node tests/round7_200_test.mjs [steps warm hold hard keep guide]
import { start, T, entry, shot } from "./harness.mjs";
const ok = (a, b, x) => T.ok(a, b + (a || x === undefined ? "" : " → " + JSON.stringify(x))), want = process.argv.slice(2), NOW = new Date(2026, 11, 29, 14);
const key = i => { const d = new Date(NOW); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const open = (seed, o = {}) => start({ lang: o.lang || "en", clock: NOW.getTime(), mobile: !o.pc, viewport: { width: o.w || 390, height: o.h || 844 }, init: o.d3 ? undefined : () => { window.__hwNo3d = 1; }, gl: !!o.d3, seed });
const wait = (p, t) => p.waitForTimeout(t), has = (p, q) => p.evaluate(q => [...document.querySelectorAll(q)].some(e => e.getClientRects().length), q), tap = (p, q) => p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); if (!e) throw new Error("no " + q); e.click(); }, q), txt = (p, q) => p.evaluate(q => (document.querySelector(q) || {}).textContent || "", q);
const get = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem("domaci-trening-v1" + k) || "{}"), k), end = async (h, n) => { ok(!h.errors.length, `${n}: no errors`, h.errors); await h.close(); };
const IT = id => ({ id, name: "x", unit: "", res: [12, 12, 12] }), hist = n => Array.from({ length: n }, (_, i) => entry(key((n - i) * 2), "ABC"[i % 3], ["k1", "r1"].map(IT)));
const A = { k1: "k1", row1: "row1", n1: "n1", b5: "b5" }, ses = o => ({ day: "A", rounds: 3, base: A, phase: "work", pos: 0, warm: [true, true, true, true], results: {}, rest: null, startTs: NOW.getTime() - 600000, ...o });
const go = async (seed, o) => { const h = await open({ history: hist(3), ...seed }, o); await h.page.waitForSelector("[data-work-name], [data-fstart-go], [data-warm-open]", { timeout: 9000 }); await wait(h.page, 700); return h; };
const P = {
  steps: async () => {
    for (const lang of ["en", "sk", "ja", "zh", "ar"].slice(0, 4)) {
      const h = await go({ session: ses({}) }, { lang }), p = h.page; await tap(p, "[data-work-name]").catch(() => {}); if (!(await has(p, "[data-how-steps]"))) await tap(p, "[data-work-fig]"); await wait(p, 600);
      const n = await p.evaluate(() => [...document.querySelectorAll("[data-how-steps] li")].map(e => e.textContent)); ok(n.length >= 3 && n.every((x, i) => x.startsWith(String(i + 1))), `${lang}: numbered steps`, n); if (lang === "sk") await shot(p, "r7_steps"); await end(h, `steps ${lang}`);
    }
  },
  warm: async () => {
    for (const [w, hh, lang] of [[390, 844, "en"], [320, 568, "de"], [844, 390, "en"]]) {
      const h = await go({}, { w, h: hh, lang }), p = h.page; await tap(p, "[data-fstart-go]"); await wait(p, 900); ok(await has(p, '[data-warm-auto="0"]') && (await has(p, "[data-warm-done]")), `${w}: by hand first, the choice is there`); await shot(p, `r7_warm0_${w}`);
      await tap(p, "[data-warm-auto]"); await wait(p, 1500); ok(await has(p, '[data-warm-run="prep"]'), `${w}: 5 s to get ready`); await wait(p, 4600); ok(await has(p, '[data-warm-run="go"]'), `${w}: then it runs`);
      const fit = await p.evaluate(() => { const b = document.querySelector("[data-warm-pause]").getBoundingClientRect(), s = document.querySelector("[data-warm-skip]").getBoundingClientRect(), a = document.querySelector("[data-warm-auto]").getBoundingClientRect(); return [b.bottom <= innerHeight, s.right <= a.left + 1, document.documentElement.scrollWidth <= innerWidth]; }); ok(fit.every(Boolean), `${w}: the button is in sight, nothing overlaps`, fit); await shot(p, `r7_warm1_${w}`);
      if (w === 390) {
        await p.clock.fastForward(21000); await wait(p, 600); ok(/other|backwards/.test(await txt(p, "[data-warm-dose]")), "at half time the other way", await txt(p, "[data-warm-dose]")); await shot(p, "r7_warm_half");
        await tap(p, "[data-warm-pause]"); const l = await txt(p, "[data-warm-left]"); await p.clock.fastForward(30000); await wait(p, 400); ok((await txt(p, "[data-warm-left]")) === l, "a pause stands still", l); await tap(p, "[data-warm-pause]"); await p.clock.fastForward(22000); await wait(p, 700); ok((await get(p, "")).session.warm.filter(Boolean).length === 1 && (await has(p, '[data-warm-run="prep"]')), "the next one comes by itself", (await get(p, "")).session.warm);
        for (let i = 0; i < 2; i++) { await tap(p, "[data-warm-next]"); await wait(p, 400); } await tap(p, "[data-warm-next]"); await wait(p, 800); const s = (await get(p, "")).session; ok(s.phase === "work" && s.warm.every(Boolean), "after the last one the workout starts", [s.phase, s.warm]); ok((await get(p, "-settings")).warmAuto === true, "the choice is kept");
        await p.evaluate(() => { const k = "domaci-trening-v1", d = JSON.parse(localStorage.getItem(k)); d.session = null; localStorage.setItem(k, JSON.stringify(d)); }); await p.reload(); await p.waitForSelector("[data-fstart-go]"); await wait(p, 500); await tap(p, "[data-fstart-go]"); await wait(p, 900); ok(await has(p, "[data-warm-run]"), "the next warm-up runs by itself"); await tap(p, '[data-warm-auto="1"]'); await wait(p, 400); ok((await has(p, "[data-warm-done]")) && (await get(p, "-settings")).warmAuto === false, "and back to tapping");
      }
      await end(h, `warm ${w}`);
    }
  },
  hold: async () => {
    const h = await go({ session: ses({ pos: 1 }), ui: { tourOff: true } }, { lang: "sk" }), p = h.page; await wait(p, 500); ok(await has(p, '[data-held="frame"]'), "the first time it asks"); await shot(p, "r7_held"); await tap(p, '[data-held="frame"]'); await wait(p, 500); ok(!(await has(p, "[data-confirm]")) && (await has(p, '[data-hold-note="frame"]')), "then only a line that warns"); ok(((await get(p, "-ui")).held || []).includes("frame"), "remembered", (await get(p, "-ui")).held); await shot(p, "r7_held_note");
    await p.reload(); await p.waitForSelector("[data-work-name]"); await wait(p, 900); ok(!(await has(p, "[data-confirm]")), "never asks about the same thing again"); await end(h, "hold");
    const k = await go({ session: ses({ pos: 1 }), ui: { tourOff: true } }), q = k.page; await wait(q, 500); await tap(q, "[data-confirm-no]"); await wait(q, 900); ok(await has(q, "[data-swap-room]"), "no = another exercise"); ok(!((await get(q, "-ui")).held || []).length, "and it isn't marked as safe"); await end(k, "hold no");
    const g = await go({ tour: true, history: [], session: ses({ pos: 1 }), ui: { tour3: true, tour3at: "work" }, profile: { tourDone: [1] } }), x = g.page; await x.waitForSelector("[data-tour-bubble]", { timeout: 9000 }); await wait(x, 500); ok(!(await has(x, "[data-confirm]")), "the guide first"); for (let i = 0; i < 9 && (await has(x, "[data-tour-next]")); i++) { await tap(x, "[data-tour-next]"); await wait(x, 1000); } await wait(x, 700); ok(await has(x, "[data-confirm]"), "then the question"); await end(g, "hold guide");
  },
  hard: async () => {
    for (const [w, hh] of [[390, 844], [320, 568]]) {
      const h = await go({ session: ses({}) }, { w, h: hh, lang: "sk" }), p = h.page; await tap(p, "[data-reps]"); await wait(p, 300); await p.fill("[data-reps-input]", "3"); await p.keyboard.press("Enter"); await wait(p, 300); await tap(p, "[data-done-btn]"); await wait(p, 700); ok(await has(p, '[data-easier="kKnee"]'), `${w}: three push-ups: it offers the one on the knees`, await txt(p, "[data-rest-cheer]")); await shot(p, `r7_hard_${w}`);
      ok(await p.evaluate(() => document.querySelector("[data-rest-ready]").getBoundingClientRect().bottom <= innerHeight), `${w}: I'm ready is in sight`);
      await tap(p, "[data-easier]"); await wait(p, 300); let s = (await get(p, "")).session; ok(s.swaps.k1 === "kKnee" && s.want.k1 === "kKnee", `${w}: from the next round on`, s.swaps); await shot(p, `r7_hard1_${w}`); await tap(p, "[data-easier]"); await wait(p, 300); s = (await get(p, "")).session; ok(!s.swaps.k1 && !s.want.k1, `${w}: a second tap takes it back`, s.swaps); await tap(p, "[data-easier]"); await wait(p, 300); await tap(p, "[data-rest-ready]"); await wait(p, 600); s = (await get(p, "")).session; ok(s.results.k1[0] === 3 && Array.isArray((s.rests || {}).k1), `${w}: what was done stays at the push-up`, [s.results, s.rests]); await end(h, `hard ${w}`);
    }
    const h = await go({ session: ses({}) }), p = h.page; await tap(p, "[data-reps]"); await wait(p, 300); await p.fill("[data-reps-input]", "8"); await p.keyboard.press("Enter"); await wait(p, 300); await tap(p, "[data-done-btn]"); await wait(p, 700); ok(!(await has(p, "[data-easier]")), "eight is fine: nothing is offered"); await end(h, "hard no");
  },
  keep: async () => {
    const last = o => ses({ pos: 11, results: { k1: [3], kKnee: [null, 9, 10], row1: [12, 12, 12], n1: [20, 20, 20], b5: ["40s", "40s"] }, swaps: { k1: "kKnee" }, ...o });
    const run = async (o, lang) => { const h = await go({ session: last(o), ui: { held: ["frame"] } }, { lang }), p = h.page; await tap(p, "[data-quit]"); await wait(p, 300); await tap(p, "[data-quit]"); await wait(p, 1200); return h; };
    let h = await run({}, "sk"), p = h.page; ok(await has(p, "[data-keep-yes]"), "it asks at the end"); await shot(p, "r7_keep"); const e = (await get(p, "")).history.at(-1); ok(e.items.some(i => i.id === "k1") && e.items.some(i => i.id === "kKnee"), "both exercises are in the history", e.items.map(i => i.id)); await tap(p, "[data-keep-yes]"); await wait(p, 500); ok((await get(p, "-settings")).exSwap.k1 === "kKnee" && !(await has(p, "[data-confirm]")), "kept in the plan", (await get(p, "-settings")).exSwap); await end(h, "keep");
    h = await run({}); p = h.page; await tap(p, "[data-confirm-no]"); await wait(p, 400); ok(!((await get(p, "-settings")).exSwap || {}).k1 && !(await has(p, "[data-confirm]")), "only today"); await p.reload(); await wait(p, 1500); ok(!(await has(p, "[data-keep-yes]")), "and it doesn't ask again"); await end(h, "keep no");
    h = await run({ swaps: { k1: "kKnee", b5: "b5l" } }, "sk"); p = h.page; ok((await p.evaluate(() => document.querySelectorAll("[data-keep]").length)) === 2, "two swaps: two rows"); await shot(p, "r7_keep2"); await tap(p, '[data-keep="b5"]'); await wait(p, 200); await tap(p, "[data-keep-yes]"); await wait(p, 500); const s = (await get(p, "-settings")).exSwap; ok(s.k1 === "kKnee" && !s.b5, "only the ticked one", s); await end(h, "keep two");
    h = await run({ swaps: {} }); ok(!(await has(h.page, "[data-keep-yes]")), "nothing swapped: no question"); await end(h, "keep none");
    h = await go({ session: last({ swaps: { k1: "kKnee", k1x: undefined } }) }); await end(h, "odd swaps");
  },
  swap: async () => { const h = await go({ session: ses({}) }), p = h.page; await tap(p, "[data-work-swap]"); await wait(p, 800); ok((await has(p, "[data-swap-go]")) && !(await has(p, "[data-swap-ever]")), "the swap room has no tick"); await shot(p, "r7_swap"); await end(h, "swap"); },
  guide: async () => { const h = await go({ tour: true, history: [], ui: { tour3: true }, profile: { tourDone: [1] } }), p = h.page; await tap(p, "[data-fstart-go]"); let saw = false; for (let i = 0; i < 6 && !saw; i++) { await p.waitForSelector("[data-tour-bubble]", { timeout: 9000 }); await wait(p, 600); saw = /runs by itself/.test(await txt(p, "[data-tour-bubble]")); if (saw) await shot(p, "r7_guide"); else await tap(p, "[data-tour-next]"); } ok(saw, "the guide shows that it can run by itself"); ok(!(await has(p, "[data-warm-run]")), "and it doesn't run under the guide"); await end(h, "guide"); },
};
for (const k of want.length ? want : Object.keys(P)) { console.log("==", k); await P[k](); }
T.done("round7_200_test");
