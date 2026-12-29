// 1.9.0 (Michael, Nov 6: "Wednesda / y" broke out of the box): today's title on Home is whole in every
// language on every weekday, on a 360 px and a 412 px phone.
import { start, T } from "./harness.mjs";
const wk = "ABCDEFG".split(""), plans = { v: 2, list: wk.map((k, i) => ({ id: "p" + k, n: i + 1, name: "", grp: null, ts: 1, mts: 1, items: [{ id: "k1", sets: 3 }], days: {}, ds: "{}" })), groups: [], seq: 8, del: {}, week: Object.fromEntries(wk.map((k, i) => [i + 1, "p" + k])) };
const LANGS = "en sk cs pl hu uk de es fr it pt zh ja ko id".split(" ");
for (const w of process.argv[2] ? [+process.argv[2]] : [360, 412]) { // node daytitle_test.mjs 360 | 412 = one half
  for (const lang of LANGS) {
    const h = await start({ lang, viewport: { width: w, height: 800 }, clock: new Date(2026, 10, 2, 18).getTime(), seed: { ui: { setupHidden: true }, profile: { plans } } });
    const p = h.page, bad = [];
    for (let d = 0; d < 7; d++) {
      if (d) { await p.clock.setFixedTime(new Date(2026, 10, 2 + d, 18).getTime()); await p.reload(); await p.waitForSelector("[data-day-title]"); }
      const r = await p.evaluate(() => { // 2.0.0: the day's title on Home: two lines at most, no word broken in the middle, clear of the edge
        const t = document.querySelector("[data-day-title]"), n = t.firstChild, bad = []; const range = document.createRange();
        for (const m of n.data.matchAll(/[^\s·:,-]+/g)) { range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length); if (!/[\u3000-\u9fff\uac00-\ud7af]/.test(m[0]) && new Set([...range.getClientRects()].map(x => Math.round(x.top))).size > 1) bad.push(m[0]); }
        range.selectNodeContents(t); const br = range.getBoundingClientRect();
        return { text: t.innerText, broken: bad, inside: t.scrollHeight <= t.clientHeight + 3 && br.left >= 0 && br.right <= innerWidth };
      });
      if (r.broken.length || !r.inside) bad.push(`${r.text} (broken ${r.broken}, whole ${r.inside})`);
    }
    T.ok(!bad.length, `${w}px ${lang}: the title of all 7 days is whole${bad.length ? " — " + bad.join(", ") : ""}`);
    await h.close();
  }
}
T.done();
