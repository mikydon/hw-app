// 2.0.0 (Michael, Jan 1, 2027: "redo all the sounds, some of them sound bad"): every sound of the app as a short score for small instruments.
// One sound = a list of notes {i: instrument, f: Hz, at: s, d: length, v: loudness 0–1, to: slide}. All notes of a sound are planned on the audio
// clock in ONE call (never setTimeout: that broke the sound on Android). Nothing here touches the page, so the page for choosing sounds plays the same code.
// Three families, each one from one kind of thing, so the app sounds like one place: wood = bars and blocks of wood (marimba), tine = metal tongues on a wooden
// box (kalimba), game = soft round game tones. Everything is in C major pentatonic: two sounds at once never clash.
// Partials: a free wooden bar tuned to 1 : 4 (marimba), a free metal bar 1 : 2.76 : 5.40, a tongue fixed at one end 1 : 6.27. Higher ones die out first.

const C4 = 261.63, n = k => C4 * Math.pow(2, k / 12); // k = semitones above C4
export const semi = (base, k) => base * Math.pow(2, k / 12);

const noiseOf = ctx => { if (!ctx.__n) { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1), ctx.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } ctx.__n = b; } return ctx.__n; };
// a small wooden room: a third of a second of quiet echo, so the notes don't sound like a test tone
function busOf(ctx) {
  if (ctx.__bus) return ctx.__bus;
  const input = ctx.createGain(), wet = ctx.createGain(), con = ctx.createConvolver(), L = Math.floor(ctx.sampleRate * 0.34), ir = ctx.createBuffer(2, L, ctx.sampleRate); let s = 11;
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; const k = i / L; lp += ((s / 2147483647) * 2 - 1 - lp) * (0.5 - 0.38 * k); d[i] = lp * Math.pow(1 - k, 3.2) * (i < 120 ? i / 120 : 1); } }
  con.buffer = ir; wet.gain.value = 0.34;
  input.connect(ctx.destination); input.connect(con); con.connect(wet); wet.connect(ctx.destination); return (ctx.__bus = input);
}
const tone = (ctx, out, type, f, at, d, v, { to, a = 0.003, glide = 0.8, lp } = {}) => {
  if (f > 14000 || v < 0.0003) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + d * glide);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(a + 0.01, d));
  if (lp) { const q = ctx.createBiquadFilter(); q.type = "lowpass"; q.Q.value = 0.8; q.frequency.setValueAtTime(lp[0], at); q.frequency.exponentialRampToValueAtTime(lp[1], at + d * 0.7); o.connect(q); q.connect(g); } else o.connect(g);
  g.connect(out); o.start(at); o.stop(at + Math.max(a + 0.01, d) + 0.02);
};
const hiss = (ctx, out, f, at, d, v, { to, q = 1, a = 0.002, type = "bandpass" } = {}) => {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseOf(ctx); s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, at); if (to) b.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + d); s.connect(b); b.connect(g); g.connect(out); s.start(at, (at * 7.3) % 0.5); s.stop(at + d + 0.02);
};
const INS = {
  bar: (c, o, e, t, v) => { const d = e.d || 0.42 * Math.pow(523 / e.f, 0.45); tone(c, o, "sine", e.f, t, d, v); tone(c, o, "sine", e.f * 4, t, d * 0.28, v * 0.2); tone(c, o, "sine", e.f * 9.2, t, 0.035, v * 0.07); hiss(c, o, Math.min(3200, e.f * 3), t, 0.014, v * 0.35, { q: 0.8 }); },
  block: (c, o, e, t, v) => { tone(c, o, "sine", e.f * 1.25, t, e.d || 0.07, v, { to: e.f, glide: 0.35, a: 0.001 }); tone(c, o, "sine", e.f * 2.7, t, 0.03, v * 0.35, { a: 0.001 }); hiss(c, o, e.f * 2.4, t, 0.012, v * 0.55, { q: 1.4, a: 0.001 }); },
  tine: (c, o, e, t, v) => { const d = e.d || 0.75 * Math.pow(523 / e.f, 0.35); tone(c, o, "sine", e.f, t, d, v * 0.92, { a: 0.004 }); tone(c, o, "triangle", e.f, t, d * 0.35, v * 0.22); tone(c, o, "sine", e.f * 6.27, t, 0.05, v * 0.1); hiss(c, o, 1400, t, 0.018, v * 0.16, { q: 0.7 }); },
  bell: (c, o, e, t, v) => { const d = e.d || 0.9; tone(c, o, "sine", e.f, t, d, v * 0.8); tone(c, o, "sine", e.f * 2.76, t, d * 0.42, v * 0.26); tone(c, o, "sine", e.f * 5.4, t, d * 0.16, v * 0.12); },
  round: (c, o, e, t, v) => { const d = e.d || 0.24; tone(c, o, "triangle", e.f, t, d, v, { to: e.to, a: 0.006 }); tone(c, o, "square", e.f, t, d * 0.7, v * 0.2, { to: e.to, a: 0.005, lp: [Math.min(9000, e.f * 5), e.f * 1.5] }); },
  low: (c, o, e, t, v) => tone(c, o, "sine", e.f, t, e.d || 0.3, v, { to: e.to, a: 0.005 }),
  slide: (c, o, e, t, v) => { const d = e.d || 0.2; tone(c, o, "sine", e.f, t, d, v, { to: e.to, a: d * 0.25, glide: 0.95 }); tone(c, o, "triangle", e.f, t, d, v * 0.25, { to: e.to, a: d * 0.25, glide: 0.95 }); },
  air: (c, o, e, t, v) => hiss(c, o, e.f, t, e.d || 0.2, v, { to: e.to, q: e.q || 0.9, a: e.a || (e.d || 0.2) * 0.3 }),
  tick: (c, o, e, t, v) => hiss(c, o, e.f, t, e.d || 0.02, v, { q: e.q || 2, a: 0.001, to: e.to }),
  raw: (c, o, e, t, v) => (e.noise ? hiss(c, o, e.f || 2000, t, e.d || 0.08, v, { to: e.to, q: e.q || 1.2, a: Math.min(0.012, (e.d || 0.08) / 3) }) : tone(c, o, e.type || "triangle", e.f, t, e.d || 0.08, v, { to: e.to, a: e.a || Math.min(0.012, (e.d || 0.08) / 3) })),
};
// plays a score; returns a function that ends it
export function playScore(ctx, score, vol = 1, dry) {
  const g = ctx.createGain(); g.gain.value = vol; g.connect(dry ? ctx.destination : busOf(ctx)); const t0 = ctx.currentTime + 0.015;
  score.forEach(e => INS[e.i || "raw"](ctx, g, e, t0 + (e.at || 0), e.v ?? 0.5)); return () => { try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.012); } catch (_) {} };
}
export const lengthOf = score => Math.max(0, ...score.map(e => (e.at || 0) + (e.d || 0.6)));

