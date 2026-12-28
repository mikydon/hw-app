// Dead gaps between tappable rows (1.11.0, Michael, Dec 21, 2026, from the ariakit "hit areas" video): when two rows
// of a list sit on top of each other with a small gap, a tap into the gap does nothing and a hover blinks. This scan
// opens every menu screen (and the menu itself) as a phone and lists pairs of same-width tappable rows that are
// 1–16 px apart with nothing tappable in between. Used by gaps111_test.mjs; run alone to print the list.
export async function deadGaps(p) {
  return p.evaluate(() => {
    const sel = "button, a[href], label, [role=button], [role=tab], [role=link], [role=menuitem], [role=radio], [role=option], [role=switch], [role=checkbox]";
    const els = [...document.querySelectorAll(sel)].filter(e => {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return r.width >= 120 && r.height >= 24 && cs.visibility !== "hidden" && cs.pointerEvents !== "none" && !e.disabled && e.offsetParent;
    });
    const rs = els.map(e => ({ e, r: e.getBoundingClientRect() }));
    const out = [];
    for (const a of rs) for (const b of rs) {
      if (a === b || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const gap = b.r.top - a.r.bottom;
      if (gap < 0.5 || gap > 16) continue;
      if (Math.abs(a.r.left - b.r.left) > 4 || Math.abs(a.r.width - b.r.width) > 8) continue;
      // something tappable or the gap itself already answers a tap there?
      const x = a.r.left + a.r.width / 2, y = a.r.bottom + gap / 2;
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit.closest(sel)) continue;
      const lab = e => (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24);
      out.push({ a: lab(a.e), b: lab(b.e), gap: Math.round(gap * 10) / 10 });
    }
    return out;
  });
}

if (process.argv[1] && process.argv[1].endsWith("gaps_scan.mjs")) {
  const { start } = await import("./harness.mjs");
  const h = await start({ viewport: { width: 412, height: 915 }, mobile: true, seed: { profile: { name: "M" } } });
  const p = h.page; await p.waitForTimeout(900);
  await p.tap("[data-menu-btn]"); await p.waitForTimeout(600);
  console.log("menu", JSON.stringify(await deadGaps(p)));
  for (const scr of ["train", "plans", "calories", "history", "profile", "friends", "game", "shop", "settings"]) {
    if (scr !== "train") { await p.tap("[data-menu-btn]"); await p.waitForTimeout(500); }
    await p.tap(`:is([data-nav-box] [data-screen="${scr}"], [data-menu-me][data-screen="${scr}"])`); await p.waitForTimeout(1200);
    const all = [];
    for (let i = 0; i < 6; i++) { all.push(...await deadGaps(p)); await p.mouse.wheel(0, 700); await p.waitForTimeout(250); }
    const uniq = [...new Map(all.map(g => [g.a + "|" + g.b, g])).values()];
    console.log(scr, JSON.stringify(uniq));
  }
  await h.close();
}
