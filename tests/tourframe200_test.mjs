// The frame of the guide stands evenly around what it is about (Michael, Jan 1, 2027: "the bubble doesn't show Start day A in the middle of it").
// Walks every chapter; the lit thing is measured on the picture: a screenshot with it minus one without it. node tests/tourframe200_test.mjs [phone pc] [chapters]
import { start, T, entry, shot } from "./harness.mjs"; import zlib from "zlib";
const want = process.argv.slice(2), W = { phone: [390, 844], small: [360, 640], pc: [1280, 800] }, which = Object.keys(W).filter(k => want.includes(k)), chs = want.filter(x => /^\d+$/.test(x)).map(Number), lang = (want.find(x => x.startsWith("lang=")) || "lang=en").slice(5);
// a PNG from Chromium: 8 bits, 3 or 4 channels, no interlacing
const png = b => { let o = 8, w, h, c, d = []; while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString("ascii", o + 4, o + 8); if (t === "IHDR") { w = b.readUInt32BE(o + 8); h = b.readUInt32BE(o + 12); c = b[o + 17] === 6 ? 4 : 3; } if (t === "IDAT") d.push(b.subarray(o + 8, o + 8 + n)); o += n + 12; } const r = zlib.inflateSync(Buffer.concat(d)), s = w * c, p = Buffer.alloc(s * h); for (let y = 0; y < h; y++) { const f = r[y * (s + 1)]; for (let x = 0; x < s; x++) { const i = y * s + x, a = x >= c ? p[i - c] : 0, u = y ? p[i - s] : 0, q = x >= c && y ? p[i - s - c] : 0, e = a + u - q, pa = Math.abs(e - a), pu = Math.abs(e - u), pq = Math.abs(e - q); p[i] = r[y * (s + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pu && pa <= pq ? a : pu <= pq ? u : q][f]; } } return { w, h, c, p }; };
const box = (A, B, lim) => { let l = 1e9, t = 1e9, r = -1, b = -1; for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const i = (y * A.w + x) * A.c; if (Math.abs(A.p[i] - B.p[i]) + Math.abs(A.p[i + 1] - B.p[i + 1]) + Math.abs(A.p[i + 2] - B.p[i + 2]) > lim) { l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + 1); b = Math.max(b, y + 1); } } return r < 0 ? null : { l, t, r, b }; };
const NOW = new Date(2026, 11, 29, 14), key = i => { const d = new Date(NOW); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const IT = id => ({ id, name: "x", unit: "", res: [12, 12, 12] }), hist = Array.from({ length: 14 }, (_, i) => entry(key((14 - i) * 2), "ABC"[i % 3], ["k1", "r1", "n1", "b5"].map(IT)));
// looked at on big pictures (Jan 2027): the dark row of times on the dark floor (1.10), the frame is even, the measure sees less or more: a dark card on a dark wall (4.1, 9.5), the soft shadow of a sign (1.13, 1.15), a shelf from edge to edge (2.4, 4.10, 9.3)
// a tab is framed by its whole shape (9.7, 10.3), a board that ends with empty chalkboard (4.17), a plant with its shadow on one side (1.4), the clip of the next board (10.2)
const LOOKED = ["1.4", "1.10", "1.13", "1.15", "2.4", "4.1", "4.10", "4.17", "9.3", "9.5", "9.7", "10.2", "10.3"];
const walk = async (n, list) => {
  const [w, hh] = W[n], h = await start({ lang, clock: NOW.getTime(), mobile: n !== "pc", viewport: { width: w, height: hh }, init: () => { window.__hwNo3d = 1; window.__hwTourEl = 1; }, seed: { tour: true, history: hist, profile: { tourDone: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, ui: { tourPl3: 1, tourAuto: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, kcal: { sex: "m", height: 180, weight: 80, activity: 1.55, goal: { type: "maintain" }, log: { [key(0)]: [{ ts: NOW.getTime() - 4e6, kcal: 420, note: "Oats" }] } } } }), p = h.page, wait = t => p.waitForTimeout(t);
  await p.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
  for (const ch of list) {
    if (n === "pc") await p.evaluate(() => { const b = document.querySelector("[data-side-nav] [data-tour-open], [data-tour-open]"); if (b) b.click(); else document.querySelector("[data-menu-btn]")?.click(); }); else { await p.evaluate(() => document.querySelector(".drawerOn [data-tour-open]") || document.querySelector("[data-menu-btn]")?.click()); await wait(350); await p.evaluate(() => document.querySelector("[data-tour-open]").click()); }
    await p.waitForSelector(`[data-tour-ch="${ch}"]`); await p.evaluate(c => document.querySelector(`[data-tour-ch="${c}"]`).click(), ch); let seen = 0;
    for (let i = 0; i < 40; i++) {
      if (!(await p.waitForSelector("[data-tour-bubble]", { timeout: 9000 }).catch(() => null))) break; await wait(700);
      const s = await p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, H = document.querySelector("[data-tour-hole]"), t = document.querySelector("[data-tour]"), a = document.querySelector("[data-tour-bubble] > span[aria-hidden]"), e = window.__hwTourEl; return { step: +t.dataset.tourStep, done: t.dataset.tourDone === "1", hole: H && R(H), bub: R(document.querySelector("[data-tour-bubble]")), open: H && H.dataset.tourHole === "open", arrow: a && a.style.transform ? R(a) : null, el: e && e.getBoundingClientRect ? [e.tagName, ...[...e.attributes].filter(x => x.name.startsWith("data-")).map(x => x.name).slice(0, 3)].join(" ") : "" }; });
      const name = `${n} ${ch}.${s.step + 1} ${s.el}`;
      if (s.hole && !s.done) {
        seen++; const c = { x: Math.max(0, Math.floor(s.hole.l - 14)), y: Math.max(0, Math.floor(s.hole.t - 14)) }; c.width = Math.min(w - c.x, Math.ceil(s.hole.r - c.x + 14)); c.height = Math.min(hh - c.y, Math.ceil(s.hole.b - c.y + 14));
        await p.evaluate(() => { document.querySelector("[data-tour]").style.visibility = "hidden"; [...document.querySelectorAll("[data-tour] *")].forEach(e => { e.style.visibility = "hidden"; }); }); const A = png(await p.screenshot({ clip: c }));
        await p.evaluate(() => { const e = window.__hwTourEl; window.__o = [e, ...(window.__hwTourAnd || [])].map(z => [z, z.style.opacity]); window.__o.forEach(z => z[0].style.setProperty("opacity", "0", "important")); }); const B = png(await p.screenshot({ clip: c })); await p.evaluate(() => { window.__o.forEach(z => { z[0].style.opacity = z[1]; }); document.querySelector("[data-tour]").style.visibility = ""; [...document.querySelectorAll("[data-tour] *")].forEach(e => { e.style.visibility = ""; }); });
        // two limits: a dark card on a dark wall is only seen by the sharp one, the soft shadow of a light one only by it too
        const G = [30, 66, 130].map(k => box(A, B, k)).filter(Boolean).map(q => ({ l: q.l + c.x - s.hole.l, r: s.hole.r - q.r - c.x, t: q.t + c.y - s.hole.t, b: s.hole.b - q.b - c.y }));
        if (G.length) { const big = s.open || s.hole.b - s.hole.t > hh * 0.55 || s.hole.b >= hh - 8, near = (a, b) => G.some(x => G.some(y => Math.abs(x[a] - y[b]) <= 3.6)), good = near("l", "r") && (big || near("t", "b"));
          T.ok(good || LOOKED.includes(`${ch}.${s.step + 1}`), `${name}: the same room on both sides ` + JSON.stringify(G.map(g => Object.values(g).map(v => Math.round(v * 10) / 10)))); if (!good || want.includes("pics")) await shot(p, `tf_${n}_${ch}_${s.step + 1}`); } else { T.ok(false, name + ": nothing is lit"); await shot(p, `tf_${n}_${ch}_${s.step + 1}`); }
        if (s.arrow) { const ax = (s.arrow.l + s.arrow.r) / 2, hx = (s.hole.l + s.hole.r) / 2; T.ok(Math.abs(ax - hx) <= 1.5 || Math.min(ax - s.bub.l, s.bub.r - ax) < 24, `${name}: the arrow points to its middle`, [ax, hx]); }
        T.ok(s.bub.t >= 0 && s.bub.b <= hh + 1, `${name}: the bubble is whole on the screen`);
      }
      const before = s.step; await p.evaluate(() => (document.querySelector("[data-tour-next]") || { click() {} }).click()); if (s.done) break; await p.waitForFunction(b => { const t = document.querySelector("[data-tour]"); return !t || +t.dataset.tourStep !== b; }, before, { timeout: 9000 }).catch(() => {});
    }
    T.ok(seen > 0, `${n}: chapter ${ch} walked, ${seen} frames`); await wait(400);
  }
  T.ok(!h.errors.length, n + ": no errors " + h.errors.join()); await h.close();
};
for (const k of which.length ? which : Object.keys(W)) await walk(k, chs.length ? chs : [1, 2, 4, 5, 6, 7, 8, 9, 10]);
T.done();
