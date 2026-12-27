// 2.0.0: the colour of the wall (Settings → Appearance): green, or wine red; who has the Wine theme gets the wine wall by itself,
// the choice is kept, every room picture and every window follows it, words stay readable. SHOTS=dir saves a picture of every screen.
import { start, entry } from "./harness.mjs";
let bad = 0; const ok = (c, n, x = "") => { if (!c) bad++; console.log(`${c ? "ok" : "FAIL"}  ${n}${c ? "" : "  " + JSON.stringify(x)}`); };
const SH = process.env.SHOTS, only = process.argv[2];
const clock = () => { const N = Date, d0 = new N(2026, 10, 7, /nite/.test(location.search) ? 20 : 14, 20).getTime() - N.now(); class F extends N { constructor(...a) { a.length ? super(...a) : super(N.now() + d0); } static now() { return N.now() + d0; } } window.Date = F; };
const day = i => new Date(Date.UTC(2026, 10, 7 - i)).toISOString().slice(0, 10);
const SETS = [["k1", "row1", "n1", "b5"], ["k3", "row2", "lunge", "b2"], ["r1", "row3", "bridge", "b3"]];
const H = Array.from({ length: 40 }, (_, k) => { const i = 40 - k; return { ...entry(day(i * 2), "ABC"[i % 3], SETS[i % 3].map(id => ({ id, name: id, unit: "", res: id === "b5" ? ["70s", "60s", "55s"] : [30, 28, 25] }))), dur: 1500 + i, prs: i % 4 ? [] : ["k1"] }; });
const seed = settings => ({ history: H, settings: { design: "room", ...settings }, ui: { tour111: 1, tour200: 1, tourOff: true }, profile: { name: "Michael", birth: { y: 2000, m: 3, d: 5 } } });
const tap = (p, s) => p.evaluate(s => { const b = document.querySelector(s); b?.click(); return !!b; }, s), wait = (p, ms) => p.waitForTimeout(ms), has = (p, s) => p.evaluate(s => !!document.querySelector(s), s);
const go = async (p, id) => { await p.evaluate(() => scrollTo(0, 0)); if (!(await has(p, `[data-screen="${id}"]`))) { await tap(p, "[data-menu-btn]"); await wait(p, 450); } await tap(p, `[data-screen="${id}"]`); await wait(p, 1200); };
const open = async (settings, o = {}) => { const h = await start({ viewport: { width: o.w || 390, height: o.h || 844 }, dpr: SH ? 2 : 1, gl: 1, mobile: !(o.w > 900), lang: o.lang || "en", query: "?" + (o.q || "day"), init: clock, seed: seed(settings) }); await wait(h.page, 700); return h; };
// the pictures the page shows right now: which wall they have
const pics = p => p.evaluate(() => { const u = new Set(); document.querySelectorAll("*").forEach(e => { if (e.tagName === "IMG") u.add(e.src); for (const m of getComputedStyle(e).backgroundImage.matchAll(/url\("([^"]+)"\)/g)) u.add(m[1]); }); const a = [...u].map(x => (x.match(/room\/((?:home|work|rest|profile|surf_wall|shelf3)_[dn](?:_w)?)\.webp/) || [])[1]).filter(Boolean); return { w: a.filter(x => /_w$/.test(x)), g: a.filter(x => !/_w$/.test(x)), ink: getComputedStyle(document.body).backgroundColor, broken: [...document.images].filter(i => /room\//.test(i.src) && i.complete && !i.naturalWidth).map(i => i.src) }; });
const WINE = "rgb(34, 9, 15)", GREEN = "rgb(18, 37, 31)";
// words on the window colours: contrast of the letters against the first solid box behind them
const weak = p => p.evaluate(() => { const L = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, rgb = s => (s.match(/[\d.]+/g) || []).map(Number), out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement, t = w.currentNode.textContent.trim(); if (!t || /^\d+$/.test(t) && getComputedStyle(e).backgroundColor === "rgb(255, 90, 90)" /* the red "new" dot */ || !e.getClientRects().length || e.closest("[aria-hidden=true]")) continue; const s = getComputedStyle(e), c = rgb(s.color); if (c.length > 3 && c[3] < .5 || +s.opacity < .6 || s.visibility === "hidden") continue;
    let b = e, bg = null; while (b) { const board = b.parentElement && b.parentElement.style.getPropertyValue("--rk") && b.parentElement.children[1]; if (board) { bg = rgb(getComputedStyle(board).backgroundColor); break; } // words under a shelf stand on its board
      const q = getComputedStyle(b); if (q.backgroundImage !== "none") break; const k = rgb(q.backgroundColor); if (k.length === 3 || k[3] >= .85) { bg = k; break; } if (k[3] > .02) break; b = b.parentElement; } if (!bg) continue;
    const a = L(c), d = L(bg), r = (Math.max(a, d) + .05) / (Math.min(a, d) + .05); if (r < 4.4) out.push([t.slice(0, 24), +r.toFixed(2), s.color, `rgb(${bg})`]); } return out; });
const walk = async (h, tag, n) => { const p = h.page; const seen = [];
  const at = async name => { const r = await pics(p); seen.push(...r.w); ok(!r.g.length && !r.broken.length && r.ink === WINE, `${tag} ${name}: only the wine wall, wine surfaces`, r); const k = await weak(p); ok(!k.length, `${tag} ${name}: words are readable`, k); if (SH) await p.screenshot({ path: `${SH}/${tag}_${name}.png` }); };
  await at("home"); await tap(p, "[data-menu-btn]"); await wait(p, 700); await at("menu"); await tap(p, '[data-screen="profile"]'); await wait(p, 1500); await at("profile");
  await tap(p, '[role="tab"]:nth-child(2)'); await wait(p, 1200); await at("badges"); for (const id of ["calories", "history", "plans", "friends", "shop", "game", "settings"]) { await go(p, id); if (!(await has(p, "[data-topbar], header, [data-menu-btn]"))) continue; await at(id); }
  await go(p, "train"); await tap(p, "[data-fstart-go]"); await wait(p, 1500); await at("warmup"); return seen; };

const main = async () => {
  let h = await open({}), p = h.page, r = await pics(p); ok(r.g.length && !r.w.length && r.ink === GREEN, "green is the default", r);
  await go(p, "settings"); ok(await has(p, "[data-room-wall]"), "Settings have the colour of the wall"); ok(await p.evaluate(() => document.querySelector('[data-wall="green"]').getAttribute("aria-pressed") === "true" || document.querySelector('[data-wall="green"]').getAttribute("aria-checked") === "true"), "green is marked");
  await tap(p, '[data-wall="wine"]'); await wait(p, 500); r = await pics(p); ok(r.ink === WINE, "a tap changes it at once", r); if (SH) { await p.evaluate(() => document.querySelector("[data-room-wall]").scrollIntoView({ block: "center" })); await wait(p, 300); await p.screenshot({ path: `${SH}/pick.png` }); }
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("domaci-trening-v1-settings")).wall === "wine"), "it is saved"); await p.reload(); await wait(p, 1500); r = await pics(p); ok(r.w.length && !r.g.length && r.ink === WINE, "and is there after a restart", r);
  await go(p, "settings"); await tap(p, '[data-wall="green"]'); await wait(p, 400); await go(p, "train"); r = await pics(p); ok(r.g.length && !r.w.length && r.ink === GREEN, "and back to green", r); ok(!h.errors.length, "no page errors", h.errors); await h.browser.close();
  for (const [n, s, w] of [["the Wine theme", { theme: "wine" }, 1], ["automatic with Wine in the evening", { theme: "auto", darkTheme: "wine" }, 1], ["another theme", { theme: "ocean" }, 0], ["the Wine theme, but green picked by hand", { theme: "wine", wall: "green" }, 0]]) { h = await open(s); r = await pics(h.page); ok(w ? r.w.length && !r.g.length : r.g.length && !r.w.length, `${n}: the ${w ? "wine" : "green"} wall`, r); await h.browser.close(); }
};
const A = async () => { const h = await open({ theme: "wine" }); await walk(h, "day"); ok(!h.errors.length, "no page errors", h.errors); await h.browser.close(); };
const B = async () => { const h = await open({ theme: "wine" }, { q: "nite" }); await walk(h, "evening"); ok(!h.errors.length, "no page errors", h.errors); await h.browser.close(); };
const C = async () => { const h = await open({ wall: "wine" }, { w: 1280, h: 800 }); await walk(h, "wide"); ok(!h.errors.length, "no page errors", h.errors); await h.browser.close(); };
for (const [k, f] of [["main", main], ["a", A], ["b", B], ["c", C]]) if (!only || only === k) await f();
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
