import { useEffect, useRef, useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { entryFor, useAvatar } from "@bytesized/shared/app/prefs";
import { DEAD, useReset } from "@bytesized/shared/app/reset";
import { FORGOT } from "@bytesized/shared/doors";
import Character from "~/parts/Character";
import Screen from "~/parts/Screen";
import { Dots, ListSkeleton } from "~/parts/Skeleton";
import { Notice } from "~/parts/Status";
import { settled, useCame } from "~/platform/link";
import { Btn, Field, go, H1, H2, Icon, type Input, Link, Page, Row, T, V } from "~/ui/kit";

export default function ResetPassword() { const came = useCame(); return <Body key={came.busy ? "wait" : came.error} />; }
/** Where a reset link leads. Until a new password is set, no other page opens. */
function Body() {
  const came = useCame(); const [first] = useState(came.error); useEffect(() => { if (!came.busy) settled(); }, [came.busy]); const look = useAvatar(); const { ready, member, user, admin } = useAuth(); const [show, setShow] = useState(false); const second = useRef<Input>(null);
  const { view, pw, setPw, pw2, setPw2, step, code, setCode, errs, saving, note, save, others, signOutOthers, cancel } = useReset(came.busy, first);
  const page = (title: string, mood: "proud" | "encouraging" | "focused", children: React.ReactNode, text = "") => <Screen at="/reset-password" top="public"><Page><V c="gap-3"><Row c="min-h-24 gap-4"><Character look={look} mood={mood} size={96} /><H1 c="flex-1">{title}</H1></Row>{!!text && <T>{text}</T>}</V>{children}</Page></Screen>;
  if (view === "wait") return <Screen at="/reset-password" top="public"><Page><ListSkeleton rows={2} label="Checking your link" /></Page></Screen>;
  if (view === "dead") return page("This link no longer works", "encouraging", <><Notice tone="miss" alert>{DEAD}</Notice><Btn c="btn-primary action" onPress={() => go(FORGOT, "replace")}>Send a new link</Btn><Btn c="action" onPress={() => go(member ? "/home" : "/login", "replace")}>{member ? "Back to Home" : "Back to log in"}</Btn></>);
  if (view === "done") return page("Password changed", "proud", <><Notice tone="ok">Use your new password from now on. You are still logged in here.</Notice>
    <V c="card gap-4 p-5"><H2>Sign out other devices?</H2><T c="text-sm">Do this if someone else may know your old password, or if you lost a device. You log in again there with the new one.</T>
      {others === "done" ? <Notice tone="ok">Your other devices are signed out. One that is open right now can take up to an hour to notice.</Notice> : <Btn c="action" disabled={others === "busy"} onPress={() => void signOutOthers()}>{others === "busy" ? <Dots label="Signing out" /> : "Sign out other devices"}</Btn>}{others === "failed" && <Notice tone="miss" alert>That did not go through. Check your connection and try again.</Notice>}</V>
    <Btn c="btn-primary action" onPress={() => go(entryFor(member, ready, user, admin) ?? "/paths", "replace")}>Continue to ByteSized</Btn></>);
  const box = (id: "pw" | "pw2", label: string, value: string, set: (v: string) => void) => <V c="gap-1"><T c="text-sm font-bold">{label}</T><Field ref={id === "pw2" ? second : undefined} accessibilityLabel={label} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" bad={!!errs[id]} value={value} onChangeText={set} returnKeyType={id === "pw" ? "next" : "go"} submitBehavior="submit" onSubmitEditing={() => { if (id === "pw") second.current?.focus(); else void save(); }} />{!!errs[id] && <Row accessibilityRole="alert" c="gap-1 text-sm text-miss"><Icon name="missed" c="size-4" /><T c="flex-1">{errs[id]}</T></Row>}</V>;
  return page("Set a new password", "focused", <V c="card gap-5 p-5"><V c="gap-3">{box("pw", "New password", pw, setPw)}{box("pw2", "Confirm new password", pw2, setPw2)}{step && <V c="gap-1"><T c="text-sm font-bold">Six-digit code</T><Field accessibilityLabel="Six-digit code" inputMode="numeric" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} bad={!!errs.code} value={code} onChangeText={setCode} />{!!errs.code && <T accessibilityRole="alert" c="text-sm text-miss">{errs.code}</T>}</V>}
      <Btn c="btn-small self-start" accessibilityState={{ selected: show }} onPress={() => setShow(!show)}>{show ? "Hide passwords" : "Show passwords"}</Btn><Btn disabled={saving} c="btn-primary w-full" onPress={() => void save()}>{saving ? <Dots label="Saving your password" /> : "Save new password"}</Btn></V>
    {note && <Notice key={note.text} tone="miss" alert>{note.text}</Notice>}<Link onPress={() => void cancel()}>Cancel and log out</Link></V>, `${user?.email ? `For ${user.email}. ` : ""}Use at least 8 characters. The app opens once it is saved.`);
}
