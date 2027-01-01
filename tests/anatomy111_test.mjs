// Is it a human? (1.11.0, Michael, Dec 24: "learn how the human body works, so that you always model it exactly".)
// Every joint of the 3D person is measured in all figures, 20 times on the way, against what people's joints can do.
// Arm straight back: a chair dip goes to 88° ± 9° (McKenzie 2022, IJERPH 19:13211). A bar on the back needs the shoulder blades pulled
// together: the upper arm may turn out to 125° seen from the chest (no source gives a number for that).
// An open hand that stands on the floor is turned by the weight on it (a diamond push-up goes to the end of the movement; the app says so).
// Sources: CDC joint range of motion study (men 20–44: hip 130° / −17°, knee 138°, ankle 55° down, shoulder 169°, elbow 145°,
// forearm 77° in / 85° out), Luttgens & Hamilton 1997 (wrist, spine, neck, side movements of the hip), ankle with the weight of
// the body on it: weight-bearing lunge test (35–45°); the body: ANSUR II, 1113 men 175.5–180.5 cm tall.
import { build } from "esbuild"; import { who } from "./who.mjs"; import fs from "fs"; import path from "path";
const root = path.resolve(import.meta.dirname, ".."), out = path.join(root, "tests/out"); fs.mkdirSync(out, { recursive: true });
const js = path.join(out, "anatomy111.mjs"); await build({ stdin: { contents: `export { FIGS3 } from "./src/poses3d.js"; import "./src/gym3d.js"; export { solve } from "./src/fig3d.js"; export { BODY } from "./src/body3d.js"; export { poseAt3, baseCount } from "./src/scene3d.js";`, resolveDir: root, loader: "js" }, bundle: true, plugins: [who], format: "esm", outfile: js, logLevel: "error" });
const { FIGS3, solve, BODY, poseAt3, baseCount } = await import(js + "?" + Date.now());
let ok = 0, bad = 0; const eq = (n, c, x = "") => { c ? ok++ : bad++; console.log(`  ${c ? "✓" : "✗"} ${n}${c ? "" : "  " + x}`); };
const J = BODY.joints, BI = Object.fromEntries(BODY.bones.map((b, i) => [b, i])), D = 180 / Math.PI;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => a.map(v => v / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ap = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]], tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(nrm(a), nrm(b))))) * D;
// ── the body ──
const L = (a, b) => 1000 * len(sub(J[a], J[b])), near = (n, x, m, d) => eq(`${n} ${Math.round(x)} mm (men: ${m} ± ${d})`, Math.abs(x - m) <= d, "");
near("upper arm", L("sh", "elbow"), 288, 12); near("forearm", L("elbow", "wrist"), 271, 11); near("thigh", L("hip", "knee"), 432, 18); near("shin", L("knee", "ankle"), 415, 18);
// ── the joints ── (0° = standing, arms hanging, thumbs forward; an arm turned in, a palm turned up, a bent elbow, a hand bent back or to the little finger count as +)
// open hands carry the body on the floor: the wrist goes to 90° there; a closed hand on a bar never does
const LIM = { elbow: [-2, 148], knee: [-1, 158], "hip, forward": [-30, 140], "hip with a straight knee": [-30, 105], "hip to the side": [-32, 50], ankle: [-46, 72], "arm up": [0, 180], "arm behind": [-91, 62], "arm behind at shoulder height": [-91, 42], "arm straight back": [0, 90], "arm across": [-91, 48], "turn of the upper arm": [-125, 100], "forearm turned": [-88, 95], "forearm turned, open hand on the floor": [-110, 95], "forearm and upper arm turned, straight elbow": [-175, 190], "open hand bent": [-82, 91], "closed hand bent": [-45, 45], "wrist to the side": [-26, 40], "spine bent": [-50, 85], "spine turned": [-50, 50], "spine to the side": [-36, 36], "head up and down": [-75, 62], "head turned": [-82, 82] };
const perp = (a, u) => a.map((x, i) => x - u[i] * dot(a, u)), swing = (a, b, w) => { const x = cross(a, b), s = len(x), c = dot(a, b); if (s < 1e-5) return w; const k = nrm(x), y = cross(k, w), z = dot(k, w); return w.map((q, i) => q * c + y[i] * s + k[i] * z * (1 - c)); };
export function joints(p) {
  const s = solve(p), o = [], R = b => s.M[BI[b]].R, Rc = R("chest"), Rp = R("pelvis"), put = (k, v) => o.push([k, v]);
  put("spine bent", p.bend || 0); put("spine turned", p.twist || 0); put("spine to the side", p.side || 0); put("head up and down", p.hd || 0); put("head turned", p.hy || 0);
  for (const h of [0, 1]) {
    const g = h ? -1 : 1, S = "RL"[h], u = nrm(sub(s.el[h], s.sh[h])), v = nrm(sub(s.wr[h], s.el[h])), t = nrm(sub(s.kn[h], s.hi[h])), d = nrm(sub(s.an[h], s.kn[h])), el = ang(u, v);
    put("elbow", el); const lu = ap(tr(Rc), u), as = x => Math.asin(Math.max(-1, Math.min(1, x))) * D, up = ang(lu, [0, -1, 0]), hor = Math.hypot(lu[0], lu[2]);
    put("arm up", up); if (up < 60) put("arm behind", as(-lu[0])); if (up > 60 && up < 120) { const b = as(-lu[0] / hor); put(b > 60 ? "arm straight back" : "arm behind at shoulder height", b > 60 ? up : b); if (lu[0] > 0) put("arm across", as(-lu[2] * g / hor)); }
    let loose = 0; const ph = s.ph[h] * g; // the turn of the upper arm: 0 = the arm went straight from hanging to where it is
    const q0 = swing([0, -1, 0], lu, [1, 0, 0]), lf = nrm(perp(ap(tr(Rc), v), lu)), tw = Math.atan2(dot(cross(q0, lf), lu), dot(q0, lf)) * D * -g; if (el < 25) put("forearm and upper arm turned, straight elbow", tw + ph); else { put("turn of the upper arm", tw); loose = ph; }
    const [fd, pl] = s.Rh[h], th = cross(fd, pl).map(x => x * g), closed = (p.arms ? p.arms[h] : p.arm).grip > 0.6;
    if (el >= 25) put(closed || s.wr[h][1] > 0.12 ? "forearm turned" : "forearm turned, open hand on the floor", loose); put((closed ? "closed" : "open") + " hand bent", as(dot(v, pl))); put("wrist to the side", as(dot(v, th)));
    put("knee", ang(t, d)); const lt = ap(tr(Rp), t), fl = Math.atan2(lt[0], -lt[1]) * D, F0 = fl < -120 ? fl + 360 : fl, F = F0 > 90 ? ang(lt, [0, -1, 0]) : F0; if (Math.hypot(lt[0], lt[1]) > 0.35) { put("hip, forward", F); if (ang(t, d) < 12) put("hip with a straight knee", F); } if (Math.abs(lt[0]) < 0.8) put("hip to the side", as(lt[2] * g));
    put("ankle", 90 - ang(ap(R("foot" + S), [1, 0, 0]), d));
  }
  return o;
}
const move = id => { const n = baseCount(id), o = []; for (let i = 0; i < n; i++) for (const k of n > 1 ? [0, 0.2, 0.4, 0.6, 0.8] : [0]) o.push(FIGS3[id].row && i === n - 1 ? poseAt3(id, i, i, 0) : poseAt3(id, i, (i + 1) % n, k)); return o; };
const worst = {}, over = {};
for (const id of Object.keys(FIGS3)) for (const p of move(id)) for (const [k, v] of joints(p)) { const [a, b] = LIM[k]; const w = worst[k] = worst[k] || [999, "", -999, ""]; if (v < w[0]) { w[0] = v; w[1] = id; } if (v > w[2]) { w[2] = v; w[3] = id; } if (v > b + 0.5 || v < a - 0.5) { const O = over[k] = over[k] || {}; if (!O[id] || Math.abs(v) > Math.abs(O[id])) O[id] = Math.round(v); } }
if (process.argv.includes("all")) for (const [k, w] of Object.entries(worst)) console.log(k.padEnd(46), w[0].toFixed(0), w[1], "…", w[2].toFixed(0), w[3]);
for (const k of Object.keys(LIM)) eq(`${k}: ${LIM[k][0]}° to ${LIM[k][1]}° in every figure`, !over[k], JSON.stringify(over[k]));
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
