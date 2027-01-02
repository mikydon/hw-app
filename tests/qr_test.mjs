// 2.0.0: the QR code of a friend's link (src/qr.js). Every fingerprint below belongs to a code that the decoder jsQR read back
// correctly (Jan 2, 2027). After a change of qr.js read the codes back again before new fingerprints go in. node tests/qr_test.mjs
import crypto from "crypto";
import { qr, qrPath } from "../src/qr.js";
const G = [
  ["https://mikydon.github.io/hw-app/add/?c=ABCDEFGH",33,"7e2de0178c50c919"],
  ["https://mikydon.github.io/hw-app/add/?c=Z9K3M7QX",33,"1d1b811ce5d5ffee"],
  ["hw",29,"f69bbe6d139af2af"],
  ["xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",29,"c711766f4553907f"],
  ["xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",33,"a0fafc7a0fe70627"],
  ["xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",33,"6224a6f3a0bbc68b"],
  ["xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",37,"952bd67e6a9b1f11"],
  ["xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",37,"828d6d94d58d40c1"],
  ["ľščťžýáí 2.0",29,"819a4af89c1c8c7e"],
];
let bad = 0; const ok = (a, t) => { console.log((a ? "  ✓ " : "  ✗ ") + t); if (!a) bad++; };
for (const [s, n, h] of G) { const m = qr(s); ok(m.length === n && crypto.createHash("sha256").update(m.map(r => r.join("")).join("")).digest("hex").slice(0, 16) === h, `${n} × ${n}: ${s.slice(0, 50)}`); }
ok(qr("x".repeat(85)) === null, "too long = no code, never a wrong one");
ok((qrPath(qr("hw")).match(/M/g) || []).length === qr("hw").flat().filter(Boolean).length, "one square for every dark point");
console.log(`${G.length + 2 - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
