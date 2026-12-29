import { type ReactNode, useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { enroll, lineText, PAGE, setPause, useAccounts, useGate, useOverview, verifyCode, type Find, type Gate, type Line, type Overview, type Pause, type Row as Account } from "@bytesized/shared/app/admin";
import { useAuth } from "@bytesized/shared/app/auth";
import { FLAG, STATE } from "@bytesized/shared/copy/access";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { ago, when } from "@bytesized/shared/copy/words";
import { STATUSES, type Status } from "@bytesized/shared/lease";
import type { Cert } from "@bytesized/shared/types";
import { Choice, Select } from "~/parts/Controls";
import Screen from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { Badge, Notice } from "~/parts/Status";
import { Btn, Field, go, Grid, H1, H2, Icon, Page, Press, Row, T, V } from "~/ui/kit";

export const StateBadge = ({ s, c }: { s: Status; c?: string }) => <Badge tone={STATE[s].tone} icon={STATE[s].icon} c={c}>{STATE[s].label}</Badge>;
/** One line of the audit log: what changed, who did it, when and why. */
export const LogLine = ({ l, first }: { l: Line; first: boolean }) => <V c={`gap-1 py-3 ${first ? "" : "border-t border-line"}`}><T c="font-bold">{l.target ? `${l.target}: ` : ""}{lineText(l)}</T><T>{l.reason}</T><T c="text-sm text-muted">{l.admin ?? "Database"}, {when(l.created_at)}</T></V>;

/** Six digits from an authenticator app. */
function Code({ factor, onDone, cta }: { factor?: string; onDone: () => void; cta: string }) {
  const [code, setCode] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const send = async () => { setBusy(true); const e = await verifyCode(code.trim(), factor); setBusy(false); setError(e); if (!e) onDone(); };
  return <V c="gap-3"><V c="gap-1"><T c="text-sm font-bold">Six-digit code</T><Field accessibilityLabel="Six-digit code" inputMode="numeric" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} value={code} onChangeText={setCode} onSubmitEditing={() => void send()} /></V>{!!error && <Notice tone="miss" alert>{error}</Notice>}<Btn disabled={busy} c="btn-primary" onPress={() => void send()}>{busy ? "Checking" : cta}</Btn></V>;
}
function SecondStep({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState<Awaited<ReturnType<typeof enroll>>>(null); const [busy, setBusy] = useState(false); const [note, setNote] = useState("");
  const start = async () => { setBusy(true); const x = await enroll(); setBusy(false); setF(x); setNote(x ? "" : "That did not start. Check your connection, and that app authenticators are on in Supabase."); };
  return <V c="card gap-4 p-5"><H2>Protect this console</H2><T>Your password alone opens it now. Add an authenticator app, and every new sign-in also asks for a code.</T>
    {!f ? <Btn disabled={busy} c="action" onPress={() => void start()}>{busy ? "Starting" : "Set up an authenticator app"}</Btn> : <><T>Open your authenticator app from here, or copy the key into it. Then type the code it shows.</T><Grid cols={2}><Btn c="w-full px-2" onPress={() => { void Linking.openURL(f.uri).catch(() => setNote("No authenticator app opened. Copy the key instead.")); }}>Open the app</Btn><Btn c="w-full px-2" onPress={() => { void Clipboard.setStringAsync(f.secret).then(() => setNote("Key copied.")); }}>Copy the key</Btn></Grid><Code factor={f.id} onDone={onDone} cta="Turn it on" /></>}{!!note && <T accessibilityLiveRegion="polite" c="text-sm text-muted">{note}</T>}</V>;
}
/** Asks the server whether this account may be here, on every visit. Anyone else reads the same words as for a page that does not exist. */
export function AdminOnly({ at, children }: { at: string; children: (gate: Gate, reload: () => void) => ReactNode }) {
  const { user, member, ready, admin } = useAuth(); const g = useGate(user?.id ?? null, admin); const shell = (x: ReactNode) => <Screen at={at} top={at === "/console" ? "main" : "inner"} title="Admin Console">{x}</Screen>;
  if ((!ready && member) || (user && g.busy && !g.data)) return shell(<Page><ListSkeleton rows={3} label="Checking access" /></Page>);
  if (!user && member) return shell(<Page><H1>Admin Console</H1><Notice tone="due" icon="offline">The console needs a connection. It opens by itself when you are back online.</Notice></Page>);
  if (g.error && !g.data) return shell(<Page><Notice tone="due">{g.error}</Notice><Btn onPress={g.reload}>Try again</Btn></Page>);
  if (!user || !g.data?.role) return shell(<Page><H1>Page not found</H1><T>There is nothing at this address.</T><Btn c="btn-primary" onPress={() => go("/home", "navigate")}>Back to Home</Btn></Page>);
  if (!g.data.open) return shell(<Page><H1>One more step</H1><T>Type the code from your authenticator app to open the console.</T><Code onDone={g.reload} cta="Open the console" /></Page>);
  return shell(children(g.data, g.reload));
}

function Accounts({ on }: { on: boolean }) {
  const [text, setText] = useState(""); const [f, setF] = useState<Find>({ search: "", status: null, cert: null }); const [shown, setShown] = useState(PAGE); useEffect(() => { const t = setTimeout(() => setF(x => (x.search === text ? x : { ...x, search: text })), 300); return () => clearTimeout(t); }, [text]);
  const { data, error, busy, reload } = useAccounts(f, shown, on); const total = data?.[0]?.total ?? 0;
  return <V c="gap-4"><V c="gap-1"><T c="text-sm font-bold">Find an account</T><Field accessibilityLabel="Find an account" placeholder="Email, name, test group or version" autoCapitalize="none" autoCorrect={false} value={text} onChangeText={setText} /></V>
    <Grid cols={2}><Select label="State" value={f.status ?? "all"} options={[["all", "All states"], ...STATUSES.map(s => [s, STATE[s].label] as const)]} onPick={v => setF({ ...f, status: v === "all" ? null : v as Status })} /><Select label="Active path" value={f.cert ?? "all"} options={[["all", "All exams"], ...TRACKS.map(t => [t.code, t.name] as const)]} onPick={v => setF({ ...f, cert: v === "all" ? null : v as Cert })} /></Grid>
    {!!error && <Notice tone="due">{error}</Notice>}{!data ? (busy ? <ListSkeleton rows={4} label="Loading accounts" /> : null) : <><Row c="justify-between gap-3"><T accessibilityLiveRegion="polite" c="text-sm text-muted">{total === 1 ? "1 account" : `${total} accounts`}</T><Btn disabled={busy} c="btn-small" onPress={reload}>{busy ? "Refreshing" : "Refresh"}</Btn></Row>{data.map(a => <One key={a.user_id} a={a} />)}{!data.length && <T c="text-muted">No account matches.</T>}{data.length < total && data.length < 100 && <Btn onPress={() => setShown(shown + PAGE)}>Show more</Btn>}{total > 100 && data.length >= 100 && <T c="text-sm text-muted">Search to narrow the list.</T>}</>}</V>;
}
const One = ({ a }: { a: Account }) => <Press accessibilityRole="link" accessibilityLabel={`${a.email}, ${STATE[a.status].label}`} onPress={() => go(`/console/${a.user_id}`)} c="card gap-2 p-4"><Row c="gap-3"><V c="flex-1"><T numberOfLines={1} c="font-bold">{a.email}</T><T c="text-sm text-muted">{[a.name, a.is_admin ? "Oversight only" : a.cert ? nameOf(a.cert) : "No active path", a.cohort].filter(Boolean).join(", ")}</T></V><Icon name="next" c="size-5 text-muted" /></Row>
  <V c="flex-row flex-wrap gap-2">{a.is_admin ? <Badge tone="s-info" icon="gate">Super admin</Badge> : <StateBadge s={a.status} />}{a.held_by && <Badge tone="s-due" icon="pause">Held by a wider pause</Badge>}{a.flags.map(x => <Badge key={x} tone="s-miss" icon="flag">{FLAG[x] ?? "Changed device"}</Badge>)}</V>
  <T c="text-sm text-muted">{!a.last_seen ? "Not seen since the console was added." : `Seen ${ago(a.last_seen)}, version ${a.build || "unknown"}.${a.is_admin ? "" : ` ${a.packs} ${a.packs === 1 ? "exam" : "exams"} offline, ${a.pending ? `${a.pending} waiting to sync` : "all synced"}${a.failed ? `, ${a.failed} refused` : ""}.`}`}</T></Press>;

const KINDS: [Pause["kind"], string][] = [["all", "Everyone"], ["cohort", "Test group"], ["build", "App version"]];
/** An emergency stop, for more than one account at once. */
function Pauses({ o, reload }: { o: Overview; reload: () => void }) {
  const [kind, setKind] = useState<Pause["kind"]>("build"); const [value, setValue] = useState(""); const [reason, setReason] = useState(""); const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false); const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const send = async (k: Pause["kind"], v: string, on: boolean) => { setBusy(true); const r = await setPause(k, v.trim(), on, reason); setBusy(false); setNote(r); setSure(false); if (r.ok) { setReason(""); setValue(""); reload(); } }; const what = kind === "all" ? "everyone except super admins" : kind === "cohort" ? `the test group ${value}` : `version ${value}`;
  return <V c="gap-5">{note && <Notice key={note.text} tone={note.ok ? "ok" : "miss"} alert={!note.ok}>{note.text}</Notice>}
    <V c="gap-1"><T c="text-sm font-bold">Reason, for the audit log</T><Field accessibilityLabel="Reason" value={reason} maxLength={300} onChangeText={setReason} /></V>
    {!!o.pauses.length && <V c="card gap-3 p-5"><H2>In force now</H2>{o.pauses.map(p => <Row key={`${p.kind}${p.value}`} c="gap-3"><V c="flex-1"><T c="font-bold">{p.kind === "all" ? "Everyone" : p.kind === "cohort" ? `Test group ${p.value}` : `Version ${p.value}`}</T><T c="text-sm text-muted">Since {when(p.since)}</T></V><Btn disabled={busy} c="btn-small" onPress={() => void send(p.kind, p.value, false)}>Resume</Btn></Row>)}</V>}
    <V c="card gap-4 p-5"><H2>Pause a whole release</H2><T c="text-sm">It works like pausing each account, and single accounts keep their own state. Super admins are never held.</T><Choice label="Who" cols={3} small value={kind} options={KINDS} onPick={k => { setKind(k); setSure(false); }} />
      {kind !== "all" && <V c="gap-1"><T c="text-sm font-bold">{kind === "cohort" ? "Test group" : "Version, such as 1.0.5"}</T><Field accessibilityLabel={kind === "cohort" ? "Test group" : "Version"} autoCapitalize="none" autoCorrect={false} value={value} onChangeText={v => { setValue(v); setSure(false); }} /></V>}
      {sure ? <V c="gap-3"><T accessibilityRole="alert" c="font-bold text-miss">Pause {what}?</T><Btn onPress={() => setSure(false)}>Cancel</Btn><Btn disabled={busy} c="btn-danger" onPress={() => void send(kind, value, true)}>Yes, pause now</Btn></V> : <Btn c="btn-danger" disabled={kind !== "all" && !value.trim()} onPress={() => { if (reason.trim().length < 3) setNote({ ok: false, text: "Write a short reason first. It goes into the audit log." }); else setSure(true); }}>Pause</Btn>}</V></V>;
}

