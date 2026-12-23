import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App.jsx";
import { isNative, appReady } from "./native.js";
// Drawn right here (flushSync), so we know whether this version can draw at all before saying that it works.
flushSync(() => createRoot(document.getElementById("root")).render(<App />));
// App: confirm this bundle started (else the updater rolls back). Website: offline support via sw.js.
// 1.11.0: a version that crashes on its first drawing (CrashGuard) is not confirmed, so the phone goes back to the last good one.
if (!window.__hwCrashed) appReady();
if (!isNative && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
}
