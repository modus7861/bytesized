import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { envOk } from "@bytesized/shared/app/env";
import { usePath } from "@bytesized/shared/app/prefs";
import { sb } from "@bytesized/shared/app/supabase";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { ago, DOMAINS } from "@bytesized/shared/copy/words";
import type { Cert } from "@bytesized/shared/types";
import Character, { HOSTS } from "~/parts/Character";
import { CertTabs, Select, Word } from "~/parts/Controls";
import Notes from "~/parts/Notes";
import Screen from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { Notice } from "~/parts/Status";
import { Btn, Field, go, H1, H2, Link, Page, Row, T, V } from "~/ui/kit";

type Post = { id: string; user_id: string; cert_code: string; domain: string | null; body: string; created_at: string };
const topics = DOMAINS.map(d => [d, d] as const);
/** Private notes, and a moderated discussion for each exam. */
export default function Discuss() {
  const path = usePath(); const [view, setCert] = useState<Cert | null>(null); const cert = view ?? path ?? "CC"; const [domain, setDomain] = useState("All"); const [posts, setPosts] = useState<Post[]>([]); const { ready, user, profile } = useAuth(); const signedIn = ready ? !!user : null; const staff = !!profile && profile.role !== "learner"; const [body, setBody] = useState(""); const [postDomain, setPostDomain] = useState<string>(DOMAINS[0]); const [loading, setLoading] = useState(true); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const uid = user?.id;
  const load = useCallback(async () => { if (!envOk || !uid) { setPosts([]); setLoading(false); return; } setLoading(true); setErr("");
    try { let q = sb.from("domain_discussions").select("id,user_id,cert_code,domain,body,created_at").eq("cert_code", cert).order("created_at", { ascending: false }).limit(50); if (domain !== "All") q = q.eq("domain", domain); const { data, error } = await q; if (error) throw error; setPosts((data ?? []) as Post[]); } catch { setErr("Could not load discussions."); setPosts([]); } finally { setLoading(false); } }, [cert, domain, uid]);
  useEffect(() => { void load(); }, [load]);
  const post = async () => { const text = body.trim(); if (text.length < 3 || busy) return; setBusy(true); setErr(""); const { error } = await sb.from("domain_discussions").insert({ cert_code: cert, domain: postDomain, body: text.slice(0, 1000) }); setBusy(false); if (error) return setErr("Your post was not sent. It is still here, so try again."); setBody(""); void load(); };
  const remove = async (id: string) => { const { error } = await sb.from("domain_discussions").delete().eq("id", id); if (error) setErr("Could not delete that post."); else void load(); };
  return <Screen at="/discuss" top="inner" title="Notes"><Page><H1>Notes</H1><CertTabs value={cert} onPick={setCert} /><Notes key={cert} cert={cert} /><H2>Discussion</H2><T c="text-sm text-muted">Talk through concepts, tools and mistakes. Do not post real exam questions or answers.</T><Select label="Domain filter" value={domain} options={[["All", "All"], ...topics]} onPick={setDomain} />
    {signedIn ? <V c="card gap-3 p-4"><Select label="Topic" value={postDomain} options={topics} onPick={setPostDomain} /><V c="gap-1"><T c="text-sm font-bold">Your post</T><Field accessibilityLabel="Your post" multiline c="min-h-24" maxLength={1000} value={body} onChangeText={setBody} /></V><Row c="gap-3"><Btn disabled={busy || body.trim().length < 3} c="btn-primary flex-1" onPress={() => void post()}>{busy ? "Posting" : "Post"}</Btn><T c="text-sm">{body.length}/1000</T></Row></V>
      : <V c="card p-4">{signedIn === null ? "Checking sign-in." : <T><Word onPress={() => go("/login?from=/discuss")}>Log in</Word> to read and post. Discussions need an account so posts can be moderated.</T>}</V>}
    {!!err && <Notice tone="miss" alert>{err} <Word onPress={() => void load()}>Try again</Word></Notice>}{loading ? <ListSkeleton rows={2} label="Loading posts" /> : signedIn && !err && !posts.length ? <Row c="gap-4"><Character look={HOSTS[cert].look} size={72} /><T c="flex-1">No posts in {nameOf(cert)} yet. Start the first thread.</T></Row> : null}
    <V c="gap-3">{posts.map(p => <V key={p.id} c="card gap-1 p-4"><T c="text-sm font-bold">{p.domain ?? "General"} <T c="font-normal">{ago(p.created_at)}</T></T><T selectable>{p.body}</T>{(staff || p.user_id === uid) && <Link c="text-sm" onPress={() => void remove(p.id)}>Delete</Link>}</V>)}</V></Page></Screen>;
}
