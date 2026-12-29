import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { decodeAvatar, encodeAvatar, FRAMES } from "../packages/shared/avatar";
import { buildCampaign, newTrack } from "../packages/shared/campaign";
import { shareStats, streakFact } from "../packages/shared/shareStats";
import { streakOf } from "../packages/shared/streak";
import { earnedXp, FRAME_AT, handleProblem, PHRASES, questTitle, suggestHandle } from "../packages/shared/social";
import { outline } from "./lib";

const sql = readFileSync("supabase/migrations/0008_social.sql", "utf8");
test("the app and the database agree on phrases, frames and handles", () => {
  expect(sql.match(/phrase in \(([^)]+)\)/)![1].replaceAll("'", "").split(",")).toEqual(Object.keys(PHRASES));
  for (const [f, n] of Object.entries(FRAME_AT)) expect(sql).toContain(`when '${f}' then ${n}`); expect(Object.keys(FRAME_AT)).toEqual(FRAMES.slice(1));
  for (let i = 0; i < 200; i++) expect(handleProblem(suggestHandle())).toBeNull(); for (const bad of ["ab", "1abc", "a b c", "me@x.com", "x".repeat(21)]) expect(handleProblem(bad)).not.toBeNull();
});
test("the board returns only sanitized columns", () => { expect(sql.match(/function public\.leaderboard[\s\S]*?returns table\(([^)]+)\)/)![1].split(",").map(c => c.trim().split(" ")[0])).toEqual(["place", "display_name", "avatar_config", "track_id", "xp_or_mastery_score", "levels_cleared", "checkpoints_passed", "updated_at", "is_me"]); expect(sql.match(/leaderboard\([\s\S]*?limit 101/)![0]).not.toMatch(/email|profiles/); });
test("a frame is an optional last part of a character", () => { const v = "v3.owl.cyan.none.cap.crest"; expect(encodeAvatar(decodeAvatar(v)!)).toBe(v); expect(decodeAvatar("v3.owl.cyan.none.cap")).not.toHaveProperty("frame"); expect(decodeAvatar("v3.owl.cyan.none.cap.gold")).toBeNull(); });
test("quests read as a sentence", () => expect(questTitle({ track_id: "SEC+", metric: "answers", goal: 1200 })).toBe("CompTIA Security+ defenders: get 1,200 right answers this week"));
test("a progress image counts what was really done", () => {
  const k = buildCampaign(outline("CC")); const now = new Date(2026, 11, 24, 9).getTime(); const days = ["2026-12-20", "2026-12-22", "2026-12-23"];
  const last = k.domains[1]; const t = { ...newTrack(), cleared: last.from + 1, best: { 1: 60, 2: 80, [last.from]: 100, 59: 10 } }; const s = shareStats(k, t, streakOf(days, now));
  expect(s).toEqual({ cleared: last.from + 1, total: k.total, checkpoints: Math.floor((last.from + 1) / 5), days: 3, streak: 2, longest: 2, accuracy: 80, strongest: last.name }); expect(streakFact(s)).toEqual(["2", "day streak"]);
  const none = shareStats(k, newTrack(), streakOf([], now)); expect(none).toMatchObject({ cleared: 0, accuracy: null, strongest: null }); expect(streakFact(none)).toEqual(["0", "study days"]);
});
test("a result shows the XP the leaderboard gives for it", () => {
  const sql = readFileSync("supabase/migrations/0010_pass_marks_and_streaks.sql", "utf8"); expect(sql).toContain("least(40, sum(s.right_count))"); expect(sql).toContain("coalesce(d.answers,0)*10 + coalesce(d.days,0)*40 + coalesce(w.levels,0)*50 + coalesce(w.checks,0)*100");
  expect(earnedXp({ right: 7, before: 0, level: 3, first: true })).toBe(70 + 40 + 50); expect(earnedXp({ right: 12, before: 35, level: 5, first: true })).toBe(50 + 100); expect(earnedXp({ right: 8, before: 40, level: 3, first: false })).toBe(0);
});
