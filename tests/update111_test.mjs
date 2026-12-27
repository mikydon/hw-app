// 1.11.0: the crash screen, damaged saved data, the Library without an account, an empty month in History, the rest
// screen on a small phone, the flag in Light, the number tiles and the offline copy (sw.js).
import { start, T, shot, entry, APP_VERSION } from "./harness.mjs";
const it = (id, res) => ({ id, name: id, unit: "", res });
const NOW = new Date(2026, 11, 23, 17, 30).getTime();
const hist = [entry("2026-10-12", "A", [it("k1", [12, 11])]), entry("2026-11-06", "C", [it("k1", [13, 12]), it("n1", [10, 10])])];
const SEARCH = "[data-store] input";
const go = async (p, s) => { await p.click("[data-menu-btn]"); await p.click(`[data-screen="${s}"]`); await p.waitForTimeout(700); };
const parts = {
  // a saved workout the app can't draw = a crash at every start
  async crash() {
    const h = await start({ seed: { history: hist, session: { phase: "work" } } }), p = h.page;
    const n = () => p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).history.length);
    await p.waitForSelector("[data-crash]");
    T.ok((await p.textContent("[data-crash]")).includes("Something went wrong"), "crash: a screen instead of a black one");
    T.ok((await p.textContent("[data-crash-err]")).includes("HW App " + APP_VERSION), "crash: the version is on it");
    T.eq(await p.evaluate(() => window.__hwCrashed), true, "crash: the updater is not told that this version works");
    T.eq(await n(), 2, "crash: the workouts are still saved");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("[data-crash-backup]")]);
    const fs = await import("fs"), b = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
    T.ok(b.app === "hw-app" && b.history.length === 2 && b.profile.name === "Tester", "crash: Save a backup gives a whole backup");
    await shot(p, "crash111");
    await p.click("[data-crash-reload]"); await p.waitForFunction(() => (JSON.parse(localStorage.getItem("domaci-trening-v1-crash") || "{}").n || 0) >= 2); await p.waitForSelector("[data-crash]");
    T.ok((await p.textContent("[data-crash]")).includes("put aside"), "second crash: the running workout is put aside, and it says so");
    await p.click("[data-crash-reload]"); await p.waitForSelector("[data-topbar]"); await p.waitForTimeout(500);
    T.eq(await p.locator("[data-crash]").count(), 0, "third start: the app runs again");
    T.eq([await n(), await p.evaluate(() => !!localStorage.getItem("domaci-trening-v1-session-aside"))], [2, true], "every workout is there, the running one is kept aside");
    await h.close();
  },
  async broken() {
    const bad = '{"history":[{"date":"2026-1', prof = '{"name":"Mi';
    let h = await start({ seed: { extra: { "domaci-trening-v1": bad, "domaci-trening-v1-profile": prof } } }), p = h.page; await p.waitForTimeout(800);
    T.eq(await p.evaluate(() => [localStorage.getItem("domaci-trening-v1-broken"), localStorage.getItem("domaci-trening-v1-profile-broken")]), [bad, prof], "unreadable data is kept aside");
    T.eq(h.errors, [], "and the app starts"); await h.close();
    h = await start({ clock: NOW, seed: { history: [null, { date: 5 }, { date: "2026-11-01" }, { date: "2026-11-02", ts: 1, day: "A", items: [null, it("k1", [9])] }, ...hist] } }); p = h.page; await p.waitForTimeout(800);
    for (const s of ["history", "profile", "calories", "game"]) await go(p, s);
    T.eq(await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1")).history.map(e => e.date)), ["2026-11-02", "2026-10-12", "2026-11-06"], "damaged workouts are left out, one with a damaged exercise keeps the rest");
    T.eq(await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-broken")).history.length), 6, "the original list is kept aside");
    T.eq(h.errors, [], "every screen opens"); await h.close();
    h = await start({ seed: { history: hist } }); p = h.page; await p.waitForTimeout(800);
    T.eq(await p.evaluate(() => Object.keys(localStorage).filter(k => /broken|crash|aside/.test(k))), [], "good data: nothing extra is saved"); await h.close();
  },
  async library() {
    const h = await start({ clock: NOW, seed: { history: hist } }), p = h.page, out = [];
    p.on("request", r => { if (!r.url().startsWith("http://127.0.0.1") && !/^(data|blob):/.test(r.url())) out.push(r.url()); });
    await go(p, "plans"); await p.locator("[data-ftabs] [role=tab]").nth(2).click(); await p.waitForTimeout(900);
    T.eq(await p.locator("[data-store-plan]").count(), 12, "Library without an account: 12 plans");
    T.eq(await p.locator("[data-store-avg],[data-store-sv],[data-store-sort-open]").count(), 0, "no stars, saves or order (the server's numbers)");
    await shot(p, "library_signed_out");
    await p.fill(SEARCH, "dumb"); await p.waitForTimeout(300);
    T.eq((await p.$$eval("[data-store-plan]", e => e.map(x => x.dataset.storePlan))).slice(0, 2), ["hwapp_db", "hwapp_dbup"], "search works");
    await p.locator('[data-store-plan="hwapp_db"]').click(); await p.waitForTimeout(500);
    T.eq(await p.locator("[data-plan-peek-stats]").count(), 0, "a plan opens without the server's numbers");
    T.ok(await p.locator("[data-plan-try]").isVisible(), "it can be tried");
    await p.click("[data-plan-copy]"); await p.waitForTimeout(1500);
    const pl = await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-profile")).plans.list);
    T.ok(pl.length === 1 && pl[0].from === "hwapp_db" && pl[0].name === "Dumbbell full body", "it can be saved");
    await go(p, "plans"); await p.locator("[data-ftabs] [role=tab]").nth(2).click(); await p.waitForTimeout(700);
    await p.fill(SEARCH, ""); await p.waitForTimeout(300);
    await p.locator('[data-store-plan="hwapp_db"]').click(); await p.waitForTimeout(600);
    T.eq([await p.locator("[data-plan-saved]").count(), await p.locator("[data-plan-rate]").count()], [1, 0], "a saved one says so, no rating without an account");
    await p.keyboard.press("Escape"); await p.goBack().catch(() => {}); await p.waitForTimeout(300);
    T.eq(out.filter(u => !/api\.github\.com/.test(u)), [], "no cloud call at all"); T.eq(h.errors, [], "library: no page errors"); await h.close();
  },
  async signin() {
    const h = await start({ clock: NOW, seed: { history: hist } }), p = h.page;
    await go(p, "plans"); await p.locator("[data-ftabs] [role=tab]").nth(2).click(); await p.waitForTimeout(900);
    await p.locator("[data-store-signin]").click(); await p.waitForTimeout(700);
    T.eq(await p.locator("[data-store-signin]:visible").count(), 0, "the sign-in row opens Friends");
    T.ok(/sign in/i.test(await p.evaluate(() => document.body.innerText)), "where the sign-in is"); T.eq(h.errors, [], "no page errors"); await h.close();
  },
  async history() {
    let h = await start({ clock: NOW, seed: { history: hist } }), p = h.page;
    await go(p, "history");
    T.ok(/Last workout: .*6/.test(await p.textContent("[data-hist-none]")), "empty December: a button to the last workout: " + await p.textContent("[data-hist-none]"));
    await shot(p, "history_empty_month");
    await p.click("[data-hist-none] [data-empty-act]"); await p.waitForTimeout(500);
    T.eq(await p.$$eval("[data-workout-row]", e => e.map(x => x.dataset.date)), ["2026-11-06"], "the button opens its month");
    T.eq(h.errors, [], "history: no page errors"); await h.close();
    h = await start({ clock: NOW }); p = h.page; await go(p, "history");
    T.eq(await p.textContent("[data-hist-none] [data-empty-act]"), "Add a workout", "no workouts at all: add one"); await h.close();
  },
  async rest() {
    for (const [w, hh, lang] of [[360, 640, "de"], [360, 740, "sk"], [412, 860, "en"]]) {
      const h = await start({ clock: NOW, lang, viewport: { width: w, height: hh }, mobile: true, seed: { history: hist } }), p = h.page;
      await p.locator("[data-start]").first().click(); await p.waitForTimeout(500);
      for (let i = 0; i < 6 && !(await p.locator("[data-rest-timer]").count()); i++) { await p.locator("button.b3d:visible").last().click(); await p.waitForTimeout(500); }
      const y = await p.evaluate(() => { const r = q => { const e = document.querySelector(q); return e ? e.getBoundingClientRect().bottom : 0; }; return { ready: r("[data-rest-ready]"), next: r("[data-rest-next]"), add: r("[data-rest-add]"), line: r("[data-rest-line]"), top: scrollY, h: innerHeight }; });
      T.ok(y.ready > 0 && y.ready <= y.h && y.next < y.add && y.add < y.ready && y.ready < y.line, `rest ${w}×${hh} ${lang}: next, +15 s and ready are on screen: ${JSON.stringify(y)}`);
      await shot(p, `rest111_${w}x${hh}`);
      await p.click('[data-rest-add="15"]'); await p.click("[data-rest-ready]"); await p.waitForTimeout(300);
      T.eq([await p.locator("[data-rest-timer]").count(), h.errors.length], [0, 0], "ready goes on"); await h.close();
    }
  },
  async looks() {
    let h = await start({ clock: NOW, lang: "sk", seed: { history: hist, settings: { theme: "light" } } }), p = h.page; await go(p, "settings");
    T.ok((await p.evaluate(() => getComputedStyle(document.querySelector("[data-set-lang] [data-row-ico] span")).filter)).includes("invert(1)"), "Light: the flag is turned back to its colours"); await h.close();
    for (const lang of ["hu", "de", "uk", "fr", "id"]) {
      h = await start({ clock: NOW, lang, viewport: { width: 360, height: 740 }, seed: { history: hist } }); p = h.page; await go(p, "history");
      const cut = await p.evaluate(() => [...document.querySelectorAll("[data-stat-label]")].filter(e => e.offsetParent).filter(e => { const r = document.createRange(), t = e.firstChild, s = t.data; let y = null; for (let i = 0; i < s.length; i++) { r.setStart(t, i); r.setEnd(t, i + 1); const b = r.getBoundingClientRect(); if (y !== null && b.top > y + 3 && /\S/.test(s[i - 1]) && /[^\s-]/.test(s[i]) && s[i - 1] !== "-") return true; y = b.top; } return false; }).map(e => e.textContent));
      T.eq(cut, [], `${lang} 360 px: no tile label is cut inside a word`); await h.close();
    }
    h = await start({ clock: NOW, seed: { history: hist, kcal: { sex: "m", height: 180, weight: 80, activity: 1.375, goal: { type: "maintain", rate: 0 }, log: {} }, profile: { birth: { y: 1995, m: 5, d: 5 } } } }); p = h.page; await go(p, "game");
    T.eq(new Set(await p.$$eval("[data-gm-perk-ico]", e => e.map(x => Math.round(x.getBoundingClientRect().top)))).size, 1, "Muscle Deck: the perks are one row");
    await go(p, "calories"); T.ok((await p.textContent("[data-kc-streak-card]")).includes("Last 7 days"), "Calories: the strip says what it shows"); T.eq(h.errors, [], "no page errors"); await h.close();
  },
  // the ⓘ never ends up alone on a new line: exercise names in a box of every width from 90 to 260 px
  async icon() {
    const h = await start({ clock: NOW, lang: "de", viewport: { width: 360, height: 740 }, seed: { history: hist } }), p = h.page;
    await go(p, "plans"); await p.locator("[data-ftabs] [role=tab]").nth(2).click(); await p.waitForTimeout(700);
    await p.locator('[data-store-plan="hwapp_start"]').click(); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { let n = 0, bad = []; document.querySelectorAll("[data-plan-peek-item] [data-exq]").forEach(q => { const box = q.parentElement.parentElement; box.style.flex = "none"; for (let w = 90; w <= 260; w += 5) { box.style.width = w + "px"; const t = q.parentElement.previousSibling, r = document.createRange(); r.setStart(t, t.length - 1); r.setEnd(t, t.length); const a = r.getBoundingClientRect(), b = q.getBoundingClientRect(); n++; const c = document.createElement("canvas").getContext("2d"); c.font = getComputedStyle(box).font; if (c.measureText(t.data.split(" ").pop()).width + 26 > w) continue; /* the word itself fills the line */ if (b.top > a.bottom) bad.push(box.textContent + w); } }); return [n, bad]; });
    T.ok(r[0] > 100 && !r[1].length, "the ⓘ stays on the line of the last word: " + JSON.stringify(r)); await h.close();
  },
  async sw() {
    const h = await start({ seed: { history: hist } }), p = h.page, base = h.url.replace("index.html", "");
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 });
    for (const q of ["?add=ABC234", "?add=DEF567"]) { await p.goto(base + q); await p.waitForSelector("[data-topbar]"); }
    const keys = () => p.evaluate(async () => { const n = await caches.keys(), c = await caches.open(n[0]); return [n.length, (await c.keys()).map(r => new URL(r.url).pathname + new URL(r.url).search).filter(u => !/font|png|svg|manifest|^\/room\//.test(u)).sort()]; });
    T.eq(await keys(), [1, ["/", "/index.html"]], "links with ?add= don't store the app again");
    await p.evaluate(() => fetch("./nothing-here.png").catch(() => {})); await p.waitForTimeout(300);
    T.eq(await p.evaluate(async () => !!(await caches.match("./nothing-here.png"))), false, "a 404 is not kept");
    await h.ctx.setOffline(true); await p.goto(base + "?add=XYZ789"); await p.waitForSelector("[data-topbar]", { timeout: 8000 });
    T.ok(true, "offline: the app opens, also from a link"); await h.close();
  },
};
await Promise.all(Object.entries(parts).map(([k, f]) => f().catch(e => T.ok(false, `${k}: ${String(e).slice(0, 300)}`))));
T.done();
