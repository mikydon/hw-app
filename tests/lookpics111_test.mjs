// 1.11.0 (Michael, Dec 25: the shop's effects from Blender): the pictures in looks/ are all there and fit the code, a
// picture that can't load leaves the old drawing, and the name, the badges and the pencil stay readable over every
// banner, in a dark and in the light theme.
import fs from "fs";
import { start, entry, T } from "./harness.mjs";
const src = fs.readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8"), dir = new URL("../looks/", import.meta.url), have = new Set(fs.readdirSync(dir));
const pics = src.match(/const LK_PIC = new Set\("([^"]+)"/)[1].split(" "), things = src.match(/const LK_S = new Set\("([^"]+)"/)[1].split(" ");
const files = [...pics.flatMap(p => (p === "f_flame" ? ["f_flame0", "f_flame1"] : p === "f_sun" || p === "f_gear" ? [p, p + 1, p + 2, p + 3] : [p])), ...things.map(k => "s_" + k), "s_wave"].map(n => n + ".webp");
T.ok(files.every(f => have.has(f)), "every picture the app asks for is in looks/ " + files.filter(f => !have.has(f)));
T.ok([...have].every(f => files.includes(f)), "no picture in looks/ that nothing uses " + [...have].filter(f => !files.includes(f)));
const kb = [...have].reduce((a, f) => a + fs.statSync(new URL(f, dir)).size, 0) / 1024; T.ok(kb < 1100, `all pictures together ${kb.toFixed(0)} KB (under 1100)`);
const { LOOKS } = await import("../src/economy.js"); T.ok(pics.every(p => LOOKS[p]), "every picture belongs to a look");

const it = [{ id: "k1", name: "Push-up", unit: "", res: [12, 10] }], history = Array.from({ length: 12 }, (_, i) => entry(`2026-11-${String(i * 2 + 1).padStart(2, "0")}`, "ABC"[i % 3], it, { dur: 1100 }));
const run = (theme, look, more = {}) => start({ lang: "sk", clock: new Date(2026, 10, 24, 10).getTime(), viewport: { width: 412, height: 1000 }, seed: { history, settings: { theme }, profile: { name: "Michael", look, shop: { buys: Object.values(look).map((w, i) => ({ i: "l" + i, w, p: 0, ts: i + 1 })) } } }, ...more });
const go = async p => { await p.click("[data-menu-btn]"); await p.waitForTimeout(250); await p.click('[data-nav-box] [data-screen="profile"]'); await p.waitForSelector("[data-pf-hero]"); };
const lum = `(r,g,b)=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)}`;

const contrast = async (theme, bgs) => { for (const bg of bgs) {
  const h = await run(theme, { bg }), p = h.page; await go(p);
  await p.waitForFunction(() => { const i = document.querySelector("[data-pf-banner] [data-lk-pic]"); return i && i.complete && i.naturalWidth > 0; });
  await p.addStyleTag({ content: "[data-ptabs]{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}.lkCol,[data-look-fx],[data-look-fx-back],[data-lk-field]{display:none!important}" });
  await p.locator("[data-pf-hero]").scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
  const m = async (sel, big) => { // the text's own colour = the most different pixel of the picture with it; behind it = the picture without it
    const el = p.locator(sel).first(), box = await el.boundingBox(), clip = big ? { ...box, width: Math.min(box.width, 90) } : { x: box.x + 9, y: box.y + 9, width: box.width - 18, height: box.height - 18 };
    const on = (await p.screenshot({ clip })).toString("base64"); await el.evaluate((e, b) => { if (b) e.style.color = "transparent"; else [...e.children].forEach(c => (c.style.visibility = "hidden")); }, big);
    const off = (await p.screenshot({ clip })).toString("base64");
    return p.evaluate(async ([a, b, L]) => { const lum = eval(L), px = async s => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }; const A = await px(a), B = await px(b), t = []; const bg = [];
      for (let i = 0; i < A.length; i += 4) { const la = lum(A[i], A[i + 1], A[i + 2]), lb = lum(B[i], B[i + 1], B[i + 2]); bg.push(lb); if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) t.push((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)); }
      t.sort((x, y) => x - y); return t.length < 8 ? 0 : t[Math.floor(t.length * 0.6)]; }, [on, off, lum]); };
  const name = await m("[data-pf-hero] [data-pf-name]", true), pen = await m("[data-pf-hero] [data-pf-edit]", false);
  T.ok(name >= 3 && pen >= 3, `${theme}, ${bg}: name ${name.toFixed(1)}:1, pencil ${pen.toFixed(1)}:1 (at least 3)`); T.eq(h.errors.length, 0, `${bg}: no errors`); await h.close();
} };
const bgs = pics.filter(p => p.startsWith("b_")), half = Math.ceil(bgs.length / 2);
const broken = async () => { // no pictures at all (the website without a connection): the old drawings
  const h = await run("navy", { bg: "b_ocean", frame: "f_crown", fx: "fx_hearts" }), p = h.page; await h.ctx.route("**/looks/*", r => r.abort()); await go(p); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const q = s => document.querySelector("[data-pf-hero] " + s); return { svg: !!q("svg[data-look-frame]"), ban: !!q("[data-pf-banner] svg"), pic: !!q("[data-lk-pic]") }; });
  T.ok(r.svg && r.ban && !r.pic, "without the pictures the old drawings are there: " + JSON.stringify(r)); await h.close(); };
