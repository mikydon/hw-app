// HW App push server (1.6.0): a Cloudflare Worker (free plan) that sends phone notifications through Firebase Cloud
// Messaging when someone writes to you, sends you a friend request or accepts yours, also while the app is closed.
//
// The app calls POST /notify with {kind: "msg" | "req" | "acc" | "test", to} and its Firebase sign-in token ("test" =
// the Settings button: a notification to your own phones, with the reason when it fails). Nothing in
// the request is trusted: the sender comes from the verified token, and the notification is only sent when Firestore
// shows that the thing really just happened (the newest message in your chat is theirs and is new, the request is in
// your inbox, you are now friends). The text of a message is read from Firestore, never taken from the request.
// The receiver's phones (FCM tokens), language, notifications on/off and blocked people are in push/{uid}.
//
// 1.7.0: kind "rep" (sent by the app after a report): when different people (REPORTS_TO_HIDE) reported the same
// person within REPORT_DAYS, that person leaves the world top 50 (board/{uid} deleted) and mod/{uid} = {hidden: true}
// keeps them out (the rules refuse a new board entry and strangers can't open their profile). Only the developer
// undoes it, by deleting mod/{uid} in the Firebase console. No notification is sent for a report.
//
// 1.8.0: kind "board" (sent by the app after it saves its stats): the world leaderboard entry is written only here,
// from the person's cloud backup checked by src/fair.js (only real workouts count, one a day, within limits; the list
// is ordered by checked workouts and streak). fair/{uid} keeps when each workout was first seen (so backdated ones
// don't count), the flags and the last result (the person can read it). Someone with flags who would land in the
// world top 50 waits for the developer: fair/{uid}.ok = true (set by hand in the Firebase console) lets them in.
//
// Ranked card games (src/game/engine.js; 1.10.0 rules at RK below): "rk-start" {today} checks the tickets, picks the
// deal of another player's recent game near your rating (or a new deal) and remembers it in ranked/{uid}.cur;
// "rk-end" replays your moves, compares, changes the ratings (Elo) and keeps your game in runs/ for the next player.
// Starting a new game while one is open counts the open one as a loss.
//
// 1.10.0 Friends together (Michael, Nov 14: "the server checks everything, so nobody can cheat"):
//   "vday" {to?}: vdays/{uid} = the checked training days of you (or of a friend: friends only) from the cloud backup
//     (src/fair.js: real workouts, one a day, not added by hand), the sets of each and the days with calories logged
//     in the app, plus the freeze days. Only the server writes it; friends read it for shared streaks, the weekly goal and the duel.
//   "nudge" {to, today}: a notification to a friend who has not trained today, at most once a day per pair.
//   "inv": the invite reward. inv/{uid} = {by} is written by a new account that came through a friend's link; once
//     that account has INV_NEED checked workouts on different days after joining, rew/{uid}.by and rew/{inviter}.i
//     get the reward (INV_D diamonds each in the app, the inviter at most INV_MAX times). Old accounts get nothing.
//
// Secret (Cloudflare): FIREBASE_SERVICE_ACCOUNT = the service account key JSON from the Firebase console.
import TEXTS from "./texts.js";
import { fairStats, fairEntryId } from "../src/fair.js";
import { replay, resultOf, JOKER_IDS } from "../src/game/engine.js";

const PROJECT = "hw-app-mikydon";
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const FRESH_MS = 2 * 60 * 1000; // what happened must be at most this old
export const REPORTS_TO_HIDE = 3, REPORT_DAYS = 90;
const ORIGINS = ["https://mikydon.github.io", "https://localhost", "http://localhost", "capacitor://localhost"];

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uDecode = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const json = (o, status, cors) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", ...cors } });

