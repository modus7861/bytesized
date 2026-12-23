import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { envOk, envProblem, SUPABASE_KEY, SUPABASE_URL } from "./env";

/** What an email link brought with it. Read before the client starts, because the client clears it from the address bar. */
const url = typeof location === "undefined" ? "" : `${location.hash.slice(1)}&${location.search.slice(1)}`; const q = new URLSearchParams(url);
export const arrival = { fromEmail: /(^|&)(access_token|error_description|token_hash)=/.test(url), recovery: q.get("type") === "recovery", error: q.get("error_description") ?? "" };

/** Any use of the client in a misconfigured build throws the exact reason, instead of calling a made-up host. */
const unconfigured = () => new Proxy({} as SupabaseClient, {
  get() { throw new Error(`Supabase is not configured. ${envProblem}`); },
});

export const sb: SupabaseClient = envOk ? createClient(SUPABASE_URL, SUPABASE_KEY) : unconfigured();
