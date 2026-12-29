// Pure helpers shared by the client and vite.config.ts, so a bad key is caught at build time and at run time.
export function isSecretKey(key: string): boolean {
  if (/^sb_secret_/i.test(key)) return true;
  const part = key.split(".")[1];
  if (!part) return false;
  try { return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; } catch { return false; }
}

/** Returns "" when the pair is usable, otherwise one sentence that says what to fix. Never echoes the key. */
export function describeEnvProblem(url: string, key: string): string {
  if (!url) return "VITE_SUPABASE_URL is missing in this build.";
  if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)) return "VITE_SUPABASE_URL is malformed. Expected https://<20-character project ref>.supabase.co.";
  if (!key) return "VITE_SUPABASE_PUBLISHABLE_KEY is missing in this build.";
  if (isSecretKey(key)) return "VITE_SUPABASE_PUBLISHABLE_KEY holds a secret key. Rotate that key in Supabase now, then use the publishable key.";
  if (key.length < 20 || /x{3}$/.test(key)) return "VITE_SUPABASE_PUBLISHABLE_KEY looks like a placeholder.";
  return "";
}
