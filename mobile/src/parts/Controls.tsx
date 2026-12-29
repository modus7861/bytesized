import { type ReactNode, useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TRACKS } from "@bytesized/shared/copy/tracks";
import type { Cert } from "@bytesized/shared/types";
import { Btn, Grid, H2, Icon, InkRoot, Press, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

function Turn({ open }: { open: boolean }) { const style = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? "90deg" : "0deg", { duration: 200 }) }] })); return <Animated.View style={style}><Icon name="next" c="size-5 text-muted" /></Animated.View>; }
/** A row that opens to show more, like details on the web. It keeps its own state unless `open` is given. */
export function Details({ head, children, open: held, onToggle, start = false, c = "", label }: { head: ReactNode; children: ReactNode; open?: boolean; onToggle?: (v: boolean) => void; start?: boolean; c?: string; label?: string }) {
  const [own, setOwn] = useState(start); const open = held ?? own;
  return <V c={`card ${c}`}><Press still accessibilityLabel={label} accessibilityState={{ expanded: open }} onPress={() => { if (!open) play("page"); setOwn(!open); onToggle?.(!open); }} c="min-h-14 flex-row items-center gap-3 px-4 py-2"><V c="flex-1">{head}</V><Turn open={open} /></Press>{open && <Reveal kind="fade">{children}</Reveal>}</V>;
}
/** One of a few values. Opens a sheet of choices, as phones do. */
export function Select({ label, value, options, onPick }: { label: string; value: string; options: (readonly [value: string, text: string])[]; onPick: (v: string) => void }) {
  const [open, setOpen] = useState(false); const text = options.find(o => o[0] === value)?.[1] ?? value;
  return <V c="gap-1"><T c="text-sm font-bold">{label}</T><Press still accessibilityRole="combobox" accessibilityLabel={`${label}: ${text}`} accessibilityState={{ expanded: open }} c="field flex-row items-center justify-between" onPress={() => setOpen(true)}><T>{text}</T><Icon name="down" c="size-4 text-muted" /></Press>
    <Sheet open={open} onClose={() => setOpen(false)} title={label}><V c="gap-2">{options.map(([v, l]) => <Btn key={v} accessibilityState={{ selected: v === value }} c={v === value ? "on" : ""} onPress={() => { play("tap"); setOpen(false); onPick(v); }}>{l}</Btn>)}</V></Sheet></V>;
}
/** A panel from the bottom edge. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const safe = useSafeAreaInsets();
  return <Modal visible={open} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}><InkRoot><View style={{ flex: 1, justifyContent: "flex-end" }}><Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: "absolute", inset: 0, backgroundColor: "rgba(5, 9, 13, 0.72)" }} />
    <V accessibilityViewIsModal c="w-full self-center rounded-t-2xl border border-line bg-surface p-5" style={{ maxWidth: 560, maxHeight: "92%", paddingBottom: safe.bottom + 20 }}><Row c="mb-3 justify-between gap-3"><H2 c="flex-1">{title}</H2><Press accessibilityLabel="Close" onPress={onClose} c="size-11 items-center justify-center rounded-xl"><Icon name="close" /></Press></Row><ScrollView bounces={false} keyboardShouldPersistTaps="handled">{children}</ScrollView></V></View></InkRoot></Modal>;
}
export const Toggle = ({ on, set, title, text }: { on: boolean; set: (v: boolean) => void; title: string; text: string }) => <Press still accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={title} accessibilityHint={text} onPress={() => { set(!on); play("tap"); }} c="min-h-12 flex-row items-start gap-3">
  <V c={`mt-0.5 h-7 w-12 rounded-full border p-0.5 ${on ? "border-primary bg-primary items-end" : "border-edge bg-raised items-start"}`}><V c={`h-full rounded-full ${on ? "bg-on-primary" : "bg-muted"}`} style={{ aspectRatio: 1 }} /></V><V c="flex-1"><T c="font-bold">{title}</T><T c="text-sm text-muted">{text}</T></V></Press>;
/** A set of choices where one is on. */
export function Choice<K extends string>({ label, value, options, onPick, cols = 2, small }: { label: string; value: K; options: (readonly [K, string])[]; onPick: (v: K) => void; cols?: number; small?: boolean }) { return <V accessibilityRole="radiogroup" accessibilityLabel={label}><Grid cols={cols} gap={8}>{options.map(([v, l]) => <Btn key={v} accessibilityRole="radio" accessibilityState={{ checked: v === value }} c={`w-full px-1 ${small ? "btn-small" : ""} ${v === value ? "on" : ""}`} onPress={() => onPick(v)}>{l}</Btn>)}</Grid></V>; }
export const CertTabs = ({ value, onPick }: { value: Cert; onPick: (c: Cert) => void }) => <V accessibilityRole="radiogroup" accessibilityLabel="Certification"><Grid cols={2} wide={4} gap={8}>{TRACKS.map(t => <Btn key={t.code} accessibilityRole="radio" accessibilityState={{ checked: t.code === value }} onPress={() => onPick(t.code)} c={`w-full px-1 font-display text-lg ${t.code === value ? "on" : ""}`}>{t.name}</Btn>)}</Grid></V>;
/** A bulleted list. */
export const Bullets = ({ items }: { items: ReactNode[] }) => <V c="gap-1">{items.map((x, i) => <V key={i} c="flex-row gap-2"><T accessible={false}>•</T><T c="flex-1">{x}</T></V>)}</V>;
/** A short word pointing somewhere, inside a sentence. */
export const Word = ({ children, onPress }: { children: ReactNode; onPress: () => void }) => <T accessibilityRole="link" onPress={onPress} c="font-bold text-primary underline">{children}</T>;
