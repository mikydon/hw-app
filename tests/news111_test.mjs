// 1.11.0: after updating from 1.10.1 the "updated" card opens What's new on the 1.11.0 page, in every language.
import { start, T } from "./harness.mjs";
for (const [lang, word] of [["sk", "medzery"], ["en", "gap"], ["ja", "すき間"]]) {
  const h = await start({ version: "1.11.0", lang, seed: { settings: { seenVersion: "1.10.1" } } });
  const p = h.page; await p.waitForTimeout(1200);
  await p.click("[data-bell]"); await p.waitForTimeout(500); // 1.11.0: behind the bell
  const btn = p.locator("[data-update-open]").first();
  T.ok(await btn.count() > 0, `${lang}: the "updated to 1.11.0" card is in the bell sheet`);
  await btn.click(); await p.waitForTimeout(900);
  const txt = await p.locator('[data-news-page="1.11.0"]').innerText().catch(() => "");
  T.ok(txt.includes(word), `${lang}: What's new 1.11.0 shows the gap line`);
  T.eq(await p.$$eval(`[data-news-page="1.11.0"] span`, e => e.filter(x => x.textContent === "•").length), 24, `${lang}: twenty-four lines`);
  T.eq(h.errors, [], `${lang}: no page errors`);
  await h.close();
}
T.done();
