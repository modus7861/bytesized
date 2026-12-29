/// <reference types="vite/client" />
declare const __APP_VERSION__: string;
/** config/public.json. On means a guest needs an account to start a path. Keep it off until a real sign-up can be finished. */
declare const __ACCOUNT_REQUIRED__: boolean;
interface ImportMetaEnv { readonly VITE_SUPABASE_URL?: string; readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string }
declare const __LEASE_KEYS__: { kid: string; x: string; y: string }[];
