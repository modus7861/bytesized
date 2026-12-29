-- Accounts only, and one character per learner. Safe to run again.
-- 1. Nothing in the database answers anyone who is not signed in.
-- 2. The character lives in the learner's own profile row, so every device shows the same one.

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
