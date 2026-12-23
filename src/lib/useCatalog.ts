import { useCallback, useEffect, useMemo, useState } from "react";
import { getMisc, getProgress, getScenarios, getWithdrawn, onSynced, syncAll } from "./bytesizedDb";
import { buildRefresher, stageOf, weight, WEAK, type Miscon, type Progress, type Stage } from "../../shared/srs";
import { SEED_SCENARIOS } from "../data/seedScenarios";
import { TRACKS } from "../data/tracks";
import type { ScenarioRow } from "../../shared/types";

/** Local-first catalog: IndexedDB plus bundled incidents, refreshed from Supabase in the background. */
export function useCatalog() {
  const [sc, setSc] = useState<ScenarioRow[]>([]); const [gone, setGone] = useState<string[]>([]);
  const [prog, setProg] = useState<Progress[]>([]); const [mis, setMis] = useState<Miscon[]>([]); const [ready, setReady] = useState(false);
  const reload = useCallback(async () => {
    const [s, w, p, m] = await Promise.all([getScenarios().catch(() => []), getWithdrawn().catch(() => []), getProgress().catch(() => []), getMisc().catch(() => [])]);
    setSc(s); setGone(w); setProg(p); setMis(m); setReady(true);
  }, []);
  useEffect(() => {
    let on = true;
    (async () => { await reload(); try { await syncAll(); } catch { /* shown in the sync pill */ } if (on) await reload(); })();
    const off = onSynced(() => { if (on) void reload(); });
    return () => { on = false; off(); };
  }, [reload]);

  // Bundled order first, so a track reads the same way every time and new incidents join at the end.
  const scenarios = useMemo(() => {
    const have = new Set([...sc.map(s => s.slug), ...gone]); const at = new Map(SEED_SCENARIOS.map((s, i) => [s.slug, i]));
    return [...sc, ...SEED_SCENARIOS.filter(s => !have.has(s.slug))].sort((a, b) => (at.get(a.slug) ?? 1e6) - (at.get(b.slug) ?? 1e6) || a.title.localeCompare(b.title));
  }, [sc, gone]);
  const byId = useMemo(() => new Map(prog.map(p => [p.scenario_id, p])), [prog]);
  const progressOf = useCallback((id: string) => byId.get(id), [byId]);
  const track = useCallback((code: string) => scenarios.filter(s => s.cert_code === code), [scenarios]);
  const stats = useMemo(() => Object.fromEntries(TRACKS.map(t => {
    const n: Record<Stage | "total", number> = { total: 0, new: 0, missed: 0, learning: 0, due: 0, mastered: 0 };
    for (const s of track(t.code)) { n.total++; n[stageOf(byId.get(s.id))]++; }
    return [t.code, n];
  })) as Record<string, Record<Stage | "total", number>>, [track, byId]);
  const weakTags = useMemo(() => [...new Set(mis.filter(m => weight(m) >= WEAK).sort((a, b) => weight(b) - weight(a)).map(m => m.misconception_tag))], [mis]);
  const refresher = useMemo(() => buildRefresher(scenarios, mis, prog), [scenarios, mis, prog]);
  /** Due first, then new, then whatever is resting. */
  const queueFor = useCallback((code: string) => {
    const rank: Record<Stage, number> = { due: 0, new: 1, missed: 2, learning: 3, mastered: 4 };
    return track(code).sort((a, b) => rank[stageOf(byId.get(a.id))] - rank[stageOf(byId.get(b.id))]);
  }, [track, byId]);
  /** The next incident worth doing now, or null when the track is resting between reviews. */
  const nextIn = useCallback((code: string) => { const s = queueFor(code)[0]; return s && ["due", "new"].includes(stageOf(byId.get(s.id))) ? s : null; }, [queueFor, byId]);
  return { ready, scenarios, track, stats, progressOf, weakTags, refresher, queueFor, nextIn, reload };
}
