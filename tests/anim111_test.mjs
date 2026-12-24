// 1.11.0 (Michael, Dec 23: "some animations are not precise, they break legs"): every exercise figure is measured 30
// times a second through its whole movement. No knee bends backwards, no joint jumps, no arm or leg changes its length
// on the way, nothing goes under the floor, hands and feet reach what they hold, and the head stays in the picture.
import { start, T } from "./harness.mjs";
const h = await start({ init: () => { window.__hwTestHooks = 1; window.__hwNo3d = 1; } }), p = h.page;
const r = await p.evaluate(() => {
  const { FIGS, FL, GROUND, mixPose, moveSteps, canMove, easeIO, armAt, legAt, dirv, ik } = window.__hwAnim, out = {}, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bend = (a, b, c) => { const x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1]; return (Math.asin(Math.max(-1, Math.min(1, (x * v - y * u) / (Math.hypot(x, y) * Math.hypot(u, v) || 1)))) * 180) / Math.PI; };
  const limbs = q => { const fl = q.fl ? { ...FL, ...q.fl } : FL, L = []; [0, 1].forEach(i => {
    const s = armAt(q, i), g = legAt(q, i), a = q.elbows ? { mid: q.elbows[i], end: q.hands[i] } : ik(s, q.hands[i], fl.ua, fl.fa, q.armBend[i]), l = q.knees && q.knees[i] ? { mid: q.knees[i], end: q.feet[i] } : ik(g, q.feet[i], fl.th, fl.sh, q.legBend[i]);
    if (!(i && (q.hide || []).includes("farArm"))) L.push({ k: "arm" + i, a: s, m: a.mid, e: a.end, w: q.hands[i] }); if (!q.nolegs && !(i && (q.hide || []).includes("farLeg"))) L.push({ k: "leg" + i, a: g, m: l.mid, e: l.end, w: q.feet[i] }); }); return L; };
  let n = 0;
  for (const id of Object.keys(FIGS)) {
    const f = FIGS[id]; if (f.some(q => q.top || q.only3)) continue; n++; // only3 = machines and cables, they exist only in 3D (gym3d111_test)
    const bad = new Set(), steps = canMove(id) ? moveSteps(id) : [[0, 0, 1]]; let prev = null;
    for (const [a, b, sec] of steps) {
      const N = a === b ? 0 : Math.round(sec * 30), A = limbs(f[a]), B = limbs(f[b]);
      for (let i = 0; i <= N; i++) {
        const t = N ? i / N : 0, q = mixPose(f[a], f[b], f[0].flow ? t : easeIO(t)), L = limbs(q);
        for (const l of L) {
          const x = A.find(z => z.k === l.k), y = B.find(z => z.k === l.k), P = prev && prev.find(z => z.k === l.k);
          if (![...l.m, ...l.e].every(Number.isFinite)) bad.add(l.k + " NaN");
          if (x && y) for (const [w, d] of [["upper", z => D(z.a, z.m)], ["lower", z => D(z.m, z.e)]]) { const v = d(l), lo = Math.min(d(x), d(y)), hi = Math.max(d(x), d(y)); if (v < lo - 0.6 || v > hi + 0.6) bad.add(`${l.k} ${w} part changes its length`); }
          if (!q.front && !q.mid && l.k.startsWith("leg") && bend(l.a, l.m, l.e) * (q.supine ? -1 : 1) < -8) bad.add(l.k + " knee bends backwards");
          if (Math.max(l.m[1], l.e[1]) > GROUND + 2.2) bad.add(l.k + " under the floor");
          if (D(l.e, l.w) > 2) bad.add(l.k + " does not reach");
          if (P && N && D(P.m, l.m) > 2.4 + 1.8 * Math.max(D(P.e, l.e), D(P.a, l.a))) bad.add(l.k + " jumps");
        }
        const fl = q.fl ? { ...FL, ...q.fl } : FL, sh = dirv(q.hip, q.torso, fl.torso); if (sh[1] < 8 && !q.topv) bad.add("out of the picture");
        prev = L;
      }
    }
    if (bad.size) out[id] = [...bad];
  }
  return { n, out };
});
T.ok(r.n > 85, `${r.n} figures measured`);
T.eq(r.out, {}, "all of them move like a real body");
T.eq(h.errors, [], "no page errors"); await h.close(); T.done();
