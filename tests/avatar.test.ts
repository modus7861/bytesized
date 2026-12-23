import { expect, test } from "vitest";
import { decodeAvatar, DEFAULT_AVATAR, encodeAvatar, pickAvatar } from "../shared/avatar";
const fox = "fox.calm.round.headset.pollen"; const at = (n: number) => `2026-01-0${n}T00:00:00.000Z`;
test("an avatar survives a round trip and unknown parts are refused", () => {
  expect(encodeAvatar(decodeAvatar(fox)!)).toBe(fox); expect(decodeAvatar(encodeAvatar(DEFAULT_AVATAR))).toEqual(DEFAULT_AVATAR);
  for (const bad of [null, 7, "", "fox", "fox.calm.round.headset.<svg>", `${fox}.x`, "calm.fox.round.headset.pollen"]) expect(decodeAvatar(bad)).toBeNull();
});
test("a guest's avatar moves into a new account", () => {
  expect(pickAvatar({ value: fox, at: at(1), owner: null }, null, "a")).toEqual({ use: { value: fox, at: at(1), owner: "a" }, upload: true });
});
test("the newest copy wins", () => {
  const old = encodeAvatar(DEFAULT_AVATAR);
  expect(pickAvatar({ value: old, at: at(1), owner: "a" }, { value: fox, at: at(2) }, "a")).toMatchObject({ use: { value: fox }, upload: false });
  expect(pickAvatar({ value: fox, at: at(3), owner: "a" }, { value: old, at: at(2) }, "a")).toMatchObject({ use: { value: fox }, upload: true });
  expect(pickAvatar({ value: fox, at: at(2), owner: "a" }, { value: fox, at: at(2) }, "a").upload).toBe(false);
});
test("another account's avatar never carries over", () => {
  expect(pickAvatar({ value: fox, at: at(3), owner: "b" }, null, "a")).toEqual({ use: null, upload: false });
});
