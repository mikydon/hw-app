// Google Play phone screenshots with a tagline, 1080×1920, and the feature graphic 1024×500 (1.10.0, Nov 13, 2026;
// Michael: "new photos for the Play Store"). Made from the plain screenshots of tools/store/shots.mjs
// (store/out/shots/<lang>/), so run that first.  node tools/store/framed.mjs   (LANGS=en,sk)
// Google's rules for preview assets (support.google.com/googleplay/android-developer/answer/9866151, read Nov 13):
//  - screenshots show the real app; taglines take at most 20 % of the image and are no call to action ("Download
//    now", "Install now", "Play now", "Try now"), no price ("Free"), no ranking, award or "Best / #1 / Top / New";
//  - at least four screenshots of 1080 px or more to be shown in recommendations;
//  - taglines should be translated for each listing language (CAPS below; a language without texts is skipped);
//  - tablets / large screens: no added text, so those keep the plain screenshots;
//  - feature graphic: they recommend no device pictures (ours has a plain phone since Dec 26, Michael's choice), not pure black / white / dark grey, nothing important near the edges.
import { createRequire } from "node:module"; const { chromium } = createRequire(new URL("../../tests/harness.mjs", import.meta.url))("playwright");
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), S = path.join(ROOT, "store/out/"), F = path.join(ROOT, "fonts/");
const SHOTS = ["01_home", "02_3d", "03_workout", "04_profile", "05_library", "06_together", "07_calories", "08_deck"];
// [headline (<b> = the yellow part, <br> = line break), one line under it], in the order of SHOTS; last = feature graphic headline
const CAPS = {
  en: [
    ["Train at home in<br><b>under 20 minutes</b>", "With or without equipment"],
    ["See how it's done<br><b>in 3D</b>", "The muscles that work light up"],
    ["Beat your<br><b>last workout</b>", "The app shows what to aim for"],
    ["Level up<br><b>every muscle</b>", "Your ranks on a 3D body, Iron to Obsidian"],
    ["Find a plan or<br><b>build your own</b>", "140 exercises for home and gym"],
    ["Train with<br><b>a friend</b>", "Keep a streak together"],
    ["Hit your<br><b>calorie target</b>", "Your workouts are counted in"],
    ["Muscle Deck:<br><b>the card game</b>", "Your training makes your cards stronger"],
    ["Home workouts<br>in 19 minutes", "A 3D person shows you how"],
  ],
  sk: [
    ["Cvič doma za<br><b>menej ako 20 minút</b>", "S náradím aj bez neho"],
    ["Uvidíš, ako na to,<br><b>v 3D</b>", "Svaly, ktoré pracujú, svietia"],
    ["Prekonaj svoj<br><b>minulý tréning</b>", "Apka ti ukáže, čo prekonať"],
    ["Zlepšuj<br><b>každý sval</b>", "Ranky na 3D tele, od Železa po Obsidián"],
    ["Nájdi si plán<br>alebo <b>zostav vlastný</b>", "140 cvikov domov aj do fitka"],
    ["Cvič spolu<br><b>s priateľom</b>", "Držte spoločnú sériu"],
    ["Splň svoj<br><b>cieľ kalórií</b>", "Tréningy sa započítajú samy"],
    ["Muscle Deck:<br><b>kartová hra</b>", "Tréning robí tvoje karty silnejšími"],
    ["Domáci tréning<br>za 19 minút", "3D panáčik ti ukáže, ako na to"],
  ],
};
const LANGS = (process.env.LANGS ? process.env.LANGS.split(",") : Object.keys(CAPS)).filter(l => CAPS[l]);
const ff = (fam, file, w) => fs.existsSync(F + file) ? `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F + file).toString("base64")}) format('woff2')}` : "";
const fonts = ["latin", "latin-ext"].map(s => ff("BSD", `big-shoulders-display-${s}-900-normal.woff2`, 900) + ff("Fig", `figtree-${s}-600-normal.woff2`, 600) + ff("Fig", `figtree-${s}-700-normal.woff2`, 700)).join("")
  + ["latin", "latin-ext", "cyrillic"].map(s => ff("Osw", `oswald-${s}-700-normal.woff2`, 700)).join("");
