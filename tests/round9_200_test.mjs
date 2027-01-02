// 2.0.0, ninth round (Michael, Jan 2, 2027): more than last time, the wide number while holding, charts without this week, when you
// train, the three nearest badges, 7 days of calories, signing in, the day's exercises, the jokers of the next level, the chest, friends on the
// mountain, your fire, the QR code.
// node tests/round9_200_test.mjs [sum hold stats near kc sign day jokers chest hill qr fit]
import { start, entry, T } from "./harness.mjs";
const want = process.argv.slice(2), ok = (a, b, x) => T.ok(a, b + (a || x === undefined ? "" : " → " + JSON.stringify(x)));
const NOW = new Date(2026, 11, 29, 14), key = i => { const d = new Date(NOW); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const IT = (id, v) => ({ id, name: "x", unit: "", res: [v, v - 1, v - 2] });
const hist = Array.from({ length: 40 }, (_, i) => { const d = new Date(NOW); d.setDate(d.getDate() - (40 - i) * 2 - 1); d.setHours([17, 18, 17, 7, 17, 18][i % 6], 20); return { ...entry(key((40 - i) * 2 + 1), "ABC"[i % 3], [IT("k1", 8 + Math.floor(i / 5)), IT("row1", 6 + Math.floor(i / 9)), IT("n1", 12 + Math.floor(i / 8))]), ts: d.getTime(), dur: 1200 }; });
const log = {}; for (let i = 0; i < 12; i++) log[key(i)] = [[600, 800, 700], [500, 900, 1300], [500, 700, 600, 250], [900, 900, 900]][i % 4].map((k, j) => ({ ts: NOW.getTime() - i * 864e5 - (4 - j) * 36e5, kcal: k, note: "Oats" }));
const KC = { sex: "m", height: 180, weight: 80, activity: "light", goal: { type: "lose", rate: 0.5 }, log };
const wait = (p, t) => p.waitForTimeout(t), has = (p, q) => p.evaluate(q => [...document.querySelectorAll(q)].some(x => x.getClientRects().length), q), txt = (p, q) => p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); return e ? e.innerText : ""; }, q);
const tap = (p, q, i = 0) => p.evaluate(([q, i]) => { const e = [...document.querySelectorAll(q)].filter(x => x.getClientRects().length)[i]; if (e) e.click(); return !!e; }, [q, i]);
const go = async (p, k) => { await p.evaluate(() => scrollTo(0, 0)); if (!(await tap(p, `[data-side-nav] ${k}`))) { await tap(p, "[data-menu-btn]"); await wait(p, 500); await tap(p, k); } await wait(p, 1000); };
const open = async (o = {}) => start({ lang: o.lang || "en", clock: NOW.getTime(), mobile: !(o.w > 900), viewport: { width: o.w || 390, height: o.h || 844 }, gl: o.gl || 0, cloud: o.cloud, init: o.gl ? () => { window.__hwNoReveal = 1; window.__hwNoCeleb = 1; window.__hwTestHooks = true; } : () => { window.__hwNo3d = 1; window.__hwNoReveal = 1; window.__hwNoCeleb = 1; window.__hwTestHooks = true; }, seed: { history: o.history || hist, kcal: KC, profile: { birth: { y: 2000, m: 3, d: 5 }, ...o.profile }, settings: { sndFx: false, ...o.settings }, ...(o.session ? { session: o.session } : {}) } });
const end = async (h, n) => { ok(!h.errors.length, n + ": no errors", h.errors); await h.close(); };
// what sticks out of a box: its words against its own edges and the screen's
const over = (p, q) => p.evaluate(q => { const b = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); if (!b) return "none"; const R = b.getBoundingClientRect(), out = R.right > innerWidth + 1 || R.left < -1 ? ["box"] : []; b.querySelectorAll("*").forEach(e => { if (!e.children.length && e.textContent.trim() && e.getClientRects().length) { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(); if (t.right > R.right + 1 || t.left < R.left - 1) out.push(e.textContent.slice(0, 24)); } }); return out.join("|"); }, q);
const plan = ids => ({ id: "px", name: "Core", gname: "", wd: 2, items: ids.map(id => ({ id, sets: 3 })) });
const run = (ids, x) => ({ day: "C", rounds: 3, phase: "work", pos: 0, warm: [true, true, true, true], results: {}, base: Object.fromEntries(ids.map(i => [i, i])), rest: null, startTs: NOW.getTime() - 12e5, plan: plan(ids), ...x });
const sess = async (h, s) => { const p = h.page; await p.evaluate(s => { const k = "domaci-trening-v1", d = JSON.parse(localStorage.getItem(k)); d.session = s; localStorage.setItem(k, JSON.stringify(d)); }, s); await p.reload(); await wait(p, 2200); await tap(p, "[data-cont], [data-mini-open]"); await wait(p, 1200); };
const P = {
  // 58: more than last time; less = silence
  sum: async () => {
    for (const [name, res, line] of [["more", { k1: [17, 16, 15], row1: [11, 10, 9], n1: [18, 17, 16] }, /15 more reps than last time|15 reps more than last time/i], ["less", { k1: [5, 5, 5], row1: [3, 3, 3], n1: [6, 6, 6] }, null]]) {
      const h = await open(), p = h.page; await sess(h, run(["k1", "row1", "n1"], { phase: "cool", pos: 99, results: res })); await tap(p, "[data-cool-finish]"); await wait(p, 1800);
      const t = await txt(p, "[data-sum-more], [data-sum-line]") || (await p.evaluate(() => document.body.innerText)); ok(line ? line.test(t) : !/than last time/i.test(t), `summary, ${name}`, t.slice(0, 200));
      ok(!(await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.textContent === "0" && w.currentNode.parentElement.children.length > 1 && w.currentNode.parentElement.getClientRects().length) return w.currentNode.parentElement.outerHTML.slice(0, 120); return ""; })), "no lonely zero under the button");
      await tap(p, "[data-sum-home]"); await wait(p, 900); await go(p, '[data-screen="history"]'); await tap(p, '[data-hist-tab="1"]'); await wait(p, 800); await tap(p, "[data-way-open]"); await wait(p, 900); const n = await p.evaluate(() => [...document.querySelectorAll("[data-hist-more]")].map(x => +x.dataset.histMore)); ok(line ? n.length === 3 && n[0] === 6 && n[1] === 3 && n[2] === 6 : !n.length, `history, ${name}`, n); await end(h, "sum " + name);
    }
  },
  // 57: the number while holding goes across the screen and never out of it
  hold: async () => {
    for (const [w, hh] of [[390, 844], [320, 568], [740, 360]]) for (const id of ["b5", "wallsit"]) { const h = await open({ w, h: hh }), p = h.page; await sess(h, run([id, "k1"])); await tap(p, "[data-key-main]"); await p.clock.runFor(6000); await wait(p, 500);
      const r = await p.evaluate(() => { const e = document.querySelector("[data-hold-num]"); if (!e) return null; const b = e.getBoundingClientRect(), m = [...document.querySelectorAll("[data-key-main]")].find(x => x.getClientRects().length), k = m && m.getBoundingClientRect(); return { l: b.left, r: b.right, h: b.height, t: e.innerText, main: !!k && k.bottom <= innerHeight + 1 }; });
      ok(r && r.l >= 0 && r.r <= w + 1 && r.h > (hh < 400 ? 60 : 80), `${id} ${w}x${hh}: the number is big and inside`, r); ok(r && r.main, `${id} ${w}x${hh}: the button is in sight`, r); await end(h, "hold " + w); }
  },
  // 59, 60: no fall on Monday, and when you train
  stats: async () => {
    const h = await open(), p = h.page; await go(p, "[data-menu-me]"); await tap(p, '[data-pf-tab="3"]'); await wait(p, 1200); ok(await has(p, "[data-st-now]"), "this week is a ring of its own");
    ok(/17|5 PM|5:00/.test(await txt(p, '[data-st-card="rhythm"]')), "the hour you train most", (await txt(p, '[data-st-card="rhythm"]')).slice(0, 160)); const a = await txt(p, '[data-st-card="rhythm"]'); await tap(p, '[data-st-when="d"]'); await wait(p, 500); ok(a !== await txt(p, '[data-st-card="rhythm"]'), "days instead of hours"); await end(h, "stats");
  },
  // 61: three badges, the nearest first, none of them earned, secret ones never
  near: async () => { const h = await open(), p = h.page; await go(p, "[data-menu-me]"); await tap(p, '[data-pf-tab="1"]'); await wait(p, 1200); const n = await p.evaluate(() => +(document.querySelector("[data-ach-near]") || { dataset: {} }).dataset.achNear); ok(n === 3, "three badges", n); ok(!/\?\?\?/.test(await txt(p, "[data-ach-near]")), "no secret one"); await end(h, "near"); },
  kc: async () => { const h = await open(), p = h.page; await go(p, '[data-screen="calories"]'); ok(/\d/.test(await txt(p, "[data-kc-week7]")), "the last 7 days", await txt(p, "[data-kc-week7]")); await end(h, "kc"); },
  // 65, 83: a closed board, one tick for the age, and the tick says what is missing
  sign: async () => {
    const h = await open({ profile: {} }), p = h.page; await go(p, '[data-screen="friends"]'); ok(await has(p, '[data-email-box="shut"]') && !(await has(p, "input[type=password]")), "no form until you ask for it");
    await tap(p, "[data-fr-signin]"); await wait(p, 400); ok((await p.evaluate(() => !!document.querySelector("[data-age-miss]"))) === true, "the missing tick says so"); ok(!h.errors.length, "nothing was opened");
    await tap(p, "[data-fr-age]"); await wait(p, 200); await tap(p, "[data-email-open]"); await wait(p, 500); ok(await has(p, "input[type=password]"), "then the form opens"); await end(h, "sign");
  },
  // 81: the day's exercises with the person
  day: async () => { const h = await open(), p = h.page; await tap(p, "[data-room-day]"); await wait(p, 900); const r = await p.evaluate(() => { const s = [...document.querySelectorAll(".sheetWrap")].pop(); return { pics: s.querySelectorAll("[data-plan-pic]").length, rows: s.querySelectorAll("[data-day-ex], [data-day-row]").length }; }); ok(r.pics >= 4 && (!r.rows || r.rows === r.pics), "a picture at every exercise", r); await end(h, "day"); },
  // 73: of the locked jokers only the next level's
  jokers: async () => { const h = await open(), p = h.page; await go(p, '[data-screen="game"]'); await wait(p, 900); const c = () => p.evaluate(() => document.querySelectorAll("[data-joker-locked], [data-book-lock]").length); ok(await has(p, "[data-book-next]"), "the next level"); const a = await p.evaluate(() => document.querySelector("[data-gm-book]").getBoundingClientRect().height); await tap(p, "[data-book-all]"); await wait(p, 1500); const b = await p.evaluate(() => document.querySelector("[data-gm-book]").getBoundingClientRect().height); ok(b > a + 200, "the button shows the rest", [a, b, await c()]); await end(h, "jokers"); },
  // 74: the chest stands on the table, on any screen
  chest: async () => { for (const [w, hh] of [[390, 844], [1280, 800]]) { const h = await open({ w, h: hh }), p = h.page; await go(p, '[data-screen="shop"]'); await tap(p, "[data-chest-btn]"); await wait(p, 500); ok(/surf_table/.test(await p.evaluate(() => getComputedStyle(document.querySelector("[data-chest-open]")).backgroundImage)), "on the table " + w); await end(h, "chest " + w); } },
  // every language fits on the smallest phone
  // 62, 63: friends stand on the mountain as people; a log for every day when one of you really trained (frozen days don't count)
  hill: async () => {
    const mon = i => key(i), D = (days, fr) => ({ d: [...days, ...fr].map(mon), s: Object.fromEntries(days.map(i => [mon(i), 9])), k: [], f: fr.map(mon), r: [] });
    const cloud = { friends: [{ uid: "f1", nick: "Zuzka", xp: 9000, lvl: 14, streak: 9 }, { uid: "f2", nick: "Peter", xp: 4000, lvl: 9, streak: 3 }], vdays: { f1: D([0], [1]), f2: D([9], [0]) }, days: {} };
    for (const gl of [1, 0]) {
      const h = await open({ cloud, gl, history: [...hist, { ...hist[39], date: key(1), ts: NOW.getTime() - 864e5 }] }), p = h.page; await go(p, '[data-screen="friends"]'); await tap(p, '[data-seg="together"]'); await wait(p, 2200);
const men = await p.evaluate(() => [...document.querySelectorAll("canvas")].filter(x => x.getClientRects().length && x.width > 20).length); ok(men === (gl ? 4 : 0), gl ? "three people on the mountain and one at the fire" : "without 3D the round pictures", men);
      if (gl) ok(/Zuzka[\s\S]*14/.test(await txt(p, '[data-hill="f1"]')), "the name with the level", await txt(p, '[data-hill="f1"]')); ok((await over(p, "[data-fire]")).length === 0, "the fire's board fits", await over(p, "[data-fire]"));
      // Tuesday Dec 29: I trained on Monday (key 1), Zuzka on Tuesday; her frozen Monday and Peter's frozen Tuesday are no logs
      ok((await p.evaluate(() => +document.querySelector("[data-fire]").dataset.fire)) === 2, "two logs this week, frozen days don't count", await txt(p, "[data-fire]"));
      await tap(p, '[data-hill="f1"]'); await wait(p, 900); ok(await has(p, ".sheetWrap, [data-profile-page], [data-fr-profile]"), "a tap opens the friend"); await end(h, "hill"); } },
  // 64: the code slides down over the whole screen, a tap or Esc puts it away
  qr: async () => {
    for (const [w, hh] of [[390, 844], [320, 568], [740, 360], [1280, 800]]) {
      const h = await open({ w, h: hh, cloud: { friends: [{ uid: "f1", nick: "Zuzka", xp: 9000, lvl: 14, streak: 9 }] } }), p = h.page; await go(p, '[data-screen="friends"]'); await wait(p, 600); ok(await tap(p, "[data-qr-pull]"), `${w}: the tab under the paper`); await wait(p, 900);
      const r = await p.evaluate(() => { const b = document.querySelector("[data-qr]").getBoundingClientRect(), c = document.querySelector("[data-qr-code]").getBoundingClientRect(); return [b.left, b.top, innerWidth - b.right, innerHeight - b.bottom, b.width / (+document.querySelector("[data-qr]").dataset.qr + 8), innerHeight - c.bottom, b.width - b.height]; });
      ok(r.slice(0, 4).every(x => x >= 0) && r[4] >= 4 && r[5] >= 0 && Math.abs(r[6]) < 1, `${w}: all of it in sight, big enough squares`, r);
      await p.keyboard.press("Escape"); await wait(p, 600); ok(!(await has(p, "[data-qr-full]")), `${w}: Esc puts it away`); await tap(p, "[data-qr-pull]"); await wait(p, 900); await tap(p, "[data-qr-full]"); await wait(p, 600); ok(!(await has(p, "[data-qr-full]")) && (await has(p, "[data-fr-paper]")), `${w}: a tap too`); await end(h, "qr " + w); } },
  fit: async () => {
    for (const lang of ["en", "sk", "cs", "pl", "hu", "uk", "de", "es", "fr", "it", "pt", "zh", "ja", "ko", "id"]) { const h = await open({ lang, w: 320, h: 568 }), p = h.page, bad = [], look = async (n, q) => { const o = await over(p, q); if (o) bad.push(n + ": " + o); };
      await tap(p, "[data-room-day]"); await wait(p, 600); await look("day", ".sheetWrap > *"); await p.keyboard.press("Escape"); await wait(p, 300); await go(p, '[data-screen="calories"]'); await look("kc", "[data-kc-week7]");
      await go(p, '[data-screen="friends"]'); await look("sign", "[data-email-box]"); await go(p, '[data-screen="game"]'); await look("jokers", "[data-book-next]"); await look("all", "[data-book-all]");
      await go(p, "[data-menu-me]"); await tap(p, '[data-pf-tab="1"]'); await wait(p, 800); await look("near", "[data-ach-near]"); await tap(p, '[data-pf-tab="3"]'); await wait(p, 900); await look("when", '[data-st-card="rhythm"]'); ok(!bad.length, lang + ": everything fits at 320 px", bad); await end(h, lang); }
  },
};
for (const k of want.length ? want : Object.keys(P)) await P[k]();
T.done ? T.done() : process.exit(T.failed ? 1 : 0);
