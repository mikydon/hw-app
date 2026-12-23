// 1.11.0 (Michael, Dec 21, 22:53, with a picture of a notification panel): "I need feedback that I'm now looking at the
// notifications" (the bell is lit while the panel is open, its badge hides) and "put messages in the notifications, so I
// can go straight to the chat": unread chats and friend requests are rows at the top of the panel (photo, name, text,
// time, a dot on what was new); a tap on a chat opens that chat, on a request the Friends screen.
import { start, T, shot } from "./harness.mjs";
const now = Date.now();
const cloud = { friends: [{ uid: "f1", nick: "Zuzka", xp: 900, lvl: 3 }], reqs: [{ uid: "r1", nick: "Peter" }],
  chats: [{ cid: "f1_me", other: "f1", th: "", last: { from: "f1", text: "Ideme dnes cvičiť?", ts: now - 5 * 60000 } }] };
const h = await start({ lang: "sk", viewport: { width: 390, height: 820 }, cloud, seed: { profile: { name: "Michael" } } });
const p = h.page; await p.waitForTimeout(1500);
const n0 = Number(await p.getAttribute("[data-bell]", "data-bell"));
T.ok(n0 >= 2, `the bell counts the message and the request (${n0})`);
T.eq(await p.getAttribute("[data-bell]", "data-bell-on"), "0", "closed: the bell is not lit");
await p.click("[data-bell]"); await p.waitForTimeout(600);
T.eq(await p.getAttribute("[data-bell]", "data-bell-on"), "1", "open: the bell is lit");
T.eq(await p.getAttribute("[data-bell]", "aria-expanded"), "true", "and says so to screen readers");
const bellDim = await p.evaluate(() => { const b = document.querySelector("[data-bell]").getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!(e && e.closest("[data-bell]")); });
T.ok(bellDim, "the dimming starts under the top bar: the lit bell stays on top and tappable");
const rows = await p.$$eval("[data-inbox-msg]", r => r.map(x => [x.getAttribute("data-inbox-msg"), x.innerText.replace(/\s+/g, " "), x.getAttribute("data-fresh")]));
T.ok(rows.some(r => r[0] === "msg" && /Zuzka/.test(r[1]) && /cvičiť/.test(r[1]) && r[2] === "1"), "the chat row: name, text, new dot");
T.ok(rows.some(r => r[0] === "req" && /Peter/.test(r[1])), "the friend request row");
T.ok(rows.some(r => /pred \d+ min/.test(r[1])), "with how long ago, in the app language (it was English: \"5 min. ago\")");
await shot(p, "bell_msgs");
await p.click("[data-bell]"); await p.waitForTimeout(500);
T.eq(await p.locator("[data-inbox-panel] .ibOn, .ibOn").count(), 0, "a tap on the lit bell closes the panel");
await p.click("[data-bell]"); await p.waitForTimeout(500);
await p.click('[data-inbox-msg="msg"]'); await p.waitForTimeout(1200);
T.ok(await p.evaluate(() => !!document.querySelector("[data-chat-view], [data-chat-input], textarea")), "the chat row opens the chat with Zuzka");
T.eq(h.errors, [], "no page errors");
await h.close();
T.done();
