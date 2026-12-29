import { type FormEvent, type ReactNode, useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { encode } from "uqr";
import { enroll, lineText, PAGE, setPause, useAccounts, useGate, useOverview, verifyCode, type Find, type Gate, type Line, type Overview, type Pause, type Row as Account } from "@bytesized/shared/app/admin";
import { useAuth } from "@bytesized/shared/app/auth";
import { FLAG, STATE } from "@bytesized/shared/copy/access";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { ago, when } from "@bytesized/shared/copy/words";
import { STATUSES, type Status } from "@bytesized/shared/lease";
import type { Cert } from "@bytesized/shared/types";
import Icon, { type IconName } from "../components/Icon";
import { ListSkeleton } from "../components/Skeleton";
import { Notice } from "../components/Status";

export const Tag = ({ tone, icon, children }: { tone: string; icon: IconName; children: ReactNode }) => <span className={`badge ${tone}`}><Icon name={icon} className="size-4" />{children}</span>;
export const StateBadge = ({ s }: { s: Status }) => <Tag tone={STATE[s].tone} icon={STATE[s].icon}>{STATE[s].label}</Tag>;
/** One line of the audit log: what changed, who did it, when and why. */
export const LogLine = ({ l }: { l: Line }) => <li className="space-y-1 py-3 [overflow-wrap:anywhere]"><p className="font-bold">{l.target ? `${l.target}: ` : ""}{lineText(l)}</p><p>{l.reason}</p><p className="text-sm text-muted">{l.admin ?? "Database"}, {when(l.created_at)}</p></li>;
export function Text({ label, value, set, ...rest }: { label: string; value: string; set: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value">) { const id = useId(); return <div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><input id={id} className="field" value={value} onChange={e => set(e.target.value)} {...rest} /></div>; }
export function Pick({ label, value, options, onPick }: { label: string; value: string; options: (readonly [value: string, text: string])[]; onPick: (v: string) => void }) { const id = useId(); return <div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><select id={id} className="field" value={value} onChange={e => onPick(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>; }
/** A set of choices where one is on. */
export function Choice<K extends string>({ label, value, options, onPick, cols = "grid-cols-3" }: { label: string; value: K; options: (readonly [K, string])[]; onPick: (v: K) => void; cols?: string }) { return <div role="group" aria-label={label} className={`grid gap-2 ${cols}`}>{options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} className={`btn btn-small px-1 ${v === value ? "on" : ""}`} onClick={() => onPick(v)}>{l}</button>)}</div>; }

/** Six digits from an authenticator app. */
function Code({ factor, onDone, cta }: { factor?: string; onDone: () => void; cta: string }) {
  const [code, setCode] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const send = async (e: FormEvent) => { e.preventDefault(); if (busy) return; setBusy(true); const bad = await verifyCode(code.trim(), factor); setBusy(false); setError(bad); if (!bad) onDone(); };
  return <form noValidate className="max-w-sm space-y-3" onSubmit={e => void send(e)}><Text label="Six-digit code" value={code} set={setCode} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />{error && <Notice tone="miss" alert>{error}</Notice>}<button disabled={busy} className="btn btn-primary action">{busy ? "Checking" : cta}</button></form>;
}
/** The setup code as a picture, drawn here so it never leaves this page. */
function Qr({ uri }: { uri: string }) { const q = encode(uri, { ecc: "M", border: 2 }); return <svg role="img" aria-label="Setup code for your authenticator app" viewBox={`0 0 ${q.size} ${q.size}`} shapeRendering="crispEdges" className="size-52 rounded-lg"><rect width={q.size} height={q.size} fill="#ffffff" /><path fill="#0b1118" d={q.data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : "")).join("")).join("")} /></svg>; }
function SecondStep({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState<Awaited<ReturnType<typeof enroll>>>(null); const [busy, setBusy] = useState(false); const [note, setNote] = useState("");
  const start = async () => { setBusy(true); const x = await enroll(); setBusy(false); setF(x); setNote(x ? "" : "That did not start. Check your connection, and that app authenticators are on in Supabase."); };
  return <section className="card space-y-4 p-5"><h2 className="heading">Protect this console</h2><p>Your password alone opens it now. Add an authenticator app, and every new sign-in also asks for a code.</p>
    {!f ? <button disabled={busy} className="btn action" onClick={() => void start()}>{busy ? "Starting" : "Set up an authenticator app"}</button> : <><p>Scan this with your authenticator app, or copy the key into it. Then type the code it shows.</p><Qr uri={f.uri} /><button className="btn action" onClick={() => { void navigator.clipboard.writeText(f.secret).then(() => setNote("Key copied."), () => setNote("Copying is blocked in this browser. Scan the picture instead.")); }}>Copy the key</button><Code factor={f.id} onDone={onDone} cta="Turn it on" /></>}{note && <p role="status" className="text-sm text-muted">{note}</p>}</section>;
}
/** Asks the server whether this account may be here, on every visit. Anyone else reads the same words as for a page that does not exist. */
export function AdminOnly({ children }: { children: (gate: Gate, reload: () => void) => ReactNode }) {
  const { user, member, ready, admin } = useAuth(); const g = useGate(user?.id ?? null, admin); const page = (x: ReactNode) => <main className="page">{x}</main>;
  if ((!ready && member) || (user && g.busy && !g.data)) return page(<ListSkeleton rows={3} label="Checking access" />);
  if (!user && member) return page(<><h1 className="title">Admin Console</h1><Notice tone="due" icon="offline">The console needs a connection. It opens by itself when you are back online.</Notice></>);
  if (g.error && !g.data) return page(<><Notice tone="due">{g.error}</Notice><button className="btn action" onClick={g.reload}>Try again</button></>);
  if (!user || !g.data?.role) return page(<><h1 className="title">Page not found</h1><p>There is nothing at this address.</p><Link className="btn btn-primary action" to="/home">Back to Home</Link></>);
  if (!g.data.open) return page(<><h1 className="title">One more step</h1><p>Type the code from your authenticator app to open the console.</p><Code onDone={g.reload} cta="Open the console" /></>);
  return <>{children(g.data, g.reload)}</>;
}

function Accounts() {
  const [text, setText] = useState(""); const [f, setF] = useState<Find>({ search: "", status: null, cert: null }); const [shown, setShown] = useState(PAGE); useEffect(() => { const t = setTimeout(() => setF(x => (x.search === text ? x : { ...x, search: text })), 300); return () => clearTimeout(t); }, [text]);
  const { data, error, busy, reload } = useAccounts(f, shown, true); const total = data?.[0]?.total ?? 0;
  return <section aria-label="Accounts" className="space-y-4"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]"><div className="sm:col-span-2 lg:col-span-1"><Text label="Find an account" type="search" placeholder="Email, name, test group or version" value={text} set={setText} /></div>
      <Pick label="State" value={f.status ?? "all"} options={[["all", "All states"], ...STATUSES.map(s => [s, STATE[s].label] as const)]} onPick={v => setF({ ...f, status: v === "all" ? null : v as Status })} /><Pick label="Active path" value={f.cert ?? "all"} options={[["all", "All exams"], ...TRACKS.map(t => [t.code, t.name] as const)]} onPick={v => setF({ ...f, cert: v === "all" ? null : v as Cert })} /></div>
    {error && <Notice tone="due">{error}</Notice>}{!data ? (busy ? <ListSkeleton rows={4} label="Loading accounts" /> : null) : <><div className="flex items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{total === 1 ? "1 account" : `${total} accounts`}</p><button disabled={busy} className="btn btn-small" onClick={reload}>{busy ? "Refreshing" : "Refresh"}</button></div>
      <ul className="space-y-3">{data.map(a => <li key={a.user_id}><One a={a} /></li>)}</ul>{!data.length && <p className="text-muted">No account matches.</p>}{data.length < total && data.length < 100 && <button className="btn action" onClick={() => setShown(shown + PAGE)}>Show more</button>}{total > 100 && data.length >= 100 && <p className="text-sm text-muted">Search to narrow the list.</p>}</>}</section>;
}
const One = ({ a }: { a: Account }) => <Link to={`/console/${a.user_id}`} className="card press block space-y-2 p-4"><span className="flex items-center gap-3"><span className="min-w-0 flex-1"><b className="block truncate">{a.email}</b><span className="block text-sm text-muted">{[a.name, a.is_admin ? "Oversight only" : a.cert ? nameOf(a.cert) : "No active path", a.cohort].filter(Boolean).join(", ")}</span></span><Icon name="next" className="size-5 text-muted" /></span>
  <span className="flex flex-wrap gap-2">{a.is_admin ? <Tag tone="s-info" icon="gate">Super admin</Tag> : <StateBadge s={a.status} />}{a.held_by && <Tag tone="s-due" icon="pause">Held by a wider pause</Tag>}{a.flags.map(x => <Tag key={x} tone="s-miss" icon="flag">{FLAG[x] ?? "Changed device"}</Tag>)}</span>
  <span className="block text-sm text-muted">{!a.last_seen ? "Not seen since the console was added." : `Seen ${ago(a.last_seen)}, version ${a.build || "unknown"}.${a.is_admin ? "" : ` ${a.packs} ${a.packs === 1 ? "exam" : "exams"} offline, ${a.pending ? `${a.pending} waiting to sync` : "all synced"}${a.failed ? `, ${a.failed} refused` : ""}.`}`}</span></Link>;

