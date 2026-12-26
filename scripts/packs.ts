import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { CUE_NAMES } from "../packages/shared/art/cues";
import { makePacks, PACK_SCHEMA, type FileRef, type Manifest } from "../packages/shared/packs";
import { KINDS } from "../packages/shared/types";
import { readMaterial } from "./material";

const hash = (text: string) => createHash("sha256").update(text).digest("hex");
/** Every file under packs/, by name. The name holds the checksum, so a changed pack has a new address and an old one is never served from a cache by mistake. */
export function packFiles(app: string): { files: Map<string, string>; manifest: Manifest } {
  const files = new Map<string, string>(); const put = (track: string, name: string, v: unknown): FileRef => { const text = JSON.stringify(v); const sha256 = hash(text); const file = `${track}/${name}.${sha256.slice(0, 10)}.json`; files.set(file, text); return { file, sha256, bytes: Buffer.byteLength(text) }; };
  const tracks = makePacks(readMaterial().base).map(({ track, library, levels }) => {
    const t = { ...track, library: put(track.vendor_track, "library", library), activities: levels.map(({ level: l, pack }) => ({ n: l.n, ref: l.ref, title: l.title, checkpoint: l.checkpoint, ...put(track.vendor_track, `level-${String(l.n).padStart(3, "0")}`, pack) })) };
    return { ...t, version: hash(JSON.stringify(t)).slice(0, 12) }; });
  const manifest: Manifest = { schema: PACK_SCHEMA, version: hash(tracks.map(t => t.version).join()).slice(0, 12), app, kinds: [...KINDS], cues: [...CUE_NAMES], tracks }; files.set("manifest.json", JSON.stringify(manifest)); return { files, manifest };
}
/** Writes them into a folder. Used by the phone app, which carries the manifest so that its map works before the first connection. */
export function writePacks(dir: string, app: string, only?: string) { const { files, manifest } = packFiles(app); if (!only) rmSync(dir, { recursive: true, force: true }); for (const [name, text] of files) { if (only && name !== only) continue; const at = join(dir, name); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, text); } return manifest; }
/** Writes each whole exam as its own file, named after its track, for the phone app to carry. The names stay the same between versions, because the app lists them in its code. */
export function writeShipped(dir: string): [string, number][] { const { files, manifest } = packFiles(""); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); return manifest.tracks.map(t => { writeFileSync(join(dir, `${t.vendor_track}.pack`), files.get(t.library.file)!); return [t.vendor_track, t.library.bytes]; }); }
