// 1.10.2 (Michael, Dec 22, 11:02, with an Instagram picture: "messages are highlighted there"): in the Friends list an
// unread chat stands out (name and last message bold and white, the time after the message, a red dot at the far
// right); a read chat is quiet (name not bold, message and time grey, no dot). Same in the bell: new rows bold.
import { start, T, shot } from "./harness.mjs";
const now = Date.now();
const cloud = { friends: [{ uid: "f1", nick: "Zuzka", xp: 900, lvl: 3 }, { uid: "f2", nick: "Peter", xp: 400, lvl: 2 }],
  chats: [{ cid: "f1_me", other: "f1", th: "", last: { from: "f1", text: "Ideme dnes cvičiť?", ts: now - 2 * 60000 } },
          { cid: "f2_me", other: "f2", th: "", last: { from: "me", text: "Jasné, o šiestej", ts: now - 60 * 60000 } }] };
const h = await start({ lang: "sk", viewport: { width: 390, height: 820 }, cloud, seed: { profile: { name: "Michael" } } });
const p = h.page; await p.waitForTimeout(1200);
await p.click("[data-menu-btn]"); await p.waitForTimeout(350); await p.click('[data-nav-box] [data-screen="friends"]'); await p.waitForTimeout(1200);
const rows = await p.$$eval("[data-chat]", r => r.map(b => {
  const row = b.closest("[data-fr-row]"), name = b.querySelector("span span"), last = b.querySelector("[data-chat-last]"), t = b.querySelector("[data-chat-time]"), dot = row.querySelector("[data-chat-dot]");
  const cs = e => e && getComputedStyle(e);
  const rd = dot.getBoundingClientRect(), rr = row.getBoundingClientRect(), lv = row.querySelector("[data-fr-lvl]").getBoundingClientRect();
  return { uid: row.getAttribute("data-fr-row"), unread: b.getAttribute("data-unread"), nameW: +cs(name).fontWeight, lastW: +cs(last).fontWeight, lastC: cs(last).color,
    time: t && t.textContent, timeC: cs(t).color, dot: dot.getAttribute("data-chat-dot"), dotBg: cs(dot).backgroundColor, dotRight: rr.right - rd.right, dotAfterLvl: rd.left >= lv.right - 1 };
}));
const z = rows.find(r => r.uid === "f1"), pe = rows.find(r => r.uid === "f2");
T.ok(z && pe, "both chats are listed");
T.eq(z.unread, "1", "Zuzka's message is unread"); T.eq(pe.unread, "0", "the chat with Peter is read");
T.ok(z.nameW >= 800 && pe.nameW <= 500, `unread name bold, read name not (${z.nameW} / ${pe.nameW})`);
T.ok(z.lastW >= 700 && pe.lastW <= 400, `unread message bold, read message normal (${z.lastW} / ${pe.lastW})`);
T.ok(z.lastC !== pe.lastC, "unread message white, read message grey");
T.ok(/^\u00a0· /.test(z.time) && /^\u00a0· /.test(pe.time), `the time follows the message ("${z.time}", "${pe.time}")`);
T.eq(z.dotBg, "rgb(255, 90, 90)", "unread: the red dot (SYS.alert, the one colour for new)");
T.eq(pe.dotBg, "rgba(0, 0, 0, 0)", "read: no dot");
T.ok(z.dotAfterLvl && z.dotRight < 20, `the dot is at the far right of the row, after the level (${z.dotRight.toFixed(0)} px from the edge)`);
const ell = await p.$eval('[data-chat="f1"] [data-chat-last] .sysEmo', e => getComputedStyle(e).textOverflow);
T.eq(ell, "ellipsis", "a long message is cut with … and the time stays visible");
await shot(p, "unread_list");
// a very long message: the time still shows
await p.evaluate(() => { const e = document.querySelector('[data-chat="f1"] [data-chat-last] .sysEmo'); e.textContent = "Toto je veľmi dlhá správa, ktorá sa určite nezmestí do jedného riadku v zozname"; });
const tv = await p.$eval('[data-chat="f1"]', b => { const t = b.querySelector("[data-chat-time]").getBoundingClientRect(), r = b.getBoundingClientRect(); return t.width > 20 && t.right <= r.right; });
T.ok(tv, "with a long message the time is still fully visible");
// light mode
T.eq(h.errors, [], "no page errors");
await h.close();
// the bell: new rows bold
const h2 = await start({ lang: "sk", viewport: { width: 390, height: 820 }, cloud, seed: { profile: { name: "Michael" } } });
const p2 = h2.page; await p2.waitForTimeout(1500);
await p2.click("[data-bell]"); await p2.waitForTimeout(600);
const b = await p2.$eval('[data-inbox-msg="msg"]', x => { const s = x.querySelectorAll("span span"); return [x.getAttribute("data-fresh"), +getComputedStyle(s[0]).fontWeight, +getComputedStyle(s[1]).fontWeight]; });
T.eq(b[0], "1", "the bell row is new");
T.ok(b[1] >= 800 && b[2] >= 700, `a new bell row: name and text bold (${b[1]} / ${b[2]})`);
await shot(p2, "unread_bell");
T.eq(h2.errors, [], "no page errors (bell)");
await h2.close();
T.done();
