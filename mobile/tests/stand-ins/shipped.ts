import { readFileSync } from "node:fs";
import type { Cert } from "@bytesized/shared/types";
import { TRACK_OF } from "@bytesized/shared/vendor";

/** The exams inside the app, read from the same files the build carries. Switched off to test downloads from the site. */
const box = ((globalThis as unknown as { shipped?: { on: boolean } }).shipped ??= { on: false }); export const carry = (on: boolean) => { box.on = on; };
export async function shippedText(cert: Cert): Promise<string> { if (!box.on) throw new Error("Not in this app"); return readFileSync(new URL(`../../assets/packs/${TRACK_OF[cert]}.pack`, import.meta.url), "utf8"); }
