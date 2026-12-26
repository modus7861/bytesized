import { Asset, requestPermissionsAsync } from "expo-media-library";
import * as Sharing from "expo-sharing";
import { useEffect, useRef, useState } from "react";
import { Image, Platform, Text, useWindowDimensions, View, type TextStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { captureRef } from "react-native-view-shot";
import { encode } from "uqr";
import { getEvents } from "@bytesized/shared/app/bytesizedDb";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { useSquad } from "@bytesized/shared/app/social";
import { trackOf, useStudy } from "@bytesized/shared/app/study";
import type { Avatar } from "@bytesized/shared/avatar";
import { DARK } from "@bytesized/shared/copy/tokens";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { shareAlt } from "@bytesized/shared/copy/words";
import { shareStats, type ShareStats } from "@bytesized/shared/shareStats";
import type { Cert } from "@bytesized/shared/types";
import { Btn, Field, H2, Icon, Page, Press, Row, type Seat, T, useColor, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import Character from "./Character";
import { Choice, Toggle } from "./Controls";

type Shape = "square" | "story"; type Format = "png" | "jpg";
/** The finished image, in pixels. The card is laid out at a third of that. */
const SIZES: Record<Shape, [width: number, height: number]> = { square: [1080, 1080], story: [1080, 1920] };
const SITE = "https://bytesized-alpha.vercel.app";

type CardData = { name: string; cert: string; stats: ShareStats; qr: boolean; look: Avatar };
const say = (size: number, color: string = DARK.ink, family = "Condensed-700", more?: TextStyle): TextStyle => ({ fontFamily: family, fontSize: size, lineHeight: Math.round(size * 1.18), color, ...more });
/** One line that shrinks to fit its box. */
const Fit = ({ children, style }: { children: string; style: TextStyle }) => <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={style}>{children}</Text>;
const Say = ({ children, style }: { children: string; style: TextStyle }) => <Text allowFontScaling={false} numberOfLines={1} style={style}>{children}</Text>;
/** The progress image, drawn as views so the phone can take a picture of it. It says nothing about the account behind it. */
function Card({ shape, d }: { shape: Shape; d: CardData }) {
  const tall = shape === "story"; const [W, H] = SIZES[shape].map(n => n / 3); const s = d.stats; const inner = W - 48; const done = Math.max(0, Math.min(1, s.cleared / s.total)); const panel = { backgroundColor: DARK.surface, borderColor: DARK.line, borderWidth: 1, borderRadius: 7 };
  const lines = Array.from({ length: W / 20 }, (_, i) => `M${i * 20} 0V${H}`).join("") + Array.from({ length: H / 20 }, (_, i) => `M0 ${i * 20}H${W}`).join(""); const code = d.qr ? encode(SITE, { ecc: "M", border: 2 }) : null; const side = tall ? 50 : 35; const dots = code?.data.flatMap((row, r) => row.map((on, q) => (on ? `M${q} ${r}h1.05v1.05h-1.05z` : ""))).join("");
  const count = <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: tall ? "center" : "flex-start" }}><Say style={say(tall ? 57 : 53, DARK.primary)}>{String(s.cleared)}</Say><Say style={say(tall ? 28 : 27, DARK.muted)}>{` / ${s.total}`}</Say></View>; const cleared = <Say style={say(12.5, DARK.muted, "Sans-400", tall ? { textAlign: "center" } : undefined)}>levels cleared</Say>;
  const facts = [[String(s.checkpoints), s.checkpoints === 1 ? "Checkpoint" : "Checkpoints", DARK.amber], [String(s.days), s.streak > 1 ? `study days, ${s.streak} in a row` : s.days === 1 ? "study day" : "study days", DARK.primary], [s.accuracy === null ? "–" : `${s.accuracy}%`, "mastery accuracy", DARK.phosphor]] as const;
  return <View style={{ width: W, height: H, backgroundColor: DARK.rail, paddingHorizontal: 24, paddingTop: tall ? 70 : 21, paddingBottom: tall ? 60 : 9, justifyContent: "space-between", overflow: "hidden" }}>
    <Svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><Path d={lines} stroke={DARK.edge} strokeOpacity={0.1} strokeWidth={0.7} /><Rect width={W} height={3.3} fill={DARK.primary} /></Svg>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}><Image source={require("../../assets/icon.png")} style={{ width: 24, height: 24, borderRadius: 5 }} /><Say style={say(17.5, DARK.ink, undefined, { flex: 1 })}>ByteSized</Say><View style={{ backgroundColor: DARK.tint, borderColor: DARK.primary, borderWidth: 1, borderRadius: 5.5, paddingHorizontal: 9, height: 22, justifyContent: "center" }}><Say style={say(12.5, DARK.primary)}>{d.cert}</Say></View></View>
    {tall ? <View style={{ alignItems: "center" }}><Character still look={d.look} mood="proud" size={160} disc={DARK.stage} /><View style={{ width: inner, marginTop: 6 }}><Fit style={say(28, DARK.ink, undefined, { textAlign: "center" })}>{d.name}</Fit>{count}{cleared}</View></View>
      : <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}><Character still look={d.look} mood="proud" size={112} disc={DARK.stage} /><View style={{ flex: 1 }}><Fit style={say(23)}>{d.name}</Fit>{count}{cleared}</View></View>}
    <View style={{ height: 9, borderRadius: 5, backgroundColor: DARK.line, overflow: "hidden" }}><View style={{ height: 9, width: inner * done, backgroundColor: DARK.phosphor }} />{Array.from({ length: Math.ceil(s.total / 5) - 1 }, (_, i) => <View key={i} style={{ position: "absolute", left: (inner * (i + 1) * 5) / s.total - 0.5, width: 1, height: 9, backgroundColor: DARK.rail }} />)}</View>
    <View style={{ gap: 7 }}><View style={{ flexDirection: "row", gap: 7 }}>{facts.map(([v, l, color]) => <View key={l} style={{ ...panel, flex: 1, height: tall ? 65 : 53, paddingHorizontal: 8, justifyContent: "center" }}><Say style={say(tall ? 28 : 24, color)}>{v}</Say><Fit style={say(tall ? 10 : 9.3, DARK.muted, "Sans-400")}>{l}</Fit></View>)}</View>
      <View style={{ ...panel, height: tall ? 47 : 34, paddingHorizontal: 9, flexDirection: tall ? "column" : "row", alignItems: tall ? "stretch" : "center", justifyContent: tall ? "center" : "space-between", gap: tall ? 0 : 12 }}><Say style={say(9.6, DARK.muted, "Sans-400")}>Strongest domain</Say><View style={tall ? undefined : { flex: 1 }}><Fit style={say(tall ? 16 : 13, DARK.ink, undefined, { textAlign: tall ? "left" : "right" })}>{s.strongest ?? "Still finding out"}</Fit></View></View></View>
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: side }}><View style={{ flex: 1 }}><Say style={say(tall ? 12.6 : 10.8)}>Pass the exam. Keep the skill.</Say><Say style={say(tall ? 10 : 8.8, DARK.muted, "Sans-400")}>{SITE.replace("https://", "")}</Say></View>{code && <Svg width={side} height={side} viewBox={`0 0 ${code.size} ${code.size}`}><Rect width={code.size} height={code.size} rx={2} fill="#FFFFFF" /><Path d={dots} fill={DARK.rail} /></Svg>}</View></View>;
}

