import { useAuth } from "@bytesized/shared/app/auth";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { useForgot } from "@bytesized/shared/app/reset";
import Character from "~/parts/Character";
import Screen from "~/parts/Screen";
import { Dots } from "~/parts/Skeleton";
import { Notice } from "~/parts/Status";
import { Btn, Field, go, H1, Icon, Link, Page, Row, T, V } from "~/ui/kit";

/** Asks for a reset link. It says the same whether or not the account exists. */
export default function ForgotPassword() {
  const look = useAvatar(); const { member } = useAuth(); const { email, setEmail, err, busy, sent, note, cool, send, tips } = useForgot();
  return <Screen at="/forgot-password" top="public"><Page>
    <V c="gap-3"><Row c="min-h-24 gap-4"><Character look={look} mood={sent ? "proud" : "encouraging"} size={96} /><H1 c="flex-1">{sent ? "Check your email" : "Forgot your password?"}</H1></Row><T>{sent ? "Tap the link in the newest email from ByteSized, then choose a new password." : "Enter the email you signed up with. We send you a link to set a new password. Your progress is not affected."}</T></V>
    <V c="card gap-5 p-5"><V c="gap-3"><V c="gap-1"><T c="text-sm font-bold">Email</T><Field accessibilityLabel="Email" inputMode="email" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" autoComplete="email" bad={!!err} value={email} onChangeText={setEmail} returnKeyType="send" onSubmitEditing={() => void send()} />{!!err && <Row accessibilityRole="alert" c="gap-1 text-sm text-miss"><Icon name="missed" c="size-4" /><T c="flex-1">{err}</T></Row>}</V>
        <Btn disabled={busy || cool > 0} c="btn-primary w-full" onPress={() => void send()}>{busy ? <Dots label="Sending your link" /> : cool > 0 ? `Send again in ${cool}s` : sent ? "Send again" : "Send reset link"}</Btn></V>
      {note && <Notice key={note.text} tone={note.kind === "err" ? "miss" : "ok"} alert={note.kind === "err"}>{note.text}</Notice>}
      {sent && tips.map(t => <T key={t} c="text-sm text-muted">{t}</T>)}
      <Link onPress={() => go(member ? "/account" : "/login", "navigate")}>{member ? "Back to Account" : "Back to log in"}</Link></V></Page></Screen>;
}