// ── Firebase ID token (the sender) ──
let jwks = null, jwksExp = 0;
async function googleKeys(fetchFn) {
  if (jwks && Date.now() < jwksExp) return jwks;
  const r = await fetchFn("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  if (!r.ok) throw new Error("keys " + r.status);
  const m = /max-age=(\d+)/.exec(r.headers.get("cache-control") || "");
  jwks = (await r.json()).keys; jwksExp = Date.now() + (m ? +m[1] : 3600) * 1000;
  return jwks;
}
export async function verifyIdToken(tok, fetchFn = fetch, now = Date.now()) {
  const parts = String(tok || "").split(".");
  if (parts.length !== 3) throw new Error("token");
  const head = JSON.parse(new TextDecoder().decode(b64uDecode(parts[0])));
  const p = JSON.parse(new TextDecoder().decode(b64uDecode(parts[1])));
  if (head.alg !== "RS256" || !head.kid) throw new Error("alg");
  const jwk = (await googleKeys(fetchFn)).find(k => k.kid === head.kid);
  if (!jwk) throw new Error("kid");
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64uDecode(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
  const s = now / 1000;
  if (!ok) throw new Error("sig");
  if (!(p.exp > s && p.iat <= s + 300 && p.auth_time <= s + 300)) throw new Error("time");
  if (p.aud !== PROJECT || p.iss !== `https://securetoken.google.com/${PROJECT}`) throw new Error("aud");
  if (typeof p.sub !== "string" || !p.sub || p.sub.length > 128) throw new Error("sub");
  return p.sub;
}

// ── Google access token from the service account ──
let access = null, accessExp = 0;
async function pemKey(pem) {
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "")), c => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}
export async function accessToken(sa, fetchFn = fetch, now = Date.now()) {
  if (access && now < accessExp) return access;
  const iat = Math.floor(now / 1000), enc = o => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned = enc({ alg: "RS256", typ: "JWT" }) + "." + enc({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 });
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", await pemKey(sa.private_key), new TextEncoder().encode(unsigned));
  const r = await fetchFn("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + unsigned + "." + b64u(sig) });
  if (!r.ok) throw new Error("oauth " + r.status);
  const t = await r.json();
  access = t.access_token; accessExp = now + Math.max(60, (t.expires_in || 3600) - 300) * 1000;
  return access;
}

// ── Firestore REST ──
const val = v => (!v ? undefined : "stringValue" in v ? v.stringValue : "booleanValue" in v ? v.booleanValue : "integerValue" in v ? +v.integerValue
  : "doubleValue" in v ? +v.doubleValue : "timestampValue" in v ? Date.parse(v.timestampValue) : "arrayValue" in v ? (v.arrayValue.values || []).map(val) : "mapValue" in v ? fields(v.mapValue.fields || {}) : "nullValue" in v ? null : undefined);
const fields = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]));
async function getDoc(path, tok, fetchFn) {
  const r = await fetchFn(`${FS}/${path}`, { headers: { authorization: "Bearer " + tok } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("firestore " + r.status);
  const d = await r.json();
  return { ...fields(d.fields), _update: Date.parse(d.updateTime), _create: Date.parse(d.createTime) };
}
async function setTokens(to, list, tok, fetchFn) {
  await fetchFn(`${FS}/push/${to}?updateMask.fieldPaths=t`, { method: "PATCH", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ fields: { t: { arrayValue: { values: list.map(s => ({ stringValue: s })) } } } }) });
}
// All reports about one person (single-field index on "about", created automatically by Firestore).
async function reportsAbout(uid, tok, fetchFn) {
  const r = await fetchFn(`${FS}:runQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "reports" }], where: { fieldFilter: { field: { fieldPath: "about" }, op: "EQUAL", value: { stringValue: uid } } }, limit: 500 } }) });
  if (!r.ok) throw new Error("query " + r.status);
  return (await r.json()).filter(x => x.document).map(x => ({ ...fields(x.document.fields), _create: Date.parse(x.document.createTime) }));
}
// Several different people reported `to` lately → hide them from the world top 50 (see the top of the file).
export async function checkReports({ to, sa, fetchFn = fetch, now = Date.now() }) {
  if (typeof to !== "string" || !/^[A-Za-z0-9]{6,128}$/.test(to)) return { hidden: false, why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  const mod = await getDoc(`mod/${to}`, tok, fetchFn);
  if (mod && mod.hidden === true) return { hidden: true, why: "already" };
  const by = new Set((await reportsAbout(to, tok, fetchFn)).filter(x => typeof x.by === "string" && x.by !== to && now - (x.ts || x._create) < REPORT_DAYS * 864e5).map(x => x.by));
  if (by.size < REPORTS_TO_HIDE) return { hidden: false, why: "few", n: by.size };
  const h = { authorization: "Bearer " + tok, "content-type": "application/json" };
  const w = await fetchFn(`${FS}/mod/${to}`, { method: "PATCH", headers: h, body: JSON.stringify({ fields: { hidden: { booleanValue: true }, n: { integerValue: String(by.size) }, ts: { timestampValue: new Date(now).toISOString() } } }) });
  if (!w.ok) throw new Error("mod " + w.status);
  await fetchFn(`${FS}/board/${to}`, { method: "DELETE", headers: h });
  // 1.10.0: a hidden person's plans leave the plan store too
  const r = await fetchFn(`${FS}:runQuery`, { method: "POST", headers: h, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "pub" }], where: { fieldFilter: { field: { fieldPath: "o" }, op: "EQUAL", value: { stringValue: to } } }, limit: 50 } }) }).catch(() => null);
  if (r && r.ok) for (const x of (await r.json()).filter(x => x.document)) await fetchFn(`https://firestore.googleapis.com/v1/${x.document.name}`, { method: "DELETE", headers: h }).catch(() => {});
  return { hidden: true, why: "hidden", n: by.size };
}
// ── World leaderboard check (1.8.0) ──
const enc = v => (v === null || v === undefined ? { nullValue: null } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v })
  : typeof v === "string" ? { stringValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } });
