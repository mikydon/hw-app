// 2.0.0 (Michael, Dec 28, 2026: "yes" to seven proposals): the chalkboard and the tip under Start, planned days off keep the streak,
// all numbers in Statistics, one board for backups. (The picker is in plans_test, the streak's rules in tools/rest_test.mjs.)
import { start, T, shot, entry } from "./harness.mjs";
const only = process.argv[2], it = id => ({ id, name: id, unit: "", res: [12, 11, 10] });
const at = (d, h = 18) => new Date(2026, 10, d, h, 0).getTime(); // Nov 2, 2026 = Monday
const plan = { id: "pX", n: 1, name: "Legs", grp: null, ts: 1, mts: 1, items: [{ id: "n1", sets: 2 }], days: {}, ds: "{}" };
const plans = { v: 2, list: [plan], groups: [], seq: 1, del: {}, week: { 1: "pX", 4: "pX" }, wmts: 1, sort: "date", dir: "desc" };
const H = ["2026-10-19", "2026-10-22", "2026-10-26", "2026-10-29", "2026-11-02", "2026-11-05"].map(d => entry(d, null, [it("n1")], { plan: { id: "pX", name: "Legs", wd: 1 } }));
const rest = [{ f: "2026-10-01", m: "1001000" }];
const streak = p => p.evaluate(() => +(document.querySelector('[data-chip="streak"]').textContent.match(/\d+/) || [0])[0]);
const prof = p => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-profile")));
const go = async (p, id) => { await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click(id === "profile" ? "[data-menu-me]" : `[data-nav-box] [data-screen="${id}"]`); await p.waitForTimeout(900); };
const P = {
  async home() {
    for (const [lang, w] of [["en", 390], ["hu", 360], ["uk", 360], ["ja", 360]]) {
      const h = await start({ clock: at(5), lang, viewport: { width: w, height: 800 }, seed: { history: H.slice(0, 5) } }), p = h.page;
      T.eq(await p.locator("[data-home-ch-row]").count(), 3, `${lang}: three challenges on the board`);
      const cut = await p.evaluate(() => { const b = document.querySelector("[data-home-ch]").getBoundingClientRect(), bad = []; document.querySelectorAll("[data-home-ch] [data-home-ch-row], [data-home-ch] [data-home-ch-row] *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > b.right || r.left < b.left || r.bottom > b.bottom || (e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline"))) bad.push(e.textContent.slice(0, 30)); }); return bad; });
      T.eq(cut, [], `${lang} ${w} px: everything stays on the board`);
      const ht = () => p.evaluate(() => document.querySelector("[data-tip-tile]").getBoundingClientRect().height), a = await ht(); await p.click("[data-tip-next]"); await p.waitForTimeout(300); T.ok(Math.abs((await ht()) - a) < 0.6, `${lang}: another tip, the paper keeps its size`);
      await p.click("[data-home-ch-head]"); await p.waitForTimeout(500); T.eq(await p.locator("[data-ch-footer]").count(), 1, `${lang}: the window says once what all three give`);
      T.eq(h.errors, [], `${lang}: no page errors`); await h.close();
    }
  },
  async off() {
    const run = async (clock, history, more = {}) => { const h = await start({ clock, lang: "en", seed: { history, profile: { plans, rest, freezeDays: [], ...more } } }); await h.page.waitForTimeout(500); return h; };
    let h = await run(at(8), H), p = h.page; // Sunday, the third planned day off
    T.eq(await streak(p), 6, "the third planned day off: the streak is whole"); T.ok((await p.textContent("[data-room-safe]")).includes("6"), "Home says it is safe");
    T.ok(/next: .*Legs/.test(await p.textContent("[data-room-sub]")), "and what comes next"); T.eq(await p.locator("[data-quick5], [data-cant-today]").count(), 0, "no \"only 5 minutes\" on a day off");
    T.eq((await prof(p)).freezeDays.length, 0, "no freeze was used"); await shot(p, "approved_off"); await h.close();
    h = await run(at(9), H); p = h.page; T.eq(await streak(p), 6, "Monday, the day to train: still alive"); T.eq(await p.locator("[data-room-safe]").count(), 0, "now it isn't called safe"); await h.close();
    h = await run(at(10), H); p = h.page; T.ok((await streak(p)) === 0 || (await prof(p)).freezeDays.length > 0, "Tuesday, the training was missed: over, or a freeze holds it"); await h.close();
    h = await run(at(8), H, { rest: [] , plans: { ...plans, wmts: at(8, 9) } }); p = h.page; await p.waitForTimeout(500); T.eq((await prof(p)).rest, [{ f: "2026-11-09", m: "1001000" }], "a week made today holds from tomorrow: it can't save yesterday"); await h.close();
    h = await run(at(8), H.slice(0, 5)); p = h.page; T.eq(await p.locator("[data-room-safe]").count(), 0, "the workout before the day off was missed: nothing says safe"); T.eq(h.errors, [], "no page errors"); await h.close();
  },
  async stats() {
    const h = await start({ clock: at(5), lang: "en", seed: { history: H } }), p = h.page; await go(p, "history"); await p.click('[data-hist-tab="2"]'); await p.waitForTimeout(900);
    T.eq(await p.locator("[data-st-card], [data-stat-grid]").count(), 0, "Level: only the mountain"); await go(p, "profile"); await p.click('[data-pf-tab="3"]'); await p.waitForTimeout(1500);
    T.eq([await p.locator('[data-st-card="muscles"]').count(), await p.locator('[data-st-card="progress"]').count()], [1, 1], "Statistics: sets per muscle and progress"); T.ok((await p.textContent("[data-pf-stats]")).includes("18"), "Statistics: all sets (6 × 3)");
    T.eq(h.errors, [], "no page errors"); await h.close();
  },
  async backup() {
    let h = await start({ clock: at(5), lang: "en", seed: { history: H } }), p = h.page; await go(p, "settings");
    T.eq(await p.getAttribute("[data-bk-line]", "data-bk-line"), "none", "signed out: says it is only here"); await p.click("[data-bk-back]"); await p.waitForTimeout(500);
    T.eq([await p.locator("[data-bk-file-load]").count(), await p.locator("[data-acct-restore], [data-acct-points], [data-cloud-bk-now]").count()], [1, 0], "signed out: only a file"); T.eq(await p.locator("[data-acct-restore], [data-autobk-status]").count(), 0, "nothing for the cloud or the phone's folder on the web"); await h.close();
    const now = Date.now(); h = await start({ lang: "en", cloud: { backup: { json: JSON.stringify({ app: "hw-app", history: H.slice(0, 2), profile: { name: "Alex" }, settings: {}, kcal: null, sync: { del: {}, kdel: {}, mod: {} } }), n: 2, ts: now - 864e5 }, prof: { nick: "Alex", code: "HWABCDEF" } }, seed: { history: H, profile: { name: "Alex" } } }); p = h.page; await p.waitForTimeout(6500); await go(p, "settings");
    T.eq(await p.getAttribute("[data-bk-line]", "data-bk-line"), "ok", "signed in: saved by itself, with the time"); T.ok(/\d/.test(await p.textContent("[data-bk-line]")), "a real time");
    const saves = () => p.evaluate(() => window.__fakeLog.filter(x => x[0] === "saveBackup").length), n = await saves(); await p.click("[data-bk-save]"); await p.waitForTimeout(500); await shot(p, "approved_save"); await p.click("[data-cloud-bk-now]"); await p.waitForTimeout(1500); T.ok((await saves()) > n, "To the cloud saves now"); T.eq(await p.locator("[data-bk-ways]").count(), 0, "the window closed by itself");
    await p.click("[data-bk-back]"); await p.waitForTimeout(500); T.eq([await p.locator("[data-acct-restore]").count(), await p.locator("[data-acct-points]").count(), await p.locator("[data-bk-file-load]").count()], [1, 1, 1], "Restore: cloud, an older day, a file"); await shot(p, "approved_back");
    await p.click("[data-acct-restore]"); await p.waitForTimeout(1500); T.eq((await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).history)).length, 6, "restoring from the cloud joins, nothing is lost"); T.ok((await p.locator("[data-bk-msg]").count()) === 1, "and says how it went");
    T.eq(h.errors, [], "no page errors"); await h.close();
  },
};
for (const k of Object.keys(P)) if (!only || only === k) { console.log("== " + k); await P[k](); }
T.done();
