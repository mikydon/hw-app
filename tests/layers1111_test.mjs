// 1.11.1 (Michael, Dec 27, 2026, Nothing Phone 2a: "Badges draw terribly slowly when I scroll fast and stay cut off until I scroll
// away and back; the other Profile tabs lag too"). Cause: finished animations with fill "both" and one endless light per row kept
// over 200 pictures of their own in the phone's memory; with little of it the browser leaves holes in the page (reproduced with
// --force-gpu-mem-available-mb). Now: finished animations let go, the light over the rows is a few boxes that exist only while they move.
import { start, T, entry } from "./harness.mjs";
const ids = ["k1", "r1", "s1", "c1"], hist = [], d0 = new Date(2026, 8, 20);
for (let i = 0; i < 48; i++) hist.push(entry(new Date(d0.getTime() + i * 2 * 864e5).toISOString().slice(0, 10), "ABC"[i % 3], ids.map(id => ({ id, name: id, unit: "", res: [8 + (i % 9), 9, 7] })), { dur: 1100 }));
const h = await start({ viewport: { width: 412, height: 919 }, dpr: 2, mobile: true, seed: { history: hist, settings: { look: "glass", theme: "black" } } });
const p = h.page; await p.waitForTimeout(700);
const c = await p.context().newCDPSession(p); let L = [];
await c.send("DOM.enable"); c.on("LayerTree.layerTreeDidChange", e => { if (e.layers) L = e.layers; }); await c.send("LayerTree.enable");
await p.tap("[data-menu-btn]"); await p.waitForTimeout(600); await p.tap('[data-nav-box] [data-screen="profile"]'); await p.waitForTimeout(2500);
const lights = () => p.evaluate(() => [...document.querySelectorAll(".rkLight")].map(d => { const q = d.getBoundingClientRect(); const row = [...document.querySelectorAll(".rkSweep")].find(r => { const o = r.getBoundingClientRect(); return Math.abs(o.top - q.top) < 1.5 && Math.abs(o.left - q.left) < 1.5 && Math.abs(o.width - q.width) < 1.5 && Math.abs(o.height - q.height) < 1.5; }); return !!row; }));
for (const [i, name] of [[0, "Profile"], [1, "Badges"], [2, "Ranks"], [3, "Stats"]]) {
  if (i) await p.locator("[data-ftabs] [role=tab]").nth(i).tap();
  let seen = null, most = 0;
  for (let k = 0; k < 40; k++) { await p.waitForTimeout(220); if (i === 1 || i === 2) { const l = await lights(); if (l.length > (seen || []).length) { seen = l; if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-${name}.png` }); } most = Math.max(most, l.length); } if (k > 12 && !(i === 1 || i === 2)) break; if (seen && !(await lights()).length) break; }
  const n = L.filter(l => l.drawsContent).length;
  T.ok(n > 0 && n <= 26, `${name}: few pictures in memory (${n}, it was about 200)`);
  if (i === 1 || i === 2) { if (process.env.HW_DESIGN !== "room") T.ok(seen && seen.length > 1 && seen.every(Boolean), `${name}: the light lies exactly over the rows on the screen (${most})`); T.eq((await lights()).length, 0, `${name}: and is gone when it has passed`); }
}
// it never starts while the page scrolls
await p.locator("[data-ftabs] [role=tab]").nth(1).tap(); await p.waitForTimeout(400);
const during = await p.evaluate(async () => { let n = 0; for (let k = 0; k < 90; k++) { window.scrollTo(0, 200 + (k % 2) * 6 + k * 4); await new Promise(r => setTimeout(r, 100)); n = Math.max(n, document.querySelectorAll(".rkLight").length); } return n; });
// one that already ran when the scrolling began may finish, so look at the second half only if there was one
T.eq(during, 0, "no light starts while you scroll");
const left = await p.evaluate(() => document.getAnimations().filter(a => a.playState === "finished" && ["both", "forwards"].includes(a.effect.getComputedTiming().fill) && a.effect.target.closest("[data-pf-pager]")).map(a => a.animationName));
T.eq([...new Set(left)], [], "no finished animation in the Profile keeps its picture");
// every other screen of the menu (Michael: "did you check the whole app for this?")
const screens = await p.evaluate(() => { document.querySelector("[data-menu-btn]").click(); return new Promise(r => setTimeout(() => r([...document.querySelectorAll("[data-nav-box] [data-screen]")].map(x => x.dataset.screen)), 500)); });
for (const s of screens.filter(x => x !== "profile")) {
  await p.evaluate(s => { const q = `[data-nav-box] [data-screen="${s}"]`; const go = () => document.querySelector(q).click(); if (document.querySelector(q)) go(); else { document.querySelector("[data-menu-btn]").click(); return new Promise(r => setTimeout(() => { go(); r(); }, 500)); } }, s);
  await p.waitForTimeout(2600);
  const n = L.filter(l => l.drawsContent).length, max = s === "shop" ? 60 : 26; // the Shop shows moving looks: each is its own picture on purpose
  T.ok(n > 0 && n <= max, `${s}: few pictures in memory (${n})`);
}
// endless animations may only move with transform/opacity (the Shop's Season Pass line changed its width: a repaint every frame)
await p.evaluate(() => { const q = '[data-nav-box] [data-screen="shop"]'; document.querySelector("[data-menu-btn]").click(); return new Promise(r => setTimeout(() => { document.querySelector(q).click(); r(); }, 500)); }); await p.waitForTimeout(1500);
T.eq(await p.evaluate(() => document.getAnimations().filter(a => a.animationName === "passGlow").flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k))).filter(k => k === "width")), [], "Shop: the Season Pass line glows without a repaint");
T.eq(h.errors, [], "no page errors");
await h.close();
// 1.11.1: "What do you train today?" with a long date: nothing over the edge, the name of the row stays whole
for (const [lang, width] of [["en", 412], ["de", 360], ["hu", 360], ["uk", 320], ["id", 320]]) {
  const plan = { id: "pS", n: 3, name: "", grp: null, ts: 1, mts: 1, items: [{ id: "k1", sets: 1 }], days: {}, ds: "{}" };
  const g = await start({ lang, viewport: { width, height: 800 }, mobile: true, clock: new Date(2026, 11, 27, 18).getTime(), seed: { history: [entry("2026-12-23", "A", [{ id: "k1", name: "k1", unit: "", res: [9] }])], profile: { plans: { list: [plan], groups: [], seq: 3, del: {}, v: 2, week: {}, wmts: 1 } } } });
  await g.page.click("[data-fstart-go]"); await g.page.waitForSelector("[data-pick-last]"); await g.page.waitForTimeout(500);
  const b = await g.page.evaluate(() => { const box = document.querySelector("[data-start-picker]").getBoundingClientRect(), rows = [...document.querySelectorAll("[data-start-picker]>*")].map(x => x.getBoundingClientRect()), nm = document.querySelector("[data-pick-rec] span span"), w = nm.textContent.trim().split(/\s+/), r = document.createRange(), t = nm.firstChild; let i = 0, broken = 0; for (const x of w) { i = t.data.indexOf(x, i); r.setStart(t, i); r.setEnd(t, i + x.length); if (new Set([...r.getClientRects()].map(q => Math.round(q.top))).size > 1) broken++; i += x.length; } return { over: Math.max(...rows.map(x => x.right - box.right)), broken }; });
  T.ok(b.over < 1 && b.broken === 0, `${lang} ${width}px: the start window fits (${b.over.toFixed(0)} px over the edge, ${b.broken} broken words)`);
  if (process.env.SHOT && lang === "en") await g.page.screenshot({ path: `${process.env.SHOT}-pick.png` });
  await g.close();
}
T.done();
