// 1.11.0 (design video "the biggest onboarding mistake is a progress bar that starts empty"): the setup's bar has a
// first piece that is always full ("you got the app"), and the guide's bubbles have a thin bar already filled for the
// step you are on. Neither starts at 0.
import { start, T, shot } from "./harness.mjs";
{
  const h = await start({ lang: "sk", viewport: { width: 390, height: 820 }, seed: { onboard: true, profile: { name: "" } } });
  const p = h.page;
  await p.waitForSelector("[data-ob-step]", { timeout: 8000 });
  const segs = await p.$$eval("[data-ob-seg]", e => e.map(x => [x.getAttribute("data-ob-seg"), getComputedStyle(x).backgroundColor]));
  T.eq(segs.map(s => s[0]), ["now", "todo", "todo"], "three questions, the first piece is the one you are at"); // 2.0.0
  T.ok(segs[0][1] === segs.find(s => s[0] !== "got" && s[0] !== "now" && s[0] !== "todo")?.[1] || segs[0][1] !== segs[segs.length - 1][1], "and it is filled (not the empty colour)");
  T.ok(segs.filter(s => s[0] === "todo").length >= 1, "later steps are still empty");
  await shot(p, "progress_onboard");
  T.eq(h.errors, [], "no page errors"); await h.close();
}
{
  const h = await start({ lang: "sk", viewport: { width: 390, height: 820 }, seed: { tour: true } });
  const p = h.page;
  await p.click("[data-menu-btn]"); await p.waitForTimeout(400); await p.click("[data-tour-open]"); await p.waitForTimeout(400);
  await p.click('[data-tour-ch="1"]'); await p.waitForSelector("[data-tour-bubble]", { timeout: 8000 }); await p.waitForTimeout(600);
  const sx = await p.$eval("[data-tour-bar] span", e => new DOMMatrix(getComputedStyle(e).transform).a).catch(() => null);
  const pos = await p.textContent("[data-tour-pos]").catch(() => "");
  T.ok(sx !== null && sx > 0, `the guide's bar is already filled on its step (${pos}: ${sx && sx.toFixed(2)})`);
  await shot(p, "progress_tour");
  T.eq(h.errors, [], "no page errors"); await h.close();
}
T.done();
