import { platform } from "@bytesized/platform";
import { describeEnvProblem } from "../keyCheck";

export const SUPABASE_URL = platform.supabaseUrl.trim().replace(/\/+$/, "");
export const SUPABASE_KEY = platform.supabaseKey.trim();
export const envProblem = describeEnvProblem(SUPABASE_URL, SUPABASE_KEY);
export const envOk = envProblem === "";

// Loud in the console and in the banner that Shell renders, but not a white screen: offline practice still works.
if (!envOk) console.error(`[ByteSized] Supabase is not configured. ${envProblem} Set it where the app is built, then rebuild.`);
