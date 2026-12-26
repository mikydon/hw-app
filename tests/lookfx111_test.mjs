// The profile effects (Michael, Dec 26, 2026): nothing inside each other, nothing pops up or vanishes in the middle,
// butterflies fly head first, flakes, hearts and notes don't spin, every effect runs at the same speed of the screen.
import { FX, field, frames } from "../src/lookfx.js";
import { start, entry, T } from "./harness.mjs";
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const SIZES = [[380, 340], [360, 190], [170, 122], [56, 56]];
for (const id of Object.keys(FX)) {
  let touch = 0, pop = 0, back = 0, jump = 0, late = 0, starts = 0, idle = 0, worst = 1e9, spin = 0, blank = 0, secs = 0;
  for (const [W, H] of SIZES) {
    const f = field(id, W, H, { rnd }), A = Array.from({ length: f.n }, (_, i) => f.next(i, 0, true)); starts += f.n;
    const step = 0.1, end = 90;
    for (let t = 0; t < end; t += step) {
      const on = [];
      for (let i = 0; i < f.n; i++) {
        if (t > A[i].t0 + A[i].P.dur) { A[i] = f.next(i, t); starts++; if (A[i].t0 - t > 6) late++;
          const P = A[i].P, a = P.at(0), b = P.at(P.dur), out = q => q.o < 0.03 || q.x + P.hx <= 0.5 || q.x - P.hx >= W - 0.5 || q.y + P.hy <= 0.5 || q.y - P.hy >= H - 0.5;
          if (!(P.g.y0 ? out(b) : out(a) && out(b))) pop++;
          for (let c = 1, n = Math.ceil(P.dur / 0.05), p0 = P.at(0); c <= n; c++) { const p = P.at((P.dur * c) / n), d = Math.hypot(p.x - p0.x, p.y - p0.y) / (P.dur / n); if (d > (P.g.v ? P.g.v[1] * 1.3 : 0) + 130) jump++;
            if (["flake", "heart", "note", "dot"].includes(P.g.k) && Math.abs(p.z) > 8) spin++;
            if (P.g.mv === "fly" && c > 1) { const h = ((Math.atan2(p.y - p0.y, p.x - p0.x) * 180) / Math.PI + 90 - p.z) % 360, dh = Math.abs(((h + 540) % 360) - 180); if (dh > 25) back++; } p0 = p; }
        }
        const a = A[i]; if (t >= a.t0 && t <= a.t0 + a.P.dur) on.push([a, a.P.at(t - a.t0)]);
      }
      const see = on.filter(([, q]) => q.o > 0.05 && q.x > 0 && q.x < W && q.y > 0 && q.y < H).length; secs++; if (!see) blank++;
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const [a, p] = on[i], [b, q] = on[j]; if (a.P.g.free || b.P.g.free) continue;
        const d = Math.max(Math.abs(p.x - q.x) - a.P.hx - b.P.hx, Math.abs(p.y - q.y) - a.P.hy - b.P.hy); worst = Math.min(worst, d); if (d < -1.5) touch++; }
    }
  }
  const slow = ["fx_meteors", "fx_comet", "fx_stars", "fx_butterflies"].includes(id) ? 0.75 : 0.35;
  T.ok(!touch && !pop && !back && !jump && !spin && late <= starts * 0.04 && blank / secs < slow, `${id}: ${starts} starts, touching ${touch} (closest ${worst.toFixed(1)}), pops ${pop}, backwards ${back}, jumps ${jump}, spins ${spin}, long waits ${late}, empty ${((100 * blank) / secs).toFixed(0)} %`);
}

