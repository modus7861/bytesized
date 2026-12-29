import { useSyncExternalStore } from "react";
import { arrive, sb } from "@bytesized/shared/app/supabase";
import { beginReset, endReset, resetting } from "@bytesized/shared/app/resetting";
import { envOk } from "@bytesized/shared/app/env";

/** An email link opened the app. The code in it is traded for a session here and never reaches a page, a log or the navigation history. */
type Came = { busy: boolean; fromEmail: boolean; recovery: boolean; error: string };
const NONE: Came = { busy: false, fromEmail: false, recovery: false, error: "" }; let came = NONE; const subs = new Set<() => void>(); const put = (c: Came) => { came = c; subs.forEach(f => f()); };
export const useCame = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => came, () => came);
export const settled = () => { if (came !== NONE && !came.busy) put(NONE); };
const TOKENS = ["code", "access_token", "refresh_token", "token_hash", "error", "error_code", "error_description", "expires_in", "expires_at", "token_type", "type", "provider_token"];
/** A reset link, by what it says or by where it leads. Links sent by app 1.0.6 and older lead to the account page. */
export const isReset = (address: string) => /[?&#]type=recovery(&|$)/.test(address) || /(reset-password|account)\/?([?#]|$)/.test(address);
/** Takes the sign-in part out of an address and returns what is left of it. */
export function takeLink(address: string): string {
  const cut = address.search(/[?#]/); if (cut < 0) return address; const q = new URLSearchParams(address.slice(cut + 1).replace("#", "&")); const has = (k: string) => q.get(k) ?? "";
  if (!has("code") && !has("access_token") && !has("token_hash") && !has("error_description") && !has("error")) return address;
  arrive(address); const base = address.slice(0, cut); const values = Object.fromEntries(TOKENS.map(k => [k, has(k)])); TOKENS.forEach(k => q.delete(k)); const rest = q.toString(); const recovery = isReset(address);
  if (values.error || values.error_description || !envOk) put({ busy: false, fromEmail: true, recovery: false, error: values.error_description || "invalid" });
  else {
    put({ busy: true, fromEmail: true, recovery, error: "" }); const before = resetting(); if (recovery) beginReset(); // set before the session opens, so no page of the app can show in between
    const trade = values.code ? sb.auth.exchangeCodeForSession(values.code) : values.token_hash ? sb.auth.verifyOtp({ token_hash: values.token_hash, type: (values.type || "email") as "email" }) : sb.auth.setSession({ access_token: values.access_token, refresh_token: values.refresh_token });
    const failed = (error: string) => { if (recovery && !before) endReset(); put({ busy: false, fromEmail: true, recovery: false, error }); };
    trade.then(({ error }) => { if (error) failed("invalid"); else put({ busy: false, fromEmail: true, recovery, error: "" }); }, () => failed("failed"));
  }
  return rest ? `${base}?${rest}` : base;
}