const centre = async () => { // Michael, Dec 26: "make sure everything is centred on the photo": the inner edge is the same circle all around
  const h = await run("navy", { frame: "f_thorn", fx: "fx_lightning" }), p = h.page; await go(p); await p.waitForTimeout(500);
  const r = await p.evaluate(async list => { const out = {}; for (const n of list) { const i = new Image(); i.src = `looks/${n}.webp`; await i.decode(); const z = i.naturalWidth, c = document.createElement("canvas"); c.width = c.height = z; const x = c.getContext("2d"); x.drawImage(i, 0, 0); const A = x.getImageData(0, 0, z, z).data, R = [];
    for (let k = 0; k < 72; k++) { const a = (k * Math.PI) / 36; for (let q = 30; q < 60; q += 0.18) { const X = Math.round(z / 2 - 0.5 + (Math.cos(a) * q * z) / 136), Y = Math.round(z / 2 - 0.5 + (Math.sin(a) * q * z) / 136); if (A[(Y * z + X) * 4 + 3] > 110) { R.push(q); break; } } } const mid = Math.hypot(R.reduce((q, v, k) => q + v * Math.cos((k * Math.PI) / 36), 0), R.reduce((q, v, k) => q + v * Math.sin((k * Math.PI) / 36), 0)) / 36; out[n] = [R.length, Math.min(...R), Math.max(...R), mid]; } return out; }, pics.filter(n => n.startsWith("f_")).flatMap(n => (n === "f_flame" ? ["f_flame0", "f_flame1"] : [n])));
  const off = Object.entries(r).filter(([n, v]) => v[0] < 72 || v[3] > 1.2 || (n === "f_petal" ? v[1] < 36 || v[2] > 48 : v[1] < 38 || v[2] > 42.6)); T.eq(off, [], `${Object.keys(r).length} frame pictures: one even circle around the photo (radius 42), no gap on any side, its middle at most 1.2 from the photo's (the flower's ${r.f_petal[3].toFixed(2)}; it is scattered on purpose, Michael liked it so; the dragon's head and the barbell's plates reach 3 over the edge)`);
  const d = await p.evaluate(() => { const f = document.querySelector("[data-pf-hero] [data-look-frame]").getBoundingClientRect(), a = [...document.querySelectorAll("[data-pf-photo] *, [data-pf-hero] button *")].map(e => e.getBoundingClientRect()).find(q => q.width === 80 && q.height === 80); return a ? [f.x + f.width / 2 - a.x - 40, f.y + f.height / 2 - a.y - 40] : null; });
  T.ok(d && Math.hypot(...d) < 0.3, "on the profile the frame's middle is the photo's middle " + d); await h.close(); };
await Promise.all([centre(), contrast("navy", bgs.slice(0, half)), contrast("navy", bgs.slice(half)), contrast("light", bgs), broken()]);
// sun and gear go round, their light stays above them: four pictures fade into each other in step with the turning
await Promise.all(["f_sun", "f_gear"].map(async fr => {
  const h = await start({ viewport: { width: 412, height: 900 }, seed: { profile: { name: "Michael", shop: { buys: [{ i: "l0", w: fr, p: 0, ts: 1 }] }, look: { frame: fr } } } });
  await h.page.click("[data-menu-btn]"); await h.page.click('[data-screen="profile"]'); await h.page.waitForSelector("[data-pf-hero] [data-lk-turn] img"); await h.page.waitForTimeout(600);
  const r = await h.page.evaluate(async () => {
    const W = document.querySelector("[data-pf-hero] [data-lk-turn]"), im = [...W.children]; await Promise.all(im.map(e => e.decode())); const an = W.getAnimations({ subtree: true }), n = 240, z = n * 1.5, out = []; an.forEach(a => a.pause());
    for (let d = 0; d < 360; d += 15) { an.forEach(a => (a.currentTime = (d / 360) * 60000)); const m = new DOMMatrix(getComputedStyle(W).transform), g = (Math.atan2(m.b, m.a) * 180) / Math.PI, c = document.createElement("canvas"); c.width = c.height = z; const x = c.getContext("2d");
      x.translate(z / 2, z / 2); x.rotate((g * Math.PI) / 180); for (const e of im) { x.globalAlpha = +getComputedStyle(e).opacity; x.drawImage(e, -n / 2, -n / 2, n, n); }
      const q = x.getImageData(0, 0, z, z).data, s = [0, 0], k = [0, 0]; for (let i = 0; i < q.length; i += 4) { const Y = Math.floor(i / 4 / z) - z / 2, X = ((i / 4) % z) - z / 2; if (q[i + 3] < 200 || Math.abs(Y) < Math.abs(X)) continue; const w = Y < 0 ? 0 : 1; s[w] += q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11; k[w]++; } out.push([d, +(((g % 360) + 360) % 360).toFixed(0), +(s[0] / k[0] / (s[1] / k[1])).toFixed(2)]); }
    return { n: im.length, an: an.length, out };
  });
  T.eq([r.n, r.an, r.out.filter(([d, g]) => Math.abs(d - g) > 1).length], [4, 4, 0], fr + ": four pictures, one turning"); const l = r.out.map(o => o[2]);
  T.ok(Math.min(...l) > 1.05, `${fr}: lit from above in every position (top against bottom ${Math.min(...l)} to ${Math.max(...l)})`); T.eq(h.errors, [], fr + ": no errors"); await h.close();
}));
T.done();
