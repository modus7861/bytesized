import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, BackHandler, Keyboard, useWindowDimensions, View } from "react-native";
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@bytesized/shared/app/auth";
import { finishOnboarding, planParty } from "@bytesized/shared/app/onboarding";
import { activePath, useAvatar } from "@bytesized/shared/app/prefs";
import { useSquad } from "@bytesized/shared/app/social";
import { useStudy } from "@bytesized/shared/app/study";
import { afterTour, endTour, goTo, useShownPath, useTour } from "@bytesized/shared/app/tour";
import { STEPS, type Ctx } from "@bytesized/shared/copy/tour";
import { gap, lit, place, scrollFor, type Box } from "@bytesized/shared/spot";
import { useCalm } from "~/platform";
import { Btn, go, Link, Row, Bar, T, useColor, V, type Seat } from "~/ui/kit";
import { play, voice } from "~/ui/sound";
import Character from "./Character";
import { listOf, spotsOf } from "./Screen";
import { Badge, Burst } from "./Status";

const GLIDE = { duration: 420, easing: Easing.out(Easing.cubic) }; const CORNER = 14, GIVE_UP = 4000; const DIM = "rgba(5, 9, 13, 0.78)";
const box = (s: Seat): Promise<Box | null> => new Promise(done => s.measureInWindow((x, y, w, h) => done(w > 0 && h > 0 ? { x, y, w, h } : null)));
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
/** Says the line word by word. The words are laid out from the start and only fade in, so the card never grows, and screen readers get it whole. */
const Typed = ({ text, all }: { text: string; all: boolean }) => all ? <T>{text}</T> : <View accessible accessibilityLabel={text} style={{ flexDirection: "row", flexWrap: "wrap" }}>{text.split(" ").map((w, i) => <Animated.View key={i} entering={FadeIn.delay(100 + i * 40).duration(160)}><T>{w} </T></Animated.View>)}</View>;

/**
 * The guided tour: the page dims, a light moves to what is being described, and the learner's own character explains it.
 * Where things sit is worked out once per step by the same geometry the web app uses. The moves themselves run on the UI thread, so a busy page never makes them stutter.
 */
