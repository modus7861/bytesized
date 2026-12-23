import pack from "../../content/seed-scenarios.json";
import type { ScenarioRow } from "../../shared/types";

// Bundled so practice works before the first sync, offline, or with no backend.
// Nobody has signed off on these yet, so reviewed_by stays null and the UI labels them as unreviewed samples.
export const SEED_SCENARIOS = pack.map(s => ({ ...s, id: `seed-${s.slug}`, status: "published", reviewed_by: null })) as ScenarioRow[];
