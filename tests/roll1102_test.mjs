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
T.eq(h.errors, [], "no page errors"); await h.close();
T.done();
