// 1.10.2 (Michael, Dec 22, design video "rolling numbers"): numbers that change while you watch roll like an odometer:
// the rep counter, the streak/level chips, the Shop's diamonds. Only the changed digits move; the plain number stays
// readable in the DOM; reduced motion = no roll.
import { start, T, shot, entry } from "./harness.mjs";
const it = (id, res) => ({ id, name: id, unit: "", res });
const h = await start({ lang: "sk", viewport: { width: 390, height: 820 }, seed: { history: [entry("2026-12-20", "A", [it("k1", [20, 18])])], profile: { name: "Michael" } } });
const p = h.page; await p.waitForTimeout(800);
T.eq((await p.textContent('[data-chip="level"]')).trim(), "1", "the level chip still reads its plain number");
await p.click("[data-start]"); await p.click("[data-warmup-go]"); await p.waitForSelector("[data-done-btn]"); await p.waitForTimeout(400);
T.ok(await p.locator("[data-reps] [data-roll]").count() > 0, "the rep counter is a rolling number");
const before = (await p.textContent("[data-reps]")).trim();
await p.click('[data-counter] > button[aria-label="Viac"]'); await p.waitForTimeout(80);
const mid = await p.$$eval("[data-reps] .rollD", ds => ds.map(d => { const m = new DOMMatrix(getComputedStyle(d, "::after").transform); return m.m42; }));
await shot(p, "roll_mid");
await p.waitForTimeout(800);
const after = (await p.textContent("[data-reps]")).trim();
T.eq(Number(after), Number(before) + 1, `+ adds one (${before} → ${after})`);
const end = await p.$$eval("[data-reps] .rollD", ds => ds.map(d => ({ t: new DOMMatrix(getComputedStyle(d, "::after").transform).m42, h: d.getBoundingClientRect().height, v: Number(d.textContent) })));
T.ok(end.every(x => Math.abs(x.t + x.v * x.h) < 1.5), "every digit column stops exactly on its digit " + JSON.stringify(end));
T.ok(mid.some((m, i) => end[i] && Math.abs(m - end[i].t) > 2), "the changed digit was still rolling right after the tap");
T.ok(await p.$eval("[data-reps] .rollD", d => { const a = getComputedStyle(d, "::after"); return a.transitionProperty.includes("transform"); }), "it moves by transform only");
await p.emulateMedia({ reducedMotion: "reduce" }); await p.waitForTimeout(100);
T.ok(await p.$eval("[data-reps] .rollD", d => getComputedStyle(d, "::after").transitionDuration === "0s"), "reduced motion: no roll");
// at rest it must look exactly like the plain number (Michael, Dec 22: "the 1 is cut off"): the font has no tabular
// figures, a "1" is narrower than a "0", and the column used to be cut at the digit's box and placed off-centre
await p.emulateMedia({ reducedMotion: "no-preference" });
const zlib = await import("zlib");
for (const v of ["110", "1", "47", "908", "111"]) {
  await p.click("[data-reps]"); await p.fill("[data-reps-input]", v); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
  // a twin of the counter with the plain text, placed right over it (same box, same styles)
  await p.evaluate(v => { const o = document.querySelector("[data-reps]"), r = o.getBoundingClientRect(), c = o.cloneNode(true); c.removeAttribute("data-reps"); c.id = "twin"; const f = document.createDocumentFragment(); [...v].forEach(ch => { const sp = document.createElement("span"); sp.className = "tnum"; sp.textContent = ch; f.appendChild(sp); }); c.querySelector("[data-roll]").replaceWith(f); Object.assign(c.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", margin: 0, zIndex: 999, boxSizing: "border-box", background: getComputedStyle(document.body).backgroundColor, visibility: "hidden" }); document.body.appendChild(c); }, v);
  const box = await p.locator("[data-reps]").boundingBox();
  const a = await p.screenshot({ clip: box });
  await p.evaluate(() => { document.getElementById("twin").style.visibility = "visible"; });
  const b = await p.screenshot({ clip: box });
  await p.evaluate(() => document.getElementById("twin").remove());
  const fs = await import("fs"); fs.writeFileSync(`tests/out/roll_rest_${v}.png`, a); fs.writeFileSync(`tests/out/roll_plain_${v}.png`, b);
  const diff = await p.evaluate(async ([a, b]) => { const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; }); const [ia, ib] = await Promise.all([load(a), load(b)]); const c = document.createElement("canvas"); c.width = ia.width; c.height = ia.height; const x = c.getContext("2d"); x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, c.width, c.height).data; x.clearRect(0, 0, c.width, c.height); x.drawImage(ib, 0, 0); const db = x.getImageData(0, 0, c.width, c.height).data; const W = c.width, H = c.height, ink = d => { let x0 = W, x1 = -1, y0 = H, y1 = -1, cols = []; for (let x = 0; x < W; x++) { let on = false; for (let y = 0; y < H * 0.92; y++) { const i = (y * W + x) * 4; if (d[i] > 180 && d[i + 1] > 180) { on = true; if (y < y0) y0 = y; if (y > y1) y1 = y; } } if (on) { if (x < x0) x0 = x; x1 = x; } cols.push(on ? 1 : 0); } let runs = 0; for (let x = 1; x < W; x++) if (cols[x] && !cols[x - 1]) runs++; return [x0, x1, y0, y1, runs + (cols[0] ? 1 : 0)]; }; return [ink(da), ink(db)]; }, [a.toString("base64"), b.toString("base64")]);
  const [ra, rb] = diff, near = ra.every((x, i) => Math.abs(x - rb[i]) <= 1.5);
  T.ok(near, `${v}: at rest it looks like the plain number: same ink box and glyph count (${ra} vs ${rb})`);
}
// "Numbers move? Go tabular": the font has no tabular figures, so every digit sits in a box 1ch wide
T.ok(await p.$$eval("[data-reps] .rollD", ds => ds.length > 0 && ds.every(d => Math.abs(d.getBoundingClientRect().width - ds[0].getBoundingClientRect().width) < 0.5)), "rolling digits all have the same width");
await p.click("[data-done-btn]"); await p.waitForSelector("[data-rest-timer] .tnum", { timeout: 5000 }).catch(() => {});
const tw = await p.$$eval("[data-rest-timer] .tnum", ds => ds.map(d => d.getBoundingClientRect().width));
T.ok(tw.length > 0 && tw.every(w => Math.abs(w - tw[0]) < 0.5), `the rest countdown's digits all have the same width (${tw.map(Math.round)})`);
const w1 = await p.$eval("[data-rest-timer] .tnum", d => d.parentElement.getBoundingClientRect().width); await p.waitForTimeout(2100);
const w2 = await p.$eval("[data-rest-timer] .tnum", d => d.parentElement.getBoundingClientRect().width);
T.ok(Math.abs(w1 - w2) < 0.5, `the countdown keeps its width while it runs (${Math.round(w1)} → ${Math.round(w2)})`);
T.eq(h.errors, [], "no page errors"); await h.close();
T.done();
