import { type ReactNode, useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { useOwnAccount } from "@bytesized/shared/app/overseer";
import { OVERSEER, when } from "@bytesized/shared/copy/words";
import Screen from "~/parts/Screen";
import { LookSettings } from "~/parts/Settings";
import { Badge, Notice } from "~/parts/Status";
import { Btn, Field, go, H1, H2, Page, T, V } from "~/ui/kit";

const Block = ({ title, children }: { title: string; children: ReactNode }) => <V c="card gap-4 p-5"><H2>{title}</H2>{children}</V>;
const Line = ({ k, v }: { k: string; v: string }) => <V c="flex-row justify-between gap-4 border-b border-line py-2"><T c="font-bold">{k}</T><T c="flex-1 text-right">{v}</T></V>;
/** All a super admin can set: who they are, their password, the look, and signing out. Nothing here is about studying. */
export default function AdminSettings() {
  const { user, ready, profile, leave } = useAuth(); const a = useOwnAccount(); const [out, setOut] = useState(false); const signOut = async () => { setOut(true); await leave(); go("/login", "replace"); }; const secret = { secureTextEntry: true, autoCapitalize: "none", autoCorrect: false, autoComplete: "new-password", textContentType: "newPassword" } as const;
  const note = a.msg && <Notice key={a.msg.text} tone={a.msg.ok ? "ok" : "miss"} alert={!a.msg.ok}>{a.msg.text}</Notice>;
  return <Screen at="/account" top="main"><Page><V c="gap-2"><H1>Settings</H1><V c="flex-row"><Badge tone="s-info" icon="gate">Super admin</Badge></V><T>{OVERSEER}</T></V>{!user && <Notice tone="info" icon="offline">{ready ? "Your account could not be reached. Its details open again when you reconnect." : "Checking your account."}</Notice>}{note}
    {!!user && <><Block title="Profile"><V><Line k="Email" v={user.email ?? "Unknown"} /><Line k="Role" v="Super admin" /><Line k="Member since" v={when(profile?.created_at ?? user.created_at)} /></V><V c="gap-1"><T c="text-sm font-bold">Display name</T><Field accessibilityLabel="Display name" value={a.name} maxLength={60} onChangeText={a.setName} /></V><Btn disabled={a.busy === "name"} c="btn-primary action" onPress={() => void a.saveName()}>{a.busy === "name" ? "Saving" : "Save"}</Btn></Block>
      <Block title="Change password"><V c="gap-1"><T c="text-sm font-bold">New password</T><Field accessibilityLabel="New password" {...secret} value={a.pw} onChangeText={a.setPw} /></V><V c="gap-1"><T c="text-sm font-bold">Confirm new password</T><Field accessibilityLabel="Confirm new password" {...secret} value={a.pw2} onChangeText={a.setPw2} /></V><Btn disabled={a.busy === "pw"} c="action" onPress={() => void a.savePassword()}>{a.busy === "pw" ? "Updating" : "Update password"}</Btn></Block></>}
    <LookSettings plain /><Block title="Sign out"><T c="text-sm">This ends the sign-in on this phone only.</T><Btn disabled={out} c="action" onPress={() => void signOut()}>Sign out</Btn></Block></Page></Screen>;
}
