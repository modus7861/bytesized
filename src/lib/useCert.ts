import { useState } from "react";
import { TRACKS } from "../data/tracks";
import type { Cert } from "../../shared/types";

const isCert = (c: string | null): c is Cert => TRACKS.some(t => t.code === c);
const saved = (): Cert => { try { const c = localStorage.getItem("bs:cert"); return isCert(c) ? c : "CC"; } catch { return "CC"; } };
/** The track the learner is working on, remembered on this device. */
export function useCert(initial?: string | null): [Cert, (c: Cert) => void] {
  const [cert, setCert] = useState<Cert>(() => isCert(initial ?? null) ? initial as Cert : saved());
  return [cert, c => { setCert(c); try { localStorage.setItem("bs:cert", c); } catch { /* storage blocked */ } }];
}
