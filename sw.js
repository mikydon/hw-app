// Offline support: tries the network first (so updates show up), falls back to cache.
// 1.10.2: only good answers are kept (an error page from the server could replace the saved app), a link with ?add= or
// ?plan= uses the same saved copy (each one used to store the whole app again), and when the connection hangs for 4 s
// the saved app opens instead of a white screen; the new version is still saved in the background for the next start.
const CACHE = "hw-app-v70";
const WAIT = 4000;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-maskable-192.png", "./icon-maskable-512.png", "./apple-touch-icon.png",
  "./fonts/gabarito-latin-400-normal.woff2", "./fonts/gabarito-latin-500-normal.woff2", "./fonts/gabarito-latin-600-normal.woff2", "./fonts/gabarito-latin-700-normal.woff2", "./fonts/gabarito-latin-800-normal.woff2", "./fonts/gabarito-latin-900-normal.woff2", "./fonts/gabarito-latin-ext-400-normal.woff2", "./fonts/gabarito-latin-ext-500-normal.woff2", "./fonts/gabarito-latin-ext-600-normal.woff2", "./fonts/gabarito-latin-ext-700-normal.woff2", "./fonts/gabarito-latin-ext-800-normal.woff2", "./fonts/gabarito-latin-ext-900-normal.woff2", "./fonts/hw-emoji.ttf", "./fonts/rubik-cyrillic-500-normal.woff2", "./fonts/rubik-cyrillic-700-normal.woff2", "./fonts/rubik-cyrillic-800-normal.woff2", "./fonts/rubik-cyrillic-ext-500-normal.woff2", "./fonts/rubik-cyrillic-ext-700-normal.woff2", "./fonts/rubik-cyrillic-ext-800-normal.woff2", // 2.0.0: the letters too, they were missing offline until the second visit
  // 2.0.0: the room, so that Home, the workout and the rest have their picture offline too
  "./room/pl_clip_d.webp", "./room/fr_shelf.webp", "./room/kc_scale_d.webp", "./room/kc_scale_n.webp", "./room/pf_plate.webp", "./room/pl_clip_n.webp", "./room/pl_ring_d.webp", "./room/pl_ring_n.webp", "./room/pl_hook_d.webp", "./room/pl_hook_n.webp", "./room/fd_box0.webp", "./room/fd_box1.webp", "./room/fd_box2.webp", "./room/surf_peg_d.webp", "./room/surf_peg_n.webp", "./room/peg_tools_d.webp", "./room/peg_tools_n.webp", "./room/gm_cloth_d.webp", "./room/gm_cloth_n.webp", "./room/gm_plate_0.webp", "./room/gm_plate_1.webp", "./room/gm_plate_2.webp", "./room/gm_pack_0.webp", "./room/gm_pack_1.webp", "./room/gm_pack_2.webp", "./room/gm_pack_3.webp", "./room/surf_table_d.webp", "./room/surf_table_n.webp", "./room/surf_cork_d.webp", "./room/surf_cork_n.webp", "./room/surf_fridge_d.webp", "./room/surf_fridge_n.webp", "./room/profile_d.webp", "./room/profile_n.webp", "./room/surf_wall_d.webp", "./room/surf_wall_n.webp", "./room/sh_chest_shut.webp", "./room/sh_chest_open.webp", "./room/sh_chest_lit.webp", "./room/sh_ice.webp", "./room/sh_can.webp", "./room/sh_gem.webp", "./room/kb_0.webp", "./room/kb_1.webp", "./room/kb_2.webp", "./room/kb_3.webp", "./room/kb_4.webp", "./room/kb_5.webp", "./room/kb_6.webp", "./room/kb_7.webp", "./room/kb_8.webp", "./room/shelf3_d.webp", "./room/shelf3_n.webp", "./room/cup_0.webp", "./room/cup_1.webp", "./room/cup_2.webp", "./room/cup_3.webp", "./room/cup_4.webp", "./room/cup_5.webp", "./room/cup_6.webp", "./room/cup_7.webp", "./room/cup_8.webp", "./room/coin_0.webp", "./room/coin_1.webp", "./room/coin_2.webp", "./room/coin_3.webp", "./room/coin_4.webp", "./room/coin_5.webp", "./room/coin_6.webp", "./room/coin_7.webp", "./room/coin_8.webp", "./room/coin_x.webp", "./room/pin_0.webp", "./room/pin_1.webp", "./room/pin_2.webp", "./room/pin_3.webp",
  "./room/sh_chest_shut1.webp", "./room/sh_chest_open1.webp", "./room/sh_chest_lit1.webp", "./room/sh_chest_shut2.webp", "./room/sh_chest_open2.webp", "./room/sh_chest_lit2.webp", "./room/sh_chest_shut3.webp", "./room/sh_chest_open3.webp", "./room/sh_chest_lit3.webp", "./room/home_d.webp", "./room/home_n.webp", "./room/work_d.webp", "./room/work_n.webp", "./room/rest_d.webp", "./room/rest_n.webp", "./room/wide_d.webp", "./room/wide_n.webp", "./room/stool_d.webp", "./room/stool_n.webp", "./room/trail_d.webp", "./room/trail_n.webp", "./room/stone_now_d.webp", "./room/stone_now_n.webp", "./room/stone_done_d.webp", "./room/stone_done_n.webp", "./room/stone_rest_d.webp", "./room/stone_rest_n.webp", "./room/way_d.webp", "./room/way_n.webp", "./room/peak_d.webp", "./room/peak_n.webp", "./room/fire.webp", "./room/flame.webp", "./room/ch_dust.webp", "./room/ch_tray_d.webp", "./room/ch_tray_n.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const page = e.request.mode === "navigate", key = page ? url.origin + url.pathname : e.request;
  const saved = () => caches.match(key).then(r => r || (page ? caches.match("./index.html") : undefined));
  const net = fetch(e.request).then(res => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {})); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(ok => setTimeout(ok, WAIT)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(r => r || Response.error())));
});
