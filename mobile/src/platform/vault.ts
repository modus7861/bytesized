import * as SecureStore from "expo-secure-store";
import type { Store } from "@bytesized/shared/app/platform";
import { store as plain } from "./device";
import { vaultOver } from "./chunks";

/** Where the sign-in lives: encrypted by Android Keystore or the iPhone Keychain, readable by this app alone, and never part of a backup to another phone. */
const OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
export const vault = vaultOver({ get: k => SecureStore.getItemAsync(k, OPTIONS), set: (k, v) => SecureStore.setItemAsync(k, v, OPTIONS), del: k => SecureStore.deleteItemAsync(k, OPTIONS) }, plain as Store);
