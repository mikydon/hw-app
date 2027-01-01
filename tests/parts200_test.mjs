// 2.0.0, third review (Michael, Dec 28, 2026). chips: the level and the streak in the top bar have one width whatever the number is, up to four
// digits are whole, a longer one slides to its end and back, with reduced motion it is short (12K). frames: on a tablet on its side and on a PC only the menu has a frame,
// the room goes on to the right edge, blurred, every button is on the screen and the shelves of the Shop go from edge to edge; none: phones have none of it.
//   node tests/parts200_test.mjs [chips|frames|none|bins]
// bins: a bin (delete) is red everywhere and can be seen on what it lies on (at least 3:1).
import { start, entry } from "./harness.mjs";
const only = process.argv[2]; let bad = 0; const ok = (c, n, x = "") => { if (!c) bad++; console.log(`${c ? "ok" : "FAIL"}  ${n}${c ? "" : "  " + JSON.stringify(x)}`); };
const T0 = Date.now(), day = i => new Date(T0 - i * 864e5).toISOString().slice(0, 10), H = n => Array.from({ length: n }, (_, k) => entry(day((n - k) * 2 - 1), "ABC"[k % 3], [["k1", 20], ["row1", 18], ["n1", 25]].map(([id, r]) => ({ id, name: id, unit: "", res: [r, r - 1, r - 2] }))));
const open = async (n, w, hh, lang = "sk") => { const h = await start({ viewport: { width: w, height: hh }, dpr: 1, gl: 1, mobile: w < 900, lang, seed: { history: H(n), profile: { name: "Michael" }, ui: { tour111: 1, tour200: 1, tourOff: true, whatsNew: 1 } } }); await h.page.waitForTimeout(1000); return h; };
const tap = (p, s) => p.evaluate(s => { const b = document.querySelector(s); b?.click(); return !!b; }, s), wait = (p, ms) => p.waitForTimeout(ms);
const chips = p => p.evaluate(() => Object.fromEntries(["streak", "level"].map(k => { const b = document.querySelector(`[data-chip="${k}"]`); if (!b) return [k, null]; const n = b.querySelector("[data-chip-num]"), r = n.firstElementChild.getBoundingClientRect(), o = n.getBoundingClientRect(); return [k, { n: +n.dataset.chipNum, w: Math.round(b.getBoundingClientRect().width), text: n.textContent, over: Math.round(r.width - o.width), left: Math.round(r.left - o.left), right: Math.round(r.right - o.right), aria: b.getAttribute("aria-label") }]; })));
const P = {
  chips: async () => {
    const W = {};
    await Promise.all([3, 40, 365, 1234, 10200].map(async n => {
      const h = await open(n, 390, 844), p = h.page, c = await chips(p), room = await p.evaluate(() => { const b = document.querySelector('[data-chip="streak"]'), i = b.querySelector("svg, img").getBoundingClientRect(), n = b.querySelector("[data-chip-num]").firstElementChild.getBoundingClientRect(); return [n.left - i.right, b.getBoundingClientRect().right - n.right].map(Math.round); }); if (n < 10000) ok(room[0] >= 1 && room[1] >= 5, `streak ${n}: it does not touch the flame or the edge`, room); W[n] = [c.streak.w, c.level.w]; ok(c.streak.n === n && c.streak.aria.includes(String(n)), `streak ${n}: the right number, also for a screen reader`, c.streak);
      if (n < 10000) ok(c.streak.over <= 8 && c.streak.left >= -4, `streak ${n}: all of it fits`, c.streak);
      else {
        let lo = 99, hi = -99; for (let i = 0; i < 40; i++) { const q = (await chips(p)).streak; lo = Math.min(lo, q.right); hi = Math.max(hi, q.left); await wait(p, 200); } ok(c.streak.over > 4 && lo <= 1 && hi >= -1 , `streak ${n}: it slides to its end and back`, [c.streak, lo, hi]);
        await p.emulateMedia({ reducedMotion: "reduce" }); await p.reload(); await wait(p, 1200); const q = (await chips(p)).streak; ok(q.text === "10K" && q.over <= 1, "reduced motion: the short form, nothing moves", q);
      }
      ok(!h.errors.length, `streak ${n}: no errors`, h.errors); await h.close();
    }));
    ok(new Set(Object.values(W).flat()).size === 1, `one width for every number (${W[3][0]} px)`, W);
  },
  // only the menu is framed; where a room is on the left, its picture goes on to the right edge, blurred; the Shop is one wall with shelves from edge to edge
  frames: async () => {
    const box = p => p.evaluate(() => {
      const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }, nav = document.querySelector("[data-side-nav]"), pen = document.querySelector("[data-side-nav] [data-nav-pencil]"), cut = [], x0 = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--side")) || 0;
      for (const e of document.querySelectorAll(".appRoot button, .appRoot [data-room-tag], .appRoot [data-stone-tag], [data-topbar] button")) { if (nav && nav.contains(e)) continue; if (!e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const b = r(e); if (b[2] - b[0] < 4 || b[3] < 30 || b[1] > innerHeight - 30 || e.dataset.roomTap || e.closest("[aria-hidden='true']")) continue; if (b[0] < x0 + 5 || b[2] > innerWidth - 5) { let q = e.parentElement, sc = false; while (q) { const o = getComputedStyle(q).overflowX; if (o === "auto" || o === "scroll") sc = true; q = q.parentElement; } if (!sc) cut.push([e.textContent.slice(0, 20) || e.getAttribute("aria-label"), b]); } }
      const B = [...document.querySelectorAll('[data-side-blur="1"]')].map(c => { const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let lo = 255, hi = 0, clear = 0; for (let i = 0; i < x.length; i += 4) { const l = 0.3 * x[i] + 0.6 * x[i + 1] + 0.1 * x[i + 2]; lo = Math.min(lo, l); hi = Math.max(hi, l); if (x[i + 3] < 250) clear++; } return { box: r(c), lo: Math.round(lo), hi: Math.round(hi), clear }; });
      return { B, nav: nav && r(nav), pen: pen && r(pen), cut, x0, wide: document.documentElement.scrollWidth - innerWidth, shelf: [...document.querySelectorAll("[data-store-shelf]")].map(r) };
    });
    await Promise.all([[1280, 800, "sk"], [1024, 768, "de"], [1600, 900, "uk"]].map(async ([w, hh, lang]) => {
      const h = await open(40, w, hh, lang), p = h.page, n = `${w}×${hh} ${lang}`, side = w >= 1100;
      const look = async (name, room) => { const b = await box(p); if (room) { const L = b.B.filter(x => x.box[0] <= 0), q = b.B.find(x => x.box[0] > 0) || { box: [] }, mid = (b.x0 + w) / 2; ok(L.length === (b.nav ? 1 : 0) && L.every(l => l.box[2] >= b.x0 && l.box[1] <= 0 && l.box[3] >= hh && !l.clear && l.hi - l.lo > 8), `${n} ${name}: behind the menu the picture goes on too, blurred`, L); ok(b.B.length === L.length + 1 && q.box[2] >= w && q.box[1] <= 0 && q.box[3] >= hh && q.box[0] < mid + 1 && q.box[0] > mid - 130 && !q.clear && q.hi - q.lo > 8 && q.hi < 150, `${n} ${name}: the room goes on to the right edge, blurred and dark enough`, [b.B, mid]); } else ok(!b.B.length, `${n} ${name}: no blur where there is no room`, b.B); ok(!b.cut.length, `${n} ${name}: every button is on the screen`, b.cut); ok(b.wide <= 0, `${n} ${name}: nothing sticks out sideways`, b.wide); return b; };
      const a = await look("home", 1); if (side) { ok(a.nav[0] === 12 && a.nav[1] === 12 && a.nav[3] === hh - 12 && a.nav[2] === a.x0 - 12, `${n}: the menu in its frame with the same gap on all sides`, a); ok(a.pen[0] - a.nav[0] < 40, `${n}: the pencil is on the left`, a.pen); }
      for (const s of ["plans", "calories", "history", "friends", "game", "shop", "profile", "settings"]) { if (!side) { await tap(p, "[data-menu-btn]"); await wait(p, 450); } await tap(p, `:is([data-nav-box] [data-screen="${s}"], [data-menu-me][data-screen="${s}"])`); await wait(p, 900); const b = await look(s, s === "history" || s === "profile"); if (s === "shop") ok(b.shelf.length >= 3 && b.shelf.every(q => q[0] === b.x0 && q[2] === w), `${n} shop: every shelf goes from edge to edge`, b.shelf); if (s === "history") for (const i of [1, 2]) { await tap(p, `[data-hist-tab="${i}"]`); await wait(p, 700); await look(`history ${i}`, 1); } }
      if (!side) { await tap(p, "[data-menu-btn]"); await wait(p, 450); } await tap(p, `[data-nav-box] [data-screen="train"]`); await wait(p, 900); await tap(p, "[data-fstart-go]"); await wait(p, 800); await look("warm-up", 1); await tap(p, "[data-warm-skip]"); await wait(p, 900); await look("workout", 1); await tap(p, "[data-key-main]"); await wait(p, 900); await look("rest", 1);
      ok(!h.errors.length, `${n}: no errors`, h.errors); await h.close();
    }));
  },
  bins: async () => {
    const pl = (id, name, ids) => ({ id, n: 1, name, ts: 1, mts: 1, items: ids.map(id => ({ id, sets: 3 })) }), plans = { v: 2, list: [pl("pa", "Home", ["k1", "row1"])], groups: [], seq: 5, del: {}, week: { 1: "pa" }, wmts: 1 };
    const h = await start({ viewport: { width: 390, height: 844 }, dpr: 1, gl: 1, mobile: true, lang: "sk", seed: { history: H(12), profile: { name: "Michael", plans }, ui: { tour111: 1, tour200: 1, tourOff: true, whatsNew: 1 } } }), p = h.page; await wait(p, 900);
    const bin = async (q, paper) => { const c = await p.evaluate(q => { const b = document.querySelector(q), s = b && b.querySelector("svg"); return s ? getComputedStyle(s).color + "|" + [...s.querySelectorAll("*")].map(x => x.getAttribute("fill")).join() : null; }, q); const m = c && c.match(/\d+/g).slice(0, 3).map(Number); ok(m && m[0] > m[1] + 90 && m[0] > m[2] + 90, `${q}: red`, c); if (!m) return; const L = v => { const a = v.map(x => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }, x = L(m), y = L(paper ? [240, 228, 204] : [30, 54, 46]), k = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); ok(k >= 3, `${q}: easy to see (${k.toFixed(1)}:1)`, k); };
    await tap(p, "[data-menu-btn]"); await wait(p, 500); await tap(p, '[data-screen="plans"]'); await wait(p, 1200); await tap(p, '[data-plans-seg="mine"]'); await wait(p, 900); await bin("[data-week-clear]", 1);
    await tap(p, "[data-week-clear]"); await wait(p, 500); await p.screenshot({ path: process.env.PIC ? process.env.PIC + "0.png" : undefined }); await tap(p, "[data-no]"); await p.keyboard.press("Escape"); await wait(p, 400);
    if (process.env.PIC) await p.screenshot({ path: process.env.PIC + "1.png" }); await tap(p, '[data-plan-card="pa"]'); await wait(p, 1100); await bin("[data-plan-del]", 1); await bin("[data-plan-rm]", 1); if (process.env.PIC) await p.screenshot({ path: process.env.PIC + "2.png" });
    ok(!h.errors.length, "no errors", h.errors); await h.close();
  },
  none: async () => { await Promise.all([[390, 844], [844, 390], [820, 1180]].map(async ([w, hh]) => { const h = await open(12, w, hh), p = h.page, r = await p.evaluate(() => [document.querySelectorAll("[data-side-blur]").length, document.querySelectorAll("[data-side-nav]").length]); ok(!r[0] && !r[1], `${w}×${hh}: a phone or an upright tablet has the plain room, no menu at the side`, r); await h.close(); })); },
};
await Promise.all(Object.keys(P).filter(k => !only || k === only).map(k => P[k]()));
console.log(bad ? `${bad} FAILED` : "all ok"); process.exit(bad ? 1 : 0);
