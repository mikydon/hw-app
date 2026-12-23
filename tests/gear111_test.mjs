// 1.11.0 Muscle Deck: gear on cards (Equipment pack), new jokers and bosses only in `x` games (Runs), never in Ranked.
import { start, T, shot } from "./harness.mjs";
import * as G from "../src/game/engine.js";
const base = { seed: "g1", mode: "run", suit: {}, pool: G.RUN_JOKERS, x: 1 };
const st = (o = {}) => ({ ...G.newGame(base), blind: 0, boss: null, ...o }), jk = (...ids) => ids.map(id => ({ id, cost: 5 }));
const s = (cards, o) => G.scoreOf(st(o), cards);
// K push = 11, K pull = 24, 10 push = 8, 10 pull = 21
T.eq(s([11, 24]).score, 60, "a pair of kings: 30 × 2");
T.eq(s([11, 24], { gear: { 11: "plate" } }).score, 120, "plate: +30 chips"); T.eq(s([11, 24], { gear: { 11: "band" } }).score, 210, "band: +5 mult");
T.eq(s([11, 24], { gear: { 11: "belt" } }).score, 84, "belt: × 1.4"); T.eq(s([11, 24], { gear: { 11: "timer" } }).score, 80, "timer: the card counts twice");
T.eq(s([11, 24], { gear: { 11: "plate" }, jokers: jk("trainer") }).score, 180, "trainer: gear works twice"); T.eq(s([11, 24], { gear: { 11: "timer" }, jokers: jk("trainer") }).score, 100, "trainer: a timer adds two");
T.eq(s([11, 24], { jokers: jk("joker", "mirror") }).score, 300, "mirror: +4 twice"); T.eq(s([11, 24], { jokers: jk("mirror", "joker") }).score, 180, "mirror as the first joker does nothing");
T.eq(s([11, 24], { gear: { 11: "chalk", 24: "chalk" }, jokers: jk("rack") }).score, 360, "rack: +5 a geared card"); T.eq(s([11, 24], { gear: { 1: "plate", 2: "band" }, jokers: jk("loaded") }).score, 72, "loaded: × 1.2 with two geared cards");
T.eq(s([11, 24], { ph: "pair", jokers: jk("rhythm") }).score, 420, "rhythm: +12 for the same hand"); T.eq([s([11, 24], { bh: [], jokers: jk("confusion") }).score, s([11, 24], { bh: ["pair"], jokers: jk("confusion") }).score], [90, 60], "confusion: only a hand new in this blind");
T.eq([s([11, 24], { blind: 2, boss: "repeat", bh: ["pair"] }).score, s([11, 24], { blind: 2, boss: "repeat", bh: [] }).score], [30, 60], "boss Plateau: a repeated hand scores half"); T.eq(s([11, 24], { blind: 2, boss: "slowstart", bp: 0 }).score, 30, "boss Cold start: the first hand scores half");
{ // money, memory, safety in real moves
  let g = st({ jokers: jk("perfect10", "memory"), hand: [8, 21, 1, 2, 3, 4, 5, 6], gear: { 8: "chalk" } }); const m = g.money; g = G.act({ ...g, target: 1e6 }, { t: "play", c: [0, 1] });
  T.eq(g.money - m, 3, "two tens + chalk pay $3"); T.eq([g.grow[8], g.grow[21]], [6, 6], "memory: +6 chips stay on the cards");
  let q = st({ jokers: jk("safety"), hand: [11, 24, 1, 2, 3, 4, 5, 6], handsLeft: 1, target: 100, score: 0 }); q = G.act(q, { t: "play", c: [0, 1] });
  T.eq([q.phase, q.jokers.length, q.shop && q.shop.safe], ["shop", 0, 1], "safety bars: 60 of 100 is enough once, then it breaks");
  let z = st({ jokers: jk("safety"), hand: [11, 24, 1, 2, 3, 4, 5, 6], handsLeft: 1, target: 101 }); z = G.act(z, { t: "play", c: [0, 1] }); T.eq(z.phase, "over", "under 60 %: the game ends");
}
// Ranked and old saves: nothing new
T.ok(!G.JOKER_IDS.some(j => G.JOKERS[j].x) && G.JOKER_IDS.length === G.RUN_JOKERS.length - 9, "Ranked's pool has none of the new jokers");
{ let gp = 0, x = 0; for (let k = 0; k < 25; k++) { const g = G.botGame({ seed: "o" + k, mode: "duel", antes: 2, pool: G.RUN_JOKERS }, 7); const r = G.replay({ seed: "o" + k, mode: "duel", antes: 2, pool: G.RUN_JOKERS }, g.moves); if (r.gear || r.x || r.jokers.some(j => G.JOKERS[j.id].x)) x++; if (JSON.stringify(g.moves).includes("gpack")) gp++; } T.eq([gp, x], [0, 0], "a game without x never offers gear or the new jokers"); }
{ const g = G.botGame({ ...base, seed: "same" }, 8), r = G.replay({ ...base, seed: "same" }, g.moves); T.eq(JSON.stringify(r), JSON.stringify(g.st), "a replay of a Run with gear gives exactly the same game"); }
// a Run up to an equipment pack it can pay for, with some gear already
let F = null;
for (let k = 0; k < 200 && !F; k++) { let a = G.newGame({ ...base, seed: "u" + k }); const moves = []; for (let n = 0; n < 300 && ["blind", "shop"].includes(a.phase); n++) { const i = a.phase === "shop" && !a.pack ? a.shop.items.findIndex(it => it.id === "gpack" && !it.sold && a.money >= it.cost) : -1; if (i >= 0 && Object.keys(a.gear).length >= 6) { F = { opts: { ...base, seed: "u" + k }, moves, i }; break; } const m = G.botMove(a, 9); a = G.act(a, m); moves.push(m); } }
T.ok(!!F, "fixture: a shop with an equipment pack");
await Promise.all([["en", 412, "black"], ["de", 340, "light"], ["hu", 340, "navy"], ["ja", 360, "black"]].map(async ([lang, width, theme]) => {
  const h = await start({ lang, viewport: { width, height: 860 }, seed: { settings: { theme }, profile: { name: "M", game: { xp: 5000, tut: 1 } } }, init: `if(!sessionStorage.g){sessionStorage.g=1;localStorage.setItem("domaci-trening-v1-game",${JSON.stringify(JSON.stringify({ mode: "run", opts: F.opts, moves: F.moves, at: 1 }))});}` }), p = h.page;
  await p.click("[data-menu-btn]"); await p.click('[data-screen="game"]'); await p.waitForTimeout(500); await p.click("[data-gm-continue]"); await p.waitForSelector("[data-game]"); await p.waitForTimeout(700); await shot(p, "gear111_shop_" + lang);
  T.ok(await p.locator('[data-gm-pack="gpack"]').count() === 1 && await p.locator("[data-gm-gear-row] [data-gear]").count() >= 6, lang + ": the pack and the row of your geared cards");
  await p.click(`[data-gm-buy="${F.i}"]`); await p.waitForSelector('[data-gm-pack-open="gpack"]'); await p.waitForTimeout(1100); await shot(p, "gear111_pack_" + lang);
  T.eq([await p.locator("[data-gm-gear]").count(), await p.locator("[data-gm-gear] [data-gear]").count()], [3, 6], lang + ": three choices, two cards each");
  T.eq(await p.evaluate(() => [...document.querySelectorAll("[data-gm-pack-open] *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length), 0, lang + ": nothing sticks out");
  const n0 = await p.locator("[data-gm-gear-row] [data-gear]").count(); await p.click('[data-gm-pick="0"]'); await p.waitForTimeout(500);
  T.ok(await p.locator("[data-gm-gear-row] [data-gear]").count() > n0, lang + ": the gear is on the cards"); T.eq(h.errors, [], lang + ": no page errors"); 
  if (lang === "en") { // the next blinds: a geared card in hand shows it, plays and its step shows in "why"
    await p.locator("[data-gm-next]").first().click().catch(() => {}); await p.waitForTimeout(900);
    for (let k = 0; k < 6 && !(await p.locator("[data-gm-hand] [data-gear]").count()); k++) { if (!(await p.locator("[data-gm-hand] [data-card]").count())) break; await p.locator("[data-gm-hand] [data-card]").first().click(); await p.locator("[data-gm-discard]").first().click().catch(() => {}); await p.waitForTimeout(800); }
    if (await p.locator("[data-gm-hand] [data-gear]").count()) { await p.locator("[data-gm-hand] [data-gear]").first().click(); await p.waitForTimeout(300); await shot(p, "gear111_hand"); }
    T.eq(h.errors, [], "no page errors in the blind");
  }
  await h.close();
}));
T.done();
