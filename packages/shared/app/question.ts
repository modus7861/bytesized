import { useEffect, useMemo, useRef, useState } from "react";
import { platform } from "@bytesized/platform";
import type { Mood } from "../art/character";
import type { Cue } from "../art/cues";
import { idOf, keyOf, recallAfter, touch } from "../campaign";
import { entryResults } from "../compose";
import type { Cur, Lock, Result } from "../draft";
import { milestone } from "../feats";
import { topicOf, whyOthers } from "../feedback";
import { cleanAnswer, isCorrect, isReady, type Answer } from "../grade";
import { newProgress, returnsIn, review, stageOf, updateMisconception, WEAK, weight } from "../srs";
import type { AttemptEvent, ScenarioRow } from "../types";
import { clearCheckpoint, getCheckpoint, getDays, getEvents, getMisc, getProgressFor, saveCheckpoint, saveEvent, saveMisc, saveProgress } from "./bytesizedDb";
import { onLeave } from "./drafts";
import { buzzOn } from "./prefs";
import { change as changeTrack, markToday, useStudy } from "./study";

export const SURE = [["Guessing", 1, "g"], ["Fairly sure", 3, "f"], ["Certain", 5, "c"]] as const;
const CHEER = ["Clean read.", "That's the one.", "Sharp.", "Exactly right.", "Nice and calm."]; const SOFT = ["Good one to miss now, not on exam day.", "Close. Here is the difference.", "Everyone trips here once."];

/** Counts only the time a question is on screen, on top of what was spent before the learner left. */
function useClock(from: number) {
  const c = useRef({ had: from, since: Date.now() as number | null });
  useEffect(() => { const stop = platform.onLeave(() => { const x = c.current; if (x.since) x.had += Date.now() - x.since; x.since = null; }); const go = platform.onVisible(() => { c.current.since ??= Date.now(); }); return () => { stop(); go(); }; }, []);
  return useRef(() => c.current.had + (c.current.since ? Date.now() - c.current.since : 0)).current;
}

