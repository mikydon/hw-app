// 1.11.0: figures for the library's bodyweight and free-weight exercises, and 6 new exercises.
import { start, T, shot } from "./harness.mjs";
const { FIGS2, FIG_LAB } = await import("../src/figs2.js"), { LIB } = await import("../src/exlib.js"), { RANK_AT, EX_GROUPS } = await import("../src/ranks.js");
const NEW = ["bw_crunch", "bw_mountain_climber", "bw_russian_twist", "bw_donkey_kick", "bw_jump_squat", "bw_burpee"];
T.eq(Object.keys(LIB).filter(id => /^(bw|fw)_/.test(id) && !FIGS2[id]), [], "every bodyweight and free-weight library exercise has a figure");
T.eq(Object.values(FIG_LAB).flat().filter(id => !FIGS2[id] && !(/^m[cx]_/.test(id) && LIB[id])) /* machines: 3D only, gym3d111_test */, [], "labels only for real figures");
T.ok(NEW.every(id => LIB[id] && RANK_AT[id] && RANK_AT[id].length === 8) && !EX_GROUPS.flat().some(id => NEW.includes(id)), "6 new exercises with ranks, none of them in the Ranked groups");
// limbs: no target farther than the limb is long (a hand or a foot would float), nothing below the floor
{ const FL = { torso: 26, ua: 15, fa: 14, th: 20, sh: 20 }, bad = [];
  for (const [id, ps] of Object.entries(FIGS2)) ps.forEach((p, k) => { const fl = { ...FL, ...(p.fl || {}) }, r = a => a * Math.PI / 180, dir = (q, a, l) => [q[0] + l * Math.cos(r(a)), q[1] + l * Math.sin(r(a))], sh = dir(p.hip, p.torso, fl.torso), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    [0, 1].forEach(i => { if (i && !p.front && (p.hide || []).includes("farArm")) return; const s = p.front ? dir(sh, p.torso + 90, i ? 9 : -9) : sh, l = p.elbows ? Math.max(d(s, p.elbows[i]) - fl.ua, d(p.elbows[i], p.hands[i]) - fl.fa) : d(s, p.hands[i]) - fl.ua - fl.fa; if (l > 2.2) bad.push(`${id}#${k} arm ${i} +${l.toFixed(1)}`); });
    [0, 1].forEach(i => { if (p.nolegs || (i && (p.hide || []).includes("farLeg"))) return; const h = p.front ? dir(p.hip, p.torso + 90, i ? 5 : -5) : p.hip, l = d(h, p.feet[i]) - fl.th - fl.sh; if (l > 2.2) bad.push(`${id}#${k} leg ${i} +${l.toFixed(1)}`); });
    if ([...p.hands, ...p.feet, p.hip].some(q => q[1] > 94.6 || q[1] < -1 || q[0] < 0 || q[0] > 120)) bad.push(`${id}#${k} off the picture`); });
  T.eq(bad, [], "hands and feet reach where they should, nothing under the floor"); }
const ids = Object.keys(FIGS2), hooks = () => { window.__hwTestHooks = 1; window.__hwNo3d = 1; };
await Promise.all([["en", 360, "black"], ["de", 320, "light"], ["uk", 340, "navy"], ["ja", 360, "black"]].map(async ([lang, width, theme], n) => {
  const h = await start({ lang, viewport: { width, height: 740 }, init: hooks, seed: { settings: { theme } } }), p = h.page, bad = [];
  for (const id of ids.filter((_, i) => i % 4 === n).concat(NEW)) {
    await p.evaluate(i => window.__hwHowTo(i), id); await p.waitForSelector(".sheetBox [data-fig], .sheetBox svg[viewBox='0 0 120 100']"); await p.waitForTimeout(60);
    const r = await p.evaluate(() => { const b = document.querySelector(".sheetBox"), g = [...b.querySelectorAll("svg[viewBox='0 0 120 100']")]; return { n: g.length, nan: g.some(x => /NaN|undefined/.test(x.innerHTML)), lab: b.querySelector("[role=img]").innerText.trim(), wide: b.scrollWidth > b.clientWidth + 1, text: b.innerText.length }; });
    if (!r.n || r.nan || !r.lab || /undefined/.test(r.lab) || r.wide || r.text < 120) bad.push(id + JSON.stringify(r));
    if (id === "bw_burpee") { await p.waitForTimeout(450); await shot(p, "fig2_burpee_" + lang); }
    await p.evaluate(() => window.__hwHowTo(null)); await p.waitForTimeout(330);
  }
  T.eq(bad, [], `${lang} ${width}px: the how-to of every exercise shows its figure with a label`); T.eq(h.errors, [], lang + ": no page errors"); await h.close();
}));
T.done();