const encFields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
async function patchDoc(path, obj, tok, fetchFn, mask) {
  const q = mask ? "?" + mask.map(f => "updateMask.fieldPaths=" + encodeURIComponent(f)).join("&") : "";
  const r = await fetchFn(`${FS}/${path}${q}`, { method: "PATCH", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ fields: encFields(obj) }) });
  if (!r.ok) throw new Error(path.split("/")[0] + " " + r.status);
}
const delDoc = (path, tok, fetchFn) => fetchFn(`${FS}/${path}`, { method: "DELETE", headers: { authorization: "Bearer " + tok } }).catch(() => {});
// the lowest score in the world top 50 (null while fewer than 50 people are in it)
async function top50Floor(tok, fetchFn) {
  const r = await fetchFn(`${FS}:runQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "board" }], orderBy: [{ field: { fieldPath: "pts" }, direction: "DESCENDING" }], limit: 50 } }) });
  if (!r.ok) throw new Error("query " + r.status);
  const rows = (await r.json()).filter(x => x.document).map(x => fields(x.document.fields));
  return rows.length < 50 ? null : Math.min(...rows.map(x => x.pts || 0));
}
const dayKeyOk = (k, now) => /^\d{4}-\d{2}-\d{2}$/.test(String(k)) && Math.abs(Date.parse(k + "T12:00:00Z") - now) < 2 * 864e5;
export const BOARD_EVERY_MS = 60 * 1000;
export async function checkBoard({ uid, today, sa, fetchFn = fetch, now = Date.now() }) {
  const tok = await accessToken(sa, fetchFn, now);
  const prof = await getDoc(`profiles/${uid}`, tok, fetchFn);
  if (!prof || prof.global !== true) { await delDoc(`board/${uid}`, tok, fetchFn); return { why: "off" }; }
  const mod = await getDoc(`mod/${uid}`, tok, fetchFn);
  if (mod && mod.hidden === true) { await delDoc(`board/${uid}`, tok, fetchFn); return { why: "hidden" }; }
  const fair = await getDoc(`fair/${uid}`, tok, fetchFn);
  if (fair && fair.last && now - (fair.ts || 0) < BOARD_EVERY_MS) return { ...fair.last, why: "recent" };
  const bk = await getDoc(`backups/${uid}`, tok, fetchFn);
  let data = null;
  try { data = bk && JSON.parse(bk.json); } catch (_) { data = null; }
  if (!data || !Array.isArray(data.history)) return { why: "no-backup" };
  const since = (fair && fair.since) || now, old = (fair && fair.seen) || {}, seenMap = {};
  data.history.slice(-3000).forEach(e => { if (e && typeof e === "object") { const id = fairEntryId(e); seenMap[id] = typeof old[id] === "number" ? old[id] : now; } });
  const st = fairStats(data.history, { seen: seenMap, since, freezeDays: data.profile && data.profile.freezeDays, rest: data.profile && data.profile.rest, today: dayKeyOk(today, now) ? today : new Date(now).toISOString().slice(0, 10) });
  const approved = !!(fair && fair.ok === true);
  let wait = false;
  if (st.flags.length && !approved) { const floor = await top50Floor(tok, fetchFn); wait = floor === null || st.pts >= floor; }
  if (wait) await delDoc(`board/${uid}`, tok, fetchFn);
  else await patchDoc(`board/${uid}`, { nick: String(prof.nick || "?").slice(0, 20), pfp: null, n: st.n, streak: st.streak, lvl: st.lvl, xp: st.xp, pts: st.pts, ts: new Date(now).toISOString() }, tok, fetchFn);
  const last = { n: st.n, streak: st.streak, lvl: st.lvl, pts: st.pts, flags: st.flags, wait, drop: st.drop };
  // (ok is set only by the developer, so it is left out of the mask)
  await patchDoc(`fair/${uid}`, { since, seen: seenMap, ts: now, last }, tok, fetchFn, ["since", "seen", "ts", "last"]);
  return { ...last, why: wait ? "wait" : "ok" };
}

// ── Friends together (1.10.0) ──
export const VDAY_EVERY_MS = 5 * 60 * 1000, INV_NEED = 3, INV_MAX = 10, INV_NEW_MS = 2 * 864e5;
const isUid = u => typeof u === "string" && /^[A-Za-z0-9]{6,128}$/.test(u);
// a field path segment that is not a plain name (a uid may start with a digit) must be in backticks
const fp = k => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : "`" + k + "`");
const todayOk = (k, now) => (dayKeyOk(k, now) ? k : new Date(now).toISOString().slice(0, 10));
async function backupOf(uid, tok, fetchFn) {
  const bk = await getDoc(`backups/${uid}`, tok, fetchFn);
  try { const d = bk && JSON.parse(bk.json); return d && Array.isArray(d.history) ? d : null; } catch (_) { return null; }
}
// the checked days of one person (also updates fair/{uid}.seen, like the world list did)
async function checkedOf(uid, today, tok, fetchFn, now) {
  const data = await backupOf(uid, tok, fetchFn);
  if (!data) return null;
  const fair = await getDoc(`fair/${uid}`, tok, fetchFn);
  const since = (fair && fair.since) || now, old = (fair && fair.seen) || {}, seen = {};
  data.history.slice(-3000).forEach(e => { if (e && typeof e === "object") { const id = fairEntryId(e); seen[id] = typeof old[id] === "number" ? old[id] : now; } });
  await patchDoc(`fair/${uid}`, { since, seen }, tok, fetchFn, ["since", "seen"]);
  return { data, st: fairStats(data.history, { seen, since, freezeDays: data.profile && data.profile.freezeDays, rest: data.profile && data.profile.rest, today }) };
}
export async function checkVdays({ uid, to, today, sa, fetchFn = fetch, now = Date.now() }) {
  const who = to === undefined || to === null || to === uid ? uid : to;
  if (!isUid(who)) return { why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  if (who !== uid && !(await getDoc(`friends/${uid}/list/${who}`, tok, fetchFn))) return { why: "not-friends" };
  const cur = await getDoc(`vdays/${who}`, tok, fetchFn);
  if (cur && now - (cur._update || 0) < VDAY_EVERY_MS) return { why: "recent" };
  const day = todayOk(today, now), c = await checkedOf(who, day, tok, fetchFn, now);
  if (!c) return { why: "no-backup" };
  const from = new Date(Date.parse(day + "T12:00:00Z") - 60 * 864e5).toISOString().slice(0, 10);
  const d = c.st.dates.slice(-120), s = Object.fromEntries(Object.entries(c.st.sets).filter(([k]) => k >= from));
  const log = (c.data.kcal && c.data.kcal.log) || {};
  const k = Object.keys(log).filter(x => x >= from && x <= day && Array.isArray(log[x]) && log[x].reduce((a, y) => a + (+(y && y.kcal) || 0), 0) > 0).sort();
  // freeze days keep a shared streak alive like they keep your own
  const fz = ((c.data.profile && c.data.profile.freezeDays) || []).filter(x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && x >= from && x <= day).sort().slice(-30);
  // 2.0.0: planned days off keep it alive as well; r = the same days alone, so the app doesn't take them for a workout
  const r = c.st.rest.filter(x => x >= from && !fz.includes(x)).slice(-30);
  await patchDoc(`vdays/${who}`, { d, s, k, f: [...fz, ...r].sort(), r, ts: new Date(now).toISOString() }, tok, fetchFn);
  return { why: "ok", n: d.length };
}
// A push to all phones of `to`; drops tokens of phones that no longer have the app.
async function sendPush({ to, push, title, body, data, tag, tok, fetchFn }) {
  let sent = 0, err = "";
  const keep = [];
  for (const t of push.t.slice(0, 5)) {
    const r = await fetchFn(`https://fcm.googleapis.com/v1/projects/${PROJECT}/messages:send`, {
      method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
      body: JSON.stringify({ message: { token: t, notification: { title, body }, data,
        android: { priority: "HIGH", notification: { channel_id: "social", tag, color: "#FFD23F", icon: "ic_stat_hw" } } } }),
    });
    if (r.ok) { sent++; keep.push(t); continue; }
    const e = await r.json().catch(() => ({}));
    const code = JSON.stringify(e);
    const det = ((e.error && e.error.details) || []).map(x => x.errorCode).filter(Boolean)[0];
    err = err || `${r.status} ${det || (e.error && e.error.status) || ""}`.trim();
    if (r.status === 404 || code.includes("UNREGISTERED")) continue; // that phone no longer has the app: drop it
    keep.push(t);
  }
  if (keep.length !== push.t.length) await setTokens(to, keep, tok, fetchFn).catch(() => {});
  return { sent, err };
}
export async function nudge({ from, to, today, sa, fetchFn = fetch, now = Date.now() }) {
  if (!isUid(to) || to === from) return { sent: 0, why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  if (!(await getDoc(`friends/${to}/list/${from}`, tok, fetchFn))) return { sent: 0, why: "not-friends" };
  const day = todayOk(today, now), pid = chatId(from, to);
  const nz = await getDoc(`nudge/${pid}`, tok, fetchFn);
  if (nz && nz[from] === day) return { sent: 0, why: "dup" };
  const v = await getDoc(`vdays/${to}`, tok, fetchFn);
  if (v && Array.isArray(v.d) && v.d.includes(day)) return { sent: 0, why: "trained" };
  await patchDoc(`nudge/${pid}`, { [from]: day }, tok, fetchFn, [fp(from)]);
  const push = await getDoc(`push/${to}`, tok, fetchFn);
  if (!push || !Array.isArray(push.t) || !push.t.length) return { sent: 0, why: "no-phone" };
  if (push.off === true || (Array.isArray(push.blk) && push.blk.includes(from))) return { sent: 0, why: "off" };
  const prof = await getDoc(`profiles/${from}`, tok, fetchFn);
  const nick = (prof && prof.nick) || "HW App", lang = typeof push.lang === "string" ? push.lang : "en";
  const r = await sendPush({ to, push, title: lineOf(lang, "ntNudge", nick), body: lineOf(lang, "ntNudgeD", nick), data: { kind: "nudge", uid: from }, tag: "nudge_" + from, tok, fetchFn });
  return r.sent ? { sent: r.sent, why: "ok" } : { sent: 0, why: "fcm", err: r.err };
}
export async function checkInvite({ uid, sa, fetchFn = fetch, now = Date.now() }) {
  const tok = await accessToken(sa, fetchFn, now);
  const inv = await getDoc(`inv/${uid}`, tok, fetchFn);
  if (!inv || !isUid(inv.by) || inv.by === uid) return { why: "none" };
  const mine = await getDoc(`rew/${uid}`, tok, fetchFn);
  if (mine && mine.by) return { why: "done" };
  const prof = await getDoc(`profiles/${uid}`, tok, fetchFn), them = await getDoc(`profiles/${inv.by}`, tok, fetchFn);
  if (!prof || !them) return { why: "no-profile" };
  // only a new account: its profile was made at most INV_NEW_MS before it said who invited it
  if (inv._create - prof._create > INV_NEW_MS) return { why: "old" };
  const c = await checkedOf(uid, new Date(now).toISOString().slice(0, 10), tok, fetchFn, now);
  const joined = new Date(prof._create).toISOString().slice(0, 10);
  const n = c ? c.st.dates.filter(x => x >= joined).length : 0;
  if (n < INV_NEED) return { why: "wait", n };
  const at = new Date(now).toISOString(), theirs = await getDoc(`rew/${inv.by}`, tok, fetchFn);
  const count = theirs && theirs.i && typeof theirs.i === "object" ? Object.keys(theirs.i).length : 0;
  await patchDoc(`rew/${uid}`, { by: { u: inv.by, ts: at } }, tok, fetchFn, ["by"]);
  if (count < INV_MAX) await patchDoc(`rew/${inv.by}`, { i: { [uid]: at } }, tok, fetchFn, ["i." + fp(uid)]);
  return { why: "ok", n, inviter: count < INV_MAX };
}

// ── Plan store (1.10.0, Michael, Nov 14: "people search plans by name, owner, focus, stars"; "how many saved it") ──
// pub/{uid_planId} = a public plan (the owner writes name, exercises…); sv (saves), st/sn (stars sum / count) and avg
// are written only here. pub/{pid}/u/{uid} = {copy: the saver's own plan id, r: stars} (one per account).
//   "psave" {pid, copy}: the first save of a plan by an account counts once (not your own plan).
//   "prate" {pid, r}: 1–5 stars, only from an account that saved it AND did a workout from its copy (checked in the
//   cloud backup: a workout of that plan, not added by hand, with a real set); changing the stars replaces them.
// 1.10.0: HW App's own plans are "hwapp_<k>" (the owner "hwapp" is shorter than a real uid; before Nov 15 their saves
// and stars were refused here as a bad id)
const pidOk = p => typeof p === "string" && /^([A-Za-z0-9]{6,128}|hwapp)_[A-Za-z0-9~_-]{1,64}$/.test(p);
export async function planSave({ uid, pid, copy, sa, fetchFn = fetch, now = Date.now() }) {
  if (!pidOk(pid) || typeof copy !== "string" || copy.length > 64) return { why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  const pub = await getDoc(`pub/${pid}`, tok, fetchFn);
  if (!pub) return { why: "gone" };
  if (pub.o === uid) return { why: "own" };
  const u = await getDoc(`pub/${pid}/u/${uid}`, tok, fetchFn);
  if (u) { if (u.copy !== copy) await patchDoc(`pub/${pid}/u/${uid}`, { copy }, tok, fetchFn, ["copy"]); return { why: "again", sv: pub.sv || 0 }; }
  await patchDoc(`pub/${pid}/u/${uid}`, { copy, ts: new Date(now).toISOString() }, tok, fetchFn);
  const sv = (pub.sv || 0) + 1;
  // 1.10.0 (idea 8, "popular this week"): saves of this week (wk = its Monday, UTC) and of the week before, so the app
  // can rank by about the last 7 days without reading who saved when
  const wk = weekOf(now), prev = weekOf(now - 7 * 864e5);
  const ws = pub.wk === wk ? (pub.ws || 0) + 1 : 1;
  const wp = pub.wk === wk ? pub.wp || 0 : pub.wk === prev ? pub.ws || 0 : 0;
  await patchDoc(`pub/${pid}`, { sv, wk, ws, wp }, tok, fetchFn, ["sv", "wk", "ws", "wp"]);
  const note = await planNote({ to: pub.o, from: uid, kind: "save", name: pub.name, pid, tok, fetchFn, now }).catch(() => ({ why: "err" }));
  return { why: "ok", sv, note: note.why };
}
// 1.10.0 (Michael's idea 5): the author hears that someone saved or rated their plan: at most one notification a day
// per author (pnote/{author} {d}), never for HW App's own plans, not when the author switched notifications off or
// blocked that person. Tap = the plan in the Library.
async function planNote({ to, from, kind, r, name, pid, tok, fetchFn, now }) {
  if (!isUid(to) || to === from) return { why: "skip" };
  const day = new Date(now).toISOString().slice(0, 10);
  const pn = await getDoc(`pnote/${to}`, tok, fetchFn);
  if (pn && pn.d === day) return { why: "today" };
  const push = await getDoc(`push/${to}`, tok, fetchFn);
  if (!push || !Array.isArray(push.t) || !push.t.length) return { why: "no-phone" };
  if (push.off === true || (Array.isArray(push.blk) && push.blk.includes(from))) return { why: "off" };
  await patchDoc(`pnote/${to}`, { d: day }, tok, fetchFn, ["d"]);
  const prof = await getDoc(`profiles/${from}`, tok, fetchFn);
  const nick = (prof && prof.nick) || "HW App", lang = typeof push.lang === "string" ? push.lang : "en", plan = String(name || "").slice(0, 60);
  const title = kind === "rate" ? lineOf(lang, "ntPlanRate", nick, plan).replace("{r}", String(r)) : lineOf(lang, "ntPlanSave", nick, plan);
  const body = lineOf(lang, kind === "rate" ? "ntPlanRateD" : "ntPlanSaveD", nick, plan);
  const res = await sendPush({ to, push, title, body, data: { kind: "plan", pid }, tag: "plan_" + pid, tok, fetchFn });
  return res.sent ? { why: "sent" } : { why: "fcm" };
}
// the Monday (UTC) of the week of a time, as "YYYY-MM-DD"
export const weekOf = t => { const d = new Date(t); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
export async function planRate({ uid, pid, r, sa, fetchFn = fetch, now = Date.now() }) {
  if (!pidOk(pid) || !Number.isInteger(r) || r < 1 || r > 5) return { why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  const pub = await getDoc(`pub/${pid}`, tok, fetchFn);
  if (!pub) return { why: "gone" };
  const u = await getDoc(`pub/${pid}/u/${uid}`, tok, fetchFn);
  if (!u) return { why: "not-saved" };
  const data = await backupOf(uid, tok, fetchFn);
  const real = v => (typeof v === "number" ? v : parseInt(v, 10)) > 0;
  // 1.10.0: a workout of the saved copy, or a trial workout of this plan (Try it in the Library), lets you rate
  const did = data && data.history.some(e => e && !e.manual && e.plan && (e.plan.id === u.copy || e.plan.t === pid) && Array.isArray(e.items) && e.items.some(it => Array.isArray(it.res) && it.res.some(real)));
  if (!did) return { why: "not-trained" };
  const old = Number.isInteger(u.r) ? u.r : 0;
  await patchDoc(`pub/${pid}/u/${uid}`, { r }, tok, fetchFn, ["r"]);
  const st = Math.max(0, (pub.st || 0) + r - old), sn = (pub.sn || 0) + (old ? 0 : 1), avg = sn ? Math.round((st / sn) * 10) / 10 : 0;
  await patchDoc(`pub/${pid}`, { st, sn, avg }, tok, fetchFn, ["st", "sn", "avg"]);
  const note = old ? { why: "changed" } : await planNote({ to: pub.o, from: uid, kind: "rate", r, name: pub.name, pid, tok, fetchFn, now }).catch(() => ({ why: "err" }));
  return { why: "ok", avg, sn, note: note.why };
}

// ── Ranked card games (1.8.0) ──
// 1.10.0 Ranked (design approved by Michael, Nov 12): no bot and no waiting. You get the deal (seed) of a recent game
// of another player with a rating near yours and are compared with their recorded result; with nobody to match, you
// get a new deal and your result waits: the next player on that deal settles both of you. A match = 2 antes (6
// blinds); more blinds beaten wins, then the score. Equal decks for everyone (workout strength only powers the normal
// Run, because reps can be typed in). Tickets: 2 ranked matches on a day with a checked workout (fair.js). One try per
// deal; a game must end within RK.limitMs; leaving or a move that isn't possible = a loss. Rating = Elo (K 32).
export const RK = { start: 1000, k: 32, maxMoves: 600, pick: 60, tickets: 2, limitMs: 30 * 60e3, near: 300, wide: 600, keepSeeds: 80, keepRes: 6 };
const elo = (r, ro, score) => Math.round(RK.k * (score - 1 / (1 + Math.pow(10, (ro - r) / 400))));
const randomSeed = () => { const a = new Uint8Array(6); crypto.getRandomValues(a); return Array.from(a, b => b.toString(36).padStart(2, "0")).join("").slice(0, 10); };
async function recentRuns(tok, fetchFn) {
  const r = await fetchFn(`${FS}:runQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "runs" }], orderBy: [{ field: { fieldPath: "ts" }, direction: "DESCENDING" }], limit: RK.pick } }) });
  if (!r.ok) throw new Error("runs " + r.status);
  return (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split("/").pop(), ...fields(x.document.fields) }));
}
// the same deck for everyone in Ranked
export const rankedOpts = seed => ({ seed, mode: "duel", antes: 2, suit: null, perk: null, streak: 0, pool: JOKER_IDS });
const outcome = (a, b) => (a.cleared !== b.cleared ? (a.cleared > b.cleared ? 1 : 0) : a.total !== b.total ? (a.total > b.total ? 1 : 0) : 0.5);
const dayOk = (today, now) => typeof today === "string" && /^\d{4}-\d{2}-\d{2}$/.test(today) && Math.abs(Date.parse(today + "T12:00:00Z") - now) <= 36 * 3600e3;
export async function rankedStart({ uid, today, sa, fetchFn = fetch, now = Date.now() }) {
  if (!dayOk(today, now)) return { why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  const prof = await getDoc(`profiles/${uid}`, tok, fetchFn);
  if (!prof || !prof.nick) return { why: "no-profile" };
  const rk = (await getDoc(`ranked/${uid}`, tok, fetchFn)) || {};
  let r = typeof rk.r === "number" ? rk.r : RK.start, w = rk.w || 0, l = rk.l || 0, d = rk.d || 0, abandoned = null;
  // tickets: a checked workout today (the cloud backup, not added by hand), 2 games a day
  const used = rk.tk && rk.tk.day === today ? rk.tk.n || 0 : 0;
  if (used >= RK.tickets) return { why: "tickets", left: 0, r };
  const ch = await checkedOf(uid, today, tok, fetchFn, now);
  if (!ch || !(ch.st.dates || []).includes(today)) return { why: "train", left: RK.tickets - used, r };
  // a game left open counts as lost
  if (rk.cur && rk.cur.seed) {
    if (rk.cur.opp) { const dr = elo(r, rk.cur.opp.r, 0); r = Math.max(0, r + dr); l++; abandoned = { dr }; }
    else { l++; abandoned = { dr: 0 }; }
  }
  const mine = new Set(Array.isArray(rk.seeds) ? rk.seeds : []);
  const runs = (await recentRuns(tok, fetchFn)).filter(x => x.uid !== uid && typeof x.seed === "string" && typeof x.cleared === "number" && !mine.has(x.seed));
  const dist = x => Math.abs((typeof x.r === "number" ? x.r : RK.start) - r);
  // people still waiting for a result first, then the nearest rating
  runs.sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || dist(a) - dist(b));
  const o = runs.find(x => dist(x) <= RK.near) || runs.find(x => dist(x) <= RK.wide);
  const opp = o ? { uid: o.uid, run: o.id, nick: String(o.nick || "?").slice(0, 20), r: typeof o.r === "number" ? o.r : RK.start, res: { cleared: o.cleared, total: o.total }, ...(skOk(o.sk) ? { sk: o.sk } : {}) } : null;
  const seed = o ? o.seed : randomSeed();
  const cur = { seed, opp, at: now };
  const seeds = [...mine, seed].slice(-RK.keepSeeds);
  await patchDoc(`ranked/${uid}`, { r, w, l, d, nick: String(prof.nick).slice(0, 20), ts: new Date(now).toISOString(), cur, seeds, tk: { day: today, n: used + 1 } }, tok, fetchFn,
    ["r", "w", "l", "d", "nick", "ts", "cur", "seeds", "tk"]);
  return { why: "ok", seed, opp: opp ? { nick: opp.nick, r: opp.r, ...(opp.sk ? { sk: opp.sk } : {}) } : null, r, abandoned, left: RK.tickets - used - 1 };
}
// 1.10.0 (Michael, Nov 15: "card variations; the players against you see which cards you have"): a card style id
// (looks c_*, only looks: no effect on the game); kept with the game in runs/ and shown to the other player
export const skOk = x => typeof x === "string" && /^c_[a-z0-9]{1,16}$/.test(x);
export async function rankedEnd({ uid, moves, give, sk, sa, fetchFn = fetch, now = Date.now() }) {
  const tok = await accessToken(sa, fetchFn, now);
  const rk = await getDoc(`ranked/${uid}`, tok, fetchFn);
  if (!rk || !rk.cur || !rk.cur.seed) return { why: "no-game" };
  const cur = rk.cur;
  let me, bad = false;
  try {
    if (give === true) throw new Error("gave up"); // left the game: a loss
    if (now - (cur.at || 0) > RK.limitMs) throw new Error("late");
    if (!Array.isArray(moves) || moves.length > RK.maxMoves) throw new Error("moves");
    const st = replay(rankedOpts(cur.seed), moves.map(m => ({ t: String(m && m.t), c: Array.isArray(m && m.c) ? m.c.slice(0, 5).map(Number) : undefined, i: Number(m && m.i) })), RK.maxMoves);
    if (st.phase !== "over" && st.phase !== "won") return { why: "unfinished" };
    me = resultOf(st);
  } catch (_) { bad = true; me = { cleared: 0, total: 0 }; }
  const r0 = typeof rk.r === "number" ? rk.r : RK.start;
  let r = r0, w = rk.w || 0, l = rk.l || 0, d = rk.d || 0, last;
  const prof = await getDoc(`profiles/${uid}`, tok, fetchFn), nick = String((prof && prof.nick) || rk.nick || "?").slice(0, 20);
  if (cur.opp) {
    const opp = cur.opp.res, sc = bad ? 0 : outcome(me, opp), dr = elo(r0, cur.opp.r, sc);
    r = Math.max(0, r0 + dr); if (sc === 1) w++; else if (sc === 0) l++; else d++;
    last = { sc, dr, me: { cleared: me.cleared, total: me.total }, opp: { cleared: opp.cleared, total: opp.total, nick: cur.opp.nick, ...(skOk(cur.opp.sk) ? { sk: cur.opp.sk } : {}) }, bad: bad ? 1 : 0, at: now };
    // the opponent's result settles once (the first player on their deal): their rating moves too
    const run = cur.opp.run ? await getDoc(`runs/${cur.opp.run}`, tok, fetchFn) : null;
    if (run && !run.done) {
      await patchDoc(`runs/${cur.opp.run}`, { done: true }, tok, fetchFn, ["done"]);
      const ok = await getDoc(`ranked/${cur.opp.uid}`, tok, fetchFn);
      if (ok) {
        const osc = 1 - sc, or0 = typeof ok.r === "number" ? ok.r : RK.start, odr = elo(or0, r0, osc);
        const res = [...(Array.isArray(ok.res) ? ok.res : []), { sc: osc, dr: odr, nick, at: now, ...(skOk(sk) ? { sk } : {}), me: { cleared: opp.cleared, total: opp.total }, opp: { cleared: me.cleared, total: me.total } }].slice(-RK.keepRes);
        await patchDoc(`ranked/${cur.opp.uid}`, { r: Math.max(0, or0 + odr), w: (ok.w || 0) + (osc === 1 ? 1 : 0), l: (ok.l || 0) + (osc === 0 ? 1 : 0), d: (ok.d || 0) + (osc === 0.5 ? 1 : 0), res }, tok, fetchFn, ["r", "w", "l", "d", "res"]);
      }
    }
  } else {
    // first on this deal: the result waits for the next player (a loss when the game was left or broken)
    if (bad) l++;
    last = { pend: bad ? 0 : 1, sc: bad ? 0 : null, dr: 0, me: { cleared: me.cleared, total: me.total }, bad: bad ? 1 : 0, at: now };
  }
  await patchDoc(`ranked/${uid}`, { r, w, l, d, ts: new Date(now).toISOString(), last }, tok, fetchFn, ["r", "w", "l", "d", "ts", "last", "cur"]);
  if (!bad) {
    await fetchFn(`${FS}/runs`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
      body: JSON.stringify({ fields: encFields({ uid, nick, seed: cur.seed, r: r0, cleared: me.cleared, total: me.total, done: !!cur.opp, ts: new Date(now).toISOString(), ...(skOk(sk) ? { sk } : {}) }) }) });
  }
  return { why: "ok", ...last, r };
}

const seen = new Map(); // recently sent events (per server instance)
const chatId = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);
const lineOf = (lang, k, nick, plan = "") => {
  const t = TEXTS[lang] || TEXTS.en;
  return (t[k] || TEXTS.en[k] || "").replace("{nick}", nick).replace("{plan}", plan);
};

// The whole check-and-send for one request. Returns {sent, why}.
export async function notify({ kind, to, from, sa, fetchFn = fetch, now = Date.now() }) {
  if (!["msg", "req", "acc", "test"].includes(kind) || typeof to !== "string" || !/^[A-Za-z0-9]{6,128}$/.test(to) || (kind === "test") !== (to === from)) return { sent: 0, why: "bad" };
  const tok = await accessToken(sa, fetchFn, now);
  const push = await getDoc(`push/${to}`, tok, fetchFn);
  if (!push || !Array.isArray(push.t) || !push.t.length) return { sent: 0, why: "no-phone" };
  if (push.off === true) return { sent: 0, why: "off" };
  if (kind !== "test" && Array.isArray(push.blk) && push.blk.includes(from)) return { sent: 0, why: "blocked" };
  // data keys: "from" (and gcm…, google…) are reserved by FCM (400 INVALID_ARGUMENT), so the sender is "uid"
  let title = "HW App", body = "", data = { kind, uid: from };
  const prof = await getDoc(`profiles/${from}`, tok, fetchFn);
  const nick = (prof && prof.nick) || "HW App";
  const lang = typeof push.lang === "string" ? push.lang : "en";
  if (kind === "test") {
    title = lineOf(lang, "ntTest", nick); body = lineOf(lang, "ntTestD", nick);
  } else if (kind === "msg") {
    if (!(await getDoc(`friends/${to}/list/${from}`, tok, fetchFn))) return { sent: 0, why: "not-friends" };
    const cid = chatId(from, to), chat = await getDoc(`chats/${cid}`, tok, fetchFn);
    const last = chat && chat.last;
    if (!last || last.from !== from || !(now - last.ts < FRESH_MS) || !last.text) return { sent: 0, why: "no-message" };
    title = nick; body = String(last.text).slice(0, 120); data.cid = cid;
  } else if (kind === "req") {
    const r = await getDoc(`inbox/${to}/from/${from}`, tok, fetchFn);
    if (!r || !(now - (r.ts || r._create) < FRESH_MS)) return { sent: 0, why: "no-request" };
    title = lineOf(lang, "ntReq", nick); body = lineOf(lang, "ntReqD", nick);
  } else {
    const f = await getDoc(`friends/${to}/list/${from}`, tok, fetchFn);
    if (!f || !(now - (f.ts || f._create) < FRESH_MS)) return { sent: 0, why: "not-friends" };
    title = lineOf(lang, "ntAcc", nick); body = lineOf(lang, "ntAccD", nick);
  }
  // the same event only once (an app that calls twice, or someone calling again for the same message)
  // (a test at most every 10 s)
  const key = `${kind}:${from}:${to}:${kind === "msg" ? data.cid + ":" + body : ""}`;
  for (const [k, t] of seen) if (now - t > FRESH_MS) seen.delete(k);
  if (seen.has(key) && (kind !== "test" || now - seen.get(key) < 10000)) return { sent: 0, why: "dup" };
  seen.set(key, now);
  const { sent, err } = await sendPush({ to, push, title, body, data, tag: data.cid || kind + "_" + from, tok, fetchFn });
  return sent ? { sent, why: "ok", phones: push.t.length } : { sent: 0, why: "fcm", err, phones: push.t.length };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("origin") || "";
    const cors = { "access-control-allow-origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "POST, OPTIONS", vary: "origin" };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/") return json({ ok: true, app: "hw-app-push" }, 200, cors);
    if (req.method !== "POST" || url.pathname !== "/notify") return json({ error: "not found" }, 404, cors);
    let from;
    try { from = await verifyIdToken((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")); }
    catch (e) { console.log(JSON.stringify({ error: "auth", detail: String(e.message || e).slice(0, 40) })); return json({ error: "auth", detail: String(e.message || e).slice(0, 40) }, 401, cors); }
    let b;
    try { b = await req.json(); } catch (_) { return json({ error: "body" }, 400, cors); }
    try {
      const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
      const r = b.kind === "rep" ? await checkReports({ to: b.to, sa }) : b.kind === "board" ? await checkBoard({ uid: from, today: b.today, sa })
        : b.kind === "rk-start" ? await rankedStart({ uid: from, today: b.today, sa }) : b.kind === "rk-end" ? await rankedEnd({ uid: from, moves: b.moves, give: b.give === true, sk: b.sk, sa })
        : b.kind === "vday" ? await checkVdays({ uid: from, to: b.to, today: b.today, sa }) : b.kind === "nudge" ? await nudge({ from, to: b.to, today: b.today, sa })
        : b.kind === "inv" ? await checkInvite({ uid: from, sa })
        : b.kind === "psave" ? await planSave({ uid: from, pid: b.pid, copy: b.copy, sa }) : b.kind === "prate" ? await planRate({ uid: from, pid: b.pid, r: b.r, sa })
        : await notify({ kind: b.kind, to: b.to, from, sa });
      console.log(JSON.stringify(String(b.kind).startsWith("rk") ? { kind: b.kind, why: r.why, sc: r.sc } : { kind: b.kind, ...r }));
      return json(r, 200, cors);
    } catch (e) {
      const detail = String(e.message || e).slice(0, 80);
      console.log(JSON.stringify({ kind: b && b.kind, error: detail }));
      return json({ error: "server", detail }, 500, cors);
    }
  },
};
