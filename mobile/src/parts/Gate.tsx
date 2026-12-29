import { useGlobalSearchParams, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ask, useAccess, useAsking, useBlock, usePractice } from "@bytesized/shared/app/access";
import { useAuth } from "@bytesized/shared/app/auth";
import { useAvatar, usePath } from "@bytesized/shared/app/prefs";
import { useResetting } from "@bytesized/shared/app/reset";
import { blockText, heldText } from "@bytesized/shared/copy/access";
import { isDoor, turnedTo } from "@bytesized/shared/doors";
import { isCert } from "@bytesized/shared/prefs";
import type { Cert } from "@bytesized/shared/types";
import { useOnline } from "~/platform";
import { Btn, go, H1, Icon, Page, T, useColor, V } from "~/ui/kit";
import Character from "./Character";
import { Dots } from "./Skeleton";

/** The page that is showing is covered, or null. While an account is held, or nobody is logged in, nothing of the app is in reach: not with a tap, a swipe back or a screen reader. */
export function useHeld() {
  const at = usePathname(); const access = useAccess(); const path = usePath(); const { cert } = useGlobalSearchParams<{ cert?: string }>(); const about = at === "/almanac" && isCert(cert) ? cert as Cert : path; const block = useBlock(at, about); const { member, admin } = useAuth(); const out = turnedTo(at, { member, admin, resetting: useResetting() }) && at !== "/";
  usePractice(at === "/play" && access.view === "open" && !block); return out ? "out" as const : at === "/" || isDoor(at) ? null : access.view !== "open" ? "account" as const : block;
}
export default function Gate({ held }: { held: NonNullable<ReturnType<typeof useHeld>> }) {
  const access = useAccess(); const { member, leave } = useAuth(); const look = useAvatar(); const asking = useAsking(); const online = useOnline(); const safe = useSafeAreaInsets(); const color = useColor(); const [busy, setBusy] = useState(false); const [asked, setAsked] = useState(false);
  const account = held === "account"; useEffect(() => { if (!account) return; const stop = BackHandler.addEventListener("hardwareBackPress", () => { BackHandler.exitApp(); return true; }); return () => stop.remove(); }, [account]);
  const box = (children: React.ReactNode) => <View accessibilityViewIsModal style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, paddingTop: safe.top, backgroundColor: color("canvas") }}><Page c="gap-6">{children}</Page></View>;
  if (held === "out") return box(null); // on the way to the log-in page: nothing of the page underneath shows
  if (!account) { const b = blockText(held, access.policy); return box(<><V c="items-center pt-10"><Character look={look} mood="curious" size={148} /></V><V c="gap-3"><H1>{b.title}</H1><T c="text-lg">{b.text}</T></V><Btn c="btn-primary" onPress={() => go(b.to, "navigate")}><Icon name={b.icon} c="size-5" />{b.cta}</Btn>{b.to !== "/account" && <Btn onPress={() => go("/account", "navigate")}>Account</Btn>}</>); }
  if (access.view === "open") return null; const s = heldText(access, !!member); const out = async () => { setBusy(true); await leave().catch(() => {}); setBusy(false); go("/login", "replace"); };
  return box(<><V c="items-center pt-10"><Character look={look} mood={s.mood} size={148} /></V><V c="gap-3" accessibilityRole="alert"><H1>{s.title}</H1><T c="text-lg">{s.text}</T></V>
    {s.ask && <V c="gap-2"><Btn disabled={asking || !online} c="btn-primary" onPress={() => { setAsked(true); void ask(); }}>{asking ? <Dots label="Checking" /> : online ? "Check again" : "Waiting for a connection"}</Btn>{asked && !asking && online && <T accessibilityLiveRegion="polite" c="text-center text-sm text-muted">No change yet.</T>}</V>}
    <Btn disabled={busy} c={s.login ? "btn-primary" : ""} onPress={() => void out()}>{member ? "Log in with another account" : "Log in"}</Btn></>);
}
