import { closeDb } from "@bytesized/shared/app/bytesizedDb";

/** Removes the service worker and its caches, then reloads. Saved progress in IndexedDB is kept. */
export async function repairApp() {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch { /* not supported */ }
  try { for (const k of await caches.keys()) await caches.delete(k); } catch { /* not supported */ }
  location.reload();
}

/** Erases everything this app stored on the device, including progress that has not synced. */
export async function eraseDevice() {
  try { await closeDb(); } catch { /* storage blocked */ }
  try { indexedDB.deleteDatabase("bytesized"); } catch { /* storage blocked */ }
  try { for (const k of Object.keys(localStorage)) if (k.startsWith("bs:")) localStorage.removeItem(k); } catch { /* storage blocked */ }
  await repairApp();
}
