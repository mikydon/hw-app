// 1.11.0 is one big update (what was planned as 1.10.2 is part of it): its page has the before / now cards and, under
// them, the smaller changes; the last small update of 1.10 follows; there is no 1.10.2 anywhere. In every language.
import { start, T, entry } from "./harness.mjs";
const langs = ["en", "sk", "cs", "pl", "hu", "uk", "de", "es", "fr", "it", "pt", "zh", "ja", "ko", "id"], q = [...langs];
await Promise.all([0, 1, 2].map(async () => { while (q.length) {
  const lang = q.shift(), h = await start({ version: "1.11.2", lang, viewport: { width: 360, height: 760 }, seed: { history: [entry("2026-12-19", "A", [{ id: "k1", name: "k1", unit: "", res: [12, 11] }])], settings: { seenVersion: "1.10.1" } } }), p = h.page; await p.waitForTimeout(900);
  const page = p.locator('[data-news-page="1.11.0"]'); T.ok(await page.count() === 1, `${lang}: What's new opens by itself after a big update`);
  const r = await page.evaluate(e => ({ cards: e.querySelectorAll("b").length / 2, more: e.querySelectorAll("[data-news-more] span + span").length, also: [...e.querySelectorAll("[data-news-also-v]")].map(x => x.dataset.newsAlsoV).join(), txt: e.innerText, wide: e.scrollWidth > e.clientWidth + 1 }));
  T.eq([r.cards, r.more, r.also], [16, 25, "1.10.1"], `${lang}: 16 cards, 25 smaller changes, then 1.10.1`);
  T.ok(!/1\.10\.2|undefined|news[A-Z]|\{/.test(r.txt) && !r.wide, `${lang}: no leftovers, nothing sticks out`);
  T.eq(h.errors, [], `${lang}: no page errors`); await h.close();
} }));
T.done();
