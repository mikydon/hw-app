// Concentric corners (1.11.0, Michael, Dec 21, 2026, from the ariakit / charles.unemployed videos): a rounded box
// that sits in the corner of another rounded box looks right when inner radius = outer radius − the gap between them
// (the two arcs share a centre), but never less than half the outer radius (bigger gaps). Corners further apart than
// the outer radius read as separate boxes and are skipped. Pills/circles (radius ≥ half the size) are skipped too.
// Run alone to print the list for every menu screen; radius111_test.mjs uses radiusMisses().
export async function radiusMisses(p, tol = 2) {
  return p.evaluate(tol => {
    const R = e => { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return { r, rad: parseFloat(cs.borderTopLeftRadius) || 0, cs }; };
    const shows = cs => cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none" || (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none") || cs.boxShadow !== "none";
    const out = [];
    for (const e of document.querySelectorAll("body *")) {
      if (!e.offsetParent && getComputedStyle(e).position !== "fixed") continue;
      const a = R(e);
      if (a.rad < 2 || a.r.width < 24 || a.r.height < 24 || !shows(a.cs)) continue;
      const effIn = Math.min(a.rad, a.r.width / 2, a.r.height / 2);
      if (effIn >= Math.min(a.r.width, a.r.height) / 2 - 0.5) continue; // pill / circle
      let p2 = e.parentElement, b;
      while (p2 && p2 !== document.body) { const x = R(p2); if (x.rad >= 2 && shows(x.cs)) { b = x; break; } p2 = p2.parentElement; }
      if (!b) continue;
      const effOut = Math.min(b.rad, b.r.width / 2, b.r.height / 2);
      if (effOut >= Math.min(b.r.width, b.r.height) / 2 - 0.5) continue;
      // the inner box's top-left (or top-right) corner sits in the outer box's corner, the same distance from both edges
      const dl = a.r.left - b.r.left, dt = a.r.top - b.r.top, dr = b.r.right - a.r.right;
      const d = Math.abs(dl - dt) <= 2 ? (dl + dt) / 2 : Math.abs(dr - dt) <= 2 ? (dr + dt) / 2 : null;
      if (d == null || d < 0 || d >= effOut) continue;
      const want = Math.max(effOut - d, effOut / 2);
      if (Math.abs(effIn - want) <= tol) continue;
      const lab = el => (el.getAttribute("aria-label") || el.getAttribute("data-testid") || [...el.attributes].filter(t => t.name.startsWith("data-")).map(t => t.name).slice(0, 2).join(",") || el.textContent.trim().slice(0, 18)).replace(/\s+/g, " ");
      out.push({ inner: lab(e), outer: lab(p2), rOut: Math.round(effOut), gap: Math.round(d), rIn: Math.round(effIn), want: Math.round(want) });
    }
    return out;
  }, tol);
}

if (process.argv[1] && process.argv[1].endsWith("radius_scan.mjs")) {
  const { start } = await import("./harness.mjs");
  const h = await start({ viewport: { width: 412, height: 915 }, mobile: true, seed: { profile: { name: "M" } } });
  const p = h.page; await p.waitForTimeout(900);
  await p.tap("[data-menu-btn]"); await p.waitForTimeout(600);
  console.log("menu", JSON.stringify(await radiusMisses(p)));
  for (const scr of ["train", "plans", "calories", "history", "profile", "friends", "game", "shop", "settings"]) {
    if (scr !== "train") { await p.tap("[data-menu-btn]"); await p.waitForTimeout(500); }
    await p.tap(`:is([data-nav-box] [data-screen="${scr}"], [data-menu-me][data-screen="${scr}"])`); await p.waitForTimeout(1200);
    const all = await radiusMisses(p);
    console.log(scr, JSON.stringify([...new Map(all.map(g => [JSON.stringify(g), g])).values()]));
  }
  await h.close();
}
