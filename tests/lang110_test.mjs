// Only English is in the app bundle; the other 14 languages are files of their own (lang/<code>.js since 2.0.0, before that blocks in
// the page). The one in use is there before the app starts, another one is loaded when it is picked; a broken or missing file never
// breaks the app: it stays in the language it has and tries again when the internet is back.
import fs from "fs";
import { start, T } from "./harness.mjs";
const want = { sk: "História", cs: "Historie", pl: "Historia", hu: "Előzmények", uk: "Історія", de: "Verlauf", es: "Historial", fr: "Historique", it: "Storico", pt: "Histórico", zh: "历史", ja: "履歴", ko: "기록", id: "Riwayat" };
const h = await start({ lang: "sk" });
const p = h.page;
const file = c => { const self = {}; new Function("self", fs.readFileSync(new URL(`../lang/${c}.js`, import.meta.url), "utf8"))(self); return JSON.parse(self.__hwL[c]); };
T.eq(fs.readdirSync(new URL("../lang/", import.meta.url)).length, 14, "14 language files");
const has = () => p.evaluate(() => Object.keys(self.__hwL || {}).sort().join());
T.eq(await has(), "sk", "at the start only the language in use is read");
const titles = Object.fromEntries(Object.keys(want).map(c => [c, file(c).ui.tabHistory]));
for (const [c, t] of Object.entries(want)) if (titles[c] !== t) console.log("   note:", c, "tabHistory is", JSON.stringify(titles[c]));
T.ok(Object.keys(want).every(c => typeof titles[c] === "string" && titles[c].length > 0 && titles[c] !== "History"), "every block parses and has its own texts");
await p.click("[data-menu-btn]"); await p.waitForTimeout(300);
T.ok((await p.locator("[data-nav-box]").innerText()).includes("Tvoja cesta"), "Slovak at start (from its block)");
await p.click('[data-nav-box] [data-screen="settings"]'); await p.waitForTimeout(500);
const pick = async code => { await p.locator('button[aria-haspopup="dialog"][aria-label*=":"]').first().click(); await p.waitForTimeout(350); await p.locator(`button[role="option"][lang="${code}"]`).click(); await p.waitForTimeout(500); };
await pick("uk");
T.ok((await p.locator("[data-topbar]").innerText()).includes("Налаштування"), "switching to Ukrainian works without a reload");
await pick("ja");
T.ok((await p.locator("[data-topbar]").innerText()).includes("設定"), "Japanese too");
T.eq(await has(), "ja,sk,uk", "a language is loaded when it is picked");
// a file that can't be loaded and a broken one: the app stays as it is, no crash; back online = it comes by itself
await h.ctx.setOffline(true); await p.evaluate(() => { self.__hwL.fr = "{broken"; });
await pick("de");
T.ok((await p.locator("[data-topbar]").innerText()).includes("設定"), "without internet: still in the language it had");
await h.ctx.setOffline(false); await p.waitForFunction(() => document.querySelector("[data-topbar]").innerText.includes("Einstellungen"), null, { timeout: 20000 }).catch(() => {});
T.ok((await p.locator("[data-topbar]").innerText()).includes("Einstellungen"), "back online: German comes by itself");
await pick("fr");
T.ok((await p.locator("[data-topbar]").innerText()).includes("Einstellungen"), "a broken file changes nothing");
await pick("sk");
T.ok((await p.locator("[data-topbar]").innerText()).includes("Nastavenia"), "and back to Slovak");
await p.reload(); await p.waitForTimeout(800);
T.ok((await p.locator("[data-topbar]").innerText()).length > 0 && (await p.evaluate(() => document.documentElement.lang)) === "sk", "the choice survives a reload");
T.eq(h.errors, [], "no page errors");
await h.close();
// the first picture is already in the right language, also when the phone speaks another one than the app
for (const [lang, locale, say] of [["sk", "de-DE", "Tréning"], ["ja", "en-US", "トレーニング"], ["en", "sk-SK", "Workout"]]) {
  const g = await start({ lang, locale, init: () => { window.__first = null; new MutationObserver(() => { const b = document.querySelector("[data-topbar]"); if (b && window.__first === null) window.__first = b.innerText; }).observe(document, { childList: true, subtree: true }); } });
  T.ok(String(await g.page.evaluate(() => window.__first)).includes(say), `${lang} on a phone in ${locale}: the very first picture says ${say}`);
  T.eq(await g.page.evaluate(() => Object.keys(self.__hwL || {}).join()), lang === "en" ? "" : lang, "and nothing else is loaded"); await g.close();
}
// no language chosen yet: the phone's one ("in" = Java's old code of Indonesian)
for (const [locale, code] of [["cs-CZ", "cs"], ["in-ID", "id"], ["nl-NL", "en"]]) { const g = await start({ locale, seed: { settings: { lang: undefined } } }); await g.page.waitForTimeout(500); T.eq(await g.page.evaluate(() => document.documentElement.lang), code, `a phone in ${locale}: ${code}`); T.eq(g.errors, [], "no page errors"); await g.close(); }
T.done();
