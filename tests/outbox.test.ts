import { expect, test } from "vitest";
import { backoffMs, classify, notReady, outboxKey } from "../packages/shared/outbox";
import { describeEnvProblem, isSecretKey } from "../packages/shared/keyCheck";
test("backoff doubles and is capped", () => {
  expect([1, 2, 3, 4].map(n => backoffMs(n, 0))).toEqual([2000, 4000, 8000, 16000]); expect(backoffMs(40, 1)).toBe(375_000);
});
test("the same record always gets the same queue key", () => {
  expect(outboxKey("user_misconceptions", { cert_code: "CC", misconception_tag: "x" }, "user_id,cert_code,misconception_tag")).toBe("user_misconceptions|CC|x");
});
test("failures are sorted into wait, skip and give up", () => {
  expect(classify({})).toBe("network"); expect(classify({ status: 503, code: "PGRST000" })).toBe("network"); expect(classify({ status: 401, code: "PGRST303" })).toBe("network");
  expect(classify({ status: 409, code: "23503" })).toBe("permanent"); expect(classify({ status: 403, code: "42501" })).toBe("item"); expect(classify({ status: 404, code: "PGRST205" })).toBe("item");
});
test("secret keys are recognised and never echoed", () => {
  const jwt = (role: string) => `h.${btoa(JSON.stringify({ role }))}.s`; const url = `https://${"a".repeat(20)}.supabase.co`;
  expect(isSecretKey("sb_" + "secret_abc")).toBe(true); expect(isSecretKey(jwt("service_role"))).toBe(true); expect(isSecretKey(jwt("anon"))).toBe(false); expect(isSecretKey("sb_publishable_abc")).toBe(false);
  expect(describeEnvProblem("", "")).toMatch(/URL is missing/); expect(describeEnvProblem(url, "")).toMatch(/KEY is missing/);
  const p = describeEnvProblem(url, "sb_" + "secret_hunter2hunter2"); expect(p).toMatch(/Rotate/); expect(p).not.toMatch(/hunter2/);
  expect(describeEnvProblem(url, "sb_publishable_abcdefghijk")).toBe("");
});
test("work for a table the server does not have yet waits quietly", () => {
  expect(notReady("user_tracks", { code: "PGRST205" })).toBe(true); expect(notReady("attempt_events", { code: "23514" })).toBe(true); expect(notReady("user_progress", { code: "23514" })).toBe(false); expect(notReady("user_tracks", { code: "42501" })).toBe(false);
});
