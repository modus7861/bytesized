import { useCallback, useEffect, useMemo, useState } from "react";
import { getMisc, getProgress, getScenarios, getWithdrawn, onSynced, syncAll } from "./bytesizedDb";
import { buildRefresher, isDue, weight, WEAK, type Miscon, type Progress } from "../../shared/srs";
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

  const scenarios = useMemo(() => { const have = new Set([...sc.map(s => s.slug), ...gone]); return [...sc, ...SEED_SCENARIOS.filter(s => !have.has(s.slug))]; }, [sc, gone]);
  const stats = useMemo(() => Object.fromEntries(TRACKS.map(t => {
    const list = scenarios.filter(s => s.cert_code === t.code); const ids = new Set(list.map(s => s.id)); const mine = prog.filter(p => ids.has(p.scenario_id));
    return [t.code, { total: list.length, done: mine.filter(p => p.correct > 0).length, due: mine.filter(p => isDue(p)).length }];
  })) as Record<string, { total: number; done: number; due: number }>, [scenarios, prog]);
  const weakTags = useMemo(() => [...new Set(mis.filter(m => weight(m) >= WEAK).sort((a, b) => weight(b) - weight(a)).map(m => m.misconception_tag))], [mis]);
  const statusOf = useCallback((id: string) => { const p = prog.find(x => x.scenario_id === id); return !p ? "New" : isDue(p) ? "Due" : p.correct > 0 ? "Done" : "Retry later"; }, [prog]);
  const refresher = useMemo(() => buildRefresher(scenarios, mis, prog), [scenarios, mis, prog]);
  const queueFor = useCallback((code: string) => {
    const rank = (s: ScenarioRow) => { const p = prog.find(x => x.scenario_id === s.id); return !p ? 1 : isDue(p) ? 0 : 2; };
    return scenarios.filter(s => s.cert_code === code).sort((a, b) => rank(a) - rank(b));
  }, [scenarios, prog]);
  const daily = useCallback((code: string) => {
    const list = scenarios.filter(s => s.cert_code === code).sort((a, b) => a.slug.localeCompare(b.slug));
    return list.length ? list[Math.floor(Date.now() / 864e5) % list.length] : null;
  }, [scenarios]);
  return { ready, scenarios, stats, weakTags, statusOf, refresher, queueFor, daily };
}
