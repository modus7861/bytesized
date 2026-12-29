/// <reference types="vite/client" />
declare const __APP_VERSION__: string;
interface ImportMetaEnv { readonly VITE_SUPABASE_URL?: string; readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string }
declare const __LEASE_KEYS__: { kid: string; x: string; y: string }[];
