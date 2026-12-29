import { expect, test } from "vitest";
import { cleanAnswer, isCorrect, modelAnswer } from "../packages/shared/grade";
import { newProgress, returnsIn, review, stageOf } from "../packages/shared/srs";
import type { ScenarioRow } from "../packages/shared/types";
import seeds from "../content/seed-scenarios.json";
const all = seeds.map(s => ({ ...s, id: s.slug, status: "published" })) as ScenarioRow[];
test("every bundled scenario accepts its own model answer and rejects an empty one", () => { for (const s of all) { expect(isCorrect(s, modelAnswer(s)), s.slug).toBe(true); expect(isCorrect(s, []), s.slug).toBe(false); } });
test("command options are accepted in either valid order, and not in a wrong one", () => {
  const s = all.find(x => x.slug === "cysa-capture-host")!; expect(isCorrect(s, [0, 2, 3, 1, 4, 5])).toBe(true); expect(isCorrect(s, [0, 1, 2, 3, 5, 4])).toBe(false);
});
test("stale checkpoints are dropped", () => { expect(cleanAnswer(all[0], [99])).toEqual([]); expect(cleanAnswer(all[0], "x")).toEqual([]); expect(cleanAnswer(all[0], [0, 1])).toEqual([0, 1]); });
test("an incident moves from new to mastered as the gaps grow", () => {
  const T = Date.UTC(2026, 0, 1); let p = newProgress("a", T); expect(stageOf(undefined)).toBe("new");
  p = review(p, false, 3, T); expect(stageOf(p, T)).toBe("missed"); expect(returnsIn(p, T)).toBe("in 6 hours");
  p = review(p, true, 3, T); expect(stageOf(p, T)).toBe("learning"); expect(returnsIn(p, T)).toBe("tomorrow");
  p = review(p, true, 3, T); expect(returnsIn(p, T)).toBe("in 3 days"); p = review(p, true, 5, T); expect(stageOf(p, T)).toBe("learning"); p = review(p, true, 5, T); expect(stageOf(p, T)).toBe("mastered"); expect(stageOf(p, T + 99 * 864e5)).toBe("due");
});
