import { useEffect, useRef, useState } from "react";
import { platform } from "@bytesized/platform";
import { dueKeys, finishLevel, finishRetention, health, isOpen, LEG, newTrack, passed, strength, type Track } from "../campaign";
import type { Cue } from "../art/cues";
import { checkpointQuestions, levelQuestions, recallQuestions, retentionQuestions, SIZE } from "../compose";
import { newRun, runKey, whereAt, type Cur, type Mode, type Result, type RunDraft } from "../draft";
import { isDue } from "../srs";
import type { Act, Mood } from "../art/character";
import type { Cert, ScenarioRow } from "../types";
import { saveSession } from "./bytesizedDb";
import { endRun, getRun, saveRun } from "./drafts";
import { change, nextIncident, trackOf, type useStudy } from "./study";

/** One sitting, from dealing the questions to the result. Both apps show the same session through their own screens. */
export type End = { before: Track; after: Track; pass: boolean };
export const RUN_NAME: Record<Mode, string> = { level: "level", checkpoint: "Checkpoint", retention: "Retention Exam", refresher: "refresher", recall: "card quiz", incident: "incident" };
/** Before 5.5 one session was kept in local storage without its questions. Its answers so far move over once. */
function oldRun(cert: Cert, mode: Mode, n: number): { seed: string; results: Result[] } | null {
  try { const r = JSON.parse(platform.store.getItem("bs:run") ?? "null"); if (r?.key !== `${cert}|${mode}|${n || ""}|${SIZE.level}`) return null; platform.store.removeItem("bs:run"); return Date.now() - r.at < 864e5 && Array.isArray(r.results) ? r : null; } catch { return null; }
}
type Study = ReturnType<typeof useStudy>;
/** About two minutes: written incidents that are due, then terms that are due or shaky, then terms from cleared levels. */
export function refresher(st: Study, cert: Cert, t: Track, seed: string): ScenarioRow[] {
  const due = st.lib.questions.filter(q => { const p = st.progress.get(q.id); return !!p && isDue(p); }).slice(0, 2); const ids = [...new Set([...dueKeys(t), ...Object.keys(t.recall).filter(id => strength(t.recall[id]) === "shaky")])];
  return [...recallQuestions(st.lib, cert, ids, seed, SIZE.refresher - due.length), ...due];
}
export function canEnter(cert: Cert, d: RunDraft) { const t = trackOf(cert); const owed = health(t).state === "exam"; return d.mode === "retention" ? owed : d.mode === "level" || d.mode === "checkpoint" ? isOpen(t, d.n) && !(owed && d.n > t.cleared) : true; }
/** The link back into an unfinished activity, and what to call it. */
export const resumeLink = (d: RunDraft) => `/play?mode=${d.mode === "checkpoint" ? "level" : d.mode}${d.mode === "level" || d.mode === "checkpoint" ? `&n=${d.n}` : ""}&resume=1`;
export const resumeText = (d: RunDraft) => `${d.mode === "level" ? `Level ${d.n}` : d.mode === "checkpoint" ? `Checkpoint at level ${d.n}` : RUN_NAME[d.mode][0].toUpperCase() + RUN_NAME[d.mode].slice(1)}, question ${whereAt(d)} of ${d.questions.length}`;

