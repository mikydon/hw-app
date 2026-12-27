// 1.11.2 (Michael, Dec 27, 2026: "the Liquid glass look slowed it down somehow too"): while the top bar changes its shape
// (leaving and reaching the top of the page), only the shape itself may be painted again, never the chips and buttons next to it.
import { start, T, entry } from "./harness.mjs";
const hist = [entry("2026-12-20", "A", [{ id: "k1", name: "k1", unit: "", res: [8, 9, 7] }])];
{ const look = "room"; // 2.0.0: one look; its bar is one still board
  const h = await start({ viewport: { width: 412, height: 700 }, dpr: 2, mobile: true, seed: { history: hist } });
  const p = h.page; await p.waitForTimeout(1500);
  const c = await p.context().newCDPSession(p); let L = [];
  await c.send("DOM.enable"); c.on("LayerTree.layerTreeDidChange", e => { if (e.layers) L = e.layers; }); await c.send("LayerTree.enable");
  const roll = async () => { for (const y of [80, 0, 80, 0]) { await p.evaluate(v => window.scrollTo(0, v), y); await p.waitForTimeout(900); } };
  await roll(); const was = Object.fromEntries(L.map(l => [l.layerId, l.paintCount])); await roll();
  const busy = L.filter(l => l.drawsContent && l.paintCount - (was[l.layerId] || 0) > 25), names = [];
  for (const l of busy) { if (!l.backendNodeId) { names.push("?"); continue; } const { node } = await c.send("DOM.describeNode", { backendNodeId: l.backendNodeId }); const a = node.attributes || []; names.push(a.includes("class") ? a[a.indexOf("class") + 1] : node.nodeName); }
  T.eq(names, [], `${look}: nothing on the bar is painted again and again (${JSON.stringify(busy.map(l => [l.paintCount - (was[l.layerId] || 0), l.width, l.height]))})`);
  T.ok(await p.evaluate(() => { const a = document.querySelector("[data-topbar]").getBoundingClientRect(); return a.width === innerWidth && a.top <= 0; }), `${look}: the bar reaches from edge to edge`);
  T.eq(h.errors, [], `${look}: no page errors`); await h.close();
}
T.done();