export default function Console() { return <AdminOnly at="/console">{(gate, reload) => <Body gate={gate} again={reload} />}</AdminOnly>; }
function Body({ gate, again }: { gate: Gate; again: () => void }) {
  const [tab, setTab] = useState<"accounts" | "pauses" | "log">("accounts"); const o = useOverview(true); useEffect(() => { if (o.shut) again(); }, [o.shut, again]);
  return <Page><V c="gap-1"><H1>Admin Console</H1><T c="text-sm text-muted">{o.data ? STATUSES.map(s => `${o.data!.counts?.[s] ?? 0} ${STATE[s].label.toLowerCase()}`).join(", ") : "Loading"}</T></V>{!!o.data?.pauses.length && <Notice tone="due" icon="pause">A wider pause is in force. Open Pauses to see it.</Notice>}
    <Choice label="Section" cols={3} small value={tab} options={[["accounts", "Accounts"], ["pauses", "Pauses"], ["log", "Audit log"]]} onPick={setTab} />{!!o.error && <Notice tone="due">{o.error}</Notice>}
    {tab === "accounts" ? <Accounts on /> : !o.data ? <ListSkeleton rows={3} label="Loading" /> : tab === "pauses" ? <Pauses o={o.data} reload={o.reload} /> : <V c="card px-5 py-2">{o.data.log.length ? o.data.log.map((l, i) => <LogLine key={l.id} l={l} first={!i} />) : <T c="py-3 text-muted">Nothing has been changed yet.</T>}</V>}
    {!gate.second_step && <SecondStep onDone={again} />}</Page>;
}
