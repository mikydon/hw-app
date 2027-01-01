// 2.0.0, a tester's review (Jan 1, 2027): the guide in the workout only points, a freeze calms the streak line, one advice in the
// last round, tap areas on Home. node tests/eval200_test.mjs [guide resume streak last taps]
import { start, T, entry } from "./harness.mjs";
const ok = (a, b, x) => T.ok(a, b + (a || x === undefined ? "" : " → " + JSON.stringify(x))), want = process.argv.slice(2), NOW = new Date(2026, 11, 29, 14);
const key = i => { const d = new Date(NOW); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const IT = [{ id: "k1", name: "x", unit: "", res: [20, 20, 20] }], open = (seed, o = {}) => start({ lang: o.lang || "en", clock: NOW.getTime(), mobile: true, viewport: { width: o.w || 390, height: o.h || 844 }, init: () => { window.__hwNo3d = 1; }, seed });
const wait = (p, t) => p.waitForTimeout(t), has = (p, q) => p.evaluate(q => !!document.querySelector(q), q), tap = (p, q) => p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); if (!e) throw new Error("no " + q); e.click(); }, q);
const sess = p => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).session), ui = p => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-ui")));
const end = async (h, n) => { ok(!h.errors.length, `${n}: no errors`, h.errors); await h.close(); };
// reads the bubbles that are there now with the guide's own button, until it goes away; the workout must stay as it was
const read = async (p, name) => {
  await p.waitForSelector("[data-tour-bubble]", { timeout: 9000 }); await wait(p, 700); const a = await sess(p), seen = [], pos = []; let last = "";
  for (let i = 0; i < 12; i++) { const b = await p.evaluate(() => { const n = document.querySelector("[data-tour-next]"); return n && [document.querySelector("[data-tour-text]").textContent, (document.querySelector("[data-tour-pos]") || {}).textContent, n.textContent.trim()]; }); if (!b) break; seen.push(b[0]); if (b[1]) pos.push(b[1]); last = b[2]; await tap(p, "[data-tour-next]"); await wait(p, 900); if (!(await has(p, "[data-tour-bubble], [data-tour-wait]"))) break; }
  const b = await sess(p); ok(a.phase === b.phase && a.pos === b.pos && JSON.stringify(a.res || a.sets || a.log || null) === JSON.stringify(b.res || b.sets || b.log || null), `${name}: reading the guide changes nothing in the workout`, [a.phase, b.phase]);
  return { seen, pos, last };
};
const first = { tour: true, history: [], ui: { tour3: true }, profile: { tourDone: [1] } };
const P = {
  guide: async () => {
    const h = await open(first), p = h.page; await tap(p, "[data-fstart-go]");
    let r = await read(p, "warm-up"); ok(r.seen.length >= 2 && r.seen.length <= 3 && r.last === "Got it", "warm-up: at most three bubbles, the last button says Got it", r); ok(r.pos[0] && /^1 \/ 3/.test(r.pos[0]), "they are counted by themselves", r.pos); ok((await sess(p)).phase === "warmup", "still in the warm-up");
    await wait(p, 2500); ok(!(await has(p, "[data-tour-bubble]")), "it does not come back in the warm-up");
    await tap(p, "[data-warm-skip]"); r = await read(p, "set"); ok(r.seen.length >= 4 && r.last === "Got it", "first set: its own bubbles", r); ok((await sess(p)).phase === "work" && !(await has(p, "[data-rest-timer]")), "no set was logged by the guide");
    await wait(p, 2500); ok(!(await has(p, "[data-tour-bubble]")), "quiet while the person trains");
    await tap(p, "[data-reps]").catch(() => {}); await tap(p, "[data-done-btn], [data-side-next]"); r = await read(p, "rest"); ok(r.seen.length >= 3 && r.seen.some(t => t.includes("Notes:")), "rest: the last part", r);
    const u = await ui(p); ok(!u.tour3 && !u.tour3at, "the chapter is done", [u.tour3, u.tour3at]); ok((await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-profile")).tourDone)).includes(3), "and counted"); await end(h, "guide");
  },
  resume: async () => { // the app is closed between two parts: the guide goes on where it was, never from the beginning
    const h = await open(first), p = h.page; await tap(p, "[data-fstart-go]"); await read(p, "warm-up"); await wait(p, 500); await p.reload(); await p.waitForSelector("[data-fstart-go], [data-mini], [data-warm-skip]", { timeout: 9000 }); await wait(p, 1500);
    if (!(await has(p, "[data-warm-skip]"))) await tap(p, "[data-fstart-go], [data-mini-open], [data-mini]"); await wait(p, 2500); ok(!(await has(p, "[data-tour-bubble]")), "after a restart the warm-up part is not shown again");
    await tap(p, "[data-warm-skip]"); await p.waitForSelector("[data-tour-bubble]", { timeout: 9000 }); ok((await sess(p)).phase === "work", "the next part comes with the first set"); await tap(p, "[data-tour-x], [data-tour-off], [data-tour-skip]").catch(() => {}); await end(h, "resume");
  },
  streak: async () => {
    const hist = n => Array.from({ length: n }, (_, i) => entry(key((n - 1 - i) * 2 + 2), "ABC"[i % 3], IT)), txt = p => p.evaluate(() => { const e = document.querySelector("[data-room-risk]"); return e && [e.dataset.roomRisk, e.textContent, getComputedStyle(e).color]; });
    const h = await open({ history: hist(24) }); await wait(h.page, 900); const a = await txt(h.page); ok(a && a[0] === "safe" && /freeze/.test(a[1]) && !/ends/.test(a[1]), "with a freeze: nothing ends", a); await end(h, "freeze");
    const g = await open({ history: hist(24), profile: { freezeDays: [key(200), key(202), key(204), key(206), key(208), key(210), key(212), key(214), key(216), key(218), key(220), key(222)] } }); await wait(g.page, 900); const b = await txt(g.page); ok(b && b[0] === "risk" && /ends tomorrow/.test(b[1]), "without one: it says so", b); await end(g, "no freeze");
  },
  last: async () => { // third round: a new exercise gets one advice, a known one the old words
    for (const [n, hist] of [["new", []], ["known", [entry(key(2), "C", ["r1", "k1", "n1", "b5", "row1", "l1"].map(id => ({ ...IT[0], id })))]]]) {
      const h = await open({ history: hist }), p = h.page; await tap(p, "[data-fstart-go]"); await wait(p, 900); await tap(p, "[data-warm-skip]"); await wait(p, 700); const s = await sess(p);
      const seq = s.rounds || 3; await p.evaluate(r => { const k = "domaci-trening-v1", d = JSON.parse(localStorage.getItem(k)); const L = new Set(Object.values(d.session.base || {})).size || 4; d.session.pos = L * (r - 1); localStorage.setItem(k, JSON.stringify(d)); }, seq);
      await p.reload(); await wait(p, 1500); if (!(await has(p, "[data-work-room]"))) await tap(p, "[data-fstart-go], [data-mini-open], [data-mini]"); await wait(p, 1200);
      const x = await p.evaluate(() => [(document.querySelector("[data-work-lastround]") || {}).textContent, (document.querySelector("[data-work-last]") || {}).textContent, document.querySelector("[data-work-room]")?.dataset.workRoom]);
      if (n === "new") ok(/reserve/.test(x[0] || "") && !x[1], "last round of a new exercise: only the mild advice", x); else ok(/give it all/.test(x[0] || "") && x[1], "a known exercise: as before, with last time", x); await end(h, "last " + n);
    }
  },
  taps: async () => { // a finger 24 px from the middle of a tag still hits it (48 px), and two tags never share a place
    for (const [w, hh] of [[360, 640], [412, 915]]) { const h = await open({ history: [] }, { w, h: hh }), p = h.page; await wait(p, 900);
      const bad = await p.evaluate(() => { const out = []; for (const b of document.querySelectorAll("[data-room-tag], [data-chip]")) { const r = b.getBoundingClientRect(); if (!r.width) continue; for (const d of [-22, 22]) { const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2 + d); if (!b.contains(e)) out.push([b.dataset.roomTag || b.dataset.chip || "btn", d, Math.round(r.top), Math.round(r.height)]); } } return out; });
      ok(!bad.length, `${w}×${hh}: tags and chips can be hit 44 px high`, bad); await end(h, `taps ${w}`); }
  },
};
for (const k of Object.keys(P)) if (!want.length || want.includes(k)) { console.log("── " + k); await P[k](); }
T.done();
