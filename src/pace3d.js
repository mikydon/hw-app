// One pace for all 3D pictures (1.11.0, Michael, Dec 25: "some animations had more FPS, others less, make it the same"). Before,
// every figure measured itself, so a machine ran at 30 pictures a second next to a push-up at 60. Now all of them draw at the
// same moments, and when a phone can't keep up, all of them go one step down together: first a coarser picture, then 30 a second.
const LV = [{ res: 2, gap: 10, max: 10 }, { res: 1.4, gap: 10, max: 11 }, { res: 1.4, gap: 28, max: 24 }, { res: 1.4, gap: 62, max: 70 }];
const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
let lv = 0, cur = -1, now = false, last = -1e9, sum = 0, costs = [], gaps = [], calm = 0, slow = false; const fell = [0, 0, 0, 0];
const to = n => { lv = n; costs = []; gaps = []; calm = 0; };
// after 24 pictures: too slow = one step down, a lot of time left for a while = one step up (not to a step that was too much twice)
function judge() {
  const c = mid(costs), g = gaps.length ? mid(gaps) : 0; costs = []; gaps = [];
  if (c > LV[lv].max || (lv < 2 && g > 25)) { if (lv === 3) slow = true; else { fell[lv]++; to(lv + 1); } return; }
  if (lv && c < LV[lv].max * 0.35 && fell[lv - 1] < 2) { if (++calm >= 8) to(lv - 1); } else calm = 0;
}
export const pace = {
  // is this moment (the time requestAnimationFrame gives) one to draw at? the same answer for every figure
  due(ts) { if (ts === cur) return now; if (now) { costs.push(sum); sum = 0; if (costs.length >= 24) judge(); } const d = ts - cur; if (cur > 0 && d < 200) gaps.push(d); cur = ts; now = ts - last >= LV[lv].gap; if (now) last = ts; return now; },
  add(ms) { sum += ms; }, // how long drawing one figure took
  get res() { return LV[lv].res; }, get level() { return lv; }, get slow() { return slow; }, // slow = not even 15 a second: the drawn figures
  reset() { to(0); fell.fill(0); slow = false; sum = 0; cur = -1; last = -1e9; now = false; },
};
