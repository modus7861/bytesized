import { createHash } from "node:crypto";
export const CryptoDigestAlgorithm = { SHA256: "SHA-256" };
export const digestStringAsync = async (_: string, text: string) => createHash("sha256").update(text).digest("hex");
