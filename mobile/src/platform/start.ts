import "react-native-gesture-handler";
import * as Crypto from "expo-crypto";

/** Safe random numbers and SHA-256 for the sign-in code. Without them the sign-in library would fall back to weaker ones. */
const g = globalThis as unknown as { crypto?: any };
g.crypto ??= {}; if (!g.crypto.getRandomValues) g.crypto.getRandomValues = Crypto.getRandomValues; if (!g.crypto.randomUUID) g.crypto.randomUUID = Crypto.randomUUID;
if (!g.crypto.subtle) g.crypto.subtle = { digest: (_: string, data: BufferSource) => Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data) };
