// WHO=f node tests/<name>.mjs: the same measuring test with the woman's skin on the bones (room/body_f.js) instead of the man's. 2.0.0
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const WHO = process.env.WHO === "f" ? "f" : "m";
export const who = { name: "who", setup(b) { if (WHO === "f") b.onLoad({ filter: /body3d\.js$/ }, () => { const m = fs.readFileSync(path.join(root, "src/body3d.js"), "utf8"), f = fs.readFileSync(path.join(root, "room/body_f.js"), "utf8"), g = k => f.match(new RegExp(`[{,]${k}:"?([^",}]+)`))[1]; return { contents: m.replace(/n: \d+, t: \d+/, `fem: 1, n: ${g("n")}, t: ${g("t")}`).replace(/data: "[^"]+"/, () => `data: "${g("data")}"`), loader: "js" }; }); } };
