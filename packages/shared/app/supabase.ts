import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { platform } from "@bytesized/platform";
import { envOk, envProblem, SUPABASE_KEY, SUPABASE_URL } from "./env";

/** What an email link brought with it. Read before the client starts, because the client clears it from the address bar. */
const read = (address: string) => { const url = address.includes("#") || address.includes("?") ? address.replace(/^[^?#]*[?#]/, "").replace("#", "&") : ""; const q = new URLSearchParams(url); return { fromEmail: /(^|&)(access_token|error_description|token_hash)=/.test(url), recovery: q.get("type") === "recovery" && q.has("access_token"), error: q.get("error_description") ?? "" }; };
export const arrival = read(platform.arrivedOn());
/** An app that is already open can be reached by an email link too. */
export const arrive = (address: string) => Object.assign(arrival, read(address));

/** Any use of the client in a misconfigured build throws the exact reason, instead of calling a made-up host. */
const unconfigured = () => new Proxy({} as SupabaseClient, {
  get() { throw new Error(`Supabase is not configured. ${envProblem}`); },
});

let named = () => ""; /** Every request says which app and version it comes from. The server can hold one version back by it. */
export const nameClient = (f: () => string) => { named = f; };
const signedFetch: typeof fetch = (to, init) => { const name = named(); if (!name) return fetch(to, init); const headers = new Headers(init?.headers); headers.set("x-client-info", name); return fetch(to, { ...init, headers }); };
export const sb: SupabaseClient = envOk ? createClient(SUPABASE_URL, SUPABASE_KEY, { global: { fetch: signedFetch }, ...(platform.auth ? { auth: platform.auth } : {}) }) : unconfigured();
