import { useCallback, useEffect, useRef, useState } from "react";
import { platform } from "@bytesized/platform";
import { readPolicy, STATUSES, type Policy, type Status } from "../lease";
import type { Cert } from "../types";
import { sb } from "./supabase";

/** What the Admin Console asks and does. Every call is checked by the server, so nothing here decides who is an admin. */
export type Gate = { role: boolean; open: boolean; second_step: boolean };
export type Row = { user_id: string; email: string; name: string; joined: string; cert: Cert | null; status: Status; held_by: "all" | "cohort" | "build" | null; cohort: string | null; is_admin: boolean; last_seen: string | null; packs: number; pending: number; failed: number; platform: string; build: string; flags: string[]; lease_expires_at: string | null; total: number };
export type Line = { id: number; created_at: string; action: string; previous_state: string | null; new_state: string | null; reason: string; detail: { policy?: Policy; lease_minutes?: number; clean_only?: boolean; cohort?: string; kind?: string; value?: string }; admin: string | null; target?: string | null };
export type Device = { device_id: string; platform: string; build: string; model: string; os: string; packs: number; pending: number; failed: number; last_sync: string | null; flags: string[]; first_seen: string; last_seen: string };
export type Detail = { user_id: string; email: string; name: string; joined: string; cert: Cert | null; is_admin: boolean;
  control: { status: Status; policy: Policy; lease_minutes: number; lease_expires_at: string | null; clean_only: boolean; cohort: string | null; version: number; updated_at: string } | null;
  tracks: { cert: Cert; cleared: number; updated_at: string }[]; days: string[]; sessions: { id: string; cert_code: Cert; mode: string; level: number | null; right_count: number; total: number; passed: boolean; finished_at: string }[]; devices: Device[]; log: Line[] };
export type Pause = { kind: "all" | "cohort" | "build"; value: string; since: string };
export type Overview = { counts: Partial<Record<Status, number>> | null; pauses: Pause[]; log: Line[] };

const OFF = "The console needs a connection."; const WRONG = "That did not go through. Check your connection and try again.";
const SAID: Record<string, string> = { ok: "Saved.", reason: "Write a short reason first. It goes into the audit log.", invalid: "One of these settings is not valid.", missing: "This account no longer exists.", protected: "A super admin account cannot be held." };
const why = (e: { code?: string }) => (e.code === "42501" ? "Your admin session has ended. Verify again." : ["PGRST202", "42883"].includes(e.code ?? "") ? "The access control update is not on the server yet." : WRONG);
async function call<T>(name: string, args?: Record<string, unknown>): Promise<{ data: T | null; error: string; shut: boolean }> {
  if (!platform.online()) return { data: null, error: OFF, shut: false };
  try { const { data, error } = await sb.rpc(name, args); return { data: error ? null : data as T, error: error ? why(error) : "", shut: error?.code === "42501" }; } catch { return { data: null, error: WRONG, shut: false }; }
}
/** Loads something and keeps the last good copy while it loads again. */
function useAsk<T>(name: string, args: Record<string, unknown> | undefined, on: boolean) {
  const key = JSON.stringify(args ?? null); const [s, set] = useState<{ key: string; data: T | null; error: string; busy: boolean; shut: boolean }>({ key: "", data: null, error: "", busy: true, shut: false }); const [n, setN] = useState(0);
  useEffect(() => { if (!on) return; let live = true; set(x => ({ ...x, busy: true })); void call<T>(name, args).then(r => { if (live) set(x => ({ key, data: r.data ?? (x.key === key ? x.data : null), error: r.error, busy: false, shut: r.shut })); }); return () => { live = false; }; }, [name, key, n, on]); // eslint-disable-line react-hooks/exhaustive-deps -- key stands for args
  return { ...s, reload: useCallback(() => setN(x => x + 1), []) };
}
/** Asks again when the role is given or taken while the page is open. */
export function useGate(user: string | null, admin: boolean) { const g = useAsk<Gate>("admin_status", undefined, !!user); const { reload } = g; const was = useRef(admin); useEffect(() => { if (was.current !== admin) { was.current = admin; reload(); } }, [admin, reload]); return g; }
export const useOverview = (on: boolean) => useAsk<Overview>("admin_overview", undefined, on);
export type Find = { search: string; status: Status | null; cert: Cert | null };
export const PAGE = 25;
export const useAccounts = (f: Find, shown: number, on: boolean) => useAsk<Row[]>("admin_accounts", { p_search: f.search.trim(), p_status: f.status, p_cert: f.cert, p_limit: Math.min(100, shown), p_offset: 0 }, on);
export const useAccount = (id: string, on: boolean) => useAsk<Detail | null>("admin_account", { p_user: id }, on);

