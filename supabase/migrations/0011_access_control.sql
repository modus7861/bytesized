-- Super admins, remote activation, leases and the audit log. Adds only: no learner data is changed or removed, and every account starts as active. Idempotent.
-- After running it: 1) turn on the lease hook, 2) name the first super admin. docs/access-control.md has both steps.

-- ---------- who may use the Admin Console ----------
/* Rows are added in the SQL editor and nowhere else: no policy, grant or function lets the API write here. */
create table if not exists public.user_roles(
 user_id uuid not null references auth.users on delete cascade, role text not null check (role in ('super_admin')),
 granted_at timestamptz not null default now(), primary key(user_id, role));

-- ---------- the switch for each account ----------
create or replace function public.policy_ok(p jsonb) returns boolean language sql immutable set search_path='' as $$
 select jsonb_typeof(p)='object' and not exists(select 1 from jsonb_each(case when jsonb_typeof(p)='object' then p else '{}'::jsonb end) e where not case e.key
  when 'view_only' then jsonb_typeof(e.value)='boolean' when 'downloads' then jsonb_typeof(e.value)='boolean' when 'social' then jsonb_typeof(e.value)='boolean'
  when 'minutes' then jsonb_typeof(e.value)='number' and e.value::text ~ '^[0-9]{1,3}$' and e.value::text::int between 1 and 600
  when 'tracks' then jsonb_typeof(e.value)='array' and jsonb_array_length(e.value) between 1 and 4 and e.value <@ '["CC","SEC+","CYSA+","PT+"]'::jsonb else false end) $$;
create table if not exists public.account_controls(
 user_id uuid primary key references auth.users on delete cascade,
 status text not null default 'active' check (status in ('active','paused','partial','terminated')),
 partial_policy jsonb not null default '{}'::jsonb check (public.policy_ok(partial_policy)),
 lease_minutes int not null default 4320 check (lease_minutes between 5 and 20160), -- how long a phone may go without asking. 4320 is three days
 lease_expires_at timestamptz, -- when the newest lease given out ends
 clean_only boolean not null default false, -- also pause devices that report a debug build, an emulator, root access or a clock set back
 cohort text check (cohort ~ '^[a-z0-9][a-z0-9-]{0,29}$'),
 version bigint not null default 1, updated_by uuid, updated_at timestamptz not null default now());
/* An emergency stop for everyone, one cohort or one version of the app. */
create table if not exists public.release_pauses(
 kind text not null check (kind in ('all','cohort','build')), value text not null default '' check (length(value) <= 30),
 created_by uuid, created_at timestamptz not null default now(), primary key(kind, value), check ((kind='all') = (value='')));
/* What each device last said about itself. No location, no list of apps, nothing typed by the learner. */
create table if not exists public.account_devices(
 user_id uuid not null references auth.users on delete cascade, device_id uuid not null,
 platform text not null default '', build text not null default '', model text not null default '', os text not null default '',
 packs int not null default 0, pending int not null default 0, failed int not null default 0, last_sync timestamptz, flags text[] not null default '{}',
 first_seen timestamptz not null default now(), last_seen timestamptz not null default now(), primary key(user_id, device_id));
/* Kept even when the accounts in it are deleted, so it holds ids and no names. */
create table if not exists public.admin_audit_log(
 id bigint generated always as identity primary key, created_at timestamptz not null default now(),
 admin_id uuid, target_user_id uuid, action text not null, previous_state text, new_state text, reason text not null, detail jsonb not null default '{}'::jsonb);
create index if not exists ix_audit_target on public.admin_audit_log(target_user_id, id desc);

alter table public.user_roles enable row level security; alter table public.account_controls enable row level security; alter table public.release_pauses enable row level security;
alter table public.account_devices enable row level security; alter table public.admin_audit_log enable row level security;
drop policy if exists own_role_r on public.user_roles; create policy own_role_r on public.user_roles for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists own_control_r on public.account_controls; create policy own_control_r on public.account_controls for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists own_devices_r on public.account_devices; create policy own_devices_r on public.account_devices for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists closed on public.release_pauses; create policy closed on public.release_pauses for select to authenticated using (false);
drop policy if exists closed on public.admin_audit_log; create policy closed on public.admin_audit_log for select to authenticated using (false);
revoke all on public.user_roles, public.account_controls, public.release_pauses, public.account_devices, public.admin_audit_log from anon, authenticated;
grant select on public.user_roles, public.account_devices to authenticated;
grant select(user_id, status, partial_policy, lease_minutes, version) on public.account_controls to authenticated; -- not who changed it, and not the cohort
grant all on public.user_roles, public.account_controls, public.release_pauses, public.account_devices to service_role; grant select, insert on public.admin_audit_log to service_role;

