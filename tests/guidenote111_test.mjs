// 1.11.0 (Michael, Dec 25: "add that the exercises are only a demonstration, the descriptions too"; Google Play's health
// policy asks for it as well): a quiet note under every how-to, in every language, that fits a 360 px phone; the store
// text of every language says the app is not a medical device. Claims studies don't back must not come back.
import fs from "node:fs";
import { start, T, entry } from "./harness.mjs";
const LANGS = "en,sk,cs,pl,hu,uk,de,es,fr,it,pt,zh,ja,ko,id".split(",");
const history = [entry("2026-11-09", "A", [{ id: "k1", name: "Push-up", unit: "", res: [12, 10] }], { dur: 1100 })];
async function one(lang) {
  const h = await start({ lang, viewport: { width: 360, height: 760 }, seed: { history } });
  const p = h.page; await p.waitForSelector("[data-bell]");
  await p.evaluate(() => document.querySelector('[data-home-tab="1"]').click()); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('[data-home-ex="0"]').click()); await p.waitForSelector("[data-guide-note]", { timeout: 6000 });
  const n = p.locator(".sheetBox [data-guide-note]").first(); await n.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const b = await n.boundingBox(), txt = await n.innerText();
  T.ok(txt.length > 30 && b.x >= 0 && b.x + b.width <= 360 && b.y + b.height <= 760, `${lang}: the note is under the how-to and on the screen (${txt.length} characters)`);
  if (lang !== "en") T.ok(!/only a guide/.test(txt), `${lang}: in its own language`);
  T.eq(h.errors, [], `${lang}: no page errors`);
  await h.close();
}
for (let i = 0; i < LANGS.length; i += 3) await Promise.all(LANGS.slice(i, i + 3).map(one));
for (const l of LANGS) { const s = fs.readFileSync(new URL(`../store/listing/${l}.txt`, import.meta.url), "utf8"); T.ok(/ℹ️ <b>/.test(s), `${l}: the store text has the note`); }
const en = fs.readFileSync(new URL("../src/i18n/en.js", import.meta.url), "utf8") + fs.readFileSync(new URL("../src/i18n/ex-en.js", import.meta.url), "utf8");
for (const bad of ["inner chest", "Lower abs", "lower part)", "shoulder health", "Good for knees", "grows more"]) T.ok(!en.includes(bad), `no "${bad}" in the exercise texts`);
T.done();
