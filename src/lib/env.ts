import { describeEnvProblem } from "../../shared/keyCheck";

export const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
export const SUPABASE_KEY = String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
export const envProblem = describeEnvProblem(SUPABASE_URL, SUPABASE_KEY);
export const envOk = envProblem === "";

// Loud in the console and in the banner that Shell renders, but not a white screen: offline practice still works.
if (!envOk) console.error(`[ByteSized] Supabase is not configured. ${envProblem} Set it in Vercel (Production and Preview) or .env.local, then rebuild.`);