create or replace function public.keep_log() returns trigger language plpgsql set search_path='' as $$ begin raise exception 'the audit log only grows' using errcode='42501'; end $$;
create or replace trigger trg_keep_log before update or delete on public.admin_audit_log for each row execute function public.keep_log();
create or replace trigger trg_keep_log_whole before truncate on public.admin_audit_log for each statement execute function public.keep_log();
create or replace function public.log_role() returns trigger language plpgsql security definer set search_path='' as $$ begin
 insert into public.admin_audit_log(admin_id, target_user_id, action, previous_state, new_state, reason)
 values(auth.uid(), case tg_op when 'DELETE' then old.user_id else new.user_id end, 'role', case tg_op when 'DELETE' then old.role end, case tg_op when 'INSERT' then new.role end, 'Changed in the database'); return null; end $$;
create or replace trigger trg_log_role after insert or delete on public.user_roles for each row execute function public.log_role();

create or replace function public.add_control() returns trigger language plpgsql security definer set search_path='' as $$ begin insert into public.account_controls(user_id) values(new.id) on conflict do nothing; return new; end $$;
create or replace trigger trg_add_control after insert on public.profiles for each row execute function public.add_control();
insert into public.account_controls(user_id) select id from public.profiles on conflict do nothing;

-- ---------- what an account may do right now ----------
/* The app names itself in a header, such as "bytesized-android/1.0.5;flags=dev,root". It is the app's own word, so it can only take access away. */
create or replace function public.client_said() returns table(known boolean, build text, flags text[]) language sql stable set search_path='' as $$
 with h as (select coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-client-info','') as v), m as (select regexp_match(v, '^bytesized-[a-z]+/([0-9.]{1,20})(?:;flags=([a-z_,]{0,60}))?$') as r from h)
 select m.r is not null, coalesce(m.r[1],''), coalesce(string_to_array(nullif(m.r[2],''),','),'{}'::text[]) from m $$;
create or replace function public.access_of(p_user uuid, out status text, out policy jsonb, out cause text) language plpgsql stable security definer set search_path='' as $$
declare c public.account_controls; me record; begin
 status := 'active'; policy := '{}'::jsonb; cause := 'account';
 if exists(select 1 from public.user_roles r where r.user_id=p_user and r.role='super_admin') then return; end if; -- the switch can never lock out the person who holds it
 select * into c from public.account_controls a where a.user_id=p_user; if found then status := c.status; end if;
 if status in ('paused','terminated') then return; end if;
 select * into me from public.client_said();
 if exists(select 1 from public.release_pauses p where p.kind='all' or (p.kind='cohort' and p.value=c.cohort) or (p.kind='build' and p.value=me.build)) then status := 'paused'; cause := 'release'; return; end if;
 if c.clean_only and p_user=auth.uid() and (not me.known or cardinality(me.flags) > 0) then status := 'paused'; cause := 'device'; return; end if;
 if status='partial' then policy := c.partial_policy; end if; end $$;
/* Whether the caller may store practice for an exam. Null means it belongs to no exam. */
create or replace function public.may_write(p_cert text default null) returns boolean language sql stable security definer set search_path='' as $$
 select a.status='active' or (a.status='partial' and not coalesce((a.policy->>'view_only')::boolean, false) and (p_cert is null or not a.policy ? 'tracks' or a.policy->'tracks' ? p_cert)) from public.access_of(auth.uid()) a $$;
create or replace function public.may_socialize() returns boolean language sql stable security definer set search_path='' as $$
 select a.status='active' or (a.status='partial' and coalesce((a.policy->>'social')::boolean, true)) from public.access_of(auth.uid()) a $$;
/* Reviewers and content admins lose the Studio while their account is held. */
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','reviewer')) and (select a.status from public.access_of(auth.uid()) a)='active' $$;

-- ---------- the switch, enforced on every write, from the app, the website or a script ----------
/* These narrow the policies that are already there. Reading and deleting your own data stays possible, so a pause never looks like lost progress. */
do $$ declare t record; begin
 for t in select * from (values ('user_misconceptions','cert_code'),('user_notes','cert_code'),('attempt_events','cert_code'),('user_tracks','cert_code'),('practice_sessions','cert_code'),('session_drafts','cert_code'),('practice_days','null'),
   ('user_progress','(select s.cert_code from public.scenarios s where s.id=scenario_id)'),('user_checkpoints','(select s.cert_code from public.scenarios s where s.id=scenario_id)')) v(tab, cert) loop
  execute format('drop policy if exists gate_add on public.%1$I; create policy gate_add on public.%1$I as restrictive for insert to authenticated with check (public.may_write(%2$s))', t.tab, t.cert);
  execute format('drop policy if exists gate_change on public.%1$I; create policy gate_change on public.%1$I as restrictive for update to authenticated using (public.may_write(%2$s)) with check (public.may_write(%2$s))', t.tab, t.cert);
 end loop; end $$;
drop policy if exists gate_add on public.domain_discussions; create policy gate_add on public.domain_discussions as restrictive for insert to authenticated with check ((select public.may_socialize()));
/* Cards, cheers and pins are written by functions that skip the policies, so these tables carry their own check. */
create or replace function public.check_social() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if auth.uid() is not null and not public.may_socialize() then raise exception 'paused by an administrator' using errcode='42501'; end if; return new; end $$;
create or replace trigger trg_check_social before insert or update on public.player_cards for each row execute function public.check_social();
create or replace trigger trg_check_social before insert or update on public.cheers for each row execute function public.check_social();
create or replace trigger trg_check_social before insert or update on public.circle_pins for each row execute function public.check_social();

-- ---------- leases ----------
/* Runs whenever Supabase signs a new access token, and puts the lease inside it. The token is signed with the project's own private key, so the app can check it with no connection
   and nobody else can write one. A lease that cannot be worked out is left out, and sign-in goes on. */
create or replace function public.lease_hook(event jsonb) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare u uuid := (event->>'user_id')::uuid; a record; c public.account_controls; ends timestamptz; begin
 select * into a from public.access_of(u); select * into c from public.account_controls x where x.user_id=u;
 if a.status='terminated' then return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'This account has been turned off by an administrator')); end if;
 ends := now() + case when a.status='paused' then interval '0' else make_interval(mins => coalesce(c.lease_minutes, 4320)) end;
 update public.account_controls x set lease_expires_at=ends where x.user_id=u;
 return jsonb_set(event, '{claims,lease}', jsonb_build_object('s', a.status, 'p', a.policy, 'v', coalesce(c.version, 1), 'u', floor(extract(epoch from ends))::bigint));
