import { Redirect, useLocalSearchParams, usePathname, type Href } from "expo-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useAccess, useSettled } from "@bytesized/shared/app/access";
import { useAuth } from "@bytesized/shared/app/auth";
import { carryEmail } from "@bytesized/shared/app/reset";
import { useAuthForm, type Mode } from "@bytesized/shared/app/authForm";
import { intent, isFresh } from "@bytesized/shared/app/onboarding";
import { entryFor, homeFor, useAvatar } from "@bytesized/shared/app/prefs";
import { heldText } from "@bytesized/shared/copy/access";
import { INTRO } from "@bytesized/shared/copy/words";
import { FORGOT } from "@bytesized/shared/doors";
import { TRACKS } from "@bytesized/shared/copy/tracks";
import Buddy from "~/parts/Buddy";
import Character, { HOSTS } from "~/parts/Character";
import Screen from "~/parts/Screen";
import { Dots, ListSkeleton } from "~/parts/Skeleton";
import { Notice } from "~/parts/Status";
import { settled, useCame } from "~/platform/link";
import { Btn, Field, go, Grid, H1, Icon, type Input, Link, Page, Row, T, V } from "~/ui/kit";

export default function Auth() { const came = useCame(); return <Form key={came.error} />; }
function Form() {
  const at = usePathname(); const { from } = useLocalSearchParams<{ from?: string }>(); const { user, ready, member } = useAuth(); const look = useAvatar(); const came = useCame(); const [first] = useState(came.error); useEffect(() => { if (first) settled(); }, [first]);
  const [link, setLink] = useState(false); const [show, setShow] = useState(false); const mode: Mode = at === "/signup" ? "signup" : link ? "link" : "signin"; const pwBox = useRef<Input>(null), pw2Box = useRef<Input>(null);
  const { email, setEmail, pw, setPw, pw2, setPw2, name, setName, errs, checkEmail, busy, note, sentTo, cool, clear, submit, resend, confirmed } = useAuthForm(mode, first); const back = from?.startsWith("/") ? from : null; // only ever a page of this app
  const asked = new URLSearchParams(back?.startsWith("/paths") ? back.split("?")[1] : "").get("cert") ?? intent(); const chosen = TRACKS.find(t => t.code === asked)?.name; const access = useAccess(); const { admin } = access; const held = !member && (access.view === "login" || access.view === "terminated") ? heldText(access, false) : null; const settledIn = useSettled(); const [late, setLate] = useState(false); useEffect(() => { if (!user || settledIn) return; const t = setTimeout(() => setLate(true), 4000); return () => clearTimeout(t); }, [user, settledIn]); const to = ready && user ? (back && !isFresh(user) ? back : admin ? "/console" : homeFor(user)) : null;
  useEffect(() => { if (to) settled(); }, [to]);
  const waiting = (label: string) => <Screen at={at} top="public"><Page><ListSkeleton rows={2} label={label} /></Page></Screen>;
  if (came.busy) return waiting("Signing you in"); if (to && !settledIn && !late) return waiting("Signing you in"); if (to) return <Redirect href={to as Href} />; // back to the page that asked, straight to study, or on to choosing a path
  if (!ready && member && !entryFor(member, ready, user)) return waiting("Signing you in"); if (member && !first) return <Redirect href={(entryFor(member, ready, user) ?? "/paths") as Href} />; // already logged in on this device, even if the server is out of reach

  const switchMode = (m: Mode) => { setLink(m === "link"); clear(); const next = m === "signup" ? "/signup" : "/login"; if (next !== at) go(`${next}${back ? `?from=${encodeURIComponent(back)}` : ""}`, "replace"); };
  const field = (id: string, label: string, el: ReactNode) => <V c="gap-1"><T c="text-sm font-bold">{label}</T>{el}{!!errs[id] && <Row accessibilityRole="alert" c="gap-1 text-sm text-miss"><Icon name="missed" c="size-4" /><T>{errs[id]}</T></Row>}</V>;
  const tab = (m: Mode, l: string) => { const on = mode === m || (m === "signin" && mode === "link"); return <Btn accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => switchMode(m)} c={`w-full px-1 ${on ? "on" : ""}`}>{l}</Btn>; };
  const secret = (id: string) => ({ secureTextEntry: !show, autoCapitalize: "none" as const, autoCorrect: false, bad: !!errs[id], textContentType: mode === "signup" ? "newPassword" as const : "password" as const, autoComplete: mode === "signup" ? "new-password" as const : "current-password" as const });
  return <Screen at={at} top="public"><Page>
    <V c="gap-2 border-b border-line pb-5"><Row c="gap-1.5">{TRACKS.map(t => <Character key={t.code} still look={HOSTS[t.code].look} size={48} />)}</Row><T c="font-display text-2xl font-bold leading-tight">{INTRO.title}</T><T c="text-sm text-muted">{INTRO.text}</T></V>
    {held && <Notice tone="due" icon={held.icon}><T c="font-bold">{held.title}. </T>{held.text}</Notice>}
    <V c="gap-3"><Row c="min-h-[72px] gap-4">{mode === "signup" ? <Buddy look={HOSTS.CC.look} size={72} name={HOSTS.CC.name} /> : <Character look={look} size={72} />}<H1 c="flex-1">{mode === "signup" ? "Create your account" : "Welcome back"}</H1></Row>{(!!chosen || mode === "signup") && <T>{chosen ? `Your ${chosen} path is next. ` : ""}{mode === "signup" ? "An account carries your levels, Almanac progress and notes to every device. It is free." : ""}</T>}</V>
    <V c="card gap-5 p-5"><V accessibilityRole="tablist"><Grid cols={2} gap={4}>{tab("signin", "Log in")}{tab("signup", "Sign up")}</Grid></V>
      <V c="gap-3">{mode === "signup" && field("name", "Display name (optional)", <Field accessibilityLabel="Display name" value={name} maxLength={60} autoComplete="nickname" onChangeText={setName} />)}
        {field("email", "Email", <Field accessibilityLabel="Email" inputMode="email" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" autoComplete="email" bad={!!errs.email} value={email} onChangeText={setEmail} onBlur={checkEmail} returnKeyType={mode === "link" ? "send" : "next"} submitBehavior="submit" onSubmitEditing={() => { if (mode === "link") void submit(); else pwBox.current?.focus(); }} />)}
        {mode !== "link" && field("pw", "Password", <V c="flex-row gap-1"><V c="flex-1"><Field ref={pwBox} accessibilityLabel="Password" {...secret("pw")} value={pw} onChangeText={setPw} returnKeyType={mode === "signup" ? "next" : "go"} submitBehavior="submit" onSubmitEditing={() => { if (mode === "signup") pw2Box.current?.focus(); else void submit(); }} /></V><Btn c="btn-small min-h-12" accessibilityState={{ selected: show }} onPress={() => setShow(!show)}>{show ? "Hide" : "Show"}</Btn></V>)}
        {mode === "signup" && field("pw2", "Confirm password", <Field ref={pw2Box} accessibilityLabel="Confirm password" {...secret("pw2")} value={pw2} onChangeText={setPw2} returnKeyType="go" onSubmitEditing={() => void submit()} />)}
        <Btn disabled={busy} c="btn-primary w-full" onPress={() => void submit()}>{busy ? <Dots label={mode === "signin" ? "Signing you in" : mode === "signup" ? "Creating your account" : "Sending your link"} /> : mode === "signin" ? "Log in" : mode === "signup" ? "Sign up" : "Email me a link"}</Btn></V>
      {mode === "signin" && <V c="flex-row flex-wrap gap-x-6"><Link onPress={() => { carryEmail(email); go(FORGOT); }}>Forgot password?</Link><Link onPress={() => switchMode("link")}>Email me a link instead</Link></V>}
      {mode === "link" && <Link onPress={() => switchMode("signin")}>Use a password instead</Link>}{note && <Notice tone={note.kind === "err" ? "miss" : "ok"} alert={note.kind === "err"}>{note.text}</Notice>}
      {confirmed && <Btn disabled={busy} c="btn-primary" onPress={() => void confirmed()}>I tapped the link</Btn>}{!!sentTo && <Btn disabled={cool > 0 || busy} onPress={() => void resend()}>{cool > 0 ? `Resend in ${cool}s` : "Resend email"}</Btn>}</V><T c="text-sm text-muted">ByteSized is an independent study tool. It is not affiliated with or endorsed by ISC2 or CompTIA. Exam names belong to their owners.</T></Page></Screen>;
}
