// 2.0.0 (idea 64): a QR code for a friend's link, made in the phone (nothing is sent anywhere). Byte mode, error
// correction M, versions 3 to 5 (up to 84 characters, the link has about 50). Written after ISO/IEC 18004; tests/qr_test.mjs
// guards the result.
const V = { 3: [44, 1, 26], 4: [64, 2, 18], 5: [86, 2, 24] }; // data codewords, blocks, correction codewords of a block
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x << 1 ^ (x & 128 ? 0x11d : 0); }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
const ecOf = (data, n) => { let g = [1]; for (let i = 0; i < n; i++) { const h = [...g, 0]; g.forEach((c, j) => { h[j + 1] ^= mul(c, EXP[i]); }); g = h; } const r = [...data, ...Array(n).fill(0)]; data.forEach((_, i) => { const f = r[i]; if (f) g.forEach((c, j) => { r[i + j] ^= mul(c, f); }); }); return r.slice(data.length); };
const MASK = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => (r * c) % 2 + (r * c) % 3, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2];
const ugly = (m, n) => { // the four penalties of the standard: the mask with the lowest sum is the easiest to read
  let p = 0, dark = 0; const at = [(i, j) => m[i][j], (i, j) => m[j][i]], F = "1011101";
  for (const g of at) for (let i = 0; i < n; i++) { let s = "", run = 0; for (let j = 0; j < n; j++) { const v = g(i, j); s += v; run = j && v === g(i, j - 1) ? run + 1 : 1; if (run === 5) p += 3; else if (run > 5) p++; } for (let k = s.indexOf(F); k >= 0; k = s.indexOf(F, k + 1)) if ((k >= 4 && s.slice(k - 4, k) === "0000") || s.slice(k + 7, k + 11) === "0000") p += 40; }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { dark += m[i][j]; if (i && j && m[i][j] === m[i - 1][j] && m[i][j] === m[i][j - 1] && m[i][j] === m[i - 1][j - 1]) p += 3; }
  return p + 10 * Math.floor(Math.abs(dark * 20 / (n * n) - 10));
};
export function qr(text) { // → rows of 0/1, or null when the text is too long
  const bytes = [...new TextEncoder().encode(text)], v = [3, 4, 5].find(k => bytes.length <= V[k][0] - 2); if (!v) return null;
  const [total, blocks, ec] = V[v], n = 17 + 4 * v, bits = []; const put = (x, k) => { for (let i = k - 1; i >= 0; i--) bits.push(x >> i & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8)); for (let i = 0; i < 4 && bits.length < total * 8; i++) bits.push(0); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2)); for (let i = 0; data.length < total; i++) data.push(i % 2 ? 17 : 236);
  const size = total / blocks, D = Array.from({ length: blocks }, (_, i) => data.slice(i * size, (i + 1) * size)), E = D.map(d => ecOf(d, ec)), out = [];
  for (let i = 0; i < size; i++) D.forEach(d => out.push(d[i])); for (let i = 0; i < ec; i++) E.forEach(e => out.push(e[i]));
  const m = Array.from({ length: n }, () => Array(n).fill(0)), fix = Array.from({ length: n }, () => Array(n).fill(false)), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) { m[r][c] = x ? 1 : 0; fix[r][c] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [R, C] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { const d = Math.max(Math.abs(i), Math.abs(j)); set(R + i, C + j, d !== 2 && d !== 4); }
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(n - 7 + i, n - 7 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  const format = k => { let x = k << 10; for (let i = 14; i >= 10; i--) if (x >> i & 1) x ^= 0x537 << (i - 10); const f = (k << 10 | x) ^ 0x5412, b = i => f >> i & 1; // M = 00, so the five bits are the number of the mask
    for (let i = 0; i < 6; i++) set(i, 8, b(i)); set(7, 8, b(6)); set(8, 8, b(7)); set(8, 7, b(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, b(i));
    for (let i = 0; i < 8; i++) set(8, n - 1 - i, b(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, b(i)); set(n - 8, 8, 1); };
  format(0); let k = 0; const all = out.length * 8;
  for (let right = n - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let t = 0; t < n; t++) for (let j = 0; j < 2; j++) { const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - t : t; if (!fix[r][c]) { m[r][c] = k < all ? out[k >> 3] >> (7 - (k & 7)) & 1 : 0; k++; } } }
  let best = null, low = Infinity; for (let q = 0; q < 8; q++) { const keep = m.map(r => r.slice()); m.forEach((r, i) => r.forEach((_, j) => { if (!fix[i][j] && MASK[q](i, j) === 0) r[j] ^= 1; })); format(q); const p = ugly(m, n); if (p < low) { low = p; best = m.map(r => r.slice()); } keep.forEach((r, i) => { m[i] = r; }); }
  return best;
}
export const qrPath = m => m.map((r, i) => r.map((x, j) => (x ? `M${j} ${i}h1v1h-1z` : "")).join("")).join("");
