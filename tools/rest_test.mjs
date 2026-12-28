// 2.0.0: planned days off and the streak (src/restdays.js). Run: node tools/rest_test.mjs
import { restBridges, nextRest, cleanRest, mergeRest } from "../src/restdays.js";
import { fairStats } from "../src/fair.js";
import { chains } from "../src/economy.js";
let bad = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) bad++; };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)}`);
// 2026-12-28 is a Monday. m = Monday first, 1 = a training day
const L = (m, f = "2026-01-01") => [{ f, m }], MTF = "1100100"; // Mon, Tue, Fri
eq(restBridges(["2026-12-25"], L(MTF)), ["2026-12-26"], "Friday, then Sat + Sun off: Saturday bridges");
eq(restBridges(["2026-12-29"], L("1100010")), ["2026-12-31"], "Tuesday, then Wed–Fri off: three days count");
eq(restBridges(["2026-12-28"], L("1000000")), ["2026-12-30"], "six days off in a row: only three count");
eq(restBridges(["2026-12-28"], L("1010101")), [], "one day off needs nothing");
eq(restBridges(["2026-12-28"], L("1111111")), [], "no days off");
eq(restBridges(["2026-12-25"], []), [], "no week set: nothing changes");
eq(restBridges(["2026-12-25"], [{ f: "2026-12-01", m: MTF }, { f: "2026-12-26", m: "" }]), [], "the week was cleared before the days off");
eq(restBridges(["2026-12-25"], [{ f: "2026-12-27", m: MTF }]), [], "a week set after the first missed day doesn't reach back (Sat not planned)");
eq(nextRest([], MTF, "2026-12-28", new Date("2026-12-28T10:00:00").getTime()), [{ f: "2026-12-29", m: MTF }], "a new week holds from tomorrow");
eq(nextRest([], MTF, "2026-12-28", new Date("2026-11-01T10:00:00").getTime()), [{ f: "2026-12-25", m: MTF }], "an old week, first look: three days back");
eq(nextRest([], MTF, "2026-12-28", 0), [{ f: "2026-12-25", m: MTF }], "an old week without a date: three days back");
eq(nextRest([], "", "2026-12-28", 0), null, "no week: nothing written");
eq(nextRest(L(MTF), MTF, "2026-12-28", 0), null, "nothing changed: nothing written");
eq(nextRest(L(MTF), "1010100", "2026-12-28", 0), [{ f: "2026-01-01", m: MTF }, { f: "2026-12-29", m: "1010100" }], "a change holds from tomorrow");
eq(nextRest([...L(MTF), { f: "2026-12-29", m: "1010100" }], "1000000", "2026-12-28", 0), [{ f: "2026-01-01", m: MTF }, { f: "2026-12-29", m: "1000000" }], "a second change on the same day replaces the first");
eq(nextRest([...L(MTF), { f: "2026-12-29", m: "1010100" }], MTF, "2026-12-28", 0), L(MTF), "changed back on the same day: as if nothing happened");
eq(cleanRest([{ f: "x", m: MTF }, { f: "2026-01-02", m: "0000000" }, { f: "2026-01-03", m: "11" }, null, { f: "2026-01-04", m: MTF }]), [{ f: "2026-01-04", m: MTF }], "nonsense is left out");
eq(mergeRest([{ f: "2026-12-02", m: "1010100" }], [{ f: "2026-12-01", m: MTF }, { f: "2026-12-02", m: "1000000" }]), [{ f: "2026-12-01", m: MTF }, { f: "2026-12-02", m: "1010100" }], "two phones: both lines, the newer side wins a day");
const wk = d => ({ id: "w" + d, date: d, ts: Date.parse(d + "T12:00:00Z"), items: [{ id: "push_std", res: [10, 10] }] });
const H = ["2026-12-21", "2026-12-22", "2026-12-25", "2026-12-28"].map(wk); // Mon, Tue, Fri, Mon
ok(fairStats(H, { today: "2026-12-28" }).streak === 1, "server, no plan (an old app): 25 → 28 breaks, as before");
ok(fairStats(H, { today: "2026-12-28", rest: L(MTF) }).streak === 4, "server, with the plan: 4");
ok(fairStats(H, { today: "2026-12-29", rest: L(MTF) }).streak === 4 && fairStats(H, { today: "2026-12-30", rest: L(MTF) }).streak === 4, "server: Tue and Wed still hold");
ok(fairStats(H, { today: "2026-12-31", rest: L(MTF) }).streak === 0, "server: Tuesday's workout missed, Thursday it is over (as without a plan)");
const dates = H.map(e => e.date);
eq(chains(dates, restBridges(dates, L(MTF))), [4], "diamonds count the same chain");
// a cheater's log: it can't hold more than three days off in a row
const every5 = ["2026-12-01", "2026-12-06", "2026-12-11"].map(wk);
ok(fairStats(every5, { today: "2026-12-11", rest: L("1000000") }).streak === 1, "a workout every fifth day never makes a streak");
process.exit(bad ? 1 : 0);