const img = p => "data:image/png;base64," + fs.readFileSync(p).toString("base64");
const mark = fs.readFileSync(path.join(ROOT, "assets/mark.svg"), "utf8").replace(/<rect width="512"[^>]*>/, "").replace('viewBox="0 0 512 512"', 'viewBox="64 76 384 360"'); // 1.11.1: the black mark straight on the yellow
const GLOW = ["#ffd23f", "#74b9ff", "#ffd23f", "#b78cff", "#74b9ff", "#4ade80", "#4ade80", "#ffd23f"]; // a soft light behind the screen
const shotPage = (l, i) => `<!doctype html><html lang="${l}"><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;background:#000;position:relative;font-family:Fig,'Noto Sans','Noto Sans CJK SC',sans-serif}
.glow{position:absolute;inset:0;background:radial-gradient(900px 620px at 50% 0%,${GLOW[i]}2e,transparent 70%),radial-gradient(800px 700px at 50% 62%,${GLOW[i]}14,transparent 70%)}
.cap{position:absolute;left:60px;right:60px;top:0;height:372px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
h1{font:900 104px/0.95 BSD,Osw,'Noto Sans CJK SC',sans-serif;text-transform:uppercase;color:#f4f6ff;letter-spacing:.2px}h1 b{color:#ffd23f;font-weight:900}
p{margin-top:18px;font:600 38px/1.2 Fig,'Noto Sans','Noto Sans CJK SC',sans-serif;color:#aab3c8}
.scr{position:absolute;left:105px;top:360px;width:870px;height:1548px;border-radius:52px;overflow:hidden;background:#000;box-shadow:0 0 0 3px #2b2f38,0 30px 90px #000,0 0 120px ${GLOW[i]}1f}
.scr img{display:block;width:100%}
</style><div class="glow"></div><div class="cap"><h1>${CAPS[l][i][0]}</h1><p>${CAPS[l][i][1]}</p></div>
<div class="scr"><img src="${img(S + "shots/" + l + "/" + SHOTS[i] + ".png")}"></div></html>`;
// 1.11.0, Dec 26 (Michael: "it should show it on a phone"): a plain phone without a brand with the real app in it. Google only
// recommends to avoid device pictures here (not a must), he knows.
// Needs the tall screens in store/out/tall/en: MORE=1 LANGS=en W=390 H=844 DPR=1.5 ONLY=02_3d,04_profile OUT=store/out/tall/ node tools/store/shots.mjs
const phone = (shot, w, style) => `<div class="ph" style="width:${w}px;--u:${w / 100}px;${style}"><i class="b1"></i><i class="b2"></i><div class="in"><img src="${img(`${S}tall/en/${shot}.png`)}"><u></u></div></div>`;
// FV=cards (default; FV=phones = with two phones): the same screens without a phone around them, the 3D person steps out of the picture (Google recommends no device pictures)
const FV = process.env.FV || "cards";
const card = (shot, w, h, style, more = "") => `<div class="card" style="width:${w}px;height:${h}px;${style}"><div class="cin"><img src="${img(`${S}tall/en/${shot}.png`)}"></div>${more}</div>`;
const cards = () => card("04_profile", 226, 560, "left:772px;top:62px;transform:rotate(5deg)")
  + card("02_3d", 300, 640, "left:506px;top:28px;transform:rotate(-4deg)", `<div class="hole"></div><img class="per" src="${img(`${S}persons/k1_80.png`)}">`);
