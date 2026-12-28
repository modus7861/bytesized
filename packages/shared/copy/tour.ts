import type { Mood } from "../art/character";

/** What the learner's own character says, and where it points. Targets are marked with data-tour in the pages. */
export type Ctx = { name: string; levels: number; closed: boolean };
export type Step = { to: string; target?: string; mood: Mood; title: string; text: (c: Ctx) => string };
export const STEPS: Step[] = [
  { to: "/home", mood: "hyped", title: "Hello!", text: c => `${c.name ? `Good to meet you, ${c.name}.` : "Good to meet you."} I'm your study partner, and you made me look great. Let me show you around. It takes about two minutes.` },
  { to: "/paths", target: "paths", mood: "curious", title: "One path at a time", text: () => "Pick one certification and give it your attention. Need to switch? The old path pauses and keeps every level, and you can resume it later." },
  { to: "/map", target: "level", mood: "focused", title: "Your expedition", text: c => `This trail is ${c.levels} short levels long, sorted by exam domain. Clear one and the next one opens.` },
  { to: "/map", target: "gate", mood: "skeptical", title: "Checkpoints", text: () => "Every fifth level is a Checkpoint. Think you know this part? It asks 12 questions and 11 right passes. Pass it early and the levels before it are credited." },
  { to: "/lesson/1", target: "model", mood: "curious", title: "Lessons come first", text: () => "Each level opens with a short lesson: the main idea, how it flows, the usual trap and a worked example." },
  { to: "/lesson/1", target: "practice", mood: "encouraging", title: "Then you practice", text: () => "8 questions, one in each format. Mark a log, build a command, match pairs, bust a myth. 7 right clears the level." },
  { to: "/almanac", target: "search", mood: "focused", title: "The Almanac", text: () => "Forgot a port or an attack? Search every term here. It works with no signal too." },
  { to: "/recall", target: "lists", mood: "curious", title: "Definitions and situations", text: () => "Definitions ask what a term means. Situations ask you to spot it in real life. What you miss comes back sooner." },
  { to: "/home", target: "next", mood: "hyped", title: "Your next step", text: () => "Home always shows the one thing to do next. Your first drill starts right here." },
  { to: "/home", target: "retention", mood: "skeptical", title: "Memory fades", text: () => "Once you pass your first Checkpoint, 10 days away brings a short Retention Exam. Miss it and you go back one Checkpoint, never to zero." },
  { to: "/home", target: "sync", mood: "relieved", title: "Works offline", text: () => "No signal? Keep studying. Your work is saved here and joins your account when you reconnect." },
  { to: "/home", target: "share", mood: "proud", title: "Show it off", text: () => "Turn your progress into an image to post or send. It is made on your device, and it never shows your email." },
  { to: "/squad", target: "quests", mood: "proud", title: "Study together", text: c => `Weekly quests are shared goals, and leaderboards are opt-in under a handle you choose.${c.closed ? " They open after the next server update." : ""}` },
];
