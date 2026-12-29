import { reloadAppAsync } from "expo";
import { deleteDatabaseAsync } from "expo-sqlite";
import { Directory, Paths } from "expo-file-system";
import { closeDb } from "@bytesized/shared/app/bytesizedDb";
import { platform } from "./index";
import { closePacks } from "./material";

/** Clears half-finished downloads and starts the app again. Saved progress and downloads are kept. */
export async function repairApp() { try { const d = new Directory(Paths.cache, "packs"); if (d.exists) d.delete(); } catch { /* nothing there */ } await reloadAppAsync(); }
/** Erases everything this app stored on the phone: progress that has not synced, downloads and settings. */
export async function eraseDevice() {
  try { await closeDb(); await closePacks(); } catch { /* storage blocked */ } await new Promise(r => setTimeout(r, 50));
  for (const name of ["bytesized.db", "bytesized-packs.db"]) try { await deleteDatabaseAsync(name); } catch { /* not there, or a browser preview */ }
  for (const k of platform.store.keys()) if (/^(bs:|sb-)/.test(k)) platform.store.removeItem(k); await repairApp();
}