export type Change = { status: Status; policy: Policy; reason: string; lease: number; strict: boolean; cohort: string };
export const changeOf = (d: Detail): Change => ({ status: d.control?.status ?? "active", policy: readPolicy(d.control?.policy), reason: "", lease: d.control?.lease_minutes ?? 4320, strict: d.control?.clean_only ?? false, cohort: d.control?.cohort ?? "" });
/** What is wrong with a change before it is sent, or nothing. */
export function problem(c: Change): string {
  if (!STATUSES.includes(c.status)) return SAID.invalid; if (c.status === "partial" && !Object.keys(c.policy).length) return "Choose at least one limit for partial access."; if (c.policy.tracks && !c.policy.tracks.length) return "Choose at least one exam, or allow all of them.";
  if (c.cohort && !/^[a-z0-9][a-z0-9-]{0,29}$/.test(c.cohort)) return "A test group is lowercase letters, numbers and dashes."; const n = c.reason.trim().length; return n < 3 || n > 300 ? SAID.reason : "";
}
async function act(name: string, args: Record<string, unknown>) { const { data, error } = await call<string>(name, args); return { ok: data === "ok", text: error || SAID[data ?? ""] || WRONG }; }
export const setAccess = (id: string, c: Change) => act("admin_set_access", { p_user: id, p_status: c.status, p_reason: c.reason, p_policy: c.status === "partial" ? c.policy : {}, p_lease_minutes: c.lease, p_strict: c.strict, p_cohort: c.cohort });
export const setPause = (kind: Pause["kind"], value: string, on: boolean, reason: string) => act("admin_set_pause", { p_kind: kind, p_value: value, p_on: on, p_reason: reason });

// ---------- the second step of sign-in ----------
const bad = (m: string) => (/invalid|code/i.test(m) ? "That code is not right. Codes change every 30 seconds." : WRONG);
export async function verifyCode(code: string, factor?: string): Promise<string> {
  if (!/^\d{6}$/.test(code)) return "Enter the six digits from your authenticator app."; if (!platform.online()) return OFF;
  try { let id = factor; if (!id) { const { data, error } = await sb.auth.mfa.listFactors(); if (error) return WRONG; id = data.totp[0]?.id; } if (!id) return WRONG; const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: id, code }); return error ? bad(error.message) : ""; } catch { return WRONG; }
}
/** Starts setting up an authenticator app. One that was started and never finished is cleared first. */
export async function enroll(): Promise<{ id: string; secret: string; uri: string } | null> {
  if (!platform.online()) return null;
  try { const { data: now } = await sb.auth.mfa.listFactors(); for (const f of now?.all ?? []) if (f.status === "unverified") await sb.auth.mfa.unenroll({ factorId: f.id }); const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "ByteSized console", issuer: "ByteSized" }); return error || data.type !== "totp" ? null : { id: data.id, secret: data.totp.secret, uri: data.totp.uri }; } catch { return null; }
}
export const lineText = (l: Line): string => {
  if (l.action === "role") return l.new_state ? "Became super admin" : "No longer super admin"; if (l.action === "release") return `${l.new_state === "paused" ? "Paused" : "Resumed"} ${l.detail.kind === "all" ? "everyone" : l.detail.kind === "cohort" ? `test group ${l.detail.value}` : `version ${l.detail.value}`}`;
  return l.previous_state === l.new_state ? `Settings changed, still ${l.new_state}` : `${l.previous_state} to ${l.new_state}`;
};
