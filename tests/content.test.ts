import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { Scenario } from "../shared/schema";
import seeds from "../content/seed-scenarios.json";
import { buildSql } from "../scripts/build-sql.mjs";
test.each(seeds.map(s => [s.slug, s] as const))("%s is a valid scenario with sources", (_slug, s) => {
  const r = Scenario.safeParse(s); expect(r.error?.issues ?? []).toEqual([]); expect(s.payload.refs.length).toBeGreaterThan(0);
});
test("every track has five incidents and slugs are unique", () => {
  for (const c of ["CC", "SEC+", "CYSA+", "PT+"]) expect(seeds.filter(s => s.cert_code === c)).toHaveLength(5);
  expect(new Set(seeds.map(s => s.slug)).size).toBe(seeds.length);
});
test("generated SQL is up to date (npm run db:bundle)", () => {
  const { seed, all } = buildSql(); expect(readFileSync("supabase/migrations/0006_seed_pack.sql", "utf8")).toBe(seed); expect(readFileSync("supabase/all-in-one.sql", "utf8")).toBe(all);
});
