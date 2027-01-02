// Photos before and after (2.0.0, Michael, Jan 1, 2027, idea 26). They stay in this phone: IndexedDB of the app, never in a backup, in the cloud or on a
// profile. Android copies nothing of the app either (android:allowBackup="false", data_extraction_rules.xml), so a reinstall loses them: the app says so and
// every photo can be saved out. A photo is drawn again and made smaller before it is stored: the place where it was taken (EXIF) is never kept.
const DB = "hw-app-photos", STORE = "p", MAX_SIDE = 1440;
let opening = null;
const open = () => opening || (opening = new Promise((res, rej) => {
  const q = indexedDB.open(DB, 1);
  q.onupgradeneeded = () => q.result.createObjectStore(STORE, { keyPath: "id" });
  q.onsuccess = () => { q.result.onversionchange = () => { q.result.close(); opening = null; }; res(q.result); };
  q.onerror = () => { opening = null; rej(q.error); };
}));
const run = async (mode, f) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(STORE, mode), q = f(t.objectStore(STORE)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); };
const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id);
// [{id, date, blob}], the oldest first
export const photoAll = async () => ((await run("readonly", s => s.getAll())) || []).sort(byDate);
export const photoPut = rec => run("readwrite", s => s.put(rec));
export const photoDel = id => run("readwrite", s => s.delete(id));
export async function photoAdd(file, date) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const z = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(im.naturalWidth * z)); c.height = Math.max(1, Math.round(im.naturalHeight * z));
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error("empty"))), "image/jpeg", 0.88)), rec = { id: Date.now(), date, blob };
    await photoPut(rec);
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) {} // the browser shouldn't throw them away when it runs out of room
    return rec;
  } finally { URL.revokeObjectURL(url); }
}
export const photoB64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(blob); });
