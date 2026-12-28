import { DECAY, fallback, health, isOpen, LEG, needed, nextCheckpoint, PASS, type Campaign, type Health, type Level, type Strength, type Track } from "../campaign";
import type { Avatar } from "../avatar";
import type { Act, Mood } from "../art/character";
import type { Cue } from "../art/cues";
import type { IconName } from "../art/icons";
import type { Bus } from "../prefs";
import { SIZE } from "../compose";
import type { ShareStats } from "../shareStats";

/** Words both apps say. Change them here and the phone app says them too, from its next update. A `tone` names a badge style that both apps have. */
export const STRENGTH: Record<Strength, { label: string; tone: string; icon: IconName }> = { new: { label: "New", tone: "s-info", icon: "new" }, shaky: { label: "Shaky", tone: "s-miss", icon: "missed" }, learning: { label: "Learning", tone: "s-learn", icon: "learning" }, strong: { label: "Strong", tone: "s-ok", icon: "mastered" } };
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
/** How long a path can wait, in plain words, with what is at stake. Used on Home, the map and the paused shelf. */
export function decayLine(t: Track): { tone: "s-ok" | "s-due" | "s-miss"; label: string; text: string } {
  const h = health(t); const back = fallback(t); const kind = t.paused ? "paused" : "active";
  if (t.cleared < 6) return { tone: "s-ok", label: "Safe", text: "Progress is not at risk until you are past your first Checkpoint." };
  if (h.state === "exam") return { tone: "s-miss", label: "Exam due", text: `Pass a 10-question Retention Exam to keep all ${t.cleared} levels. If it does not go your way, you go back to level ${back}, never to zero.` };
  if (h.state === "fading") return { tone: "s-due", label: `${days(h.left)} left`, text: `You have been away ${days(h.days)}. Any practice resets the clock. After ${DECAY[kind].exam} days a Retention Exam checks what stuck.` };
  return { tone: "s-ok", label: `${days(h.left)} left`, text: t.paused ? `Paused paths fade slowly. After ${DECAY.paused.exam} days away, a Retention Exam checks what stuck.` : "Fresh. Any practice resets the clock." };
}
/** The front page. */
export const LOG_LINES = ["22:14:03 login ok       ana   from 10.0.4.21", "22:14:40 login failed   root  from 203.0.113.9", "22:14:41 login failed   root  from 203.0.113.9", "22:14:42 login ok       root  from 203.0.113.9"];
export const demoSays = (pick: number | null) => pick === null ? "Four log lines. Which one worries you most?" : pick === 3 ? "Yes. Two failures, then root gets in from the same address. That is a guess that worked." : pick === 0 ? "That one is routine: a known user on an internal address. Look for what follows the failures." : "Good eye, that is an attack in progress. One line is worse, though: the one where it works.";
export const SHORT: [IconName, string, string, string][] = [["log", "3 minutes", "Incidents", "A small case from a real shift. Read the evidence, decide what it shows, and see why the other answers fail."], ["cards", "2 minutes", "Refreshers", "A quick round on the ideas you mixed up, mostly the myths behind common wrong answers."], ["offline", "Any time", "No signal needed", "Lessons, questions and your progress are saved on your device. They sync when you reconnect."]];
export const DEAL: [IconName, string, string][] = [["book", "60 to 90 levels per exam", "Every level opens with a short lesson: the mental model, how it flows, the usual trap and one worked example. Two minutes, then you practice."], ["bolt", "Eight kinds of question", "Mark log lines, build commands, order steps, match pairs, fill in values, and more."], ["gate", "Checkpoints you can skip to", "Every fifth level is a Checkpoint. Pass it early and the levels before it are credited."], ["clock", "Memory that stays honest", "Leave a path too long and a short Retention Exam checks what stuck. You can lose one Checkpoint, never everything."]];
/** The character builder. */
export const GROUPS: { [K in keyof Avatar]-?: { title: string; names: Record<NonNullable<Avatar[K]>, string> } } = {
  kind: { title: "Companion", names: { bot: "Terminal bot", tortoise: "Tortoise", owl: "Owl", octopus: "Octopus", capybara: "Capybara", shihtzu: "Shih tzu", whale: "Whale" } },
  tint: { title: "Color", names: { cyan: "Cyan", cobalt: "Cobalt", phosphor: "Phosphor", amber: "Amber", coral: "Coral" } },
  eyewear: { title: "Eyewear", names: { none: "None", glasses: "Glasses", visor: "Visor", terminal: "Terminal glasses", shades: "Shades", monocle: "HUD monocle" } },
  gear: { title: "Headwear", names: { none: "None", headset: "Headset", cap: "Analyst cap", beanie: "Beanie", hoodie: "Hoodie", laurel: "Laurel" } },
  neck: { title: "Neck", names: { none: "None", badge: "Lanyard badge", scarf: "Scarf" } },
  held: { title: "In hand", names: { none: "None", mug: "Coffee mug", key: "Packet key", console: "Mini terminal" } },
  aura: { title: "Aura", names: { none: "None", firewall: "Firewall", signal: "Signal" } },
  frame: { title: "Frame", names: { none: "None", ring: "Signal ring", circuit: "Circuit", crest: "Crest", aurora: "Aurora" } },
};
export const MOODS: [Mood, string][] = [["idle", "Calm"], ["curious", "Curious"], ["focused", "Focused"], ["hyped", "Hyped"], ["skeptical", "Skeptical"], ["relieved", "Relieved"]];
/** Celebrations to try out in the builder. */
export const SHOWS: [Act, string][] = [["cheer", "Right answer"], ["win", "Level clear"], ["perfect", "Perfect level"]];
/** Where a level stands on the map. */
export type LevelState = "done" | "skipped" | "next" | "gate" | "locked";
export const stateOf = (t: Track, l: Level, blocked: boolean): LevelState => l.n <= t.cleared ? (t.skipped.includes(l.n) ? "skipped" : "done") : blocked || !isOpen(t, l.n) ? "locked" : l.n === t.cleared + 1 ? "next" : "gate";
export const WORDS: Record<LevelState, string> = { done: "Cleared", skipped: "Credited", next: "Up next", gate: "Open: skip ahead", locked: "Locked" };
export const levelText = (l: Level, s: LevelState, t: Track, blocked: boolean) => { const best = t.best[l.n]; const from = Math.max(1, l.n - LEG + 1);
  return (s === "locked" ? (blocked && l.n > t.cleared ? "Locked until the Retention Exam is done." : l.checkpoint ? "Opens when you reach this stretch of the trail." : `Clear level ${t.cleared + 1} first, or skip ahead with the Checkpoint at level ${nextCheckpoint(t)}.`) : l.checkpoint ? `${SIZE.checkpoint} questions on levels ${from} to ${l.n - 1}, and ${needed("checkpoint", SIZE.checkpoint)} right passes (${PASS.checkpoint}%).${s === "gate" ? ` Pass and you are credited for levels ${t.cleared + 1} to ${l.n - 1}.` : ""}` : `A short lesson, then ${SIZE.level} questions. ${needed("level", SIZE.level)} right clears it (${PASS.level}%).${s === "skipped" ? " Credited by a Checkpoint, and open to replay." : ""}`) + (best !== undefined ? ` Best score ${best}%.` : ""); };
