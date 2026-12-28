import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { movesCss, PARTIES, PARTY } from "../packages/shared/art/moves";
import { anyLook, decodeAvatar, DEFAULT_AVATAR, encodeAvatar, KINDS, PARTS, type Avatar } from "../packages/shared/avatar";
import { milestone } from "../packages/shared/feats";
import { decodeMix, DEFAULT_MIX, encodeMix, isCert, pickPref, PREF_OK } from "../packages/shared/prefs";
const owl = "v3.owl.cobalt.glasses.headset"; const at = (n: number) => `2026-01-0${n}T00:00:00.000Z`; const on = (d: number) => ({ finished_at: new Date(2026, 0, d, 12).toISOString() }); const day = (d: number) => `2026-01-${String(d).padStart(2, "0")}`;
test("an avatar survives a round trip and unknown parts are refused", () => {
  expect(encodeAvatar(decodeAvatar(owl)!)).toBe(owl); expect(decodeAvatar(encodeAvatar(DEFAULT_AVATAR))).toEqual(DEFAULT_AVATAR);
  for (const bad of [null, 7, "", "owl", "v2.civet.calm.glasses.headset.mangga", "v3.owl.cobalt.glasses.<svg>", `${owl}.x`]) expect(decodeAvatar(bad)).toBeNull();
});
test("a guest's choices move into a new account", () => expect(pickPref("avatar", { value: owl, at: at(1), owner: null }, null, "a")).toEqual({ use: { value: owl, at: at(1), owner: "a" }, upload: true }));
test("the newest copy wins", () => {
  expect(pickPref("path", { value: "CC", at: at(1), owner: "a" }, { value: "PT+", at: at(2) }, "a")).toMatchObject({ use: { value: "PT+" }, upload: false });
  expect(pickPref("sound", { value: "off", at: at(3), owner: "a" }, { value: "on", at: at(2) }, "a")).toMatchObject({ use: { value: "off" }, upload: true });
});
test("another account's choices and unknown values never carry over", () => {
  expect(pickPref("path", { value: "CC", at: at(3), owner: "b" }, null, "a")).toEqual({ use: null, upload: false });
  expect(pickPref("path", null, { value: "https://evil.example", at: at(3) }, "a").use).toBeNull();
});
test("milestones count days practiced, and a gap costs nothing", () => {
  expect(milestone([day(1), day(9)], on(20))).toBe(3); expect(milestone([day(1), day(9), day(20)], on(20))).toBeNull(); expect(milestone([day(1)], on(2))).toBeNull();
});
test("a sound mix survives a round trip, and every path can be paused at once", () => {
  expect(decodeMix(encodeMix(DEFAULT_MIX))).toEqual(DEFAULT_MIX); for (const bad of ["1.2.3", "1.2.3.11", "a.b.c.d", null]) expect(decodeMix(bad)).toBeNull(); expect(PREF_OK.path("none")).toBe(true); expect(isCert("none")).toBe(false);
});

test("everything a character can wear fits the database's own rule and comes back the same", () => {
  const rule = new RegExp(readFileSync("supabase/migrations/0008_social.sql", "utf8").match(/avatar ~ '([^']+)'/)![1]); const base: Avatar = { kind: "whale", tint: "coral", eyewear: "monocle", gear: "none" };
  for (const k of Object.keys(PARTS) as (keyof Avatar)[]) for (const v of PARTS[k]) { const a = { ...base, [k]: v } as Avatar; const text = encodeAvatar(a); expect(text).toMatch(rule); expect(encodeAvatar(decodeAvatar(text)!)).toBe(text); expect(decodeAvatar(text)![k] ?? "none").toBe(v); }
  for (let i = 0; i < 200; i++) { const a = anyLook({ ...base, frame: "crest" }); expect(encodeAvatar(a)).toMatch(rule); expect(encodeAvatar(decodeAvatar(encodeAvatar(a))!)).toBe(encodeAvatar(a)); expect(decodeAvatar(encodeAvatar(a))!.frame).toBe("crest"); }
});
test("characters saved before the new slots keep what they wear, and look the same to an older app", () => {
  for (const old of ["v3.owl.cobalt.glasses.headset", "v3.bot.cyan.none.badge", "v3.bot.cyan.visor.cap.ring"]) expect(encodeAvatar(decodeAvatar(old)!)).toBe(old); expect(decodeAvatar("v3.bot.cyan.none.badge")).toMatchObject({ gear: "none", neck: "badge" });
  for (const bad of ["v3.bot.cyan.none.zzzzz", "v3.bot.cyan.none.zaaa", "v3.bot.cyan.none.zaaaa.ring.x"]) expect(decodeAvatar(bad)).toBeNull();
});
test("every character has its own reaction and two dances of its own, and both apps share the steps", () => {
  const seen = new Set<string>(); for (const k of KINDS) for (const p of PARTIES) { const m = PARTY[k][p]; expect(m.who ?? m.head, `${k} ${p}`).toBeTruthy(); seen.add(JSON.stringify(m)); for (const t of Object.values(m)) { expect(t.f[0].at).toBe(0); expect(t.f[t.f.length - 1].at).toBe(1); expect(t.f.every((x, i) => !i || x.at > t.f[i - 1].at)).toBe(true); } }
  expect(seen.size).toBe(KINDS.length * PARTIES.length); expect(readFileSync("src/moves.css", "utf8"), "run: npm run moves").toBe(movesCss());
});
