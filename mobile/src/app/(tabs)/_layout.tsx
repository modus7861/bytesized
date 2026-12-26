import { Tabs } from "expo-router";
import { useEffect, useRef } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@bytesized/shared/app/auth";
import { useSync } from "~/parts/Screen";
import { useCalm } from "~/platform";
import { Icon, type IconName, Press, Reveal, Row, T, useColor, V } from "~/ui/kit";
import { play } from "~/ui/sound";

const TABS: [string, string, IconName][] = [["home", "Home", "home"], ["map", "Map", "map"], ["recall", "Recall", "cards"], ["almanac", "Almanac", "book"], ["squad", "Squad", "squad"], ["account", "Account", "account"]];
export const unstable_settings = { anchor: "home" };
/** The six main pages, within thumb reach. */
function Bar({ at, open }: { at: string; open: (name: string) => void }) {
  const safe = useSafeAreaInsets(); const { user } = useAuth(); const sync = useSync(); const waiting = useRef(false); // a quiet tick when work that was waiting reaches the account
  useEffect(() => { if (sync.pending) waiting.current = true; else if (waiting.current && sync.status === "idle" && sync.lastSync) { waiting.current = false; if (user) play("synced"); } }, [sync, user]);
  return <V accessibilityRole="tablist" c="border-t border-line bg-surface" style={{ paddingBottom: safe.bottom }}><Row c="w-full self-center" style={{ maxWidth: 640 }}>{TABS.map(([name, label, icon]) => { const on = at === name; return <Press key={name} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={() => { play("page"); open(name); }} c={`flex-1 min-h-16 items-center justify-center gap-1 text-xs ${on ? "font-bold text-ink" : "text-muted"}`}>
    {on ? <Reveal kind="settle" c="rounded-full px-3 py-0.5 bg-tint text-primary"><Icon name={icon} /></Reveal> : <V c="rounded-full px-3 py-0.5"><Icon name={icon} /></V>}<T numberOfLines={1}>{label}</T></Press>; })}</Row></V>;
}
export default function Main() {
  const color = useColor(); const calm = useCalm();
  return <Tabs backBehavior="initialRoute" screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color("canvas") }, animation: calm ? "none" : "fade" }} tabBar={({ state, navigateToTab }) => <Bar at={state.routes[state.index].name} open={name => { const r = state.routes.find(x => x.name === name); if (r) navigateToTab(r.key); }} />}>{TABS.map(([name, title]) => <Tabs.Screen key={name} name={name} options={{ title }} />)}</Tabs>;
}
