// 1.9.0: unit tests for diamonds, the shop and chests (src/economy.js). Run: node tools/economy_test.mjs
import * as E from "../src/economy.js";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };
const days = (start, n, step = 2) => Array.from({ length: n }, (_, i) => { const d = new Date(Date.UTC(2026, 9, start) + i * step * 86400000); return d.toISOString().slice(0, 10); });
console.log("streak chains");
ok(JSON.stringify(E.chains(days(1, 10))) === "[10]", "every other day: one chain of 10");
ok(JSON.stringify(E.chains([...days(1, 5), ...days(20, 3)])) === "[5,3]", "a gap of more than 2 days starts a new chain");
ok(JSON.stringify(E.chains(["2026-10-01", "2026-10-05"], ["2026-10-03"])) === "[2]", "a freeze day bridges the gap but doesn't count");
console.log("earned");
const e = E.earned({ dates: days(1, 15), ach: [{ tier: 2 }, { tier: 0 }, { single: true, step: 1, rk: [6] }, { single: true, step: 0, rk: [8] }], ranks: { k1: 1, n1: 0, b5: -1 }, runsWon: 2, chests: [30] });
ok(e.parts.workouts === 75, "15 workout days × 5");
ok(e.parts.streak === 30, "a chain of 15 = two times 7 → 2 × 15");
ok(e.parts.badges === 9 + 30, "a badge at level 2 = 3 + 6, an epic one-off = 30, locked = 0");
ok(e.parts.ranks === 6 + 2, "Bronze = Iron 2 + Bronze 4, Iron = 2, not done = 0");
ok(e.parts.deck === 40 && e.parts.chests === 30 && e.total === 75 + 30 + 39 + 8 + 40 + 30, `total ${e.total}`);
ok(E.earned({ dates: ["2026-10-01", "2026-10-01"] }).parts.workouts === 5, "two workouts on one day: one day");
console.log("buying");
const S = shop => E.shopOf({ shop });
let p = { shop: {} };
let sh = E.buy(p, 100, "freeze");
ok(S(sh).spent === 60 && S(sh).fz === 1 && sh.buys.length === 1 && sh.buys[0].i, "a freeze: 60, fz + 1, stored as one entry with an id");
let threw = null; try { E.buy(p, 50, "freeze"); } catch (x) { threw = x.message; }
ok(threw === "money", "not enough diamonds: refused");
sh = E.buy({ shop: sh }, 200, "boost", 1000);
let bs = S(sh).boosts;
ok(bs.length === 1 && bs[0].from === 1000 && bs[0].to === 1000 + E.BOOST_MS, "a boost: 24 h from now");
sh = E.buy({ shop: sh }, 200, "boost", 2000);
bs = S(sh).boosts;
ok(bs[1].from === 1000 + E.BOOST_MS && E.boostUntil(bs, 2000) === 1000 + 2 * E.BOOST_MS, "a second boost starts when the first ends");
ok(E.boosted(5000, bs) && !E.boosted(500, bs), "boosted(): inside the window only");
ok(S(sh).spent === 60 + 80, "spent = the sum of the entries");
sh = E.buy({ shop: {} }, 400, "f_pulse");
ok(S(sh).own.includes("f_pulse") && S(sh).spent === 300, "a rare frame: 300");
threw = null; try { E.buy({ shop: sh }, 400, "f_pulse"); } catch (x) { threw = x.message; }
ok(threw === "owned", "can't buy twice");
threw = null; try { E.buy({ shop: {} }, 9999, "f_obsidian"); } catch (x) { threw = x.message; }
ok(threw === "not for sale", "won-only looks can't be bought");
console.log("sync");
const base0 = E.buy({ shop: {} }, 999, "freeze", 10);
const devA = E.buy({ shop: base0 }, 999, "f_pixel", 20), devB = E.buy({ shop: base0 }, 999, "boost", 30);
const mg = E.mergeShop(devA, devB), mg2 = E.mergeShop(devB, devA);
ok(S(mg).spent === 60 + 150 + 40 && S(mg).own.includes("f_pixel") && S(mg).boosts.length === 1 && S(mg).fz === 1, "two devices bought offline: both purchases kept, the shared one once");
ok(JSON.stringify(mg.buys) === JSON.stringify(mg2.buys), "merging is the same in both directions");
ok(E.mergeShop(null, devA) === devA && E.mergeShop(devA, undefined) === devA, "one side empty: the other");
console.log("daily shop, chests");
const a = E.shopLooks("2026-10-19"), b = E.shopLooks("2026-10-19"), c = E.shopLooks("2026-10-26");
ok(a.length === E.DAILY_N && a.join() === b.join() && a.join() !== c.join() && a.every(id => !E.LOOKS[id].won), `${E.DAILY_N} looks a week, the same on every device, others next week, never won-only ones`);
{ // 2.0.0: sales
  const W = Array.from({ length: 600 }, (_, i) => new Date(Date.UTC(2026, 11, 25 + 7 * i)).toISOString().slice(0, 10)), all = W.map(w => [w, E.shopSale(w)]), n = [0, 0, 0]; all.forEach(([, s]) => n[Object.keys(s).length]++);
  ok(n[0] > 160 && n[0] < 260 && n[1] > 190 && n[2] > 110, `a sale in about two weeks of three, one or two looks (${n.join("/")})`);
  ok(all.every(([w, s]) => JSON.stringify(s) === JSON.stringify(E.shopSale(w)) && Object.entries(s).every(([id, off]) => E.shopLooks(w).includes(id) && [20, 30, 40, 50].includes(off))), "the same for everybody, only looks that are in the Shop that week");
  ok(all.every(([w, s]) => Object.entries(s).every(([id, off]) => E.salePrice(id, w) * 100 === E.lookPrice(id) * (100 - off))) && E.salePrice("f_obsidian", W[0]) === null, "the price is exactly the per cent it says, looks from badges stay not for sale");
  const [w, s] = all.find(([, s]) => Object.keys(s).length), id = Object.keys(s)[0], sp = E.salePrice(id, w), got = E.buy({ shop: {} }, sp, id, 5, w); let no = null; try { E.buy({ shop: {} }, sp, id, 5); } catch (x) { no = x.message; }
  ok(S(got).spent === sp && S(got).own.includes(id) && no === "money", "bought for the sale price, which is stored with it; outside its week it costs the full price");
}
const kinds = { dia: 0, boost: 0, look: 0 };
for (let w = 0; w < 2000; w++) kinds[E.weeklyChest("2026-W" + w).kind]++;
ok(Math.abs(kinds.dia / 20 - 70) < 4 && Math.abs(kinds.boost / 20 - 20) < 4 && Math.abs(kinds.look / 20 - 10) < 3, `chest odds 70/20/10 (${kinds.dia / 20}/${kinds.boost / 20}/${kinds.look / 20})`);
const o = E.openChest({ shop: {} }, "2026-W43", 0);
ok(o.shop.chest["2026-W43"] && o.res.kind === E.weeklyChest("2026-W43").kind && o.res.n === E.weeklyChest("2026-W43").n, "opening stores the week's fixed result");
let wk = 0, lk; for (; wk < 500; wk++) if (E.weeklyChest("w" + wk).kind === "look") break;
lk = E.openChest({ shop: {} }, "w" + wk, 5).shop;
ok(S(lk).own.includes(E.weeklyChest("w" + wk).id) && S(lk).spent === 0, "a look from a chest is owned, nothing spent");
for (wk = 0; wk < 500; wk++) if (E.weeklyChest("w" + wk).kind === "boost") break;
lk = E.openChest({ shop: {} }, "w" + wk, 5).shop;
ok(S(lk).boosts.length === 1 && S(lk).boosts[0].from === 5, "a boost from a chest starts when it is opened");
for (wk = 0; wk < 500; wk++) if (E.weeklyChest("w" + wk).kind === "dia") break;
lk = E.openChest({ shop: {} }, "w" + wk, 5).shop;
ok(E.chestDiamonds({ shop: lk })[0] === E.weeklyChest("w" + wk).n, "chest diamonds are counted");
threw = null; try { E.openChest({ shop: o.shop }, "2026-W43"); } catch (x) { threw = x.message; }
ok(threw === "opened", "a chest opens once");
ok(JSON.stringify(E.wonLooks({ obsidian: true })) === JSON.stringify(["f_obsidian", "t_obsidian"]), "Obsidian badge → the Obsidian frame and title");
ok(E.LOOK_IDS.every(id => E.LOOK_KINDS.includes(E.LOOKS[id].kind) && [0, 1, 2, 3].includes(E.LOOKS[id].r)), `all ${E.LOOK_IDS.length} looks have a kind and a rarity`);
ok(E.LOOK_KINDS.every(k => E.LOOK_IDS.some(id => E.LOOKS[id].kind === k && !E.LOOKS[id].won)), "every kind has looks for sale");
// 1.9.0 diamond codes
ok(E.normCode(" jozo ") === "JOZO" && E.normCode("Ľúbo 2026!") === "LUBO2026", "codes: capitals, no spaces/accents");
let cp = { name: "M" };
const r1 = E.redeemCode(cp, "jozo", { d: 200 }, 1000);
ok(r1.d === 200 && r1.code === "JOZO" && r1.shop.codes.JOZO.d === 200, "a code gives its diamonds once");
cp = { ...cp, shop: r1.shop };
ok(E.codeDiamonds(cp).reduce((a, b) => a + b, 0) === 200, "code diamonds count");
ok(E.earned({ dates: [], codes: E.codeDiamonds(cp) }).parts.codes === 200, "earned has a codes part");
const thr = (f, m) => { try { f(); return false; } catch (e) { return e.message === m; } };
ok(thr(() => E.redeemCode(cp, "JOZO", { d: 200 }), "code-used"), "the same code twice: refused");
ok(thr(() => E.redeemCode(cp, "X1", null), "code-none"), "unknown code: refused");
ok(thr(() => E.redeemCode(cp, "OLD", { d: 50, until: 500 }, 1000), "code-old"), "expired code: refused");
ok(thr(() => E.redeemCode(cp, "A", { d: 5 }), "code-bad"), "one letter: refused");
ok(E.redeemCode(cp, "BIG", { d: 1e9 }).d === E.CODE_MAX_D, "a huge number is capped");
const withBuy = { ...cp, shop: E.buy({ ...cp }, 999, "freeze", 2000) };
ok(withBuy.shop.codes && withBuy.shop.codes.JOZO, "buying keeps the redeemed codes");
const ca = { buys: [], chest: {}, codes: { JOZO: { d: 200, ts: 5 } } }, cb = { buys: [], chest: {}, codes: { MAX: { d: 50, ts: 7 }, JOZO: { d: 200, ts: 3 } } };
const cm = E.mergeShop(ca, cb);
ok(Object.keys(cm.codes).sort().join() === "JOZO,MAX" && cm.codes.JOZO.ts === 3, "sync: codes from both phones, the first redemption counts");
ok(!("codes" in E.mergeShop({ buys: [], chest: {} }, { buys: [], chest: {} })), "no codes: no empty field");
// 1.10.0 invite rewards (rew/{uid}, written by the server)
ok(E.invCount(null) === 0 && E.invCount({ by: { u: "x" }, i: { a: 1, b: 2 } }) === 3, "invited once + two friends = 3 rewards");
const iv1 = E.withInv({}, 3, 10);
ok(iv1 && E.shopOf({ shop: iv1 }).inv === 3 && E.earned({ inv: 3 }).parts.inv === 300, "three rewards = 300 diamonds");
ok(E.withInv({ shop: iv1 }, 3, 20) === null, "same count: nothing to save");
ok(E.earned({ inv: 99 }).parts.inv === E.INV_N_MAX * 100, "capped");
ok(E.mergeShop({ inv: { n: 2, ts: 5 } }, { inv: { n: 3, ts: 9 } }).inv.n === 3, "sync: the newest reading wins");
// 1.9.0 gifts (gift/{uid} in the console)
ok(E.withGift({}, 0) === null, "no gift on the server, none stored: nothing to save");
const g1 = E.withGift({ shop: { buys: [], chest: {} } }, 1e6, 10);
ok(g1 && g1.gift.d === 1e6 && E.shopOf({ shop: g1 }).gift === 1e6, "a gift of a million is stored and counted");
ok(E.withGift({ shop: g1 }, 1e6, 20) === null, "the same value again: no save");
const g2 = E.withGift({ shop: g1 }, 500, 30);
ok(g2.gift.d === 500, "Michael lowers it: the newer value counts");
ok(E.withGift({ shop: g1 }, 0, 30).gift.d === 0, "deleted on the server: back to 0");
ok(E.earned({ dates: [], gift: 1e6 }).parts.gift === 1e6, "earned has a gift part");
ok(E.mergeShop({ buys: [], chest: {}, gift: { d: 5, ts: 1 } }, { buys: [], chest: {}, gift: { d: 9, ts: 2 } }).gift.d === 9, "sync: the newest reading wins");
ok(E.mergeShop({ buys: [], chest: {}, gift: { d: 5, ts: 3 } }, { buys: [], chest: {} }).gift.d === 5, "sync: one side has it: kept");
ok(E.withGift({}, 1e15).gift.d === E.GIFT_MAX, "a typo with too many zeros is capped");
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
