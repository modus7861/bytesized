import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { sb } from "../lib/supabase";
import type { Cert } from "../../shared/types";
import { usePath } from "../lib/prefs";
import { useAuth } from "../lib/auth";
import Character, { HOSTS } from "../components/Character";
import CertTabs from "../components/CertTabs";
import { ListSkeleton } from "../components/Skeleton";
import { Notice } from "../components/Status";
import Notes from "../components/Notes";
import { nameOf } from "../data/tracks";
import { envOk } from "../lib/env";

const DOMAINS = ["General", "Threats and attacks", "Access control", "Logs and monitoring", "Incident response", "Testing and scope"];
type Post = { id: string; user_id: string; cert_code: string; domain: string | null; body: string; created_at: string };
const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

export default function Discuss() {
  const path = usePath(); const [view, setCert] = useState<Cert | null>(null); const cert = view ?? path ?? "CC"; const [domain, setDomain] = useState("All"); const [posts, setPosts] = useState<Post[]>([]);
  const { ready, user, profile } = useAuth(); const signedIn = ready ? !!user : null; const staff = !!profile && profile.role !== "learner"; const [body, setBody] = useState(""); const [postDomain, setPostDomain] = useState(DOMAINS[0]);
  const [loading, setLoading] = useState(true); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!envOk || !user) { setPosts([]); setLoading(false); return; }
    setLoading(true); setErr("");
    try {
      let q = sb.from("domain_discussions").select("id,user_id,cert_code,domain,body,created_at").eq("cert_code", cert).order("created_at", { ascending: false }).limit(50);
      if (domain !== "All") q = q.eq("domain", domain);
      const { data, error } = await q; if (error) throw error; setPosts((data ?? []) as Post[]);
    } catch { setErr("Could not load discussions."); setPosts([]); } finally { setLoading(false); }
  }, [cert, domain, user]);
  useEffect(() => { load(); }, [load]);

  const post = async () => {
    const text = body.trim(); if (text.length < 3 || busy) return; setBusy(true); setErr("");
    const { error } = await sb.from("domain_discussions").insert({ cert_code: cert, domain: postDomain, body: text.slice(0, 1000) });
    setBusy(false); if (error) return setErr("Your post was not sent. It is still here, so try again."); setBody(""); load();
  };
  const remove = async (id: string) => { const { error } = await sb.from("domain_discussions").delete().eq("id", id); if (error) setErr("Could not delete that post."); else load(); };

  return <main className="page">
    <h1 className="title">Notes</h1>
    <CertTabs value={cert} onPick={setCert} />
    <Notes key={cert} cert={cert} />
    <h2 className="heading">Discussion</h2>
    <p className="text-sm text-muted">Talk through concepts, tools and mistakes. Do not post real exam questions or answers.</p>
    <label className="block text-sm font-bold">Domain filter
      <select className="field mt-1 block font-normal" value={domain} onChange={e => setDomain(e.target.value)}><option>All</option>{DOMAINS.map(d => <option key={d}>{d}</option>)}</select></label>
    {signedIn ? <div className="space-y-3 card p-4">
      <label className="block text-sm font-bold">Topic<select className="field mt-1 block font-normal" value={postDomain} onChange={e => setPostDomain(e.target.value)}>{DOMAINS.map(d => <option key={d}>{d}</option>)}</select></label>
      <label className="block text-sm font-bold">Your post<textarea className="field mt-1 min-h-24 font-normal" maxLength={1000} value={body} onChange={e => setBody(e.target.value)} /></label>
      <div className="flex items-center gap-3"><button disabled={busy || body.trim().length < 3} className="btn btn-primary action" onClick={post}>{busy ? "Posting" : "Post"}</button><span className="text-sm">{body.length}/1000</span></div></div>
      : <p className="card p-4">{signedIn === null ? "Checking sign-in." : <><Link className="font-bold text-primary underline underline-offset-4" to="/login" state={{ from: { pathname: "/discuss" } }}>Log in</Link> to read and post. Discussions need an account so posts can be moderated.</>}</p>}
    {err && <Notice tone="miss" alert>{err} <button className="link" onClick={load}>Try again</button></Notice>}
    {loading ? <ListSkeleton rows={2} label="Loading posts" /> : signedIn && !err && !posts.length ? <div className="flex items-center gap-4"><Character look={HOSTS[cert].look} size={72} /><p>No posts in {nameOf(cert)} yet. Start the first thread.</p></div> : null}
    <ul className="space-y-3">{posts.map(p => <li key={p.id} className="card p-4">
      <p className="text-sm font-bold">{p.domain ?? "General"} <span className="font-normal">{ago(p.created_at)}</span></p><p className="mt-1 whitespace-pre-wrap break-words">{p.body}</p>
      {(staff || p.user_id === user?.id) && <button className="link text-sm" onClick={() => remove(p.id)}>Delete</button>}</li>)}</ul>
  </main>;
}