export type Asking = { s: ScenarioRow; seed: string; mode: string; streak: number; cur: Cur | null; /** Hears about every change. `soon` marks the moments worth sending at once. */ onCur: (c: Cur, soon?: boolean) => void; onNext: (r: Result) => void; play: (cue: Cue, step?: number) => void };
/** One question: the answer, locking it in, and what that means for recall, review dates and weak spots. Graded on the device, so it never needs a connection. */
export function useQuestion({ s, seed, mode, streak, cur, onCur, onNext, play }: Asking) {
  const { terms, label, lib } = useStudy(s.cert_code); const written = !s.id.startsWith("gen-"); const tag = s.payload.misconception_tag;
  const [answer, setAnswer] = useState<Answer | null>(cur ? cleanAnswer(s, cur.answer) : written ? null : []); const [lock, setLock] = useState<Lock | null>(cur?.lock ?? null); const ok = lock ? lock.ok : null; const missed = lock?.missed ?? [];
  const [saveErr, setSaveErr] = useState(""); const spent = useClock(cur?.spent ?? 0); const taps = useRef(cur?.taps ?? 0); const hint = useRef(!!cur?.hint); const [line] = useState(() => Math.floor(Math.random() * 15));
  const now = useRef({ answer, lock }); now.current = { answer, lock }; const tell = useRef(onCur); tell.current = onCur;
  /** Hands the whole state of this question to the session, which writes it down at once. */
  const keep = (p: Partial<Cur> = {}, soon = false) => tell.current({ answer: now.current.answer ?? [], taps: taps.current, spent: spent(), hint: hint.current || undefined, lock: now.current.lock ?? undefined, ...p }, soon);
  useEffect(() => { if (cur || !written) return; let on = true; getCheckpoint(s.id).then(c => c?.state, () => []).then(v => { if (on) setAnswer(cleanAnswer(s, v)); }); return () => { on = false; }; }, [s, written]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => { if (taps.current || now.current.lock) keep(); }; const off = onLeave(f); return () => { off(); f(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [settled, setSettled] = useState(false); useEffect(() => { const t = setTimeout(() => setSettled(true), 900); return () => clearTimeout(t); }, []); // the guide looks up, then gets to work

  const change = (a: Answer) => { if (s.kind !== "fill" || !taps.current) play("tap"); taps.current++; setAnswer(a); keep({ answer: a }); if (written) saveCheckpoint(s.id, a).catch(() => {}); };
  const ready = !!answer && isReady(s, answer);
  const lockIn = (confidence: number) => {
    if (lock || !answer || !ready) return;
    const good = isCorrect(s, answer); const end = Date.now(); const took = Math.round(spent()); if (buzzOn()) platform.buzz(good ? "right" : "wrong"); play("lock"); if (!good) play("miss");
    const e: AttemptEvent = { id: platform.uuid(), cert_code: s.cert_code, slug: s.slug, kind: s.kind, misconception_tag: tag, mode, correct: good, confidence,
      duration_ms: took, interactions: taps.current, was_offline: !platform.online(), started_at: new Date(end - took).toISOString(), finished_at: new Date(end).toISOString(), app_version: platform.version };
    const l: Lock = { ok: good, missed: [...new Set(said(answer, good).filter(([, r]) => !r).map(([k]) => idOf(k)))], event: e, applied: false }; setLock(l); keep({ lock: l }, true); applying.current = apply(l, answer, true);
  };
  const said = (a: Answer, good: boolean) => { const x = entryResults(s, a); if (written && terms.has(tag)) x.push([keyOf(tag, "situation"), good]); return x; }; // a written question is a situation too, so it moves the term it trains
  /** Saves what a locked answer means for recall, review dates and weak spots. If the app closed in between, this runs once more on return. */
  const apply = async (l: Lock, a: Answer, sound: boolean) => {
    const { ok: good, event: e } = l; const end = Date.parse(e.finished_at); let cue: "correct" | "mastered" | "milestone" = "correct"; let done = l;
    try {
      const events = await getEvents();
      if (!events.some(x => x.id === e.id)) {
        changeTrack(s.cert_code, t => { const recall = { ...t.recall }; for (const [id, r] of said(a, good)) recall[id] = recallAfter(recall[id], r, end); return { ...touch(t, end), recall }; });
        const reached = milestone(await getDays(), e); let recovered = false; let returns: string | undefined;
        if (written) {
          await clearCheckpoint(s.id); const p = review((await getProgressFor(s.id)) ?? newProgress(s.id), good, e.confidence); await saveProgress(p); returns = returnsIn(p);
          const was = (await getMisc()).find(x => x.cert_code === s.cert_code && x.misconception_tag === tag); const m = updateMisconception(was, s.cert_code, tag, good, e.confidence); if (m) await saveMisc(m);
          recovered = good && !!was && !!m && weight(was) >= WEAK && weight(m) < WEAK; if (recovered || stageOf(p) === "mastered") cue = "mastered";
        }
        if (reached) cue = "milestone"; await saveEvent(e); markToday(end); done = { ...l, recovered, milestone: reached, returns };
      }
      done = { ...done, applied: true }; if (now.current.lock?.event.id === e.id) { const x = { ...done, event: now.current.lock.event }; now.current.lock = x; setLock(x); if (alive.current) keep({ lock: x }, true); }
    } catch { setSaveErr("This device is blocking storage, so this result was not saved."); }
    if (good && sound) play(cue, streak);
  };
  const applying = useRef<Promise<void>>(Promise.resolve()); const gone = useRef(false); const forward = () => { if (gone.current) return; gone.current = true; void applying.current.then(() => onNext({ ok: !!ok, missed })); }; // a moment at most, so no result is left behind
  const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (cur?.lock && !cur.lock.applied) applying.current = apply(cur.lock, cleanAnswer(s, cur.answer), false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const rate = (p: Partial<AttemptEvent>) => { if (!lock) return; const e = { ...lock.event, ...p }; const l = { ...lock, event: e }; now.current.lock = l; setLock(l); keep({ lock: l }); saveEvent(e).catch(() => {}); };
  const memory = useMemo(() => ({ seed: `${seed}${s.slug}`, hint: hint.current, onHint: () => { hint.current = true; keep(); } }), [seed, s.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const locked = ok !== null; const mood: Mood = !locked ? (!settled ? "curious" : s.kind === "truth" ? "skeptical" : "focused") : lock?.milestone || lock?.recovered ? "proud" : ok ? "hyped" : "encouraging";
  const after = lock?.milestone ? `${lock?.milestone} days of practice. That is a habit.` : lock?.recovered ? `Weak spot cleared: ${label(tag)}.` : ok ? (streak >= 2 ? `${streak + 1} in a row. ` : "") + CHEER[line % CHEER.length] : SOFT[line % SOFT.length];
  const topic = topicOf(lib, s); const again = missed.flatMap(id => terms.get(id)?.term ?? []); const others = locked && answer ? whyOthers(lib, s, answer) : []; const inPlace = (s.kind === "log" || s.kind === "policy" || s.kind === "map") && !!s.payload.why; const shown = (s.payload.entries ?? [tag]).flatMap(id => terms.get(id) ?? []);
  return { answer, lock, ok, locked, ready, missed, event: lock?.event ?? null, saveErr, memory, mood, after, topic, again, others, inPlace, shown, change, lockIn, forward, rate };
}