export default function Tour({ at }: { at: string }) {
  const { step } = useTour(); const { id, name } = useAuth(); const look = useAvatar(); const st = useStudy(); const cert = useShownPath() ?? "CC"; const { status } = useSquad(); const calm = useCalm(); const color = useColor(); const safe = useSafeAreaInsets(); const { width: vw, height: vh } = useWindowDimensions();
  const last = STEPS.length; const badge = step >= last; const s = badge ? null : STEPS[step]; const [closing, setClosing] = useState<string | null>(null); const [typed, setTyped] = useState(calm); const [sparks, setSparks] = useState(0); const [size, setSize] = useState({ w: 0, h: 0 }); const ctx: Ctx = { name, levels: st.campaigns[cert].total, closed: status === "soon" };
  const x = useSharedValue(vw / 2), y = useSharedValue(vh / 2), w = useSharedValue(0), h = useSharedValue(0), cx = useSharedValue(0), cy = useSharedValue(0), shown = useSharedValue(0), glow = useSharedValue(0); const goal = useRef<Box | null>(null); const placed = useRef(false); const sizeNow = useRef(size); sizeNow.current = size; const ready = size.h > 0;
  useEffect(() => { if (!calm) glow.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true); }, [glow, calm]);
  /** Sends the light and the card to where they belong. With no target the light closes on the spot. */
  const aim = useCallback((t: Box | null, how: typeof GLIDE | null) => {
    const card = sizeNow.current; const area = vh - safe.bottom; const b = t && lit(t, vw, area, card); goal.current = b; const set = (v: typeof x, to: number) => { v.value = how && !calm ? withTiming(to, how) : to; };
    if (b) { set(x, b.x); set(y, b.y); set(w, b.w); set(h, b.h); } else { set(x, x.value + w.value / 2); set(y, y.value + h.value / 2); set(w, 0); set(h, 0); }
    const p = place(b, vw, area, card); const top = Math.max(safe.top + 8, p.y); if (!placed.current || !how || calm) { cx.value = p.x; cy.value = top; } else { set(cx, p.x); set(cy, top); } placed.current = true; shown.value = withTiming(1, { duration: 200 });
  }, [vw, vh, safe.top, safe.bottom, calm]); // eslint-disable-line react-hooks/exhaustive-deps

  // Open the page a step talks about, find its target, bring it into view, and send the light there.
  useEffect(() => {
    if (closing || !ready) return; Keyboard.dismiss(); if (s && at !== s.to) { aim(null, { ...GLIDE, duration: 200 }); go(s.to, s.to.startsWith("/lesson") ? "push" : "navigate"); return; } if (!s?.target) return aim(null, GLIDE);
    let on = true; const target = s.target;
    void (async () => {
      const began = Date.now(); const find = async () => { for (const r of spotsOf(s.to, target)) { const b = r.current && await box(r.current); if (b) return b; } return null; }; let t: Box | null = null; let before: Box | null = null;
      while (on && Date.now() - began < GIVE_UP) { t = await find(); if (t && before && gap(t, before) < 2) break; before = t; await wait(60); } if (!on) return; if (!t) return aim(null, GLIDE);
      const list = listOf(s.to); const area = vh - safe.bottom; const view = list?.list.current ? await box(list.list.current as unknown as Seat) : null; const above = view?.y ?? safe.top; const by = list ? scrollFor({ ...t, y: t.y - above }, area - above, sizeNow.current.h) : null; // the bars over the page stay put, so only what lies under them counts
      if (list && by !== null && target !== "sync") { list.list.current?.scrollTo({ y: Math.max(0, list.y() + by), animated: false }); await wait(80); t = await find() ?? t; } if (!on) return;
      aim(t, GLIDE); play("beam"); setSparks(n => n + 1); // from here it only follows its target if the page moves under it
      while (on) { await wait(250); const now = await find(); if (on && now && goal.current && gap(lit(now, vw, area, sizeNow.current), goal.current) > 2) aim(now, { ...GLIDE, duration: 180 }); }
    })();
    return () => { on = false; };
  }, [step, at, closing, ready, vw, vh]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready && !closing) aim(goalTarget(goal.current), { ...GLIDE, duration: 180 }); }, [size.h]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setTyped(calm); if (badge) { finishOnboarding(id); play("milestone"); AccessibilityInfo.announceForAccessibility("First badge: Explorer"); } else { voice(look.kind); AccessibilityInfo.announceForAccessibility(`Step ${step + 1} of ${last}. ${s!.title} ${s!.text(ctx)}`); } }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Leaves for the next page first and lifts the curtain once it is there, so no page shows a preview without the tour. */
  const leave = useCallback((to: string, party: boolean) => { finishOnboarding(id); if (party && activePath()) planParty(); setClosing(to.split("?")[0]); go(to, "navigate"); }, [id]); useEffect(() => { if (closing && at === closing) endTour(); }, [closing, at]); useEffect(() => { if (!closing) return; const t = setTimeout(endTour, 1500); return () => clearTimeout(t); }, [closing]);
  const skip = () => { play("page"); leave(afterTour(), false); }; const move = (d: 1 | -1) => { if (badge && d > 0) { play("spark"); return leave(afterTour(), true); } if (step + d < 0) return; play("tap"); goTo(step + d); };
  useEffect(() => { const b = BackHandler.addEventListener("hardwareBackPress", () => { if (step > 0) goTo(step - 1); else skip(); return true; }); return () => b.remove(); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // One dark frame, far wider than the screen, with a hole in it. Its inner edge is the ring. Nothing else has to line up, so no seam can show.
  const hole = useAnimatedStyle(() => ({ left: x.value - 4000, top: y.value - 4000, width: w.value + 8000, height: h.value + 8000 })); const ring = useAnimatedStyle(() => ({ left: x.value, top: y.value, width: w.value, height: h.value, opacity: Math.min(1, w.value / 28, h.value / 28) })); const halo = useAnimatedStyle(() => ({ opacity: 0.25 + glow.value * 0.45 }));
  const mid = useAnimatedStyle(() => ({ left: x.value + w.value / 2, top: y.value + h.value / 2 })); const seat = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateX: cx.value }, { translateY: cy.value }] })); const signal = color("signal"); const fill = { position: "absolute" as const, inset: 0 };
  return <Animated.View entering={FadeIn.duration(240)} exiting={FadeOut.duration(160)} pointerEvents={closing ? "none" : "auto"} accessibilityViewIsModal style={[fill, { zIndex: 60, overflow: "hidden", opacity: closing ? 0 : 1 }]} onStartShouldSetResponder={() => true}>
    <Animated.View pointerEvents="none" style={[{ position: "absolute", borderWidth: 4000, borderColor: DIM, borderRadius: 4000 + CORNER }, hole]} />
    <Animated.View pointerEvents="none" style={[{ position: "absolute", borderRadius: CORNER, borderWidth: 3, borderColor: signal }, ring]}><Animated.View style={[{ position: "absolute", inset: -8, borderRadius: CORNER + 6, borderWidth: 5, borderColor: signal }, halo]} /></Animated.View>
    <Animated.View pointerEvents="none" style={[{ position: "absolute", width: 0, height: 0 }, mid]}>{sparks > 0 && !!s?.target && <Burst key={sparks} />}</Animated.View>
    <Animated.View onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={[{ position: "absolute", left: 0, top: 0, width: Math.min(400, vw - 24) }, seat]}><V c="rounded-xl border border-primary bg-surface p-4" style={{ boxShadow: "0 18px 50px rgba(5, 9, 13, 0.5)" }}>
      {badge ? <V c="items-center gap-4"><View style={{ position: "absolute", top: 60, left: "50%" }}><Burst /></View><V c="size-28 items-center justify-center rounded-full bg-tint" style={{ boxShadow: `0 0 0 4px ${color("phosphor")}, 0 0 40px 6px ${signal}80` }}><Character look={look} mood="hyped" size={92} /></V><V c="items-center gap-2"><Badge tone="s-ok" icon="mastered" c="self-center">First badge</Badge><T c="heading">Explorer</T><T c="text-center">You know your way around. {activePath() ? "Your path is waiting on Home." : "Now choose the certification you want to pass."}</T></V>
          <V c="w-full gap-2"><Btn c="btn-primary" onPress={() => move(1)}>{activePath() ? "Go to Home" : "Choose my certification"}</Btn><Btn onPress={() => goTo(last - 1)}>Back</Btn></V></V>
        : <><View onTouchEnd={() => setTyped(true)} style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}><Character key={step} look={look} mood={s!.mood} size={76} /><V c="flex-1"><T c="heading" accessibilityRole="header">{s!.title}</T><Typed key={step} text={s!.text(ctx)} all={typed} /></V></View>
          <Row accessibilityRole="progressbar" accessibilityLabel="Tour progress" accessibilityValue={{ min: 1, max: last, now: step + 1 }} c="mt-4 gap-1">{STEPS.map((q, i) => <V key={q.title} c="flex-1"><Bar value={i <= step ? 1 : 0} tone="signal" c="h-1" /></V>)}</Row>
          <Row c="mt-3 gap-2"><Link c="flex-1 text-sm" onPress={skip}>Skip tour</Link><Btn c="btn-small" disabled={step === 0} onPress={() => move(-1)}>Back</Btn><Btn c="btn-small btn-primary min-w-20" onPress={() => move(1)}>Next</Btn></Row></>}</V></Animated.View></Animated.View>;
}
/** The target a lit box came from, near enough to place the card again when only the card changed. */
const goalTarget = (b: Box | null): Box | null => b && { x: b.x + 8, y: b.y + 8, w: b.w - 16, h: b.h - 16 };
