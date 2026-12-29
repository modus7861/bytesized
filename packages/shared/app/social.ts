import { useEffect, useSyncExternalStore } from "react";
import { platform } from "@bytesized/platform";
import { decodeAvatar, DEFAULT_AVATAR, encodeAvatar } from "../avatar";
import { CARD_SAID, CHEER_SAID, PIN_SAID, type Card, type Phrase, type Quest, type Row, type Squad } from "../social";
import type { Cert } from "../types";
import { useAuth } from "./auth";
import { getSquad, onSynced, onWipe, putSquad } from "./bytesizedDb";
import { envOk } from "./env";
import { avatarNow, lookKnown, useAvatar, useLookSaved } from "./prefs";
import { sb } from "./supabase";

/** Community data: the last copy seen shows at once, and a fresh one replaces it when there is a connection. Only what the server's functions return is ever held here. */
type Lists = Record<string, { rows: Row[]; at: number }>;
type State = { uid: string | null; squad: Squad | null; quests: Quest[] | null; lists: Lists; at: number; status: "idle" | "loading" | "offline" | "soon" | "error" };
const EMPTY: State = { uid: null, squad: null, quests: null, lists: {}, at: 0, status: "idle" };
let state = EMPTY; const subs = new Set<() => void>(); const put = (p: Partial<State>) => { state = { ...state, ...p }; subs.forEach(f => f()); };
const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const keep = () => { const { uid, squad, quests, lists, at } = state; void putSquad({ uid, squad, quests, lists, at }).catch(() => {}); };
onWipe(() => { const uid = state.uid; put({ ...EMPTY, uid }); });

/** The server has not had this update yet, or does not answer. Neither is the learner's to fix. */
const trouble = (e: { code?: string } | null): State["status"] => (!platform.online() ? "offline" : ["PGRST202", "PGRST205", "42883", "42P01"].includes(e?.code ?? "") ? "soon" : "error");
let turn = 0; // answers that arrive after the account changed are dropped
/** Shows the saved copy when it belongs to this learner, and starts empty when it does not. */
async function open(uid: string | null) {
  if (state.uid === uid && opened) return; opened = true; const mine = ++turn; put({ ...EMPTY, uid });
  const old = await getSquad().catch(() => null) as State | null; if (mine === turn && old && old.uid === uid && !state.at) put({ squad: old.squad, quests: old.quests, lists: old.lists ?? {}, at: old.at });
}
let opened = false; let busy: Promise<void> | null = null; let fresh = 0;
export function refreshSquad(force = false): Promise<void> {
  if (!envOk || (!force && Date.now() - fresh < 45_000 && state.status === "idle")) return Promise.resolve(); if (busy) return busy; if (!platform.online()) { put({ status: "offline" }); return Promise.resolve(); }
  const mine = turn; const uid = state.uid; put({ status: "loading" });
  busy = (async () => { try {
    const [q, s] = await Promise.all([sb.rpc("quest_status"), uid ? sb.rpc("my_squad") : Promise.resolve({ data: null, error: null })]); const err = q.error ?? s.error; if (mine !== turn) return;
    if (err) return put({ status: trouble(err) }); fresh = Date.now(); put({ quests: q.data as Quest[], squad: s.data as Squad | null, at: fresh, status: "idle" }); keep();
  } catch { put({ status: trouble(null) }); } })().finally(() => { busy = null; });
  return busy;
}
async function loadList(key: string, ask: () => PromiseLike<{ data: unknown; error: { code?: string } | null }>, force: boolean) {
  if (!envOk || !platform.online() || (!force && Date.now() - (state.lists[key]?.at ?? 0) < 45_000)) return; const mine = turn;
  try { const { data, error } = await ask(); if (mine !== turn) return; if (error) return put({ status: trouble(error) }); put({ lists: { ...state.lists, [key]: { rows: data as Row[], at: Date.now() } } }); keep(); } catch { put({ status: trouble(null) }); }
}
export const boardKey = (c: Cert, weekly: boolean) => `${c}|${weekly ? "week" : "all"}`; export const circleKey = (c: Cert) => `${c}|circle`;
export const loadBoard = (c: Cert, weekly: boolean, force = false) => loadList(boardKey(c, weekly), () => sb.rpc("leaderboard", { p_cert: c, p_weekly: weekly }), force);
export const loadCircle = (c: Cert, force = false) => loadList(circleKey(c), () => sb.rpc("my_circle", { p_cert: c }), force);