const KINDS: [Pause["kind"], string][] = [["all", "Everyone"], ["cohort", "Test group"], ["build", "App version"]];
/** An emergency stop, for more than one account at once. */
function Pauses({ o, reload }: { o: Overview; reload: () => void }) {
  const [kind, setKind] = useState<Pause["kind"]>("build"); const [value, setValue] = useState(""); const [reason, setReason] = useState(""); const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false); const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const send = async (k: Pause["kind"], v: string, on: boolean) => { setBusy(true); const r = await setPause(k, v.trim(), on, reason); setBusy(false); setNote(r); setSure(false); if (r.ok) { setReason(""); setValue(""); reload(); } }; const what = kind === "all" ? "everyone except super admins" : kind === "cohort" ? `the test group ${value}` : `version ${value}`;
  return <div className="space-y-5">{note && <Notice key={note.text} tone={note.ok ? "ok" : "miss"} alert={!note.ok}>{note.text}</Notice>}<Text label="Reason, for the audit log" value={reason} maxLength={300} set={setReason} />
    {!!o.pauses.length && <section className="card space-y-3 p-5"><h2 className="heading">In force now</h2><ul className="space-y-3">{o.pauses.map(p => <li key={`${p.kind}${p.value}`} className="flex items-center gap-3"><span className="flex-1"><b className="block">{p.kind === "all" ? "Everyone" : p.kind === "cohort" ? `Test group ${p.value}` : `Version ${p.value}`}</b><span className="text-sm text-muted">Since {when(p.since)}</span></span><button disabled={busy} className="btn btn-small" onClick={() => void send(p.kind, p.value, false)}>Resume</button></li>)}</ul></section>}
    <section className="card space-y-4 p-5"><h2 className="heading">Pause a whole release</h2><p className="text-sm">It works like pausing each account, and single accounts keep their own state. Super admins are never held.</p><Choice label="Who" value={kind} options={KINDS} onPick={k => { setKind(k); setSure(false); }} />
      {kind !== "all" && <Text label={kind === "cohort" ? "Test group" : "Version, such as 1.0.5"} autoCapitalize="none" value={value} set={v => { setValue(v); setSure(false); }} />}
      {sure ? <div className="space-y-3"><p role="alert" className="font-bold text-miss">Pause {what}?</p><div className="flex flex-col gap-3 sm:flex-row"><button autoFocus className="btn action" onClick={() => setSure(false)}>Cancel</button><button disabled={busy} className="btn btn-danger action" onClick={() => void send(kind, value, true)}>Yes, pause now</button></div></div> : <button className="btn btn-danger action" disabled={kind !== "all" && !value.trim()} onClick={() => { if (reason.trim().length < 3) setNote({ ok: false, text: "Write a short reason first. It goes into the audit log." }); else setSure(true); }}>Pause</button>}</section></div>;
}