exception when others then return event; end $$;

/* The app's own question: may I go on? It also leaves what the console shows about this device. A held account may still ask, which is how it finds out that it may go on again. */
create or replace function public.my_access(p_device jsonb default null) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare u uuid := auth.uid(); a record; c public.account_controls; me record; d uuid; ends timestamptz; begin
 if u is null then raise exception 'not signed in' using errcode='42501'; end if;
 insert into public.account_controls(user_id) values(u) on conflict do nothing;
 if p_device is not null and p_device->>'id' ~ '^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$' then
  d := (p_device->>'id')::uuid; select * into me from public.client_said();
  insert into public.account_devices as x(user_id, device_id, platform, build, model, os, packs, pending, failed, last_sync, flags)
  values(u, d, left(coalesce(p_device->>'platform',''),20), left(coalesce(p_device->>'build',''),20), left(coalesce(p_device->>'model',''),60), left(coalesce(p_device->>'os',''),40),
   public.small(p_device->>'packs'), public.small(p_device->>'pending'), public.small(p_device->>'failed'), case when p_device->>'last_sync' ~ '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$' then least((p_device->>'last_sync')::timestamptz, now()) end, me.flags)
  on conflict(user_id, device_id) do update set platform=excluded.platform, build=excluded.build, model=excluded.model, os=excluded.os, packs=excluded.packs, pending=excluded.pending, failed=excluded.failed,
   last_sync=coalesce(excluded.last_sync, x.last_sync), flags=excluded.flags, last_seen=now();
  delete from public.account_devices x where x.user_id=u and x.device_id not in (select y.device_id from public.account_devices y where y.user_id=u order by y.last_seen desc limit 10);
 end if;
 select * into a from public.access_of(u); select * into c from public.account_controls x where x.user_id=u;
 ends := case when a.status in ('active','partial') then now() + make_interval(mins => c.lease_minutes) else now() end;
 return jsonb_build_object('status', a.status, 'policy', a.policy, 'cause', a.cause, 'version', c.version, 'until', floor(extract(epoch from ends))::bigint, 'now', floor(extract(epoch from now()))::bigint,
  'admin', exists(select 1 from public.user_roles r where r.user_id=u and r.role='super_admin')); end $$;