/** Preview, format and shape, then save to photos or share. The name is the public handle or whatever the learner types, never the account's name or email. */
export default function ShareDialog({ cert, onClose }: { cert: Cert; onClose: () => void }) {
  const st = useStudy(); const look = useAvatar(); const { squad } = useSquad(); const shot = useRef<Seat>(null); const safe = useSafeAreaInsets(); const color = useColor(); const { width: vw, height: vh } = useWindowDimensions();
  const [typed, setTyped] = useState<string | null>(null); const [shape, setShape] = useState<Shape>("square"); const [format, setFormat] = useState<Format>("png"); const [qr, setQr] = useState(true); const [events, setEvents] = useState<{ finished_at: string }[]>([]); const [said, setSaid] = useState(""); const [busy, setBusy] = useState(false);
  const name = typed ?? squad?.card?.handle ?? "ByteSized learner"; const stats = shareStats(st.campaigns[cert], trackOf(cert), events); useEffect(() => { void getEvents().then(setEvents, () => {}); }, []);
  const [W, H] = SIZES[shape]; const k = Math.min(1, (Math.min(vw, 688) - 32) / (W / 3), (vh * 0.46) / (H / 3)); const kind = format === "png" ? "image/png" : "image/jpeg";
  const draw = () => captureRef(shot, { format, quality: format === "png" ? 1 : 0.92, width: W, height: H, result: "tmpfile", fileName: `bytesized-${nameOf(cert).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}-${shape}-` });
  const run = async (f: () => Promise<string>) => { setBusy(true); setSaid(""); try { const t = await f(); setSaid(t); if (t) play("lock"); } catch { setSaid("The image could not be made. Free some space, then try again."); } finally { setBusy(false); } };
  const save = () => run(async () => { const ok = Platform.OS === "android" && Number(Platform.Version) >= 29 ? true : (await requestPermissionsAsync(true)).granted; if (!ok) return "Photo access is off for ByteSized. Turn it on in your phone's settings, or use Share instead."; const uri = await draw(); await Asset.create(uri.startsWith("file:") ? uri : `file://${uri}`); return "Saved to your photos."; });
  const share = () => run(async () => { if (!(await Sharing.isAvailableAsync())) return "Sharing is not available on this device. Save the image instead."; const uri = await draw(); await Sharing.shareAsync(uri.startsWith("file:") ? uri : `file://${uri}`, { mimeType: kind, UTI: format === "png" ? "public.png" : "public.jpeg", dialogTitle: "My ByteSized progress" }); return ""; });
  return <View style={{ flex: 1, backgroundColor: color("surface"), paddingTop: safe.top }}><Row c="justify-between gap-3 border-b border-line px-4 py-1.5"><H2>Share your progress</H2><Press accessibilityLabel="Close" onPress={onClose} c="size-12 items-center justify-center rounded-lg"><Icon name="close" /></Press></Row>
    <Page c="gap-4"><View accessible accessibilityRole="image" accessibilityLabel={shareAlt(name, nameOf(cert), stats)} style={{ height: (H / 3) * k, alignItems: "center" }}><View style={{ width: W / 3, height: H / 3, transform: [{ scale: k }], transformOrigin: "top" }}><View ref={shot} collapsable={false}><Card shape={shape} d={{ name: name.trim() || "ByteSized learner", cert: nameOf(cert), stats, qr, look }} /></View></View></View>
      <Choice label="Shape" small value={shape} options={[["square", "Square"], ["story", "Story"]]} onPick={v => { setShape(v); setSaid(""); play("tap"); }} /><Choice label="File type" small value={format} options={[["png", "PNG"], ["jpg", "JPG"]]} onPick={v => { setFormat(v); setSaid(""); play("tap"); }} />
      <V c="gap-1"><T c="text-sm font-bold">Name on the image</T><Field accessibilityLabel="Name on the image" maxLength={24} autoCorrect={false} value={name} onChangeText={t => { setTyped(t); setSaid(""); }} /></V><Toggle on={qr} set={setQr} title="Add a QR code" text="It opens the ByteSized website." />
      <V c="gap-2"><Btn disabled={busy} c="btn-primary" onPress={() => void save()}><Icon name="save" c="size-5" />Save to photos</Btn><Btn disabled={busy} onPress={() => void share()}><Icon name="share" c="size-5" />Share</Btn></V><T accessibilityLiveRegion="polite" c="min-h-10 text-sm text-muted">{said || "Made on your device. Nothing is uploaded."}</T></Page></View>;
}