/** Runs one change and returns what to tell the learner. */
async function act(name: string, args: Record<string, unknown>, said: Record<string, string>): Promise<{ ok: boolean; text: string }> {
  if (!platform.online()) return { ok: false, text: "You are offline. Try again when you reconnect." };
  try { const { data, error } = await sb.rpc(name, args); if (error) return { ok: false, text: trouble(error) === "soon" ? "This opens after the next server update." : "That did not go through. Try again in a minute." }; const ok = data === "ok"; return { ok, text: said[data as string] ?? "" }; } catch { return { ok: false, text: "That did not go through. Check your connection." }; }
}
export async function saveCard(c: Pick<Card, "handle" | "show" | "cheers"> & { avatar: string }) {
  const r = await act("save_player_card", { p_handle: c.handle.trim(), p_avatar: c.avatar, p_show: c.show, p_cheers: c.cheers }, { ...CARD_SAID, ok: "Saved." }); if (r.ok) { put({ lists: {} }); await refreshSquad(true); } return r;
}
export async function sendCheer(handle: string, phrase: Phrase) { const r = await act("send_cheer", { p_handle: handle, p_phrase: phrase }, CHEER_SAID); if ((r.ok || r.text === CHEER_SAID.already) && state.squad) { put({ squad: { ...state.squad, sent: [...state.squad.sent, handle] } }); keep(); } return r; }
const drop = (suffix: string) => put({ lists: Object.fromEntries(Object.entries(state.lists).filter(([k]) => !k.endsWith(suffix))) });
export async function pin(key: string) { const r = await act("pin_friend", { p_key: key }, PIN_SAID); if (r.ok) { drop("|circle"); await refreshSquad(true); } return r; }
export async function unpin(handle: string) { const r = await act("unpin_friend", { p_handle: handle }, {}); if (r.text && !r.ok) return r; drop("|circle"); await refreshSquad(true); return { ok: true, text: `${handle} left your circle.` }; }
export async function newCode() { const r = await act("reset_invite_code", {}, {}); if (r.text) return r; await refreshSquad(true); return { ok: true, text: "New code ready. The old one no longer works, and anyone who used it lost the pin." }; }
export async function seeCheers() { const s = state.squad; if (!s?.cheers.some(c => !c.seen) || !platform.online()) return; try { await sb.rpc("see_cheers"); } catch { return; } if (state.squad) { put({ squad: { ...state.squad, cheers: state.squad.cheers.map(c => ({ ...c, seen: true })) } }); keep(); } }

let watching = false;
function begin() {
  if (watching) return; watching = true; onSynced(() => void refreshSquad(true)); // a finished session has just reached the server
  platform.onOnline(() => void refreshSquad(true)); platform.onOffline(() => put({ status: "offline" }));
}
let matched = ""; // the look already sent, so a frame the server left off is not sent again and again
/** Community data for the learner who is here. Keeps the card's character the same as the one they use. */
export function useSquad() {
  const { ready, user } = useAuth(); const look = useAvatar(); const known = useLookSaved(); const s = useSyncExternalStore(watch, () => state); const uid = user?.id ?? null;
  useEffect(() => { if (!ready) return; begin(); void open(uid).then(() => refreshSquad()); }, [ready, uid]);
  const card = s.squad?.card; useEffect(() => { const now = encodeAvatar(look); if (!card || !lookKnown() || s.status !== "idle" || card.avatar === now || matched === now || !platform.online()) return; matched = now; void saveCard({ ...card, avatar: now }); }, [card, look, s.status, known]);
  return s;
}
export const lookOf = (v: string | null) => decodeAvatar(v) ?? DEFAULT_AVATAR;
/** A row on a board. The learner's own row shows the character they use now, even while the board is a minute old. */
export const rowLook = (r: Pick<Row, "avatar_config" | "is_me">) => (r.is_me ? avatarNow() : lookOf(r.avatar_config));
