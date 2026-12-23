import { useState } from "react";
import { TRACKS } from "../data/tracks";
import type { Cert } from "../../shared/types";
import { usePath } from "./prefs";

const isCert = (c?: string | null): c is Cert => TRACKS.some(t => t.code === c);
/** The certification on screen: the active path, until the learner looks at another one. Looking never changes the path. */
export function useCert(initial?: string | null): [Cert, (c: Cert) => void] {
  const path = usePath(); const [view, setView] = useState<Cert | null>(isCert(initial) ? initial : null);
  return [view ?? path ?? "CC", setView];
}
