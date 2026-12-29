import type { SupabaseClientOptions } from "@supabase/supabase-js";
import type { Key } from "../lease";
import type { Base } from "../library";
import type { Theme } from "./prefs";

/**
 * What an app must bring for the shared code to run on it. The web app answers in src/platform.ts and the phone app in
 * mobile/src/platform/index.ts. Shared code never touches window, document, navigator or localStorage itself: tests/parity.test.ts
 * checks that, so a web change cannot quietly break the phone app.
 */
export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem"> & { keys(): string[] };
export type Off = () => void;
export interface Platform {
  supabaseUrl: string; supabaseKey: string; accountRequired: boolean; version: string;
  /** Kept until the learner clears it. */ store: Store; /** Kept until the app closes. */ session: Store;
  online(): boolean; /** Runs f when the connection comes back or goes. */ onOnline(f: () => void): Off; onOffline(f: () => void): Off;
  /** Whether a learner can see the app right now. */ visible(): boolean; onVisible(f: () => void): Off;
  /** Runs f in every way an app can be left: hidden, closed, put to sleep. */ onLeave(f: () => void): Off;
  /** The device asks for less motion. */ calm(): boolean;
  /** Whether sound starts switched off, until the learner says otherwise. */ quiet(): boolean;
  /** One run at a time, across every open copy of the app. */ exclusive(name: string, run: () => Promise<void>): Promise<void>;
  uuid(): string; buzz(kind: "right" | "wrong"): void;
  theme(): Theme; applyTheme(t: Theme): void;
  /** The address an email link brought the learner in on. */ arrivedOn(): string;
  /** Where an email link should lead back to. */ returnTo(path: string): string;
  /** The safest place to keep a few small things. */ vault: { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void>; removeItem(k: string): Promise<void> };
  /** Whether the vault is closed to everyone but this app. */ sealed: boolean;
  /** The public keys the server signs with. */ leaseKeys: Key[];
  /** What the device is, and signs that it or the app was changed. */ device(): { platform: string; model: string; os: string; flags: string[] };
  auth?: SupabaseClientOptions<"public">["auth"];
  /** Clears one entry of a sign-in store that is not `store`. */ forget?(key: string): Promise<void>;
}
/** Study material as the app has it. The web app ships all of it. The phone app has what was downloaded, and says when that changes. */
export interface Material { base(): Base; watch(f: () => void): Off; /** How many exams can be opened with no connection. */ count(): number }
