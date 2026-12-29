// Builds the app.
//   index.html  React bundle inlined into template.html, plus the @font-face rules (website, GitHub Pages)
//   fonts/      the font files (woff2 from @fontsource, OFL licence; hw-emoji.ttf, MIT), served next to index.html
//   www/        what goes into the Android app (Capacitor webDir) and into the live-update zip:
//               index.html + fonts/ (no service worker, no manifest)
// Usage: npm install && npm run build
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";

// Fonts: only the weights the app uses, only the scripts our 11 languages need.
const FONTS = {
  gabarito: [400, 500, 600, 700, 800, 900], // 2.0.0: the room and trail design
  rubik: [500, 700, 800], // its Ukrainian (Gabarito has no Cyrillic)
};
const ONLY = { rubik: ["cyrillic", "cyrillic-ext"] };
const SUBSETS = ["latin", "latin-ext", "cyrillic", "cyrillic-ext"];
let fontCss = "";
const fontFiles = [];
for (const [pkg, weights] of Object.entries(FONTS)) {
  for (const w of weights) {
    const css = readFileSync(`node_modules/@fontsource/${pkg}/${w}.css`, "utf8");
    for (const block of css.split(/(?=\/\* )/)) {
      const m = block.match(/^\/\* (\S+) \*\/\s*(@font-face\s*{[\s\S]*?})/);
      if (!m) continue;
      const subset = m[1].replace(`${pkg}-`, "").replace(/-\d+-normal$/, "");
      if (!(ONLY[pkg] || SUBSETS).includes(subset)) continue;
      let face = m[2].replace(/src:[^;]*;/, src => {
        const f = src.match(/files\/([^)]+\.woff2)/)[1];
        fontFiles.push([pkg, f]);
        return `src:url(fonts/${f}) format('woff2');`;
      });
      fontCss += face.replace(/\s+/g, " ") + "\n";
    }
  }
}
rmSync("fonts", { recursive: true, force: true });
mkdirSync("fonts");
for (const [pkg, f] of fontFiles) copyFileSync(`node_modules/@fontsource/${pkg}/files/${f}`, `fonts/${f}`);
// 1.7.0: the app's own emoji (Microsoft Fluent Emoji 3D, MIT) as a small colour-bitmap font, made by
// tools/emoji/build_font.py. Only its characters (unicode-range) come from it; listed after the text fonts in App.jsx.
{
  const emo = JSON.parse(readFileSync("assets/hw-emoji.json", "utf8"));
  const cps = [...emo.chars].map(c => "U+" + c.codePointAt(0).toString(16).toUpperCase()).concat("U+FE0F");
  copyFileSync("assets/hw-emoji.ttf", "fonts/hw-emoji.ttf");
  copyFileSync("tools/emoji/LICENSE-fluent-emoji.txt", "fonts/hw-emoji-LICENSE.txt");
  fontCss += `@font-face { font-family: 'HW Emoji'; font-style: normal; font-display: swap; font-weight: 100 900; src:url(fonts/hw-emoji.ttf) format('truetype'); unicode-range: ${cps.join(",")}; }\n`;
}

