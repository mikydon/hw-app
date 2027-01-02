// 2.0.0: every one of the 140 exercises on small phones, upright and on their side, in the longest languages, from the second time on
// (last time's numbers and the goal are there too): the main button is on the screen and doesn't cover the number or its + and −, nothing runs over
// the edge. In 1.11.2, with weights on a 360x640 phone, Done was under the edge of the screen. And: a long name never pushes ✕ out of its window.
import { start, T } from "./harness.mjs";
import { LIB } from "../src/exlib.js";
const ids = Object.keys(LIB).filter(i => LIB[i].reps || LIB[i].load || LIB[i].k), step = +process.env.FIT_STEP || 1;
const plan = id => ({ v: 2, list: [{ id: "pW", n: 1, name: "", grp: null, ts: 1, mts: 1, items: [{ id, sets: 3 }], days: {}, ds: "{}" }], groups: [], seq: 2, del: {}, week: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(d => [d, "pW"])) });
T.ok(ids.length > 100, ids.length + " exercises");
const run = async ([w, hh, lang]) => {
  const h = await start({ lang, dpr: 1, viewport: { width: w, height: hh }, mobile: true, init: () => { window.__hwNo3d = 1; }, seed: { ui: { tourOff: true } } }), p = h.page, bad = []; let names = 0;
  for (let i = 0; i < ids.length; i += step) {
    const id = ids[i];
    await p.evaluate(({ id, P2 }) => { const k = "domaci-trening-v1-profile", P = JSON.parse(localStorage.getItem(k)); P.plans = P2; localStorage.setItem(k, JSON.stringify(P)); const e = "domaci-trening-v1", D = JSON.parse(localStorage.getItem(e) || "{}"); D.session = null; D.history = [{ date: "2026-12-20", ts: Date.parse("2026-12-20T10:00:00"), day: "A", rounds: 3, items: [{ id, name: id, unit: "", res: [12, 11, 10], kg: [24, 24, 24] }], prs: [], rankUps: [] }]; localStorage.setItem(e, JSON.stringify(D)); }, { id, P2: plan(id) });
    await p.reload(); await p.waitForSelector("[data-fstart-go]"); await p.waitForTimeout(150); await p.evaluate(() => document.querySelector("[data-fstart-go]").click()); await p.waitForTimeout(250); await p.evaluate(() => document.querySelector("[data-warm-skip]")?.click()); await p.waitForTimeout(350);
    const r = await p.evaluate(() => { const q = document.querySelector("[data-key-main]")?.getBoundingClientRect(), n = document.querySelector("[data-reps],[data-dur-value]")?.getBoundingClientRect(); const low = [...document.querySelectorAll("[data-key-less], [data-key-more]")].map(e => e.getBoundingClientRect().bottom); return [q && Math.round(q.bottom), innerHeight, n ? Math.round(q.top - Math.max(n.bottom, ...low)) : null, document.documentElement.scrollWidth - innerWidth]; });
    if (!r[0] || r[0] > r[1] || r[2] === null || r[2] < 0 || r[3] > 0) bad.push(id + JSON.stringify(r));
    if (i % 7 === 0) { await p.evaluate(() => document.querySelector("[data-work-fig]").click()); await p.waitForTimeout(350); const x = await p.evaluate(() => { const b = document.querySelector(".sheetBox"), c = b && b.querySelector("button[aria-label]").getBoundingClientRect(), q = b && b.getBoundingClientRect(); return b ? [Math.round(q.right - c.right), b.scrollWidth - b.clientWidth, c.width >= 30] : null; }); if (!x || x[0] < 0 || x[1] > 0 || !x[2]) bad.push("✕ " + id + JSON.stringify(x)); names++; }
  }
  T.eq(bad, [], `${w}x${hh} ${lang}: the number and the main button on the screen, ✕ in the window (${names} names)`); T.eq(h.errors, [], `${w}x${hh}: no page errors`); await h.close();
};
const L = [[320, 568, "hu"], [360, 640, "de"], [844, 390, "de"], [667, 375, "uk"], [360, 740, "uk"], [390, 844, "de"]].filter((_, i) => !process.argv[2] || process.argv[2].split("").includes(String(i))); // node tests/fit200_test.mjs 03 = the sizes 0 and 3 only
await Promise.all([0, 1, 2].map(async k => { for (let i = k; i < L.length; i += 3) await run(L[i]); }));
T.done();
