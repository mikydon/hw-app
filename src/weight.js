// Body weight over time (1.11.0). Own entries: kcal.wlog {"YYYY-MM-DD": [kg, ts]}, one a day, [0, ts] = deleted; they
// follow the account like the rest of the calorie data. Weights read from Health Connect live in kcal.wlogHc and never
// leave the phone (see KCAL_DEVICE in sync.js and cloudBackupJson).
const DAY = 86400000, isDay = d => /^\d{4}-\d{2}-\d{2}$/.test(d), ok = v => typeof v === "number" && isFinite(v) && v >= 30 && v <= 300;
const pad = n => String(n).padStart(2, "0"), keyOf = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const dayNo = k => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
const r1 = v => Math.round(v * 10) / 10;

// every weigh-in, oldest first: {d, kg, ts, hc}. A day with both keeps the newer one. The weight typed in the profile
// before 1.11.0 is the first point (it knows when it was typed).
export function weightSeries(k) {
  const by = {}, put = (d, v, hc) => { if (!isDay(d) || !Array.isArray(v) || !ok(v[0])) return; const ts = v[1] || 0; if (!by[d] || ts >= by[d].ts) by[d] = { d, kg: r1(v[0]), ts, hc }; };
  if (!k) return [];
  Object.entries(k.wlogHc || {}).forEach(([d, v]) => put(d, v, true));
  Object.entries(k.wlog || {}).forEach(([d, v]) => put(d, v, false));
  if (ok(k.weight) && k.wTs) { const d = keyOf(k.wTs); if (!by[d] && !(k.wlog || {})[d]) by[d] = { d, kg: r1(k.weight), ts: k.wTs, hc: k.wSrc === "hc" }; }
  return Object.values(by).sort((a, b) => (a.d < b.d ? -1 : 1));
}
const newest = k => { const { weight, wTs, wSrc, ...rest } = k; const s = weightSeries(rest); return s[s.length - 1] || null; };
// the weight typed before stays as a point when a new one replaces it
const keepOld = k => { if (!ok(k.weight) || !k.wTs) return k; const d = keyOf(k.wTs), box = k.wSrc === "hc" ? "wlogHc" : "wlog"; return (k[box] || {})[d] ? k : { ...k, [box]: { ...(k[box] || {}), [d]: [k.weight, k.wTs] } }; };
// The app's current weight (calorie target, ranks with weights) = the newest day's entry.
const setNow = k => { const n = newest(k); return n ? { ...k, weight: n.kg, wTs: n.ts, wSrc: n.hc ? "hc" : "me" } : k; };
export function addWeight(k, kg, date, ts, hc) {
  if (!ok(kg)) return k;
  const n = keepOld(k || {}), box = hc ? "wlogHc" : "wlog";
  return setNow({ ...n, [box]: { ...(n[box] || {}), [date || keyOf(ts)]: [r1(kg), ts] } });
}
export function delWeight(k, date, ts) {
  const n = keepOld(k); return setNow({ ...n, wlog: { ...(n.wlog || {}), [date]: [0, ts] } });
}
// after a merge: the current weight must not be one that was deleted on another device
export function fixNow(k) { if (!k || !k.wTs) return k; const d = (k.wlog || {})[keyOf(k.wTs)]; return d && !ok(d[0]) && (d[1] || 0) > k.wTs ? setNow(k) : k; }
// two devices: day by day, the newer entry (or deletion) wins
export function mergeWlog(a, b) {
  if (!a && !b) return undefined;
  const o = {};
  [a || {}, b || {}].forEach(m => Object.entries(m).forEach(([d, v]) => { if (isDay(d) && Array.isArray(v) && (!o[d] || (v[1] || 0) > (o[d][1] || 0) || ((v[1] || 0) === (o[d][1] || 0) && v[0] > o[d][0]))) o[d] = v; }));
  return o;
}
// Smooth line through the swings of water and food: around every day a straight line is fitted to the weigh-ins of about
// two weeks before and after it (nearer days count more). Unlike a running average it doesn't lag behind the dots.
export function weightTrend(s) {
  const xs = s.map(p => dayNo(p.d));
  return s.map((p, i) => {
    let H = 14, near = []; // sparse weigh-ins: widen the window until there are 5 of them
    for (; ; H *= 1.6) { near = xs.map((x, j) => j).filter(j => Math.abs(xs[j] - xs[i]) < H); if (near.length >= Math.min(5, s.length) || H > 4000) break; }
    let W = 0, X = 0, Y = 0, XX = 0, XY = 0;
    near.forEach(j => { const dx = xs[j] - xs[i], w = Math.pow(1 - Math.pow(Math.abs(dx) / H, 3), 3); W += w; X += w * dx; Y += w * s[j].kg; XX += w * dx * dx; XY += w * dx * s[j].kg; });
    const det = W * XX - X * X, t = near.length > 2 && det > 1e-6 ? (XX * Y - X * XY) / det : p.kg;
    return { ...p, t: Math.round(t * 100) / 100 };
  });
}
// kg a week over the last 4 weeks (straight line through the weigh-ins), null until there are 4 of them over 10+ days
export function weightPace(s, today) {
  const T = dayNo(today), p = s.filter(x => T - dayNo(x.d) <= 28 && T >= dayNo(x.d)); if (p.length < 4) return null;
  const xs = p.map(x => dayNo(x.d)), n = p.length; if (xs[n - 1] - xs[0] < 10) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = p.reduce((a, b) => a + b.kg, 0) / n;
  const b = xs.reduce((a, x, i) => a + (x - mx) * (p[i].kg - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return Math.round(b * 7 * 100) / 100;
}
