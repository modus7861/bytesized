import { useSyncExternalStore } from "react";
import { arrive, sb } from "@bytesized/shared/app/supabase";
import { envOk } from "@bytesized/shared/app/env";

/** An email link opened the app. The code in it is traded for a session here and never reaches a page, a log or the navigation history. */
type Came = { busy: boolean; fromEmail: boolean; recovery: boolean; error: string };
const NONE: Came = { busy: false, fromEmail: false, recovery: false, error: "" }; let came = NONE; const subs = new Set<() => void>(); const put = (c: Came) => { came = c; subs.forEach(f => f()); };
export const useCame = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => came, () => came);
export const settled = () => { if (came !== NONE && !came.busy) put(NONE); };
const TOKENS = ["code", "access_token", "refresh_token", "token_hash", "error", "error_code", "error_description", "expires_in", "expires_at", "token_type", "type", "provider_token"];
/** Takes the sign-in part out of an address and returns what is left of it. */
export function takeLink(address: string): string {
  const cut = address.search(/[?#]/); if (cut < 0) return address; const q = new URLSearchParams(address.slice(cut + 1).replace("#", "&")); const has = (k: string) => q.get(k) ?? "";
  if (!has("code") && !has("access_token") && !has("token_hash") && !has("error_description") && !has("error")) return address;
  arrive(address); const base = address.slice(0, cut); const values = Object.fromEntries(TOKENS.map(k => [k, has(k)])); TOKENS.forEach(k => q.delete(k)); const rest = q.toString(); const recovery = values.type === "recovery" || /account/.test(base);
  if (values.error || values.error_description || !envOk) put({ busy: false, fromEmail: true, recovery: false, error: values.error_description || "invalid" });
  else {
    put({ busy: true, fromEmail: true, recovery, error: "" });
    const trade = values.code ? sb.auth.exchangeCodeForSession(values.code) : values.token_hash ? sb.auth.verifyOtp({ token_hash: values.token_hash, type: (values.type || "email") as "email" }) : sb.auth.setSession({ access_token: values.access_token, refresh_token: values.refresh_token });
    trade.then(({ error }) => put({ busy: false, fromEmail: true, recovery: recovery && !error, error: error ? "invalid" : "" }), () => put({ busy: false, fromEmail: true, recovery: false, error: "failed" }));
  }
  return rest ? `${base}?${rest}` : base;
}
