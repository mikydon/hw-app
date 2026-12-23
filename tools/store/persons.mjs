// The 3D person on a transparent background, straight from the app (for the feature graphic and the README picture):
// T=9000 N=165 for whole repetitions (moves.py)
// node tools/store/persons.mjs → store/out/persons/<exercise>_<n>.png (frames of one repetition) and flex.png
import { start, entry } from "../../tests/harness.mjs";
import fs from "node:fs";
const OUT = process.env.OUT || new URL("../../store/out/persons/", import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const N = +(process.env.N || 40), IDS = (process.env.IDS || "k1,n1,row1,b2").split(",");
const save = (f, u) => fs.writeFileSync(OUT + f, Buffer.from(u.split(",")[1], "base64"));
await Promise.all(IDS.map(async id => {
  const h = await start({ gl: true, dpr: 2, viewport: { width: 1000, height: 1000 }, init: () => { window.__hwTestHooks = 1; } }), p = h.page;
  await p.evaluate(i => window.__hwHowTo(i), id); await p.waitForSelector("[data-how-wide] canvas, .sheetBox canvas"); await p.waitForTimeout(1200);
  const fr = await p.evaluate(async ([n, T]) => { const c = document.querySelector(".sheetBox canvas"), r = [], t0 = performance.now(); for (let k = 0; k < n; k++) { while (performance.now() - t0 < k * T / n) await new Promise(requestAnimationFrame); r.push(c.toDataURL()); } return r; }, [N, +(process.env.T || 6000)]);
  fr.forEach((u, k) => save(`${id}_${String(k).padStart(2, "0")}.png`, u)); await h.close();
}));
