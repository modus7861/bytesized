import Storage from "expo-sqlite/kv-store";
import { Directory, File, Paths } from "expo-file-system";
import type { Store } from "@bytesized/shared/app/platform";

/** Small settings, read and written at once, so nothing is lost if the app is closed on the next frame. */
export const store: Store = { getItem: k => Storage.getItemSync(k), setItem: (k, v) => Storage.setItemSync(k, v), removeItem: k => { Storage.removeItemSync(k); }, keys: () => Storage.getAllKeysSync() };

export class NotThere extends Error {}
/** Downloads a text file, reporting how much has arrived. It goes to a temporary file first, so a dropped connection leaves nothing half stored. */
export async function fetchText(url: string, onBytes?: (n: number) => void, signal?: AbortSignal): Promise<string> {
  const dir = new Directory(Paths.cache, "packs"); if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const file = new File(dir, `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.json`);
  try { await File.downloadFileAsync(url, file, { idempotent: true, signal, onProgress: p => onBytes?.(p.bytesWritten) }); return await file.text(); }
  catch (e) { if (/\b404\b/.test(String((e as Error)?.message))) throw new NotThere("Not there"); throw e; }
  finally { try { if (file.exists) file.delete(); } catch { /* the system clears this folder by itself */ } }
}
/** Reads a text file that came with the app. */
export const readAsset = (uri: string): Promise<string> => new File(uri).text();
/** Room left on the device, in bytes. */
export const freeSpace = (): number | null => { try { return Paths.availableDiskSpace; } catch { return null; } };
