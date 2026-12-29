import { useLogOut } from "@bytesized/shared/app/logout";
import { Btn, go, Grid, Icon, Press, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import { Sheet } from "./Controls";

/** Log out, in plain sight in the bar on top of the main pages. */
export default function LogOut() {
  const { member, asking, ask, close, busy, text, out } = useLogOut(); if (!member) return null;
  return <><Press accessibilityRole="button" accessibilityLabel="Log out" onPress={() => { play("tap"); ask(); }} c="min-h-11 items-center justify-center rounded-xl px-1.5"><Icon name="logout" c="size-5" /><T numberOfLines={1} c="text-xs font-bold">Log out</T></Press>
    <Sheet open={asking} onClose={close} title="Log out?"><V c="gap-4"><T>{text}</T><Grid cols={2}><Btn disabled={busy} c="w-full px-2" onPress={close}>Cancel</Btn><Btn disabled={busy} c="btn-primary w-full px-2" onPress={() => void out().then(() => go("/login", "replace"))}>{busy ? "Logging out" : "Log out"}</Btn></Grid></V></Sheet></>;
}
