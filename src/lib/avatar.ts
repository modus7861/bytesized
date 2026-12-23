import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { decodeAvatar, DEFAULT_AVATAR, encodeAvatar, pickAvatar, type Avatar, type SavedAvatar } from "../../shared/avatar";
import { sb } from "./supabase";

// The device copy is what the app draws. The account copy lives in the sign-in metadata, so it needs no table of its own.
const KEY = "bs:avatar"; const subs = new Set<() => void>();
const read = (): SavedAvatar | null => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "null"); return v && decodeAvatar(v.value) ? v : null; } catch { return null; } };
let saved = read(); let current: Avatar = decodeAvatar(saved?.value) ?? DEFAULT_AVATAR;
function store(v: SavedAvatar | null) {
  saved = v; current = decodeAvatar(v?.value) ?? DEFAULT_AVATAR;
  try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch { /* storage blocked: kept for this visit */ }
  subs.forEach(f => f());
}
export const useAvatar = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => current);
export const forgetAvatar = () => store(null);

async function upload(v: SavedAvatar) { try { await sb.auth.updateUser({ data: { avatar: v.value, avatar_at: v.at } }); } catch { /* offline: sent on the next sign-in check */ } }
export function saveAvatar(a: Avatar, uid: string | null) {
  const v = { value: encodeAvatar(a), at: new Date().toISOString(), owner: uid }; store(v);
  if (uid && navigator.onLine) void upload(v);
}
/** Runs when a session opens or the connection returns. */
export function syncAvatar(user: User) {
  const m = user.user_metadata ?? {}; const { use, upload: send } = pickAvatar(saved, "avatar" in m ? { value: m.avatar, at: m.avatar_at } : null, user.id);
  if (use?.value !== saved?.value || use?.owner !== saved?.owner) store(use);
  if (use && send && navigator.onLine) void upload(use);
}