export default function Console() { return <AdminOnly>{(gate, reload) => <Body gate={gate} again={reload} />}</AdminOnly>; }
function Body({ gate, again }: { gate: Gate; again: () => void }) {
  const [tab, setTab] = useState<"accounts" | "pauses" | "log">("accounts"); const o = useOverview(true); useEffect(() => { if (o.shut) again(); }, [o.shut, again]);
  return <main className="page md:max-w-5xl"><div className="space-y-1"><h1 className="title">Admin Console</h1><p className="text-sm text-muted">{o.data ? STATUSES.map(s => `${o.data!.counts?.[s] ?? 0} ${STATE[s].label.toLowerCase()}`).join(", ") : "Loading"}</p></div>{!!o.data?.pauses.length && <Notice tone="due" icon="pause">A wider pause is in force. Open Pauses to see it.</Notice>}
    <Choice label="Section" value={tab} options={[["accounts", "Accounts"], ["pauses", "Pauses"], ["log", "Audit log"]]} onPick={setTab} />{o.error && <Notice tone="due">{o.error}</Notice>}
    {tab === "accounts" ? <Accounts /> : !o.data ? <ListSkeleton rows={3} label="Loading" /> : tab === "pauses" ? <Pauses o={o.data} reload={o.reload} /> : <ul className="card divide-y divide-line px-5 py-2">{o.data.log.length ? o.data.log.map(l => <LogLine key={l.id} l={l} />) : <li className="py-3 text-muted">Nothing has been changed yet.</li>}</ul>}
    {!gate.second_step && <SecondStep onDone={again} />}</main>;
}
