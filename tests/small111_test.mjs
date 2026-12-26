// Small text layout things found while making the 1.11.0 store pictures (Dec 26, 2026)
import * as G from "../src/game/engine.js";
import { start, entry, T } from "./harness.mjs";
// 1) "24 kg × 10" never breaks in the middle in the "last time" line
{
  const it = [{ id: "fw_goblet_squat", name: "Goblet squat", unit: "", res: [12, 11, 10], kg: [24, 24, 24] }], plan = { id: "p", n: 1, name: "", grp: null, ts: 1, mts: 1, items: [{ id: "fw_goblet_squat", sets: 3 }], days: {}, ds: "{}" };
  const h = await start({ viewport: { width: 390, height: 844 }, seed: { history: [entry("2026-11-05", "A", it, { dur: 900 })], profile: { name: "Alex", plans: { v: 2, list: [plan], groups: [], seq: 1, del: {}, week: { 1: "p", 2: "p", 3: "p", 4: "p", 5: "p", 6: "p", 7: "p" }, wmts: 1 } } } }), p = h.page;
  await p.click("[data-fstart-go]"); await p.click("[data-warmup-go]"); await p.waitForSelector("[data-work-last]");
  T.eq(await p.evaluate(() => { const n = document.querySelector("[data-work-last]").firstChild, t = n.data, r = document.createRange(), bad = []; for (const m of t.matchAll(/24\skg\s×\s\d+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (new Set([...r.getClientRects()].map(q => Math.round(q.top))).size > 1) bad.push(m[0]); } return [(t.match(/24\skg/g) || []).length, bad]; }), [3, []], "last time: every set stays on one line"); T.eq(h.errors, [], "no errors"); await h.close();
}
// 2) joker names whose words fit are not hyphenated ("Sprá-vna technika")
{
  let save = null; for (let k = 0; k < 60 && !save; k++) { const opts = { seed: "rd" + k, mode: "run", suit: { push: 4, pull: 3, legs: 4, core: 3 } }; let s = G.newGame(opts); const moves = []; for (let n = 0; n < 400 && s.phase !== "over" && s.phase !== "won"; n++) { if (s.phase === "blind" && s.jokers.some(j => j.id === "form") && s.score === 0) { save = { mode: "run", opts, moves, at: 1 }; break; } const m = G.botMove(s, 5); s = G.act(s, m); moves.push(m); } }
  const h = await start({ lang: "sk", viewport: { width: 412, height: 733 }, seed: { profile: { name: "Alex", tourDone: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, extra: { "domaci-trening-v1-game": save } } }), p = h.page;
  await p.click("[data-menu-btn]"); await p.click('[data-screen="game"]'); await p.click("[data-gm-continue]"); await p.waitForSelector('[data-joker="form"]');
  const r = await p.evaluate(() => { const n = document.querySelector('[data-joker="form"] span[lang]').firstChild, R = document.createRange(); R.setStart(n, 0); R.setEnd(n, 7); return [n.data, new Set([...R.getClientRects()].map(q => Math.round(q.top))).size]; });
  T.eq(r, ["Správna technika", 1], "a word that fits is not split"); T.eq(h.errors, [], "no errors"); await h.close();
}
T.done();
