import { useEffect, useRef, useState } from "react";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { saveCard, useSquad } from "@bytesized/shared/app/social";
import { encodeAvatar } from "@bytesized/shared/avatar";
import { handleProblem, suggestHandle } from "@bytesized/shared/social";
import { Btn, Field, H2, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import { Toggle } from "./Controls";
import { Notice } from "./Status";

export type Said = { ok: boolean; text: string };
/** The public side of an account. Used on the Squad and Account pages. */
export default function CardForm({ tell }: { tell: (r: Said) => void }) {
  const s = useSquad(); const look = useAvatar(); const card = s.squad?.card ?? null; const [handle, setHandle] = useState(() => card?.handle ?? suggestHandle()); const [show, setShow] = useState(card?.show ?? false); const [cheers, setCheers] = useState(card?.cheers ?? true); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const seen = useRef(card);
  useEffect(() => { if (card && seen.current !== card) { seen.current = card; setHandle(card.handle); setShow(card.show); setCheers(card.cheers); } }, [card]);
  const save = async () => { const bad = handleProblem(handle); setErr(bad ?? ""); if (bad) return; setBusy(true); const r = await saveCard({ handle, show, cheers, avatar: encodeAvatar(look) }); setBusy(false); if (r.ok) tell({ ok: true, text: show ? `Saved. You appear on boards as ${handle.trim()}.` : "Saved. You are off the boards." }); else setErr(r.text); };
  return <V c="card gap-4 p-5"><V><H2>{card ? "How others see you" : "Join the board"}</H2><T c="text-sm text-muted">Others see your handle, character and scores. Never your name or email.</T></V>{card?.hidden && <Notice tone="due">A moderator has hidden this card. Choose a different handle and ask for a review.</Notice>}
    <V c="gap-1"><T c="text-sm font-bold">Handle</T><V c="flex-row gap-2"><V c="flex-1"><Field accessibilityLabel="Handle" bad={!!err} value={handle} maxLength={20} autoComplete="off" autoCapitalize="none" autoCorrect={false} spellCheck={false} onChangeText={t => { setHandle(t); setErr(""); }} /></V><Btn c="btn-small min-h-12" onPress={() => { setHandle(suggestHandle()); setErr(""); play("tap"); }}>Suggest</Btn></V><T accessibilityRole={err ? "alert" : undefined} c={`text-sm ${err ? "text-miss" : "text-muted"}`}>{err || "Leave your real name out of it."}</T></V>
    <Toggle on={show} set={setShow} title="Show me on leaderboards" text="Off until you turn it on. You can leave at any time." /><Toggle on={cheers} set={setCheers} title="Receive study cheers" text="Preset phrases only, one a day from each person." /><Btn disabled={busy} c="btn-primary w-full" onPress={() => void save()}>{busy ? "Saving" : card ? "Save" : "Save handle"}</Btn></V>;
}
