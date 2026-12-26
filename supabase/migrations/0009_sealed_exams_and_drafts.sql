-- Keeps each exam on its own reviewer, and saves unfinished activities. No learner data is changed or removed. Idempotent.

-- ---------- one exam and one reviewer per question ----------
-- The 20 sample questions get the tags they were missing. Their wording stays the same.
update public.scenarios s set payload = s.payload || t.tags
from (values
 ('CC','cc-log-bruteforce','{"at":["C5.2"],"src":["cc 5.2"],"vendor_track":"isc2_cc","reviewer_source_id":"cc"}'::jsonb),
 ('CC','cc-policy-least-priv','{"at":["C3.2"],"src":["cc 3.2"],"vendor_track":"isc2_cc","reviewer_source_id":"cc"}'::jsonb),
 ('CC','cc-badge-after-hours','{"at":["C1.4","C5.5"],"src":["cc 1.4"],"vendor_track":"isc2_cc","reviewer_source_id":"cc"}'::jsonb),
 ('CC','cc-ransomware-first-move','{"at":["C5.3"],"src":["cc 5.3"],"vendor_track":"isc2_cc","reviewer_source_id":"cc"}'::jsonb),
 ('CC','cc-public-bucket','{"at":["C1.1","C4.3"],"src":["cc 4.3"],"vendor_track":"isc2_cc","reviewer_source_id":"cc"}'::jsonb),
 ('SEC+','sec-cmd-block-ip','{"at":["S4.5"],"src":["secplus 4.5"],"vendor_track":"security_plus","reviewer_source_id":"secplus"}'::jsonb),
 ('SEC+','sec-policy-mfa','{"at":["S4.6"],"src":["secplus 4.6"],"vendor_track":"security_plus","reviewer_source_id":"secplus"}'::jsonb),
 ('SEC+','sec-sqli-web-log','{"at":["S2.3","S2.4"],"src":["secplus 2.3"],"vendor_track":"security_plus","reviewer_source_id":"secplus"}'::jsonb),
 ('SEC+','sec-verify-hash','{"at":["S1.4"],"src":["secplus 1.4"],"vendor_track":"security_plus","reviewer_source_id":"secplus"}'::jsonb),
 ('SEC+','sec-ceo-wire','{"at":["S2.2","S5.6"],"src":["secplus 2.2"],"vendor_track":"security_plus","reviewer_source_id":"secplus"}'::jsonb),
 ('CYSA+','cysa-log-beacon','{"at":["Y1.2"],"src":["cysa 1.2"],"vendor_track":"cysa_plus","reviewer_source_id":"cysa"}'::jsonb),
 ('CYSA+','cysa-cmd-grep','{"at":["Y1.3"],"src":["cysa 1.3"],"vendor_track":"cysa_plus","reviewer_source_id":"cysa"}'::jsonb),
 ('CYSA+','cysa-success-after-failures','{"at":["Y1.2","Y3.3"],"src":["cysa 1.2"],"vendor_track":"cysa_plus","reviewer_source_id":"cysa"}'::jsonb),
 ('CYSA+','cysa-capture-host','{"at":["Y1.3"],"src":["cysa 1.3"],"vendor_track":"cysa_plus","reviewer_source_id":"cysa"}'::jsonb),
 ('CYSA+','cysa-alert-priority','{"at":["Y3.3"],"src":["cysa 3.3"],"vendor_track":"cysa_plus","reviewer_source_id":"cysa"}'::jsonb),
 ('PT+','pt-cmd-nmap','{"at":["P2.4"],"src":["rc 2.2"],"vendor_track":"pentest_plus","reviewer_source_id":"rc"}'::jsonb),
 ('PT+','pt-policy-roe','{"at":["P1.1"],"src":["pentest 1.1"],"vendor_track":"pentest_plus","reviewer_source_id":"pentest"}'::jsonb),
 ('PT+','pt-out-of-scope-hosts','{"at":["P1.1"],"src":["pentest 1.1"],"vendor_track":"pentest_plus","reviewer_source_id":"pentest"}'::jsonb),
 ('PT+','pt-list-smb-shares','{"at":["P2.2"],"src":["rc 3.1"],"vendor_track":"pentest_plus","reviewer_source_id":"rc"}'::jsonb),
 ('PT+','pt-found-pii','{"at":["P1.2","P1.4"],"src":["pentest 1.4"],"vendor_track":"pentest_plus","reviewer_source_id":"pentest"}'::jsonb)
) t(cert_code, slug, tags) where s.cert_code=t.cert_code and s.slug=t.slug and not s.payload ? 'vendor_track';

create or replace function public.sealed(cert text, p jsonb) returns boolean language sql immutable set search_path='' as $$
 select case when not p ? 'vendor_track' and not p ? 'reviewer_source_id' then true else coalesce(
  p->>'vendor_track' = case cert when 'CC' then 'isc2_cc' when 'SEC+' then 'security_plus' when 'CYSA+' then 'cysa_plus' when 'PT+' then 'pentest_plus' end
  and p->>'reviewer_source_id' = any(case cert when 'CC' then array['cc'] when 'SEC+' then array['secplus'] when 'CYSA+' then array['cysa'] when 'PT+' then array['pentest','rc'] end)
  and jsonb_typeof(p->'src')='array' and jsonb_array_length(p->'src')>0
  and not exists(select 1 from jsonb_array_elements_text(p->'src') x where split_part(x,' ',1) <> all(case cert when 'CC' then array['cc'] when 'SEC+' then array['secplus'] when 'CYSA+' then array['cysa'] else array['pentest','rc'] end)), false) end $$;
alter table public.scenarios drop constraint if exists scenarios_sealed;
alter table public.scenarios add constraint scenarios_sealed check (public.sealed(cert_code, payload));
alter table public.scenarios drop constraint if exists scenarios_published_tagged;
alter table public.scenarios add constraint scenarios_published_tagged check (status<>'published' or payload ? 'vendor_track') not valid; -- applies to every new or changed row

-- ---------- unfinished activities, one row per learner and activity ----------
create table if not exists public.session_drafts(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 key text not null check (key ~ '^[A-Za-z0-9+:._-]{1,80}$'), cert_code text references public.certifications(code),
 data jsonb not null default '{}' check (jsonb_typeof(data)='object' and pg_column_size(data) <= 100000),
 updated_at timestamptz not null default now(), primary key(user_id, key));
drop trigger if exists trg_keep_newest on public.session_drafts;
create trigger trg_keep_newest before insert or update on public.session_drafts for each row execute function public.keep_newest();
alter table public.session_drafts enable row level security;
drop policy if exists own_session_drafts on public.session_drafts;
create policy own_session_drafts on public.session_drafts for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
revoke all on public.session_drafts from anon, authenticated;
grant select, insert, update, delete on public.session_drafts to authenticated;
grant all on public.session_drafts to service_role;
revoke execute on function public.sealed(text,jsonb) from public, anon;
grant execute on function public.sealed(text,jsonb) to authenticated, service_role;

notify pgrst, 'reload schema';