create or replace function public.small(p text) returns int language sql immutable set search_path='' as $$ select case when p ~ '^[0-9]{1,6}$' then p::int else 0 end $$;

-- ---------- the Admin Console ----------
/* The role, and the second step of sign-in for any admin who has set one up. */
create or replace function public.is_super_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='super_admin')
  and (coalesce(auth.jwt()->>'aal','')='aal2' or not exists(select 1 from auth.mfa_factors f where f.user_id=auth.uid() and f.status='verified')) $$;
create or replace function public.admin_only() returns void language plpgsql stable set search_path='' as $$ begin if not public.is_super_admin() then raise exception 'super admins only' using errcode='42501'; end if; end $$;
create or replace function public.admin_status() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('role', exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='super_admin'), 'open', public.is_super_admin(),
  'second_step', exists(select 1 from auth.mfa_factors f where f.user_id=auth.uid() and f.status='verified')) $$;
create or replace function public.admin_accounts(p_search text default '', p_status text default null, p_cert text default null, p_limit int default 50, p_offset int default 0)
returns table(user_id uuid, email text, name text, joined timestamptz, cert text, status text, held_by text, cohort text, is_admin boolean, last_seen timestamptz, packs int, pending int, failed int, platform text, build text, flags text[], lease_expires_at timestamptz, total bigint)
language plpgsql stable security definer set search_path='' as $$ begin perform public.admin_only();
 return query with x as (
  select u.id, u.email::text as email, coalesce(p.display_name,'') as name, u.created_at, case when u.raw_user_meta_data->>'path' in ('CC','SEC+','CYSA+','PT+') then u.raw_user_meta_data->>'path' end as cert, coalesce(c.status,'active') as status, c.cohort, c.lease_expires_at,
   exists(select 1 from public.user_roles r where r.user_id=u.id) as is_admin, d.last_seen, coalesce(d.packs,0) as packs, coalesce(d.pending,0) as pending, coalesce(d.failed,0) as failed, coalesce(d.platform,'') as platform, coalesce(d.build,'') as build, coalesce(d.flags,'{}') as flags,
   (select min(z.kind) from public.release_pauses z where z.kind='all' or (z.kind='cohort' and z.value=c.cohort) or (z.kind='build' and z.value=d.build)) as held_by
  from auth.users u left join public.profiles p on p.id=u.id left join public.account_controls c on c.user_id=u.id left join lateral (select * from public.account_devices y where y.user_id=u.id order by y.last_seen desc limit 1) d on true)
 select x.id, x.email, x.name, x.created_at, x.cert, x.status, case when not x.is_admin then x.held_by end, x.cohort, x.is_admin, x.last_seen, x.packs, x.pending, x.failed, x.platform, x.build, x.flags, x.lease_expires_at, count(*) over() from x
 where (coalesce(p_search,'')='' or strpos(lower(x.email||' '||x.name||' '||coalesce(x.cohort,'')||' '||x.build), lower(p_search)) > 0) and (p_status is null or x.status=p_status) and (p_cert is null or x.cert=p_cert)
 order by x.last_seen desc nulls last, x.created_at desc limit least(greatest(coalesce(p_limit,50),1),100) offset greatest(coalesce(p_offset,0),0); end $$;
