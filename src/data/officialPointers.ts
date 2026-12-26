import { parsePointers, type Pointers } from "@bytesized/shared/pointers";
import type { Cert } from "@bytesized/shared/types";
import cc from "../../content/official-pointers/cc.md?raw";
import cysa from "../../content/official-pointers/cysa-plus.md?raw";
import pentest from "../../content/official-pointers/pentest-plus.md?raw";
import security from "../../content/official-pointers/security-plus.md?raw";

// Exam facts, domains and objectives come from content/official-pointers. A published outline from the Content Studio wins over these.
const read = (text: string): Pointers => { const r = parsePointers(text); if (!r.ok) throw new Error(`Official pointers: ${r.errors.join("; ")}`); return r.value; };
export const OFFICIAL_POINTERS: Record<Cert, Pointers> = { CC: read(cc), "SEC+": read(security), "CYSA+": read(cysa), "PT+": read(pentest) };
