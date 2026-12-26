/** Every sound the apps can make. The web app synthesizes them, and the phone app ships recordings made from the same recipes. */
export const CUE_NAMES = ["tap", "lock", "correct", "miss", "mastered", "checkpoint", "milestone", "decay", "ready", "synced", "page", "grab", "boing", "beam", "spark"] as const;
export type Cue = (typeof CUE_NAMES)[number];
