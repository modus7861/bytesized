import * as Haptics from "expo-haptics";
import { buzzOn } from "@bytesized/shared/app/prefs";
import type { Cue } from "@bytesized/shared/art/cues";

/** What a cue feels like. A right or wrong answer has its own, from the shared question code, so locking one in adds nothing here. */
const { ImpactFeedbackStyle: Hit, NotificationFeedbackType: Say } = Haptics; const quiet = (p: Promise<unknown>) => { void p.catch(() => {}); };
const FEEL: Partial<Record<Cue, () => Promise<unknown>>> = {
  mastered: () => Haptics.notificationAsync(Say.Success), checkpoint: () => Haptics.notificationAsync(Say.Success), perfect: () => Haptics.notificationAsync(Say.Success), milestone: () => Haptics.notificationAsync(Say.Success),
  decay: () => Haptics.notificationAsync(Say.Warning), grab: () => Haptics.impactAsync(Hit.Light), boing: () => Haptics.impactAsync(Hit.Medium),
};
/** Follows the Vibration switch, not the sound one, so a muted phone can still answer a touch. */
export const feel = (cue: Cue) => { const f = FEEL[cue]; if (f && buzzOn()) quiet(f()); };
/** A light tick under the finger for taps, steps and drops. */
export const tick = () => { if (buzzOn()) quiet(Haptics.selectionAsync()); };