// in the app: every thing is one Web Animation of transform/opacity (runs with the screen's own speed), nothing overlaps
// for real, a card that is off stands still, the storm lies behind the photo, "reduce motion" = no movement
{
  const hist = Array.from({ length: 6 }, (_, i) => entry(`2026-11-0${i + 1}`, "A", [{ id: "k1", name: "Push-up", unit: "", res: [12] }], { dur: 900 }));
  const open = async (fx) => { const h = await start({ viewport: { width: 412, height: 900 }, seed: { history: hist, profile: { name: "Michael", shop: { buys: [{ i: "l0", w: fx, p: 0, ts: 1 }, { i: "l1", w: "f_thorn", p: 0, ts: 2 }] }, look: { fx, frame: "f_thorn" } } } }); await h.page.click("[data-menu-btn]"); await h.page.click('[data-screen="profile"]'); await h.page.waitForTimeout(900); return h; };
  await Promise.all(["fx_lanterns", "fx_cards", "fx_lightning", "fx_butterflies"].map(async fx => {
    const h = await open(fx), r = await h.page.evaluate(async () => {
      const F = document.querySelector("[data-pf-hero] [data-lk-field]"), el = [...F.children], bad = new Set(), at = e => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.m41, m.m42]; };
      for (const e of el) for (const a of e.getAnimations()) { if (a.effect.getTiming().easing !== "linear") bad.add("easing"); for (const k of a.effect.getKeyframes()) for (const p in k) if (!["offset", "computedOffset", "easing", "composite", "transform", "opacity"].includes(p)) bad.add(p); }
      let frames = 0, stuck = 0, last = el.map(at); const t0 = performance.now(); while (performance.now() - t0 < 1500) { await new Promise(requestAnimationFrame); frames++; const now = el.map(at); if (now.every((p, i) => p[0] === last[i][0] && p[1] === last[i][1])) stuck++; last = now; }
      const st = document.querySelector("[data-look-fx-back]"), ph = document.querySelector("[data-pf-hero] [data-look-frame]"); let over = null;
      if (st) { const b = ph.getBoundingClientRect(), pe = [...st.querySelectorAll("*"), st]; pe.forEach(x => (x.style.pointerEvents = "auto")); ph.style.pointerEvents = "auto"; over = [.2, .5, .8].some(q => st.contains(document.elementFromPoint(b.left + b.width * q, b.top + b.height * .3))); }
      return { n: el.length, bad: [...bad], frames, stuck, over };
    });
    T.ok(r.n >= 4 && !r.bad.length && r.stuck <= r.frames * 0.1, `${fx} on the profile: ${r.n} things, moved in ${r.frames - r.stuck} of ${r.frames} pictures ${r.bad}`);
    if (fx === "fx_lightning") T.eq(r.over, false, "the storm's clouds lie behind the photo and its frame");
    if (fx === "fx_cards") T.eq(await h.page.evaluate(async () => { const F = document.querySelector("[data-pf-hero] [data-lk-field]"), e = F.firstChild, w = q => new Promise(r => setTimeout(r, q)), at = () => getComputedStyle(e).transform; F.parentElement.classList.add("lkOff"); await w(700); const a = at(); await w(400); const b = at(); F.parentElement.classList.remove("lkOff"); await w(900); return [a === b, at() !== b]; }), [true, true], "switched off = stands still, back on = goes on from there");
    T.eq(h.errors, [], fx + ": no errors"); await h.close();
  }));
  const h = await start({ viewport: { width: 412, height: 900 }, seed: { history: hist, profile: { name: "Michael", shop: { buys: [{ i: "l0", w: "fx_lanterns", p: 0, ts: 1 }] }, look: { fx: "fx_lanterns" } } } });
  await h.page.emulateMedia({ reducedMotion: "reduce" }); await h.page.click("[data-menu-btn]"); await h.page.click('[data-screen="profile"]'); await h.page.waitForTimeout(900);
  T.eq(await h.page.evaluate(() => { const c = [...document.querySelector("[data-pf-hero] [data-lk-field]").children]; return [c.some(e => e.getAnimations().length), c.filter(e => e.style.transform).length === c.length]; }), [false, true], "reduce motion: the lanterns stand still, spread out"); await h.close();
}
// rings on water (Michael, Dec 26: "realistic, like circles on water, and no colour"): drawn waves, white and black only, several
// behind each other, moving in every picture; off = still; without WebGL and with "reduce motion" there is something to see too
{
  const open = async o => { const h = await start({ viewport: { width: 412, height: 900 }, ...o, seed: { profile: { name: "Michael", shop: { buys: [{ i: "l0", w: "fx_rings", p: 0, ts: 1 }] }, look: { fx: "fx_rings" } } } }); if (o && o.still) await h.page.emulateMedia({ reducedMotion: "reduce" }); await h.page.click("[data-menu-btn]"); await h.page.click('[data-screen="profile"]'); await h.page.waitForTimeout(1500); return h; };
  const h = await open(), r = await h.page.evaluate(async () => {
    const cv = document.querySelector("[data-pf-hero] [data-lk-water] canvas"), t = document.createElement("canvas"), x = t.getContext("2d", { willReadFrequently: true }), grab = () => new Promise(q => requestAnimationFrame(() => { t.width = cv.width; t.height = cv.height; x.drawImage(cv, 0, 0); q(x.getImageData(0, 0, t.width, t.height).data); }));
    let col = 0, lit = 0, dark = 0, waves = 0, same = 0, last = null, n = 0, top = 0; const t0 = performance.now();
    while (performance.now() - t0 < 6000) { const d = await grab(); n++; let sum = 0;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; sum = (sum * 31 + a) | 0; if (a < 8) continue; top = Math.max(top, a); if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 40 && a > 40) col++; if (d[i] > 128) lit++; else dark++; }
      for (let y = 4; y < t.height; y += 9) { let c = 0, was = 0; for (let k = 0; k < t.width; k++) { const i = (y * t.width + k) * 4, v = d[i + 3] < 14 ? 0 : d[i] > 128 ? 1 : -1; if (v && v !== was) { c++; was = v; } } waves = Math.max(waves, c); }
      if (sum === last) same++; last = sum; await new Promise(q => setTimeout(q, 120)); }
    const w = q => new Promise(e => setTimeout(e, q)), F = cv.closest("[data-look-fx]"), pic = async () => { await grab(); return t.toDataURL().length; }; F.classList.add("lkOff"); await w(700); const calls = []; const o = WebGLRenderingContext.prototype.drawArrays; WebGLRenderingContext.prototype.drawArrays = function (...a) { calls.push(1); return o.apply(this, a); }; await w(500); const off = calls.length; F.classList.remove("lkOff"); await w(1200);
    return { n, col, lit, dark, waves, same, top, off, on: calls.length };
  });
  T.ok(!r.col && r.lit > 500 && r.dark > 500, `water: only white and black, ${r.lit} bright and ${r.dark} dark points, coloured ${r.col}`);
  T.ok(r.waves >= 8, `water: many waves behind each other (${r.waves} changes of light and dark in one row)`); T.ok(r.top <= 165, `water never covers what is under it (strongest ${(r.top / 2.55).toFixed(0)} %)`);
  T.ok(r.same <= 1, `water moves in every picture (${r.n - r.same} of ${r.n})`); T.ok(r.off === 0 && r.on > 3, `water off = stands still (${r.off}), on = goes on (${r.on})`); T.eq(h.errors, [], "water: no errors"); await h.close();
  const b = await open({ init: () => { window.__hwNoWater = 1; } }); T.eq(await b.page.locator('[data-pf-hero] [data-lk-field="fx_rings"] [data-lk-thing="ring"]').count() > 0, true, "without WebGL: simple rings"); T.eq(b.errors, [], "no errors without WebGL"); await b.close();
  const st = await open({ still: true }); T.eq(await st.page.evaluate(async () => { const o = WebGLRenderingContext.prototype.drawArrays; let n = 0; WebGLRenderingContext.prototype.drawArrays = function (...a) { n++; return o.apply(this, a); }; await new Promise(q => setTimeout(q, 600)); return [n, document.querySelector("[data-lk-water] canvas").width > 100]; }), [0, true], "reduce motion: the water stands still"); await st.close();
}
T.done();
