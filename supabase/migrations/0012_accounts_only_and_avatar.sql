-- Accounts only, and one character per learner. Safe to run again.
-- 1. Nothing in the database answers anyone who is not signed in.
-- 2. The character lives in the learner's own profile row, so every device shows the same one.
-- 3. A super admin account oversees and does not study: no practice, and no place on boards, quests or in anyone's circle.

-- ---------- the character ----------
alter table public.profiles add column if not exists avatar_id text, add column if not exists avatar_accessories text, add column if not exists avatar_updated_at timestamptz;
do $$ begin
 if not exists(select 1 from pg_constraint where conname='profiles_avatar_ok' and conrelid='public.profiles'::regclass) then
  alter table public.profiles add constraint profiles_avatar_ok check ((avatar_id is null) = (avatar_accessories is null) and (avatar_id is null) = (avatar_updated_at is null) and (avatar_id is null or avatar_id ~ '^[a-z]{2,12}$') and (avatar_accessories is null or avatar_accessories ~ '^[a-z]{2,12}(\.[a-z]{2,12}){2,3}$')); end if; end $$;
comment on column public.profiles.avatar_id is 'The character, such as shihtzu.';
comment on column public.profiles.avatar_accessories is 'Color, eyewear, gear and an earned frame, in that order: amber.glasses.zaabc.ring. The apps read it with packages/shared/avatar.ts.';
comment on column public.profiles.avatar_updated_at is 'When the learner chose it, by the server clock. The newest choice wins. Written by save_avatar only.';
grant select (avatar_id, avatar_accessories, avatar_updated_at) on public.profiles to authenticated;

/* A frame has to be earned before others see it. */
create or replace function public.earned_look(p_user uuid, p_look text) returns text language plpgsql stable security definer set search_path='' as $$
declare need int; begin
 if split_part(p_look,'.',6)='' then return p_look; end if;
 need := case split_part(p_look,'.',6) when 'ring' then 1 when 'circuit' then 3 when 'crest' then 6 when 'aurora' then 10 else 1000000 end;
 return case when public.quests_finished(p_user) < need then regexp_replace(p_look,'\.[a-z]+$','') else p_look end; end $$;
/*
 * Saves the caller's own character and answers with the one that counts. The app says how long ago the choice was made instead of when,
 * so a phone with a wrong clock can neither win nor lose by it. A choice made earlier than the saved one changes nothing.
 */
create or replace function public.save_avatar(p_id text, p_accessories text, p_age_ms bigint default 0) returns table(avatar_id text, avatar_accessories text, avatar_updated_at timestamptz) language plpgsql volatile security definer set search_path='' as $$
declare me uuid := auth.uid(); chosen timestamptz := now() - make_interval(secs => least(greatest(coalesce(p_age_ms,0),0), 315360000000)::double precision / 1000); saved boolean; begin
 if me is null then raise exception 'sign in first' using errcode='42501'; end if;
 if p_id is null or p_id !~ '^[a-z]{2,12}$' or p_accessories is null or p_accessories !~ '^[a-z]{2,12}(\.[a-z]{2,12}){2,3}$' then raise exception 'unknown character' using errcode='22023'; end if;
 update public.profiles p set avatar_id=p_id, avatar_accessories=p_accessories, avatar_updated_at=chosen where p.id=me and (p.avatar_updated_at is null or p.avatar_updated_at <= chosen); saved := found;
 if saved then update public.player_cards c set avatar=public.earned_look(me, 'v3.'||p_id||'.'||p_accessories), updated_at=now() where c.user_id=me; end if; -- boards and cheers show the same character
 return query select p.avatar_id, p.avatar_accessories, p.avatar_updated_at from public.profiles p where p.id=me; end $$;

/* Characters chosen before this update: from the sign-in data first, then from the leaderboard card. */
do $$ declare r record; at timestamptz; begin
 for r in select u.id, u.raw_user_meta_data->>'avatar' as look, u.raw_user_meta_data->>'avatar_at' as made from auth.users u join public.profiles p on p.id=u.id where p.avatar_id is null and u.raw_user_meta_data->>'avatar' ~ '^v3(\.[a-z]{2,12}){4,5}$' loop
  begin at := least(r.made::timestamptz, now()); exception when others then at := null; end;
  update public.profiles set avatar_id=split_part(r.look,'.',2), avatar_accessories=regexp_replace(r.look,'^v3\.[a-z]+\.',''), avatar_updated_at=coalesce(at, now()-interval '1 day') where id=r.id; end loop;
 update public.profiles p set avatar_id=split_part(c.avatar,'.',2), avatar_accessories=regexp_replace(c.avatar,'^v3\.[a-z]+\.',''), avatar_updated_at=now()-interval '1 day' from public.player_cards c where c.user_id=p.id and p.avatar_id is null and c.avatar <> 'v3.bot.cyan.none.none';
 -- an open app hears about a change at once. Learners only receive their own row
 if exists(select 1 from pg_publication where pubname='supabase_realtime' and not puballtables) and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='profiles') then alter publication supabase_realtime add table public.profiles; end if; end $$;

