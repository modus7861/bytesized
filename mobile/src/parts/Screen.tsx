import { router, usePathname } from "expo-router";
import { createContext, type ReactNode, type RefObject, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Image, KeyboardAvoidingView, Platform, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { onSync, syncAll, type SyncState } from "@bytesized/shared/app/bytesizedDb";
import { useAuth } from "@bytesized/shared/app/auth";
import { envOk } from "@bytesized/shared/app/env";
import { saveSound, usePath, useSound } from "@bytesized/shared/app/prefs";
import { isDoor } from "@bytesized/shared/doors";
import { longSync, syncLabel } from "@bytesized/shared/copy/words";
import { Btn, go, Icon, Press, Reveal, Row, type Scroller, type Seat, T, useColor, V } from "~/ui/kit";
import { Here, useHere } from "~/ui/rest";
import { play } from "~/ui/sound";
import LogOut from "./LogOut";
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
export function SyncPill({ s, bar }: { s: SyncState; /** In the bar on top, where the pill itself is the button. */ bar?: boolean }) { const [label, icon] = syncLabel(s, !envOk || !!s.signedOut); if (bar && s.status === "error") return <Press accessibilityLabel="Sync paused. Try now" onPress={() => void syncAll(true)} c="min-h-11 justify-center"><Badge tone="s-info" icon="missed">Retry sync</Badge></Press>; return <Row c="gap-2"><Badge tone="s-info" icon={icon}>{label}</Badge>{s.status === "error" && <Btn c="btn-small" onPress={() => void syncAll(true)}>Try now</Btn>}</Row>; }
const SyncNow = () => <SyncPill s={useSync()} bar />;
/** Turning sound on plays the cue, so the tap itself shows what changed. */
export function SoundToggle() { const on = useSound(); return <Press accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel="Sound effects" onPress={() => { saveSound(!on); if (!on) play("ready"); }} c="size-11 items-center justify-center rounded-xl"><Icon name={on ? "sound" : "mute"} /></Press>; }
const Logo = ({ onPress, small }: { onPress: () => void; small?: boolean }) => <Press accessibilityRole="link" accessibilityLabel="ByteSized" onPress={onPress} c="min-h-11 flex-row items-center gap-2 font-display text-xl font-bold"><Image accessible={false} source={require("../../assets/icon.png")} style={{ width: 32, height: 32, borderRadius: 7 }} />{!small && <T>ByteSized</T>}</Press>;
/** Leaves a page for the one before it, or for a sensible place when a link opened the app here. */
export const back = (to = "/home") => { if (router.canGoBack()) router.back(); else go(to, "replace"); };

/** The bar on top. A main page shows the logo, a page inside one shows the way back, and the pages before study show the way in. */
function Top({ kind, title }: { kind: "main" | "inner" | "public"; title?: string }) {
  const { member, admin } = useAuth(); const long = useSyncWith(longSync); const { width } = useWindowDimensions(); const path = usePath(); const at = usePathname(); const plain = "min-h-11 justify-center rounded-xl px-3 font-bold";
  return <V c="border-b border-line bg-surface"><Row c="justify-between gap-2 px-3 py-1.5">
      {kind === "inner" ? <Row c="flex-1 gap-1"><Press accessibilityLabel="Back" onPress={() => { play("page"); back(admin ? "/console" : "/home"); }} c="size-11 items-center justify-center rounded-xl"><View style={{ transform: [{ rotate: "180deg" }] }}><Icon name="next" /></View></Press><T numberOfLines={1} c="flex-1 font-display text-xl font-bold">{title}</T></Row>
        : <Logo small={long && kind === "main" && !admin && width <= 430} onPress={() => go(admin ? "/console" : kind === "main" ? "/home" : member ? (path ? "/home" : "/paths") : "/login", "navigate")} />}
      <Row c="gap-1">{admin ? kind === "main" && (at === "/account" ? <Press accessibilityRole="link" c={plain} onPress={() => go("/console", "navigate")}>Console</Press> : <Press accessibilityRole="link" c={plain} onPress={() => go("/account", "navigate")}>Settings</Press>) : <>{kind === "public" ? <>{member && at !== "/welcome" && at !== "/" && !isDoor(at) && <><Press accessibilityRole="link" c={plain} onPress={() => go("/account", "navigate")}>Account</Press>{path && <Btn c="btn-small btn-primary" to="/home">Study</Btn>}</>}</> : <Spot id="sync"><SyncNow /></Spot>}<SoundToggle /></>}{member && kind !== "inner" && !isDoor(at) && at !== "/" && <LogOut />}</Row></Row></V>;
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
