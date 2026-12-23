import { parsePointers, type Pointers } from "../../shared/pointers";
import type { Cert } from "../../shared/types";
import cc from "../../content/official-pointers/cc.md?raw";
import cysa from "../../content/official-pointers/cysa-plus.md?raw";
import pentest from "../../content/official-pointers/pentest-plus.md?raw";
import security from "../../content/official-pointers/security-plus.md?raw";

// ===== OFFICIAL_POINTERS =====
// Everything the Paths page shows about an exam comes from content/official-pointers. Update a file there, not this one.
const read = (text: string): Pointers => { const r = parsePointers(text); if (!r.ok) throw new Error(`Official pointers: ${r.errors.join("; ")}`); return r.value; };
export const POINTER_FILES: Record<Cert, string> = { CC: "cc.md", "SEC+": "security-plus.md", "CYSA+": "cysa-plus.md", "PT+": "pentest-plus.md" };
const BUNDLED: Record<Cert, string> = { CC: cc, "SEC+": security, "CYSA+": cysa, "PT+": pentest };
export const OFFICIAL_POINTERS = Object.fromEntries(Object.entries(BUNDLED).map(([k, v]) => [k, read(v)])) as Record<Cert, Pointers>;

/** An outline imported on this device, for checking before it is committed. It never leaves the device. */
const key = (c: Cert) => `bs:pointers:${c}`;
export function pointersFor(c: Cert): { value: Pointers; preview: boolean } {
  try { const t = localStorage.getItem(key(c)); const r = t ? parsePointers(t) : null; if (r?.ok && r.value.cert === c) return { value: r.value, preview: true }; } catch { /* storage blocked */ }
  return { value: OFFICIAL_POINTERS[c], preview: false };
}
export const previewPointers = (c: Cert, text: string | null) => { try { if (text) localStorage.setItem(key(c), text); else localStorage.removeItem(key(c)); return true; } catch { return false; } };