// The offline copy (sw.js) is only made when every file in its list is there: a picture that was renamed or deleted would break it for everybody.
{ const gone = [...readFileSync("sw.js", "utf8").matchAll(/"\.\/((?:room|looks|lang|fonts)\/[^"]+)"/g)].map(m => m[1]).filter(f => !f.startsWith("lang/") && !existsSync(f)); if (gone.length) throw new Error("sw.js lists files that are not there: " + gone.join(", ")); }

// Languages: English is in the bundle; the other 14 are files of their own (lang/sk.js …, 2.0.0; they were blocks in the page,
// which had to be read at every start: a quarter of the time until the app was there). template.html loads the one in use before
// the app runs (the same choice as detectLang in src/i18n/index.js); another one is loaded when somebody picks it.
const { CODES: LANG_CODES, source: langSource } = await import("./src/i18n/all.js");
rmSync("lang", { recursive: true, force: true }); mkdirSync("lang");
for (const c of LANG_CODES) writeFileSync(`lang/${c}.js`, `(self.__hwL=self.__hwL||{}).${c}=${JSON.stringify(JSON.stringify(langSource(c)))};\n`);
const langLazy = { name: "lang-lazy", setup(b) {
  b.onLoad({ filter: /[\\/]src[\\/]i18n[\\/]all\.js$/ }, () => ({ loader: "js", contents:
    `export const CODES = ${JSON.stringify(LANG_CODES)};
     const all = () => self.__hwL || {};
     export const source = code => { try { return all()[code] ? JSON.parse(all()[code]) : null; } catch (e) { return null; } };
     export const load = code => new Promise(ok => { if (all()[code]) return ok(true); const s = document.createElement("script"); s.src = "lang/" + code + ".js"; s.onload = () => ok(!!all()[code]); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });` }));
} };
const out = await build({
  entryPoints: ["src/main.jsx"],
  plugins: [langLazy],
  bundle: true,
  minify: !process.env.HW_DEBUG, // HW_DEBUG=1 npm run build: readable names in errors (tests only, never committed)
  write: false,
  jsx: "automatic",
  loader: { ".jsx": "jsx" },
  target: "es2020",
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = out.outputFiles[0].text;
if (js.includes("</script")) throw new Error("bundle contains </script");
// The cloud code (Firebase, 1.5.0) is its own bundle, kept as plain text and run only when an account is used
// (src/cloud-lazy.js). @capacitor/core comes from the app bundle (window.__hwCap), so there is one copy of it.
const capShim = { name: "cap-shim", setup(b) {
  b.onResolve({ filter: /^@capacitor\/core$/ }, () => ({ path: "cap", namespace: "cap-shim" }));
  b.onLoad({ filter: /.*/, namespace: "cap-shim" }, () => ({ contents: "const c = window.__hwCap; export const Capacitor = c.Capacitor; export const registerPlugin = c.registerPlugin; export const WebPlugin = c.WebPlugin;", loader: "js" }));
} };
const cloudOut = await build({
  entryPoints: ["src/cloud.js"], bundle: true, minify: true, write: false, format: "iife", globalName: "HWCloud",
  target: "es2020", define: { "process.env.NODE_ENV": '"production"' }, plugins: [capShim],
});
const cloudJs = cloudOut.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
// The page's first paint has the colour of the wall (template.html): the colours and the old themes they belong to come from App.jsx (WALLS).
const appSrc = readFileSync("src/App.jsx", "utf8"), inks = { w: {}, old: {} };
for (const m of ((appSrc.match(/const WALLS = \{\n([\s\S]*?)\n\};/) || [])[1] || "").split("\n")) { const id = (m.match(/^\s*(\w+): \{/) || [])[1], ink = (m.match(/ink: "(#[0-9a-fA-F]{6})"/) || [])[1], from = (m.match(/from: (\[[^\]]*\])/) || [])[1]; if (id && ink) { inks.w[id] = ink; for (const t of from ? JSON.parse(from) : []) inks.old[t] = id; } }
if (!inks.w.green || !inks.w.wine || inks.old.wine !== "wine") throw new Error("build: could not read WALLS from App.jsx");
const html = readFileSync("template.html", "utf8").replace("/*INKS*/{}", () => JSON.stringify(inks)).replace("/*FONTS*/", () => fontCss).replace("/*APP*/", () => js).replace("/*CLOUD*/", () => cloudJs).replace("/*LANGS*/[]", () => JSON.stringify(LANG_CODES));
writeFileSync("index.html", html);

// Android app / live-update bundle
rmSync("www", { recursive: true, force: true });
mkdirSync("www/fonts", { recursive: true });
writeFileSync("www/index.html", html);
for (const f of readdirSync("fonts")) copyFileSync(path.join("fonts", f), path.join("www/fonts", f));
// 1.11.0: the Shop's pictures (tools/looks), files next to index.html, loaded only when shown
mkdirSync("www/looks", { recursive: true });
for (const f of readdirSync("looks")) copyFileSync(path.join("looks", f), path.join("www/looks", f));

// 2.0.0: the painted rooms (tools/room), files too
mkdirSync("www/room", { recursive: true });
for (const f of readdirSync("room")) copyFileSync(path.join("room", f), path.join("www/room", f));

mkdirSync("www/lang", { recursive: true });
for (const f of readdirSync("lang")) copyFileSync(path.join("lang", f), path.join("www/lang", f));

console.log(`index.html written (${(html.length / 1024).toFixed(0)} KB), ${fontFiles.length} font files, www/ ready`);
