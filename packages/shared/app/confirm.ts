import { envOk } from "./env";
import { beginReset } from "./resetting";
import { sb } from "./supabase";

/** The link in a ByteSized email: a one-time code and what it is for. The code is spent only when somebody means it, and it works on any device, not just the one that asked. */
export const CONFIRM_TYPES = ["email", "signup", "magiclink", "recovery", "email_change", "invite"] as const;
export type Confirm = { token_hash: string; type: (typeof CONFIRM_TYPES)[number] };
export function readConfirm(address: string): Confirm | null {
  const q = new URLSearchParams(address.replace(/^[^?#]*[?#]?/, "").replace("#", "&")); const token_hash = q.get("token_hash") ?? "", type = q.get("type") ?? "email";
  return /^[\w-]{16,256}$/.test(token_hash) && (CONFIRM_TYPES as readonly string[]).includes(type) ? { token_hash, type: type as Confirm["type"] } : null;
}
/** The same link as an address only the app answers, for a phone that opened a browser instead. Android gets the form that names the app, so no other app can take it. */
export function appLink(c: Confirm, agent: string): string | null {
  const rest = `auth/confirm?token_hash=${encodeURIComponent(c.token_hash)}&type=${c.type}`;
  return /android/i.test(agent) ? `intent://${rest}#Intent;scheme=bytesized;package=app.bytesized.exam;end` : /iphone|ipad|ipod/i.test(agent) ? `bytesized://${rest}` : null;
}
export async function confirm(c: Confirm): Promise<boolean> { if (!envOk) return false; try { const { data, error } = await sb.auth.verifyOtp({ token_hash: c.token_hash, type: c.type }); const ok = !error && !!data.session; if (ok && c.type === "recovery") beginReset(); return ok; } catch { return false; } }