export type Asked = { mode: string | null; n: number; ids: string; resume: boolean };
/** Which activity a link asks for. */
export const modeOf = (a: Pick<Asked, "mode" | "n">): Mode => a.mode === "level" ? (a.n % LEG ? "level" : "checkpoint") : a.mode === "retention" || a.mode === "recall" || a.mode === "incident" ? a.mode : "refresher";
/** `play` makes a sound and `top` brings the next question into view, each in the app's own way. */
export function useSession(cert: Cert, st: Study, asked: Asked, does: { play: (cue: Cue) => void; top: () => void }) {
  const { n, ids } = asked; const k = st.campaigns[cert]; const mode = modeOf(asked); const key = runKey(cert, mode, n);
  /** The session is kept in a ref, because an answer in progress changes it many times without anything here needing to redraw. */
  const run = useRef<RunDraft | null>(null); const [, draw] = useState(0); const [back, setBack] = useState(false); const [other, setOther] = useState<RunDraft | null>(null); const [end, setEnd] = useState<End | null>(null); const [over, setOver] = useState(false); const [away, setAway] = useState("");
  const deal = (seed = `${key}|${Date.now()}`, results: Result[] = []) => {
    const t = trackOf(cert);
    const list = mode === "level" ? levelQuestions(st.lib, k.levels[n - 1], seed) : mode === "checkpoint" ? checkpointQuestions(st.lib, k, n, seed) : mode === "retention" ? retentionQuestions(st.lib, k, t.cleared, seed)
      : mode === "incident" ? [nextIncident(st, cert)].filter(x => x !== null) : mode === "recall" ? recallQuestions(st.lib, cert, ids.split(",").filter(Boolean), seed, SIZE.recall) : refresher(st, cert, t, seed);
    run.current = { ...newRun({ cert, mode, n, seed, ids: ids || undefined, questions: list, id: platform.uuid() }), results: results.length < list.length ? results : [] }; setOther(null); setBack(false); draw(x => x + 1);
  };
  const pickUp = (d: RunDraft) => { run.current = d; setOther(null); setBack(true); draw(x => x + 1); if (d.results.length >= d.questions.length) finish(d); };
  useEffect(() => {
    if (!st.ready || run.current || other || away) return; const t = trackOf(cert); const owed = health(t).state === "exam";
    if ((mode === "level" || mode === "checkpoint") && (!k.levels[n - 1] || !isOpen(t, n) || (owed && n > t.cleared))) return setAway(owed ? "/play?mode=retention" : "/map"); if (mode === "retention" && !owed) { const d = getRun(key); if (d) endRun(d); return setAway("/home"); }
    const d = getRun(key); if (d && (d.ids ?? "") === ids) return pickUp(d); if (d) return asked.resume ? pickUp(d) : setOther(d);
    const old = oldRun(cert, mode, n); deal(old?.seed, old?.results); if (old?.results.length) saveRun(run.current!, true);
  }); // runs until the session is dealt, then does nothing

  const keep = (id: string, i: number, cur: Cur, soon?: boolean) => { const d = run.current; if (!d || d.id !== id || d.results.length !== i) return; saveRun(run.current = { ...d, cur }, soon); }; // a question that is already passed has nothing left to say
  const finish = (d: RunDraft) => {
    const all = d.results; const right = all.filter(x => x.ok).length; const of = d.questions.length; const before = trackOf(cert); setOver(true);
    if (mode === "level" || mode === "checkpoint") { const after = change(cert, t => finishLevel(t, n, right, of)); const pass = passed(mode, right, of); setEnd({ before, after, pass }); does.play(pass ? (right === of ? "perfect" : mode === "checkpoint" ? "checkpoint" : "mastered") : "page"); }
    else if (mode === "retention") { let kept = false; const after = change(cert, t => { const x = finishRetention(t, right, of); kept = x.kept; return x.track; }); setEnd({ before, after, pass: kept }); does.play(kept ? "checkpoint" : "decay"); }
    else does.play("mastered");
    void saveSession(d.id, { cert_code: cert, mode, level: mode === "level" || mode === "checkpoint" ? n : null, right_count: right, total: of }).catch(() => {}).then(() => endRun(d)); // the draft goes only once the result is stored
  };
  const next = (r: Result) => { const d = run.current!; does.top(); setBack(false); const x: RunDraft = { ...d, results: [...d.results, r], cur: null, spent: d.spent + (d.cur?.spent ?? 0) }; run.current = x; saveRun(x, true); if (x.results.length >= x.questions.length) finish(x); draw(v => v + 1); };
  const d = run.current; const results = d?.results ?? []; const i = results.length; let streak = 0; for (let j = i - 1; j >= 0 && results[j].ok; j--) streak++;
  return { mode, total: k.total, run: d, questions: d?.questions ?? null, results, i, streak, end, back, other, away, over: over || (!!d && !!d.questions.length && i >= d.questions.length), exit: mode === "recall" ? "/recall" : mode === "level" || mode === "checkpoint" ? "/map" : "/home", canRestart: mode !== "retention",
    keep, next, resume: () => other && pickUp(other), restart: () => { const old = other ?? run.current; if (old) endRun(old); deal(); } };
}

/** Everything the result screen says, and where it leads. */
export function summary(mode: Mode, n: number, results: Result[], end: End | null, total: number) {
  const right = results.filter(r => r.ok).length; const of = results.length; const good = end ? end.pass : right >= of / 2; const missed = [...new Set(results.flatMap(r => r.missed))];
  const { before, after } = end ?? { before: newTrack(), after: newTrack() }; const skipped = after.cleared - before.cleared - 1; const done = after.cleared >= total; const again = `/play?mode=${mode === "checkpoint" ? "level" : mode}${n ? `&n=${n}` : ""}`;
  const [title, text, mood]: [string, string, Mood] = mode === "retention" ? (good ? ["You kept every level", `${right} of ${of}. All ${after.cleared} levels stay cleared and the clock starts over.`, "relieved"] : [`Back to level ${after.cleared}`, `${right} of ${of}, and 7 was the line. You go back one Checkpoint, from level ${before.cleared}. Your best scores and Almanac progress stay, and the next Checkpoint can bring the levels back in one go.`, "encouraging"])
    : mode === "checkpoint" ? (good ? [done ? "Expedition complete" : "Checkpoint passed", `${right} of ${of}.${skipped > 0 ? ` Levels ${before.cleared + 1} to ${n - 1} are credited. Replay any of them from the map.` : ""}${done ? " Every level is cleared. Keep it fresh with refreshers until exam day." : ""}`, "hyped"] : ["Not this time", `${right} of ${of}, and 7 passes. Nothing is lost. The terms below are the ones to look at.`, "encouraging"])
    : mode === "level" ? (good ? [right === of ? `Level ${n}: perfect` : `Level ${n} cleared`, `${right} of ${of} right.`, right === of ? "hyped" : "proud"] : ["So close", `${right} of ${of}, and 5 clears the level. The lesson has what you need.`, "encouraging"]) : [good ? "Nicely refreshed" : "Good to know now", `${right} of ${of} right. ${mode === "incident" ? "It comes back when it is due." : "Misses come back sooner, hits come back later."}`, good ? "proud" : "encouraging"];
  /** How the learner's character celebrates. Only a level, a Checkpoint or an exam can be perfect. */
  const act: Act | undefined = !good ? undefined : end && of > 0 && right === of ? "perfect" : "win";
  const [to, cta] = end && !good && mode !== "retention" ? [again, "Try again"] : mode === "retention" || done ? ["/map", "Open the map"] : end ? [`/lesson/${Math.min(total, after.cleared + 1)}`, `Next: level ${Math.min(total, after.cleared + 1)}`] : ["/home", "Back to Home"];
  return { right, of, good, missed, title, text, mood, act, to, cta };
}
