// 1.11.0 (Michael, Dec 25): a tap on the picture of an exercise opens the 3D person over the whole screen; it turns all the way
// around with a finger, "Reset view" brings it back, "Back" closes it.
import { start, T, shot } from "./harness.mjs";
const init = () => { window.__hwTestHooks = 1; };
const view = p => p.evaluate(() => window.__hwView && window.__hwView()), near = (a, b, e = 0.6) => Math.abs(a - b) < e;
const warm = async p => { await p.click("[data-fstart-go]"); await p.waitForSelector("[data-warmup-list]"); await p.waitForTimeout(500); };
// 2.0.0: the picture is in the how-to of the warm-up exercise that is on; n = which one
const openPic = async (p, n = 0) => { if (n) await p.locator("[data-warm-steps] button").nth(n).click(); await p.waitForTimeout(400); await p.click("[data-warm-open]"); await p.waitForSelector(".sheetBox [data-warm-fig]"); await p.waitForTimeout(300); await p.click(".sheetBox [data-warm-fig]"); await p.waitForSelector("[data-fig-view]"); };
const drag = async (p, dx, dy, slow = 1) => { const b = await p.locator("[data-fig-turn]").boundingBox(), x = b.x + b.width / 2 - dx / 2, y = b.y + b.height / 2 - dy / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x + dx * i / 8, y + dy * i / 8); if (slow) await p.waitForTimeout(120); await p.mouse.up(); };
const pic = p => p.evaluate(() => { const c = document.querySelector("[data-fig-turn]"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) { const q = i >> 2, x = q % c.width, y = q / c.width | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { n, x0: x0 / c.width, x1: x1 / c.width, y0: y0 / c.height, y1: y1 / c.height }; });
{
  const h = await start({ init }), p = h.page; await warm(p);
  await openPic(p);
  T.eq(await p.locator('[data-room-step][data-done="1"]').count(), 0, "a tap on the picture opens it and doesn't tick the warm-up");
  T.ok(await p.locator("[data-fig-reset]").isDisabled(), "nothing to reset yet"); const a = await pic(p); T.ok(a.n > 3000 && a.x0 > 0.005 && a.x1 < 0.995 && a.y0 > 0.005 && a.y1 < 0.995, "the whole person is in the picture " + JSON.stringify(a));
  await shot(p, "turn_open");
  await drag(p, 200, 0); const v1 = await view(p); T.ok(v1.yaw < -80 && v1.yaw > -110 && near(v1.pitch, 0), "a finger to the right turns it " + JSON.stringify(v1));
  let ok = true; for (let i = 0; i < 4; i++) { await drag(p, 300, 0); const q = await pic(p); ok = ok && q.x0 > 0.005 && q.x1 < 0.995 && q.y0 > 0.005 && q.y1 < 0.995; } T.ok(ok && (await view(p)).yaw < -360, "all the way around, always whole in the picture");
  await drag(p, 0, 300); T.ok((await view(p)).pitch > 20, "a finger down: seen from above"); await shot(p, "turn_above");
  await p.click("[data-fig-reset]"); await p.waitForTimeout(800); const v2 = await view(p); T.ok(near(v2.yaw, 0) && near(v2.pitch, 0) && v2.zoom === 1, "Reset view"); T.ok(await p.locator("[data-fig-reset]").isDisabled(), "and the button rests again");
  await drag(p, 150, 0, 0); const v3 = await view(p); await p.waitForTimeout(500); T.ok((await view(p)).yaw < v3.yaw - 2, "after a quick swipe it turns on a little"); await p.waitForTimeout(1500); const v4 = (await view(p)).yaw; await p.waitForTimeout(300); T.ok(near((await view(p)).yaw, v4, 0.5), "and stops");
  // zoom to a place: what is under the pointer stays there; it can't be lost off the screen
  const b = await p.locator("[data-fig-turn]").boundingBox(); await p.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.3); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -300); await p.waitForTimeout(200); const z = await view(p); T.ok(z.zoom > 2 && z.x < 0 && z.y < 0, "the wheel zooms to the pointer " + JSON.stringify(z)); await shot(p, "turn_zoom");
  await p.keyboard.press("ArrowLeft"); T.ok((await view(p)).yaw > z.yaw, "the arrow keys turn it too");
  await p.click("[data-fig-pause]"); await p.waitForTimeout(200); const s1 = await pic(p); await p.waitForTimeout(500); T.eq(await pic(p), s1, "pause: it stands still"); await drag(p, 90, 0); await p.waitForTimeout(100); T.ok(JSON.stringify(await pic(p)) !== JSON.stringify(s1), "and can still be turned"); 
  await p.click("[data-fig-back]"); T.eq(await p.locator("[data-fig-view]").count(), 0, "Back closes it"); await p.keyboard.press("Escape"); await p.waitForTimeout(400); T.ok(await p.locator("[data-warmup-list]").isVisible(), "the warm-up is still there");
  await openPic(p, 1); await p.keyboard.press("Space"); await p.keyboard.press("Escape"); await p.waitForTimeout(200); T.ok(await p.locator("[data-fig-view]").count() === 0 && await p.locator("[data-warmup-list]").isVisible() && await p.locator(".sheetBox").count() === 1, "Esc closes it, Space doesn't go on with the workout behind it");
  // the how-to of the workout
  await p.keyboard.press("Escape"); await p.waitForTimeout(400); await p.click("[data-warmup-go]"); await p.waitForSelector("[data-work-fig]"); await p.click("[data-work-fig]"); await p.waitForSelector(".sheetBox [data-fig-open]"); await p.waitForTimeout(400); await shot(p, "turn_howto"); await p.click(".sheetBox [data-fig-open]"); await p.waitForSelector("[data-fig-view]");
  await p.click("[data-fig-back]"); T.ok(await p.locator(".sheetBox").count() === 1, "Back goes to the how-to, not further"); T.eq(h.errors, [], "no page errors"); await h.close();
}
{ // two fingers
  const h = await start({ init, mobile: true, viewport: { width: 360, height: 640 } }), p = h.page; await warm(p); await openPic(p); await p.waitForTimeout(200);
  const c = await h.ctx.newCDPSession(p), t = (type, pts) => c.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  await t("touchStart", [[150, 300], [210, 300]]); for (let i = 1; i <= 6; i++) await t("touchMove", [[150 - i * 10, 300], [210 + i * 10, 300]]); await t("touchEnd", []); const v = await view(p); T.ok(v.zoom > 2 && near(v.yaw, 0, 3), "two fingers zoom " + JSON.stringify(v));
  T.ok(await p.evaluate(() => document.querySelector("[data-fig-turn]").getBoundingClientRect().height > 300), "the picture is large on a small phone"); T.eq(h.errors, [], "no page errors (phone)"); await h.close();
}
for (const lang of ["en", "sk", "cs", "pl", "hu", "uk", "de", "es", "fr", "it", "pt", "zh", "ja", "ko", "id"]) { // the buttons fit
  const h = await start({ init, lang, viewport: { width: 360, height: 640 } }), p = h.page; await warm(p); await p.locator("[data-room-step]").nth(3).click(); await p.waitForTimeout(300); await p.click("[data-warm-open]"); await p.waitForSelector(".sheetBox [data-warm-how]"); const w = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth, how: [...document.querySelectorAll("[data-warm-how]")].every(e => e.textContent.length > 15 && e.scrollWidth <= e.clientWidth + 1) }));
  await p.click(".sheetBox [data-warm-fig]"); await p.waitForSelector("[data-fig-view]"); await p.waitForTimeout(250); if (/hu|fr/.test(lang)) await shot(p, "turn_" + lang);
  const f = await p.evaluate(() => [...document.querySelectorAll("[data-fig-back], [data-fig-reset]")].map(e => [e.scrollWidth <= e.clientWidth + 1, Math.round(e.getBoundingClientRect().height), e.getBoundingClientRect().bottom <= innerHeight])); T.ok(!w.over && w.how && f.every(x => x[0] && x[1] < 66 && x[2]), lang + ": fits " + JSON.stringify(f)); await h.close();
}
T.done();
