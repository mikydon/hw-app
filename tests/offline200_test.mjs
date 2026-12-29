// 2.0.0, website: one visit is enough, then everything of the first screens is there without internet: page, language, letters, room
import { createRequire } from "module"; import http from "http"; import fs from "fs"; import { fileURLToPath } from "url";
const { chromium } = createRequire(import.meta.url)("playwright"), D = fileURLToPath(new URL("..", import.meta.url)), T = { html: "text/html", js: "text/javascript", webp: "image/webp", woff2: "font/woff2", png: "image/png", svg: "image/svg+xml", webmanifest: "application/manifest+json" };
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log(c ? "  ✓" : "  ✗", t); };
const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), f = D + (u === "/" ? "index.html" : u.slice(1)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": T[f.split(".").pop()] || "application/octet-stream", "cache-control": "no-store" }); r.end(fs.readFileSync(f)); }).listen(0), u = `http://localhost:${s.address().port}/`;
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: "sk-SK" }), p = await c.newPage(), E = []; p.on("pageerror", e => E.push(String(e).slice(0, 200)));
await p.goto(u); await p.waitForTimeout(800); await p.evaluate(() => navigator.serviceWorker.ready);
const kept = () => p.evaluate(async () => { const o = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) o.push(new URL(r.url).pathname); return o; }); let l = [];
for (let i = 0, n = -1; i < 60; i++) { l = await kept(); if (l.length === n && l.length > 40) break; n = l.length; await p.waitForTimeout(500); }
const first = (await p.evaluate(() => document.body.innerText)).slice(0, 200); s.close(); s.closeAllConnections(); await c.setOffline(true);
const miss = []; p.on("requestfailed", r => r.url().startsWith(u) && miss.push(r.url().slice(u.length))); await p.reload(); await p.waitForTimeout(2000);
ok(l.some(x => x.endsWith("/lang/sk.js")), "the language in use is saved"); ok((await p.evaluate(() => document.body.innerText)).slice(0, 200) === first, "the same words offline");
const f = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === "error").map(f => f.family + f.weight); }); ok(!f.length, "every letter is there " + f.slice(0, 3)); ok(!miss.length, "nothing is missing " + miss.slice(0, 5)); ok(!E.length, "no errors " + E);
for (const x of ["home_d", "home_n", "work_d", "rest_d"]) ok(await p.evaluate(x => fetch(`room/${x}.webp`).then(r => r.ok, () => false), x), `room/${x} is there`);
await b.close(); console.log(bad ? `${bad} FAILED` : "OK"); process.exit(bad ? 1 : 0);