// ── the scores ──
// seq("bar", [[semitone, time, loudness, length]…])
const seq = (i, L, v = 0.5) => L.map(([k, at, q = 1, d]) => ({ i, f: n(k), at, v: v * q, ...(d ? { d } : {}) }));
const up = (L, k) => L.map(x => ({ ...x, f: x.f * Math.pow(2, k / 12), ...(x.to ? { to: x.to * Math.pow(2, k / 12) } : {}) }));
const TEN = k => (k || 0) % 10; // every repetition one tone higher than the last, each ten starts from the bottom again
const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
// every kind is a list of variants (a variant never plays twice in a row) or a function of something (the letter, the number of the repetition)
export const FAMILY = {
  wood: {
    tap: [0, 2, 4].map(k => [{ i: "block", f: n(19 + k), v: 0.34, d: 0.045 }]),
    back: [[{ i: "block", f: n(14), v: 0.34, d: 0.05 }]],
    check: [seq("bar", [[12, 0], [19, 0.08]], 0.5), seq("bar", [[16, 0], [21, 0.08]], 0.5), seq("bar", [[14, 0], [19, 0.08]], 0.5)],
    set: [[...seq("bar", [[7, 0], [12, 0.08], [16, 0.16]], 0.55), { i: "block", f: n(0), at: 0, v: 0.35 }], [...seq("bar", [[9, 0], [14, 0.08], [19, 0.16]], 0.55), { i: "block", f: n(2), at: 0, v: 0.35 }], [...seq("bar", [[12, 0], [16, 0.08], [21, 0.16]], 0.55), { i: "block", f: n(4), at: 0, v: 0.35 }]],
    record: [[...seq("bar", [[7, 0], [12, 0.1], [16, 0.2], [19, 0.3], [24, 0.42, 1.1]], 0.52), ...seq("bar", [[12, 0.42, 0.8], [16, 0.42, 0.7]], 0.5), { i: "low", f: n(-12), at: 0.42, d: 0.5, v: 0.4 }]],
    level: [[...seq("bar", [[0, 0], [4, 0.09], [7, 0.18], [12, 0.27], [16, 0.36], [19, 0.45], [24, 0.58, 1.1], [19, 0.58, 0.7], [16, 0.58, 0.7]], 0.5), { i: "low", f: n(-12), at: 0, d: 0.4, v: 0.4 }, { i: "low", f: n(-5), at: 0.58, d: 0.6, v: 0.4 }]],
    finish: [[...seq("bar", [[7, 0], [7, 0.13, 0.8], [12, 0.26], [16, 0.39], [14, 0.58, 0.8], [16, 0.71], [19, 0.84, 1], [24, 1.02, 1.1], [16, 1.02, 0.7], [12, 1.02, 0.7]], 0.5), { i: "low", f: n(-12), at: 0, d: 0.35, v: 0.4 }, { i: "low", f: n(-7), at: 0.39, d: 0.35, v: 0.36 }, { i: "low", f: n(-12), at: 1.02, d: 0.7, v: 0.42 }]],
    count: [[{ i: "block", f: n(12), v: 0.7, d: 0.09 }]],
    go: [[...seq("bar", [[19, 0], [24, 0.07]], 0.75), { i: "block", f: n(12), v: 0.5 }]],
    rest: [[...seq("bar", [[12, 0], [7, 0.13]], 0.72)]],
    up: k => [{ i: "block", f: n(7), v: 0.42, d: 0.07 }, { i: "bar", f: n(PENT[TEN(k) + 3]), at: 0.07, v: 0.42, d: 0.22 }],
    down: k => [{ i: "block", f: n(0), v: 0.4, d: 0.1 }, { i: "air", f: 900, to: 380, d: 0.24, v: 0.1 }],
    talk: k => [{ i: "block", f: n(9 + PENT[k % 6]), v: 0.3, d: 0.04 }],
    gear: [[{ i: "air", f: 300, to: 1800, d: 0.2, v: 0.25 }, { i: "block", f: n(0), at: 0.2, v: 0.6, d: 0.12 }, ...seq("bar", [[12, 0.3], [16, 0.38], [19, 0.46], [24, 0.56, 1.1]], 0.5)]],
    coin: [[...seq("bar", [[24, 0], [28, 0.07]], 0.5), { i: "bell", f: n(36), at: 0.07, d: 0.3, v: 0.16 }]],
    chest: [[...[0, 0.07, 0.15, 0.4, 0.47, 0.55].map((at, j) => ({ i: "block", f: n([0, 3, -2, 2, 5, 0][j]), at, v: 0.5, d: 0.08 })), { i: "air", f: 400, to: 2400, d: 0.28, at: 0.76, v: 0.3 }, ...seq("bar", [[12, 0.96], [16, 1.04], [19, 1.12], [24, 1.22, 1.1]], 0.5)]],
    card: [[{ i: "block", f: n(12), v: 0.35, d: 0.05 }, { i: "tick", f: 3200, d: 0.03, v: 0.2 }]],
    win: [[...seq("bar", [[12, 0], [12, 0.1, 0.8], [16, 0.2], [19, 0.3], [24, 0.42, 1.1], [16, 0.42, 0.7]], 0.52), { i: "low", f: n(-12), at: 0.42, d: 0.5, v: 0.4 }]],
    lose: [[...seq("bar", [[12, 0], [9, 0.18], [4, 0.36, 1, 0.7], [0, 0.36, 0.8, 0.8]], 0.5)]],
  },
  tine: {
    tap: [0, 2, 4].map(k => [{ i: "tine", f: n(24 + k), v: 0.22, d: 0.09 }]),
    back: [[{ i: "tine", f: n(19), v: 0.22, d: 0.1 }]],
    check: [seq("tine", [[16, 0], [21, 0.09]], 0.46), seq("tine", [[19, 0], [24, 0.09]], 0.44), seq("tine", [[14, 0], [21, 0.09]], 0.46)],
    set: [seq("tine", [[12, 0], [16, 0.09], [19, 0.18], [24, 0.27]], 0.46), seq("tine", [[9, 0], [14, 0.09], [16, 0.18], [21, 0.27]], 0.46), seq("tine", [[7, 0], [12, 0.09], [14, 0.18], [19, 0.27]], 0.46)],
    record: [[...seq("tine", [[12, 0], [14, 0.08], [16, 0.16], [19, 0.24], [24, 0.34, 1.1], [28, 0.46, 1.1]], 0.46), { i: "bell", f: n(36), at: 0.46, v: 0.14, d: 0.9 }, { i: "low", f: n(0), at: 0.34, d: 0.6, v: 0.3 }]],
    level: [[...seq("tine", [[0, 0], [7, 0.1], [12, 0.2], [14, 0.3], [16, 0.4], [19, 0.5], [24, 0.64, 1.1], [28, 0.64, 0.8]], 0.46), { i: "bell", f: n(31), at: 0.64, v: 0.16 }, { i: "low", f: n(-12), at: 0, d: 0.5, v: 0.36 }, { i: "low", f: n(-12), at: 0.64, d: 0.7, v: 0.36 }]],
    finish: [[...seq("tine", [[12, 0], [16, 0.14], [19, 0.28], [16, 0.42, 0.8], [21, 0.56], [19, 0.7, 0.8], [24, 0.9, 1.1], [16, 0.9, 0.8], [28, 1.06, 0.9]], 0.46), { i: "low", f: n(0), at: 0, d: 0.5, v: 0.3 }, { i: "low", f: n(-3), at: 0.56, d: 0.4, v: 0.3 }, { i: "low", f: n(-12), at: 0.9, d: 0.8, v: 0.38 }]],
    count: [[{ i: "tine", f: n(19), v: 0.68, d: 0.2 }]],
    go: [[...seq("tine", [[19, 0], [24, 0.08], [31, 0.16]], 0.66)]],
    rest: [[...seq("tine", [[19, 0], [12, 0.15], [7, 0.3, 0.9]], 0.62)]],
    up: k => [{ i: "slide", f: n(7), to: n(PENT[TEN(k) + 3]), d: 0.2, v: 0.2 }, { i: "tine", f: n(PENT[TEN(k) + 3]), at: 0.16, v: 0.34, d: 0.3 }],
    down: k => [{ i: "slide", f: n(12), to: n(0), d: 0.3, v: 0.2 }],
    talk: k => [{ i: "tine", f: n(7 + PENT[k % 6]), v: 0.26, d: 0.07 }],
    gear: [[{ i: "slide", f: n(0), to: n(19), d: 0.2, v: 0.25 }, ...seq("tine", [[12, 0.2], [16, 0.28], [19, 0.36], [24, 0.46], [28, 0.58, 1.1]], 0.46), { i: "bell", f: n(36), at: 0.58, v: 0.14 }]],
    coin: [[...seq("tine", [[28, 0], [31, 0.07]], 0.4), { i: "bell", f: n(36), at: 0.07, d: 0.4, v: 0.15 }]],
    chest: [[...[0, 0.07, 0.15, 0.4, 0.47, 0.55].map((at, j) => ({ i: "block", f: n([0, 3, -2, 2, 5, 0][j]), at, v: 0.42, d: 0.08 })), { i: "air", f: 400, to: 3000, d: 0.3, at: 0.74, v: 0.26 }, ...seq("tine", [[12, 0.96], [16, 1.03], [19, 1.1], [24, 1.17], [28, 1.28, 1.1]], 0.46), { i: "bell", f: n(36), at: 1.28, v: 0.15 }]],
    card: [[{ i: "tine", f: n(19), v: 0.28, d: 0.1 }, { i: "tick", f: 3600, d: 0.03, v: 0.16 }]],
    win: [[...seq("tine", [[12, 0], [16, 0.1], [19, 0.2], [24, 0.32, 1.1], [28, 0.44]], 0.48), { i: "low", f: n(-12), at: 0.32, d: 0.6, v: 0.36 }]],
    lose: [[...seq("tine", [[16, 0], [14, 0.18], [9, 0.36], [4, 0.54, 1, 0.9]], 0.46)]],
  },
  game: {
    tap: [0, 2, 4].map(k => [{ i: "round", f: n(24 + k), to: n(26 + k), v: 0.2, d: 0.045 }]),
    back: [[{ i: "round", f: n(21), to: n(16), v: 0.2, d: 0.06 }]],
    check: [[{ i: "round", f: n(12), v: 0.36, d: 0.08 }, { i: "round", f: n(19), at: 0.07, v: 0.4, d: 0.2 }], [{ i: "round", f: n(14), v: 0.36, d: 0.08 }, { i: "round", f: n(21), at: 0.07, v: 0.4, d: 0.2 }], [{ i: "round", f: n(16), v: 0.36, d: 0.08 }, { i: "round", f: n(24), at: 0.07, v: 0.38, d: 0.2 }]],
    set: [[...seq("round", [[12, 0, 0.9, 0.09], [16, 0.07, 0.9, 0.09], [24, 0.14, 1, 0.3]], 0.4), { i: "low", f: n(0), to: n(-12), d: 0.14, v: 0.5 }], [...seq("round", [[14, 0, 0.9, 0.09], [19, 0.07, 0.9, 0.09], [26, 0.14, 1, 0.3]], 0.4), { i: "low", f: n(2), to: n(-10), d: 0.14, v: 0.5 }]],
    record: [[...seq("round", [[12, 0, 0.9, 0.09], [12, 0.1, 0.9, 0.09], [12, 0.2, 0.9, 0.09], [19, 0.3, 1, 0.16], [16, 0.44, 0.9, 0.1], [24, 0.54, 1.1, 0.5]], 0.4), { i: "low", f: n(-12), at: 0.3, d: 0.2, v: 0.5 }, { i: "low", f: n(-12), at: 0.54, d: 0.5, v: 0.5 }]],
    level: [[...seq("round", [[0, 0, 0.9, 0.08], [7, 0.07, 0.9, 0.08], [12, 0.14, 0.9, 0.08], [2, 0.24, 0.9, 0.08], [9, 0.31, 0.9, 0.08], [14, 0.38, 0.9, 0.08], [4, 0.48, 0.9, 0.08], [12, 0.55, 0.9, 0.08], [19, 0.62, 0.9, 0.08], [24, 0.74, 1.1, 0.6], [16, 0.74, 0.6, 0.6]], 0.4), { i: "low", f: n(-12), at: 0.74, d: 0.6, v: 0.5 }]],
    finish: [[...seq("round", [[7, 0, 0.9, 0.12], [12, 0.13, 0.9, 0.12], [16, 0.26, 0.9, 0.12], [19, 0.39, 1, 0.22], [16, 0.6, 0.9, 0.1], [19, 0.71, 0.9, 0.1], [24, 0.84, 1.1, 0.7], [16, 0.84, 0.6, 0.7]], 0.4), { i: "low", f: n(-12), at: 0, d: 0.3, v: 0.5 }, { i: "low", f: n(-5), at: 0.39, d: 0.3, v: 0.46 }, { i: "low", f: n(-12), at: 0.84, d: 0.7, v: 0.5 }]],
    count: [[{ i: "round", f: n(12), v: 0.6, d: 0.12 }]],
    go: [[{ i: "round", f: n(24), v: 0.66, d: 0.34 }, { i: "round", f: n(19), v: 0.3, d: 0.3 }]],
    rest: [[{ i: "round", f: n(16), v: 0.55, d: 0.16 }, { i: "round", f: n(9), at: 0.14, v: 0.55, d: 0.3 }]],
    up: k => [{ i: "round", f: n(0), to: n(PENT[TEN(k) + 4]), d: 0.22, v: 0.34 }],
    down: k => [{ i: "round", f: n(12), to: n(-3), d: 0.28, v: 0.3 }],
    talk: k => [{ i: "round", f: n(4 + PENT[k % 6]) * 1.1, to: n(4 + PENT[k % 6]), v: 0.22, d: 0.045 }],
    gear: [[{ i: "round", f: n(0), to: n(24), d: 0.22, v: 0.36 }, ...seq("round", [[12, 0.26, 0.9, 0.08], [16, 0.33, 0.9, 0.08], [19, 0.4, 0.9, 0.08], [28, 0.5, 1, 0.5]], 0.4)]],
    coin: [[{ i: "round", f: n(23), v: 0.34, d: 0.07 }, { i: "round", f: n(28), at: 0.06, v: 0.36, d: 0.34 }]],
    chest: [[...[0, 0.07, 0.15, 0.4, 0.47, 0.55].map((at, j) => ({ i: "low", f: n([-5, -2, -7, -3, 0, -5][j]), to: n(-14), at, v: 0.6, d: 0.09 })), { i: "round", f: n(0), to: n(24), at: 0.74, d: 0.24, v: 0.34 }, ...seq("round", [[16, 1, 0.9, 0.08], [19, 1.07, 0.9, 0.08], [28, 1.15, 1, 0.5]], 0.4)]],
    card: [[{ i: "round", f: n(17), to: n(19), v: 0.3, d: 0.06 }]],
    win: [[...seq("round", [[12, 0, 0.9, 0.1], [16, 0.09, 0.9, 0.1], [19, 0.18, 0.9, 0.1], [24, 0.28, 1.1, 0.5]], 0.4), { i: "low", f: n(-12), at: 0.28, d: 0.5, v: 0.5 }]],
    lose: [[{ i: "round", f: n(9), to: n(8), v: 0.4, d: 0.2 }, { i: "round", f: n(4), to: n(3), at: 0.2, v: 0.4, d: 0.2 }, { i: "round", f: n(0), to: n(-7), at: 0.4, v: 0.42, d: 0.55 }]],
  },
};
// sounds of things in the room: the same in every family
const glug = (at, f) => [{ i: "low", f, to: f * 1.7, at, d: 0.09, v: 0.42 }, { i: "air", f: 700, to: 420, at, d: 0.07, v: 0.1 }];
export const THINGS = {
  gulp: k => (k ? [...glug(0, 212), { i: "air", f: 1500, to: 700, at: 0.42, d: 0.34, v: 0.1, q: 0.6 }] : glug(0, 190)), // two in a drink: k = 0 the first, 1 the second one with a breath after it
  box: [[{ i: "block", f: 150, v: 0.7, d: 0.09 }, { i: "tick", f: 2600, at: 0.05, d: 0.03, v: 0.4 }, { i: "tick", f: 3100, at: 0.11, d: 0.03, v: 0.3 }]],
  shelf: [[{ i: "air", f: 500, to: 900, d: 0.26, v: 0.2 }, { i: "tick", f: 1800, at: 0.24, d: 0.05, v: 0.5 }, { i: "low", f: 120, to: 80, at: 0.24, d: 0.12, v: 0.5 }, { i: "block", f: 150, v: 0.6, at: 0.5, d: 0.09 }, { i: "tick", f: 2600, at: 0.55, d: 0.03, v: 0.35 }]],
  lamp: [[{ i: "tick", f: 2200, d: 0.018, v: 0.7, q: 3 }, { i: "tick", f: 1300, at: 0.05, d: 0.022, v: 0.6, q: 3 }]],
  page: [[{ i: "air", f: 2200, to: 5200, d: 0.16, v: 0.2, q: 0.5 }, { i: "tick", f: 3800, at: 0.15, d: 0.03, v: 0.12 }]],
};
// how loud each one is: measured (A-weighted, the loudest 50 ms), so a small sound is always quiet, the timer is the clearest and no family is louder than another
export const LEVEL = {wood: {tap: 0.407, back: 0.447, talk: 0.407, check: 0.462, set: 0.442, record: 0.398, level: 0.376, finish: 0.412, count: 0.804, go: 0.596, rest: 0.759, up: 0.49, down: 0.923, gear: 0.407, coin: 0.275, chest: 0.389, card: 0.507, win: 0.339, lose: 0.457}, tine: {tap: 0.412, back: 0.442, talk: 0.417, check: 0.351, set: 0.38, record: 0.398, level: 0.347, finish: 0.398, count: 0.537, go: 0.525, rest: 0.631, up: 0.537, down: 0.759, gear: 0.327, coin: 0.279, chest: 0.32, card: 0.394, win: 0.331, lose: 0.376}, game: {tap: 0.603, back: 0.603, talk: 0.617, check: 0.603, set: 0.562, record: 0.61, level: 0.49, finish: 0.55, count: 0.944, go: 0.661, rest: 1.072, up: 1.047, down: 0.624, gear: 0.442, coin: 0.376, chest: 0.394, card: 0.479, win: 0.49, lose: 0.759}, things: {gulp: 0.977, box: 0.759, shelf: 0.955, lamp: 1.462, page: 0.881}, more: {pick: 0.495, deal: 1.035, discard: 0.989, score: 0.351, sell: 0.288, pack: 0.457, reveal: 0.38, reroll: 0.457, shake: 0.902, better: 0.376, open: 0.427, dealt: 1.084, turn: 0.347, streak: 0.432}};
// Which family each sound comes from: Michael listened to all of them and chose one by one (Jan 1, 2027)
export const PICK = { tap: "wood", rest: "wood", gear: "wood", coin: "wood", card: "wood", check: "tine", set: "tine", up: "tine", down: "tine", record: "tine", finish: "tine", chest: "tine", back: "game", count: "game", go: "game", level: "game", talk: "game", win: "game", lose: "game" };
// The moments that had no row of their own on his list, made from the sounds he chose: cards and the count on wood, rewards on the kalimba.
const P = (i, k) => PENT[Math.max(0, Math.min(PENT.length - 1, i))] + (k || 0), late = (L, t) => L.map(e => ({ ...e, at: (e.at || 0) + t })), soft = (L, v) => L.map(e => ({ ...e, v: (e.v ?? 0.5) * v }));
export const MORE = {
  // Muscle Deck. A card in the hand: higher for higher cards, putting it back is lower and softer
  pick: (v, on) => (on ? up(FAMILY.wood.card[0], Math.round((v - 8) * 0.8)) : soft(up(FAMILY.wood.card[0], -5), 0.6)),
  deal: c => Array.from({ length: Math.min(8, Math.max(2, c)) }, (_, k) => ({ i: "tick", f: 2900 - k * 130, d: 0.035, at: k * 0.05, v: 0.42 })).concat([{ i: "block", f: n(7), at: (Math.min(8, Math.max(2, c)) - 1) * 0.05, v: 0.3, d: 0.05 }]),
  discard: () => [{ i: "air", f: 900, to: 3200, d: 0.2, v: 0.28 }, { i: "block", f: n(2), at: 0.16, v: 0.34, d: 0.07 }],
  // the count: one note for every step, each one higher; + multiplier = a fifth with it, x multiplier = a slide up into a chord; then the coins. STEP = seconds between steps, the numbers on the screen use the same
  score: (steps, STEP, big) => { const L = []; steps.forEach((s, i) => { const at = 0.25 + i * STEP, f = P(4 + i); if (s.x) L.push({ i: "slide", f: n(f - 12), to: n(f), at, d: 0.16, v: 0.3 }, ...[0, 4, 7].map(k => ({ i: "bar", f: n(f + k), at: at + 0.1, v: 0.4 }))); else L.push({ i: "bar", f: n(f), at, v: 0.5, d: 0.3 }, ...(s.mult ? [{ i: "bar", f: n(f + 7), at, v: 0.3, d: 0.25 }] : [])); });
    const end = 0.35 + steps.length * STEP; return [...L, ...late(FAMILY.wood.coin[0], end), ...(big ? [{ i: "bell", f: n(31), at: end + 0.2, d: 0.5, v: 0.14 }, { i: "bell", f: n(36), at: end + 0.3, d: 0.6, v: 0.14 }] : [])]; },
  sell: () => [{ i: "bar", f: n(28), v: 0.5 }, { i: "bar", f: n(21), at: 0.08, v: 0.5 }],
  pack: () => [{ i: "air", f: 700, to: 4200, d: 0.24, v: 0.3, q: 0.7 }, ...[0, 0.04, 0.09, 0.13, 0.19].map((at, k) => ({ i: "tick", f: 2600 + k * 300, at, d: 0.025, v: 0.4 })), ...[19, 24, 28].map((k, j) => ({ i: "bar", f: n(k), at: 0.26 + j * 0.07, v: 0.4 }))], // foil tears
  reveal: big => [...[16, 19, 24].map((k, j) => ({ i: "bar", f: n(k), at: j * 0.08, v: 0.5 })), ...(big ? [{ i: "bar", f: n(28), at: 0.25, v: 0.5 }, { i: "bell", f: n(36), at: 0.25, d: 0.8, v: 0.18 }] : [])],
  reroll: () => [...Array.from({ length: 6 }, (_, k) => ({ i: "tick", f: 2500 + (k % 2) * 700, at: k * 0.04, d: 0.03, v: 0.4 })), { i: "block", f: n(7), at: 0.26, v: 0.4, d: 0.06 }, { i: "block", f: n(12), at: 0.33, v: 0.45, d: 0.07 }],
  // the weekly chest: he shakes it (the thing rattles in it), it turned into a better one, the lid opens
  shake: () => FAMILY.tine.chest[0].filter(e => (e.at || 0) < 0.7),
  better: lv => [{ i: "slide", f: n(P(lv)), to: n(P(lv + 5)), d: 0.18, v: 0.24 }, ...[5, 7, 8].map((k, j) => ({ i: "tine", f: n(P(lv + k)), at: 0.14 + j * 0.07, v: 0.46 }))],
  open: lv => [...late(FAMILY.tine.chest[0].filter(e => (e.at || 0) >= 0.7), -0.74), ...(lv > 2 ? [31, 33, 36].slice(0, lv - 2).map((k, j) => ({ i: "bell", f: n(k), at: 0.66 + j * 0.1, d: 0.9, v: 0.15 })) : [])],
  // a badge card: it is dealt, it shakes and turns (the same times as the picture), the higher the rank the longer the melody
  dealt: lv => [{ i: "air", f: 2600, to: 900, d: 0.13, v: 0.2 }, { i: "block", f: n(5 + lv), at: 0.11, v: 0.32, d: 0.05 }],
  turn: lv => { const L = [0, 1, 2, 3, 4, 5, 6].map(k => ({ i: "tine", f: n(P(k) - 5 + Math.round(lv / 2)), at: k * 0.055, d: 0.08, v: 0.16 })), len = 3 + Math.ceil(lv / 1.5), off = 3 + Math.floor(lv / 2); let t = 0.44; for (let k = 0; k < len; k++) { L.push({ i: "tine", f: n(P(k + off)), at: t, v: 0.4, d: 0.3 }); t += 0.07; }
    const top = P(len + off); L.push({ i: "tine", f: n(top), at: t, v: 0.5, d: 0.9 }, { i: "tine", f: n(top - 12), at: t, v: 0.36, d: 0.9 }, { i: "low", f: n(-12), at: t, v: 0.3, d: 0.4 }); if (lv >= 3) [28, 31, 36, 31, 36, 40, 36, 40].slice(0, lv).forEach((k, j) => L.push({ i: "bell", f: n(k), at: t + 0.14 + j * 0.07, d: 0.25, v: 0.07 })); return L; },
  // the streak at the camp fire: three notes up, the number rolls over (two), the bar runs on to today (two)
  streak: () => [[7, 0.05], [12, 0.17], [16, 0.29], [19, 0.62], [24, 0.72], [28, 1.25], [31, 1.37]].map(([k, at]) => ({ i: "tine", f: n(k), at, v: 0.46 })).concat([{ i: "low", f: n(0), at: 0.72, d: 0.5, v: 0.3 }, { i: "bell", f: n(36), at: 1.37, d: 0.6, v: 0.12 }]),
};
const last = {};
// what to play: the family, the kind, and for a function its number
export const levelOf = (fam, kind) => (LEVEL[fam] || LEVEL.wood)[kind] || LEVEL.things[kind] || LEVEL.more[kind] || 1;
export function scoreOf(fam, kind, k) {
  const s = (FAMILY[fam] || FAMILY.wood)[kind] || THINGS[kind]; if (!s) return []; if (typeof s === "function") return s(k || 0); if (s.length < 2) return s[0];
  const id = fam + kind; let i = Math.floor(Math.random() * s.length); if (i === last[id]) i = (i + 1) % s.length; last[id] = i; return s[i];
}
export { up as transpose };
