// 2.0.0: old and damaged data must never stop the app: every screen opens, nothing odd is written on it, a plan keeps an exercise this version does not know
import { start, entry } from "./harness.mjs";
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log(c ? "  ✓" : "  ✗", t); };
const D = "2026-11-07", good = (d, i) => entry(d, "ABC"[i % 3], [{ id: "k1", name: "Kľuk", unit: "", res: [10 + i, 9, 8] }]), pl = { v: 2, groups: [], seq: 9, del: {}, wmts: 1 };
const C = {
  "history before 1.2 with an exercise that is gone": { history: [{ date: "2026-10-01", day: "A", rounds: 2, items: [{ id: "k1", name: "Kľuk", unit: "", res: [10, 9] }, { id: "row1", name: "Príťah o rám dverí", unit: "/ruku", res: [8, 8] }] }, { date: "2026-10-03", day: "B", rounds: 2, items: [{ id: "gone9", name: "Starý cvik", unit: "/stranu", res: [5, null] }] }], profile: { name: "" } },
  "a plan with an exercise from a newer version": { history: [good("2026-11-05", 1)], profile: { name: "P", plans: { ...pl, list: [{ id: "pa", n: 1, name: "A", items: [{ id: "gone9", sets: 3 }, { id: "k1", sets: 3 }] }, { id: "pb", n: 2, name: "B", items: [{ id: "gone9", sets: 3 }] }], week: { 1: "pa", 2: "zz", 6: "pb" } } } },
  "damaged calories": { history: [good("2026-11-05", 1)], profile: { name: "K" }, kcal: { sex: "x", height: null, weight: 0, activity: "zz", goal: null, log: { [D]: [{ kcal: "abc" }, null, { ts: 1, kcal: 1e9, note: "x".repeat(400) }], bad: null } } },
  "a phone whose clock was in the future": { history: [good("2026-11-05", 1), good("2027-03-01", 2)], profile: { name: "F", freezeDays: ["2026-11-06", "bad"], streakResetTs: "x", look: { frame: "none_such", card: "zz" } } },
};
const clock = () => { const N = Date, d0 = new N(2026, 10, 7, 14, 20).getTime() - N.now(); class F extends N { constructor(...a) { a.length ? super(...a) : super(N.now() + d0); } static now() { return N.now() + d0; } } window.Date = F; };
await Promise.all(Object.entries(C).map(async ([name, s]) => {
  const h = await start({ viewport: { width: 390, height: 844 }, dpr: 1, lang: "sk", init: clock, seed: { ...s, ui: { tour111: 1, tour200: 1, tourOff: true, whatsNew: 1 } } }), p = h.page, W = ms => p.waitForTimeout(ms), odd = [];
  const tap = q => p.evaluate(q => { const b = [...document.querySelectorAll(q)].find(x => x.getClientRects().length); b?.click(); return !!b; }, q);
  const look = async n => { const t = await p.evaluate(() => document.body.innerText); const m = t.match(/.{0,30}(NaN|undefined|\[object|Infinity|Cannot read).{0,30}/); if (m || t.length < 60) odd.push(n + ": " + (m ? m[0] : "empty")); };
  await W(1200);
  for (const q of ["history", "calories", "plans", "settings", "profile", "train"]) { if (!await tap("[data-menu-btn]")) odd.push(q + ": no menu"); await W(400); await tap(q === "profile" ? "[data-menu-me]" : `[data-screen="${q}"]`); await W(800); await look(q);
    if (q === "plans" && s.profile.plans) { await tap('[data-plan-card="pa"]'); await W(600); await look("plan editor"); const kept = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("domaci-trening-v1-profile")).plans).includes("gone9")); ok(kept, name + ": the unknown exercise stays saved"); await p.keyboard.press("Escape"); await W(300); } }
  await tap("[data-start]"); await W(900); await look("start");
  ok(!odd.length, name + ": every screen is fine" + (odd.length ? " " + odd.join(" | ") : "")); ok(!h.errors.length, name + ": no errors " + String(h.errors[0] || "").slice(0, 200)); await h.close();
}));
console.log(bad ? `${bad} FAILED` : "OK"); process.exit(bad ? 1 : 0);
