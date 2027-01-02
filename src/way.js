// The way to the first pull-up (2.0.0, round 8, idea 44): five steps, one at a time. A step is done when a workout has its sets with at least n reps (or
// seconds); a step further on done = all before it done. Sources for the order and the numbers: Garage Gym Reviews' 30-day plan (rows 3 × 10, hang 3 × 30 s),
// guides of negatives (3 × 5, five seconds down).
import { LIB } from "./exlib.js";
// Only the way down of a chin-up. It lives here and not in exlib.js: older versions and the Library of plans don't know it, so it can't be put into a plan by
// hand (`way`), it only comes into a workout through the way; a history with it is fine everywhere (the name is saved in the entry).
LIB.fw_negative_chin_up = { t: "pull", g: "back", eq: "free", k: "r", u: "", d: "mid", m: ["lats", "biceps"], s: ["upback", "forearm"], way: true };
export const WAY = [{ id: "fw_dead_hang", s: 3, n: 30, sec: 1 }, { id: "bw_inverted_row_table", s: 3, n: 10 }, { id: "fw_negative_chin_up", s: 3, n: 5 }, { id: "fw_chin_up", s: 3, n: 3 }, { id: "fw_pull_up", s: 3, n: 1 }];
export const WAY_ID = WAY.map(x => x.id);
const num = v => (typeof v === "number" ? v : typeof v === "string" ? parseInt(v, 10) : NaN);
export function wayHit(entry, w) {
  const it = (entry.items || []).find(x => x.id === w.id); if (!it) return false;
  const v = (it.res || []).map(num).filter(x => x > 0), ok = v.filter(x => x >= w.n).length;
  return w.n === 1 ? ok > 0 : ok >= w.s || (ok >= 2 && ok === v.length); // two rounds are enough when both are good
}
// how many steps are done: 0 … 5. skip = "I can do this already" (the person's own word)
export function wayAt(history, skip = 0) {
  let at = Math.min(WAY.length, skip || 0);
  for (let i = WAY.length - 1; i >= at; i--) if (history.some(e => wayHit(e, WAY[i]))) return i + 1;
  return at;
}
// The exercises of a workout with the step in them: an exercise of the way that is there already becomes the step in its place (the hardest one, when there
// are more), otherwise the step comes last. The plan itself is never changed, so switching the way off brings everything back.
export function wayInto(items, w) {
  if (!w || items.some(x => x.id === w.id)) return items;
  const set = x => ({ ...x, id: w.id, sets: w.s, dur: w.sec ? w.n : undefined, way: 1 }); let best = -1;
  items.forEach((x, i) => { const k = WAY_ID.indexOf(x.id); if (k >= 0 && (best < 0 || k > WAY_ID.indexOf(items[best].id))) best = i; });
  return best < 0 ? [...items, set({})] : items.map((x, i) => (i === best ? set({ ...x, was: x.id }) : x));
}
