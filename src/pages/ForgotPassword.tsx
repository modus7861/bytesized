import { Link } from "react-router-dom";
import { useAuth } from "@bytesized/shared/app/auth";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { useForgot } from "@bytesized/shared/app/reset";
import Character from "../components/Character";
import Icon from "../components/Icon";
import { Dots } from "../components/Skeleton";
import { Notice } from "../components/Status";

/** Asks for a reset link. It says the same whether or not the account exists. */
export default function ForgotPassword() {
  const look = useAvatar(); const { member } = useAuth(); const { email, setEmail, err, busy, sent, note, cool, send, tips } = useForgot();
  return <main className="page"><section><div className="flex min-h-24 items-center gap-4"><Character look={look} mood={sent ? "proud" : "encouraging"} size={96} /><h1 className="title max-[379px]:text-3xl">{sent ? "Check your email" : "Forgot your password?"}</h1></div>
      <p className="mt-3 max-w-prose">{sent ? "Tap the link in the newest email from ByteSized, then choose a new password." : "Enter the email you signed up with. We send you a link to set a new password. Your progress is not affected."}</p></section>
    <section className="card space-y-5 p-5"><form noValidate className="space-y-3" onSubmit={e => { e.preventDefault(); void send(); }}>
        <div><label htmlFor="email" className="mb-1 block text-sm font-bold">Email</label><input id="email" type="email" className="field" value={email} autoComplete="email" aria-invalid={!!err} aria-describedby={err ? "email-e" : undefined} onChange={e => setEmail(e.target.value)} />{err && <p id="email-e" role="alert" className="mt-1 flex items-center gap-1 text-sm text-miss"><Icon name="missed" className="size-4" />{err}</p>}</div>
        <button disabled={busy || cool > 0} className="btn btn-primary w-full">{busy ? <Dots label="Sending your link" /> : cool > 0 ? `Send again in ${cool}s` : sent ? "Send again" : "Send reset link"}</button></form>
      {note && <Notice tone={note.kind === "err" ? "miss" : "ok"} alert={note.kind === "err"}>{note.text}</Notice>}
      {sent && <ul className="space-y-2 text-sm text-muted">{tips.map(t => <li key={t}>{t}</li>)}</ul>}
      <Link className="link" to={member ? "/account" : "/login"}>{member ? "Back to Account" : "Back to log in"}</Link></section></main>;
}