create or replace function public.admin_account(p_user uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$ begin perform public.admin_only();
 return (select jsonb_build_object('user_id', u.id, 'email', u.email, 'name', coalesce(p.display_name,''), 'joined', u.created_at, 'cert', case when u.raw_user_meta_data->>'path' in ('CC','SEC+','CYSA+','PT+') then u.raw_user_meta_data->>'path' end,
  'is_admin', exists(select 1 from public.user_roles r where r.user_id=u.id),
  'control', (select jsonb_build_object('status',c.status,'policy',c.partial_policy,'lease_minutes',c.lease_minutes,'lease_expires_at',c.lease_expires_at,'clean_only',c.clean_only,'cohort',c.cohort,'version',c.version,'updated_at',c.updated_at) from public.account_controls c where c.user_id=u.id),
  'tracks', coalesce((select jsonb_agg(jsonb_build_object('cert',t.cert_code,'cleared',case when jsonb_typeof(t.data->'cleared')='number' then t.data->'cleared' else '0'::jsonb end,'updated_at',t.updated_at) order by t.updated_at desc) from public.user_tracks t where t.user_id=u.id),'[]'),
  'days', coalesce((select jsonb_agg(z.day order by z.day) from (select y.day from public.practice_days y where y.user_id=u.id order by y.day desc limit 800) z),'[]'),
  'sessions', coalesce((select jsonb_agg(to_jsonb(z) order by z.finished_at desc) from (select s.id, s.cert_code, s.mode, s.level, s.right_count, s.total, s.passed, s.finished_at from public.practice_sessions s where s.user_id=u.id order by s.finished_at desc limit 20) z),'[]'),
  'devices', coalesce((select jsonb_agg(to_jsonb(y) - 'user_id' order by y.last_seen desc) from public.account_devices y where y.user_id=u.id),'[]'),
  'log', coalesce((select jsonb_agg(to_jsonb(z) order by z.id desc) from (select l.id, l.created_at, l.action, l.previous_state, l.new_state, l.reason, l.detail, (select a.email from auth.users a where a.id=l.admin_id) as admin from public.admin_audit_log l where l.target_user_id=u.id order by l.id desc limit 50) z),'[]'))
  from auth.users u left join public.profiles p on p.id=u.id where u.id=p_user); end $$;
/* The switch itself. Everything it does is one transaction with its line in the audit log. Answers 'ok', or why nothing changed. */
create or replace function public.admin_set_access(p_user uuid, p_status text, p_reason text, p_policy jsonb default '{}'::jsonb, p_lease_minutes int default null, p_strict boolean default null, p_cohort text default null)
returns text language plpgsql volatile security definer set search_path='' as $$ declare old public.account_controls; new_policy jsonb := case when p_status='partial' then coalesce(p_policy,'{}'::jsonb) else '{}'::jsonb end; begin
 perform public.admin_only(); p_reason := btrim(coalesce(p_reason,''));
 if length(p_reason) not between 3 and 300 then return 'reason'; end if;
 if p_status is null or p_status not in ('active','paused','partial','terminated') or not public.policy_ok(new_policy) or (p_status='partial' and new_policy='{}'::jsonb) or coalesce(p_lease_minutes,60) not between 5 and 20160 or (p_cohort <> '' and p_cohort !~ '^[a-z0-9][a-z0-9-]{0,29}$') then return 'invalid'; end if;
 if not exists(select 1 from auth.users u where u.id=p_user) then return 'missing'; end if;
 if exists(select 1 from public.user_roles r where r.user_id=p_user) then return 'protected'; end if;
 insert into public.account_controls(user_id) values(p_user) on conflict do nothing; select * into old from public.account_controls c where c.user_id=p_user for update;
 update public.account_controls c set status=p_status, partial_policy=new_policy, lease_minutes=coalesce(p_lease_minutes, c.lease_minutes), clean_only=coalesce(p_strict, c.clean_only), cohort=case when p_cohort is null then c.cohort else nullif(p_cohort,'') end,
  version=c.version+1, updated_by=auth.uid(), updated_at=now() where c.user_id=p_user;
 if p_status='terminated' then update auth.users u set banned_until=now()+interval '100 years' where u.id=p_user; delete from auth.sessions s where s.user_id=p_user; -- Supabase itself now refuses this sign-in, and no lease can be renewed
 elsif old.status='terminated' then update auth.users u set banned_until=null where u.id=p_user; end if;
 insert into public.admin_audit_log(admin_id, target_user_id, action, previous_state, new_state, reason, detail) select auth.uid(), p_user, 'access', old.status, p_status, p_reason,
  jsonb_strip_nulls(jsonb_build_object('policy', nullif(new_policy,'{}'::jsonb), 'lease_minutes', nullif(coalesce(p_lease_minutes, old.lease_minutes), old.lease_minutes), 'clean_only', nullif(coalesce(p_strict, old.clean_only), old.clean_only), 'cohort', case when p_cohort is distinct from coalesce(old.cohort,'') then p_cohort end));
 return 'ok'; end $$;
create or replace function public.admin_set_pause(p_kind text, p_value text, p_on boolean, p_reason text) returns text language plpgsql volatile security definer set search_path='' as $$ declare was boolean; begin
 perform public.admin_only(); p_reason := btrim(coalesce(p_reason,'')); p_value := case when p_kind='all' then '' else btrim(coalesce(p_value,'')) end; if length(p_reason) not between 3 and 300 then return 'reason'; end if;
 if p_kind is null or p_on is null or not (case p_kind when 'all' then true when 'cohort' then p_value ~ '^[a-z0-9][a-z0-9-]{0,29}$' when 'build' then p_value ~ '^[0-9.]{1,20}$' else false end) then return 'invalid'; end if;
 was := exists(select 1 from public.release_pauses z where z.kind=p_kind and z.value=p_value); if was=p_on then return 'ok'; end if;
 if p_on then insert into public.release_pauses(kind, value, created_by) values(p_kind, p_value, auth.uid()); else delete from public.release_pauses z where z.kind=p_kind and z.value=p_value; end if;
 update public.account_controls c set version=c.version+1 where p_kind='all' or (p_kind='cohort' and c.cohort=p_value) or (p_kind='build' and exists(select 1 from public.account_devices d where d.user_id=c.user_id and d.build=p_value)); -- tells every open app to ask again
 insert into public.admin_audit_log(admin_id, action, previous_state, new_state, reason, detail) values(auth.uid(), 'release', case when was then 'paused' else 'active' end, case when p_on then 'paused' else 'active' end, p_reason, jsonb_build_object('kind', p_kind, 'value', p_value));
 return 'ok'; end $$;
create or replace function public.admin_overview() returns jsonb language plpgsql stable security definer set search_path='' as $$ begin perform public.admin_only();
 return jsonb_build_object('counts', (select jsonb_object_agg(z.status, z.n) from (select c.status, count(*) n from public.account_controls c group by c.status) z), 'pauses', coalesce((select jsonb_agg(jsonb_build_object('kind',z.kind,'value',z.value,'since',z.created_at) order by z.created_at) from public.release_pauses z),'[]'),
  'log', coalesce((select jsonb_agg(to_jsonb(z) order by z.id desc) from (select l.id, l.created_at, l.action, l.previous_state, l.new_state, l.reason, l.detail, (select a.email from auth.users a where a.id=l.admin_id) as admin, (select a.email from auth.users a where a.id=l.target_user_id) as target from public.admin_audit_log l order by l.id desc limit 50) z),'[]')); end $$;

do $$ declare f record; begin
 for f in select p.oid::regprocedure as sig, p.proname from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('policy_ok','small','client_said','access_of','keep_log','log_role','add_control','check_social','lease_hook','admin_only','is_super_admin','may_write','may_socialize','my_access','admin_status','admin_accounts','admin_account','admin_set_access','admin_set_pause','admin_overview') loop
  execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
  if f.proname in ('may_write','may_socialize','my_access','admin_status','admin_accounts','admin_account','admin_set_access','admin_set_pause','admin_overview') then execute format('grant execute on function %s to authenticated', f.sig); end if;
  if f.proname='lease_hook' and exists(select 1 from pg_roles where rolname='supabase_auth_admin') then execute format('grant execute on function %s to supabase_auth_admin', f.sig); end if;
 end loop;
 if exists(select 1 from pg_roles where rolname='supabase_auth_admin') then grant usage on schema public to supabase_auth_admin; end if;
 -- an open app hears about a change at once. Learners only receive their own row
 if exists(select 1 from pg_publication where pubname='supabase_realtime' and not puballtables) and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='account_controls') then alter publication supabase_realtime add table public.account_controls; end if;
end $$;

notify pgrst, 'reload schema';