const featurePage = l => `<!doctype html><html lang="${l}"><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:radial-gradient(520px 420px at 76% 46%,#fff0ad,transparent 72%),linear-gradient(135deg,#ffdc5c 0%,#ffd23f 45%,#ffb62e 100%);font-family:Fig,sans-serif}
.left{position:absolute;left:72px;top:0;bottom:0;width:440px;display:flex;flex-direction:column;justify-content:center;z-index:5}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:24px}.brand svg{width:72px;height:68px}
.name{font:900 50px/1 BSD,Osw,sans-serif;color:#141414;letter-spacing:.5px}
h1{font:900 76px/0.94 BSD,Osw,'Noto Sans CJK SC',sans-serif;text-transform:uppercase;color:#141414}
p{margin-top:16px;font:700 23px/1.3 Fig,'Noto Sans',sans-serif;color:#3d3212}
.card{position:absolute;border-radius:30px;box-shadow:0 0 0 2px #ffffff26,0 26px 50px #6b430066,0 8px 16px #4a2f0055;background:#000}.cin{position:absolute;inset:0;border-radius:30px;overflow:hidden}.cin img{width:100%;display:block}
.hole{position:absolute;left:9%;width:82%;top:106px;height:172px;background:radial-gradient(118px 82px at 50% 56%,#2a3a63,#000 100%)}.per{position:absolute;width:366px;left:-34px;top:58px;filter:drop-shadow(0 12px 12px #0009)}
.ph{position:absolute;border-radius:calc(var(--u)*15);padding:calc(var(--u)*2.6);background:linear-gradient(125deg,#5b606b,#1b1d22 22%,#0b0c0e 60%,#3a3e47);box-shadow:inset 0 0 0 calc(var(--u)*.5) #8a909c66,inset 0 0 calc(var(--u)*1.4) #000,0 26px 50px #6b430066,0 8px 16px #4a2f0055}
.ph .in{position:relative;border-radius:calc(var(--u)*12.6);overflow:hidden;background:#000;padding-top:calc(var(--u)*7)}
.ph img{display:block;width:100%}.ph u{position:absolute;left:50%;top:calc(var(--u)*2.6);width:calc(var(--u)*4);height:calc(var(--u)*4);margin-left:calc(var(--u)*-2);border-radius:50%;background:#08090b;box-shadow:0 0 0 1px #23262d}
.ph i{position:absolute;right:calc(var(--u)*-1);width:calc(var(--u)*1.4);border-radius:0 2px 2px 0;background:#23262c}.b1{top:24%;height:9%}.b2{top:37%;height:5.5%}
</style><div class="left"><div class="brand">${mark}<div class="name">HW APP</div></div><h1>${CAPS[l][8][0]}</h1></div>
${FV === "cards" ? cards() : phone("04_profile", 236, "left:752px;top:58px;transform:rotate(7deg)") + phone("02_3d", 262, "left:519px;top:26px;transform:rotate(-5deg)")}
</html>`;
const b = await chromium.launch();
for (const l of LANGS) {
  fs.mkdirSync(S + "framed/" + l, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (let i = 0; i < SHOTS.length; i++) {
    if (process.env.ONLY && !SHOTS[i].includes(process.env.ONLY)) continue;
    await p.setContent(shotPage(l, i)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const m = await p.evaluate(() => { const h = document.querySelector("h1").getBoundingClientRect(), q = document.querySelector("p").getBoundingClientRect(); return { top: Math.round(h.top), bottom: Math.round(q.bottom), wide: Math.max(h.width, q.width) > 961 || document.querySelector("h1").scrollWidth > 961 }; });
    // the tagline is the text block: it must end above the screen and stay under 20 % of the picture (384 px)
    if (m.bottom > 352 || m.bottom - m.top > 384 || m.wide) console.log(`!! ${l} ${SHOTS[i]}: the tagline does not fit`, JSON.stringify(m));
    await p.screenshot({ path: `${S}framed/${l}/${SHOTS[i]}.png`, omitBackground: false });
  }
  await p.setViewportSize({ width: 1024, height: 500 });
  await p.setContent(featurePage(l)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({ path: `${S}framed/${l}/feature.png` });
  await p.close(); console.log(l, "done");
}
await b.close();