/** The step a sync is on, in words, for places with room to say it. */
export const STAGES = { content: "Checking for new material", upload: "Sending your changes", download: "Getting your progress" } as const;
/** What the sync badge says. `alone` means nothing here goes to an account. */
export function syncLabel(s: { status: string; pending: number }, alone: boolean): [string, IconName] {
  if (s.status === "offline") return [s.pending ? `Offline, ${s.pending} queued` : "Offline", "offline"];
  if (alone) return ["On this device", "mastered"];
  if (s.status === "error") return ["Sync paused", "missed"];
  if (s.status === "syncing") return ["Syncing", "sync"];
  if (s.pending) return [`${s.pending} queued`, "due"];
  return ["Synced", "mastered"];
}
/** Home: the one thing to do next, and what the character says about it. */
export function hub({ t, h, k, deck, party, offline, stage, titleOf }: { t: Track; h: Health; k: Campaign; deck: number; party: boolean; offline: boolean; stage?: keyof typeof STAGES; titleOf: (ref: string) => string | undefined }) {
  const level = k.levels[Math.min(k.total, t.cleared + 1) - 1]; const done = t.cleared >= k.total;
  const [mood, line]: [Mood, string] = party ? ["hyped", "You are in. Your first level is ready below."] : offline ? ["offline", "No signal, no problem. Everything here still works."] : h.state === "exam" ? ["skeptical", "It has been a while. Let's see what stuck."] : h.state === "fading" ? ["encouraging", `Good to see you. ${h.left} ${h.left === 1 ? "day" : "days"} before this path needs an exam.`] : stage ? ["focused", `${STAGES[stage]}. You can start now.`]
    : done ? ["proud", "Every level cleared. Refreshers keep it that way."] : t.cleared === 0 ? ["idle", "First stop: level 1. It takes about six minutes."] : ["idle", "A few minutes is enough for today."];
  const next = h.state === "exam" ? { tag: "Due now, 6 minutes", title: "Retention Exam", text: `${SIZE.retention} questions across your ${t.cleared} cleared levels. Get ${needed("retention", SIZE.retention)} right (${PASS.retention}%) and you keep all of them.`, to: "/play?mode=retention", cta: "Start the exam", icon: "gate" as IconName, tone: "s-miss" }
    : done ? { tag: "2 minutes", title: "Keep it fresh", text: deck ? `${deck} questions are ready.` : "Nothing is due. Browse the Almanac or replay a level.", to: deck ? "/play?mode=refresher" : "/map", cta: deck ? "Start refresher" : "Open the map", icon: "cards" as IconName, tone: "s-ok" }
    : { tag: `Level ${level.n}, ${level.checkpoint ? 9 : 6} minutes`, title: level.checkpoint ? level.title : titleOf(level.ref) ?? level.title, text: level.checkpoint ? `${SIZE.checkpoint} questions on levels ${level.n - 4} to ${level.n - 1}. ${needed("checkpoint", SIZE.checkpoint)} right passes (${PASS.checkpoint}%).` : `${level.title}${level.parts > 1 ? `, part ${level.part} of ${level.parts}` : ""}. A short lesson, then ${SIZE.level} questions. ${needed("level", SIZE.level)} right clears it (${PASS.level}%).`, to: `/lesson/${level.n}`, cta: level.checkpoint ? "Open the Checkpoint" : "Open lesson", icon: "bolt" as IconName, tone: "s-learn" };
  return { mood, line, next };
}
export const shareAlt = (name: string, cert: string, s: ShareStats) => `${name}, ${cert}: ${s.cleared} of ${s.total} levels cleared, ${s.checkpoints} Checkpoints passed, ${s.streak ? `a ${s.streak}-day streak, ` : ""}${s.days} study days${s.accuracy === null ? "" : `, ${s.accuracy}% mastery accuracy`}${s.strongest ? `, strongest in ${s.strongest}` : ""}.`;
/** Each sound slider, and the cue it plays when let go. */
export const SOUND_ROW: Record<Bus, [label: string, sample: Cue]> = { touch: ["Taps and characters", "tap"], answers: ["Right and wrong", "correct"], rewards: ["Levels and Checkpoints", "mastered"], alerts: ["Reminders and sync", "ready"] };
export const DOMAINS = ["General", "Threats and attacks", "Access control", "Logs and monitoring", "Incident response", "Testing and scope"];
export const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

export const when = (ms?: number | string | null) => { if (!ms) return "Unknown"; const d = new Date(typeof ms === "number" ? ms : ms); return isNaN(+d) ? "Unknown" : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }); };

export const ROLE = { learner: "Learner", reviewer: "Reviewer", admin: "Admin" } as const;
/** Settings, one group at a time. */
export const SETTINGS = [["account", "Account & path", "account"], ["offline", "Offline & sync", "sync"], ["sound", "Audio & haptics", "sound"], ["look", "Look & motion", "studio"], ["privacy", "Privacy & social", "lock"], ["about", "About & tour", "flag"]] as const;
export type SettingsTab = (typeof SETTINGS)[number][0];
export const settingsTab = (v: unknown): SettingsTab => SETTINGS.find(([k]) => k === v)?.[0] ?? "account";
/** What changing the path does, in one line, for each path in the list. */
export const pathLine = (t: Track | undefined, active: boolean) => !t ? "Not started" : active ? `${t.cleared} ${t.cleared === 1 ? "level" : "levels"} cleared` : `Paused with ${t.cleared} ${t.cleared === 1 ? "level" : "levels"} cleared`;
