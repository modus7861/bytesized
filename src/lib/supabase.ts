import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { envOk, envProblem, SUPABASE_KEY, SUPABASE_URL } from "./env";

/** Any use of the client in a misconfigured build throws the exact reason, instead of calling a made-up host. */
const unconfigured = () => new Proxy({} as SupabaseClient, {
  get() { throw new Error(`Supabase is not configured. ${envProblem}`); },
});

export const sb: SupabaseClient = envOk ? createClient(SUPABASE_URL, SUPABASE_KEY) : unconfigured();
