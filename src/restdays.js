// 2.0.0 (Michael, Dec 28, 2026: "yes" to days off that are planned): a day off you planned in your week doesn't end the streak, at most
// three in a row. What the week looked like is written down with the day it holds from (profile.rest = [{ f: "YYYY-MM-DD", m: "1010100" }],
// Monday first, 1 = a training day, "" = no week set). A change holds from the next day, so nobody saves a lost streak by calling
// yesterday a day off. Without a week nothing changes: the streak holds while no gap is longer than 2 days.
// Used by the app and by the push server (worker/index.js): keep it without anything from the browser.
export const REST_MAX = 3; // planned days off in a row that keep the streak
const DAY = 864e5, LOG_MAX = 400;
const no = k => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || "")); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY : NaN; };
const key = n => new Date(n * DAY).toISOString().slice(0, 10);
const okM = m => m === "" || (/^[01]{7}$/.test(m) && m.includes("1"));

// only what makes sense, in order, one line a day, no two the same after each other
export function cleanRest(log) {
  const by = new Map();
  (Array.isArray(log) ? log : []).forEach(e => { if (e && Number.isFinite(no(e.f)) && okM(e.m)) by.set(e.f, e.m); });
  const out = [];
  [...by.keys()].sort().forEach(f => { const m = by.get(f); if (out.length ? out[out.length - 1].m !== m : m !== "") out.push({ f, m }); });
  return out.slice(-LOG_MAX);
}

// The days that bridge a planned rest. `anchors` = the days that hold the streak by themselves (workouts, freeze days). After one of
// them come `run` planned days off (three count at most) and then the day to train again; the usual rule allows two days from the last
// day that counts, so the day `run - 1` later counts too. One day off needs nothing: the usual rule already allows it.
// Returns "YYYY-MM-DD"; such a day may lie in the future (the rest has just begun).
export function restBridges(anchors, log) {
  const L = cleanRest(log); if (!L.length) return [];
  const at = L.map(e => no(e.f)), first = at[0], out = [];
  const rests = n => { let i = L.length - 1; while (i >= 0 && at[i] > n) i--; return i >= 0 && L[i].m !== "" && L[i].m[(((n + 3) % 7) + 7) % 7] === "0"; }; // Jan 1, 1970 = Thursday
  new Set(anchors).forEach(k => {
    const a = no(k); if (!Number.isFinite(a) || a + REST_MAX < first) return;
    let run = 0; while (run < REST_MAX && rests(a + run + 1)) run++;
    if (run > 1) out.push(key(a + run - 1));
  });
  return [...new Set(out)].sort();
}

// The log after a look at the week as it is now: null = nothing to write. mask = "1010100" or "" (no week), changedAt = when the week
// last changed (ms, 0 = unknown). The first line of somebody who had a week before this version reaches three days back.
export function nextRest(log, mask, today, changedAt = 0) {
  const L = cleanRest(log), t = no(today), m = okM(mask) ? mask : "", ch = changedAt ? no(localKey(changedAt)) : 0;
  const past = L.filter(e => no(e.f) <= t), now = past.length ? past[past.length - 1].m : "";
  const end = L.length ? L[L.length - 1].m : "";
  if (end === m) return null;
  if (!L.length) return [{ f: key(Math.min(t + 1, Math.max(t - REST_MAX, ch + 1))), m }];
  return cleanRest(now === m ? past : [...past, { f: key(t + 1), m }]);
}
function localKey(ms) { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }

// two phones: every line from both; on the same day the newer side's
export const mergeRest = (newer, older) => cleanRest([...(Array.isArray(older) ? older : []), ...(Array.isArray(newer) ? newer : [])]);
