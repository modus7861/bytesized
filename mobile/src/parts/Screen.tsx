import { router, usePathname } from "expo-router";
import { createContext, type ReactNode, type RefObject, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Image, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { onSync, syncAll, type SyncState } from "@bytesized/shared/app/bytesizedDb";
import { useAuth } from "@bytesized/shared/app/auth";
import { envOk } from "@bytesized/shared/app/env";
import { saveSound, usePath, useSound } from "@bytesized/shared/app/prefs";
import { syncLabel } from "@bytesized/shared/copy/words";
import { Btn, go, Icon, Press, Reveal, Row, type Scroller, type Seat, T, useColor, V } from "~/ui/kit";
import { Here, useHere } from "~/ui/rest";
import { play } from "~/ui/sound";
import { Badge, Notice } from "./Status";

// ---------- what the guided tour can point at ----------
type Spot = RefObject<Seat | null>; const spots = new Map<string, Set<Spot>>(); const lists = new Map<string, { list: RefObject<Scroller | null>; y: () => number }>();
const At = createContext("");
export const spotsOf = (at: string, id: string) => [...(spots.get(`${at}#${id}`) ?? [])]; export const listOf = (at: string) => lists.get(at);
/** Marks a part of a page the tour talks about, like data-tour on the web. */
export function Spot({ id, children, c }: { id?: string; children: ReactNode; c?: string }) { const at = useContext(At); const ref = useRef<Seat>(null); useEffect(() => { if (!id) return; const k = `${at}#${id}`; const all = spots.get(k) ?? new Set(); all.add(ref); spots.set(k, all); return () => { all.delete(ref); }; }, [at, id]); return <V ref={ref} collapsable={false} c={c}>{children}</V>; }
/** A page's own scroll view signs in here, so the tour can bring a part of it into view. */
export function useScroller() { const at = useContext(At); const list = useRef<Scroller>(null); const y = useRef(0); useEffect(() => { const me = { list, y: () => y.current }; lists.set(at, me); return () => { if (lists.get(at) === me) lists.delete(at); }; }, [at]); return { list, y }; }

/** One fact about syncing, so a page is drawn again only when that fact changes. */
let heard: SyncState = { status: "idle", pending: 0, failed: 0 }; const hearing = new Set<() => void>(); let begun = false; const hear = (f: () => void) => { if (!begun) { begun = true; onSync(s => { heard = s; hearing.forEach(g => g()); }); } hearing.add(f); return () => { hearing.delete(f); }; };
export const useSyncWith = <T extends string | number | boolean | undefined>(pick: (s: SyncState) => T): T => useSyncExternalStore(hear, () => pick(heard), () => pick(heard));
export function useSync() { const [s, set] = useState<SyncState>({ status: "idle", pending: 0, failed: 0 }); useEffect(() => onSync(set), []); return s; }
/** Quiet by design: a neutral tone whatever happens, because the work is already safe on the device. Not shown during a drill. */
export function SyncPill({ s, guest }: { s: SyncState; guest?: boolean }) { const [label, icon] = syncLabel(s, !envOk || !!guest || !!s.signedOut); return <Row c="gap-2"><Badge tone="s-info" icon={icon}>{label}</Badge>{s.status === "error" && <Btn c="btn-small" onPress={() => void syncAll(true)}>Try now</Btn>}</Row>; }
const SyncNow = ({ guest }: { guest?: boolean }) => <SyncPill s={useSync()} guest={guest} />;
/** Turning sound on plays the cue, so the tap itself shows what changed. */
export function SoundToggle() { const on = useSound(); return <Press accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel="Sound effects" onPress={() => { saveSound(!on); if (!on) play("ready"); }} c="size-11 items-center justify-center rounded-xl"><Icon name={on ? "sound" : "mute"} /></Press>; }
const Logo = ({ onPress }: { onPress: () => void }) => <Press accessibilityRole="link" accessibilityLabel="ByteSized" onPress={onPress} c="min-h-11 flex-row items-center gap-2 font-display text-xl font-bold"><Image accessible={false} source={require("../../assets/icon.png")} style={{ width: 32, height: 32, borderRadius: 7 }} /><T>ByteSized</T></Press>;
/** Leaves a page for the one before it, or for a sensible place when a link opened the app here. */
export const back = (to = "/home") => { if (router.canGoBack()) router.back(); else go(to, "replace"); };

/** The bar on top. A main page shows the logo, a page inside one shows the way back, and the pages before study show the way in. */
function Top({ kind, title }: { kind: "main" | "inner" | "public"; title?: string }) {
  const { member } = useAuth(); const path = usePath(); const at = usePathname(); const plain = "min-h-11 justify-center rounded-xl px-3 font-bold";
  return <V c="border-b border-line bg-surface"><Row c="justify-between gap-2 px-3 py-1.5">
      {kind === "inner" ? <Row c="flex-1 gap-1"><Press accessibilityLabel="Back" onPress={() => { play("page"); back(); }} c="size-11 items-center justify-center rounded-xl"><View style={{ transform: [{ rotate: "180deg" }] }}><Icon name="next" /></View></Press><T numberOfLines={1} c="flex-1 font-display text-xl font-bold">{title}</T></Row>
        : <Logo onPress={() => go(kind === "main" ? "/home" : member ? (path ? "/home" : "/paths") : "/", "navigate")} />}
      <Row c="gap-1">{kind === "public" ? <>{at !== "/welcome" && (member ? <><Press accessibilityRole="link" c={plain} onPress={() => go("/account", "navigate")}>Account</Press>{path && <Btn c="btn-small btn-primary" to="/home">Study</Btn>}</> : <><Press accessibilityRole="link" c={plain} onPress={() => go("/login", "navigate")}>Log in</Press><Btn c="btn-small btn-primary" onPress={() => go("/signup", "navigate")}>Sign up</Btn></>)}</> : <Spot id="sync"><SyncNow guest={!member} /></Spot>}<SoundToggle /></Row></Row>
    {kind === "main" && !member && <Row c="gap-2 border-t border-line px-4 py-1.5"><T c="flex-1 text-sm text-muted">Looking around as a guest</T><Press accessibilityRole="link" c="min-h-11 justify-center px-2 text-sm font-bold" onPress={() => go("/login")}>Log in</Press><Btn c="btn-small btn-primary" to="/signup">Sign up</Btn></Row>}</V>;
}
/** Every page sits in one of these: the bar, the page, and an action pinned in thumb reach. `at` is the page's address, for the tour. */
export default function Screen({ at, top, title, dock, tone = "bg-surface", bottom = true, children }: { at: string; top?: "main" | "inner" | "public"; title?: string; dock?: ReactNode; tone?: string; /** False where a tab bar already keeps clear of the edge. */ bottom?: boolean; children: ReactNode }) {
  const safe = useSafeAreaInsets(); const color = useColor(); const here = useHere();
  return <Here.Provider value={here}><At.Provider value={at}><View style={{ flex: 1, backgroundColor: color(top ? "surface" : "canvas"), paddingTop: safe.top }}>{top && <Top kind={top} title={title} />}
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: color("canvas") }}>{!envOk && top && <V c="p-4"><Notice tone="due" alert>Accounts and sync are off right now. Practice still works on this device.</Notice></V>}<View style={{ flex: 1 }}>{children}</View>
      {dock && <V c={`border-t border-line ${tone}`} style={{ paddingBottom: bottom ? safe.bottom : 0 }}><V c="w-full self-center p-4" style={{ maxWidth: 768 }}>{dock}</V></V>}</KeyboardAvoidingView></View></At.Provider></Here.Provider>;
}
/** What a character says, with a tail that points at it. */
export function Bubble({ children, c = "" }: { children: ReactNode; c?: string }) { const color = useColor(); return <Reveal kind="settle" style={{ flex: 1 }}><V c={`bubble ${c}`}><View style={{ position: "absolute", left: -7, top: 24, width: 12, height: 12, transform: [{ rotate: "45deg" }], backgroundColor: color("raised"), borderLeftWidth: 1, borderBottomWidth: 1, borderColor: color("line") }} /><T>{children}</T></V></Reveal>; }