-- ---------- super admins only oversee ----------
create or replace function public.oversees(p_user uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.user_roles r where r.user_id=p_user and r.role='super_admin') $$;
create or replace function public.may_write(p_cert text default null) returns boolean language sql stable security definer set search_path='' as $$
 select not public.oversees(auth.uid()) and (a.status='active' or (a.status='partial' and not coalesce((a.policy->>'view_only')::boolean, false) and (p_cert is null or not a.policy ? 'tracks' or a.policy->'tracks' ? p_cert))) from public.access_of(auth.uid()) a $$;
/* A hidden card is on no board, in no circle, and gets and sends no cheers. */
create or replace function public.hide_overseer() returns trigger language plpgsql security definer set search_path='' as $$ begin if public.oversees(new.user_id) then new.hidden := true; end if; return new; end $$;
create or replace trigger trg_hide_overseer before insert or update on public.player_cards for each row execute function public.hide_overseer();
/* Giving or taking the role acts at once, also in an app that is open. */
create or replace function public.role_moved() returns trigger language plpgsql security definer set search_path='' as $$ declare who uuid := case tg_op when 'DELETE' then old.user_id else new.user_id end; begin
 update public.player_cards c set hidden=public.oversees(who) where c.user_id=who; update public.account_controls c set version=c.version+1 where c.user_id=who; return null; end $$;
create or replace trigger trg_role_moved after insert or delete on public.user_roles for each row execute function public.role_moved();
update public.player_cards c set hidden=true where not c.hidden and public.oversees(c.user_id);
create or replace function public.quest_shares(p_scope text, p_week date) returns table(user_id uuid, answers int, levels int, days int) language sql stable security definer set search_path='' as $$
 with s as (select x.user_id, x.cert_code, x.level, x.right_count, x.passed, (x.finished_at at time zone 'utc')::date as d from public.practice_sessions x
   where (p_scope='*' or x.cert_code=p_scope) and x.finished_at >= (p_week::timestamp at time zone 'utc') and x.finished_at < ((p_week+7)::timestamp at time zone 'utc') and not exists(select 1 from public.user_roles r where r.user_id=x.user_id and r.role='super_admin')),
 a as (select q.user_id, sum(q.r)::int as answers, count(*)::int as days from (select s.user_id, least(40, sum(s.right_count)) as r from s group by s.user_id, s.d having sum(s.right_count) > 0) q group by q.user_id)
 select a.user_id, a.answers, (select count(distinct (s.cert_code, s.level)) from s where s.user_id=a.user_id and s.passed and s.level is not null)::int, a.days from a $$;
do $$ declare f record; begin for f in select p.oid::regprocedure as sig from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('oversees','hide_overseer','role_moved') loop execute format('revoke execute on function %s from public, anon, authenticated', f.sig); end loop; end $$;

-- ---------- accounts only ----------
do $$ declare r record; begin for r in select tablename, policyname from pg_policies where schemaname='public' and roles && '{public,anon}'::name[] loop execute format('alter policy %I on public.%I to authenticated', r.policyname, r.tablename); end loop; end $$;
revoke all on all tables in schema public from anon;
/* Functions answer signed-in learners only. Whoever could call one before, apart from guests, still can. */
do $$ declare f record; begin
 for f in select p.oid, p.oid::regprocedure as sig from pg_proc p where p.pronamespace='public'::regnamespace and p.prokind='f' and not exists(select 1 from pg_depend d where d.objid=p.oid and d.deptype='e') and has_function_privilege('anon', p.oid, 'execute') loop
  if has_function_privilege('authenticated', f.oid, 'execute') then execute format('grant execute on function %s to authenticated', f.sig); end if;
  if has_function_privilege('service_role', f.oid, 'execute') then execute format('grant execute on function %s to service_role', f.sig); end if;
  execute format('revoke execute on function %s from public, anon', f.sig); end loop; end $$;
revoke execute on function public.earned_look(uuid,text) from public, anon, authenticated;
revoke execute on function public.save_avatar(text,text,bigint) from public, anon; grant execute on function public.save_avatar(text,text,bigint) to authenticated;

notify pgrst, 'reload schema';
