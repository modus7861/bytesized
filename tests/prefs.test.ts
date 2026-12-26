import { expect, test } from "vitest";
import { decodeAvatar, DEFAULT_AVATAR, encodeAvatar } from "../packages/shared/avatar";
import { milestone, practiceDays } from "../packages/shared/feats";
import { decodeMix, DEFAULT_MIX, encodeMix, isCert, pickPref, PREF_OK } from "../packages/shared/prefs";
const owl = "v3.owl.cobalt.glasses.headset"; const at = (n: number) => `2026-01-0${n}T00:00:00.000Z`; const on = (d: number) => ({ finished_at: new Date(2026, 0, d, 12).toISOString() });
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
  expect(practiceDays([on(1), on(1), on(9)])).toBe(2); expect(milestone([on(1), on(9)], on(20))).toBe(3);
  expect(milestone([on(1), on(9), on(20)], on(20))).toBeNull(); expect(milestone([on(1)], on(2))).toBeNull();
});
test("a sound mix survives a round trip, and every path can be paused at once", () => {
  expect(decodeMix(encodeMix(DEFAULT_MIX))).toEqual(DEFAULT_MIX); for (const bad of ["1.2.3", "1.2.3.11", "a.b.c.d", null]) expect(decodeMix(bad)).toBeNull(); expect(PREF_OK.path("none")).toBe(true); expect(isCert("none")).toBe(false);
});
