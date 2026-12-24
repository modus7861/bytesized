-- Opt-in leaderboards, weekly quests, preset study cheers and study circles. Adds only: no existing row is changed. Idempotent. Needs 0007.
-- Privacy: learners pick a new handle, start off the boards, and other learners only ever see what the functions below return.

-- ---------- what a learner chooses to show ----------
create table if not exists public.player_cards(
 user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 handle text not null check (handle ~ '^[A-Za-z][A-Za-z0-9_]{2,19}$'),
 avatar text not null default 'v3.bot.cyan.none.none' check (avatar ~ '^v3(\.[a-z]{2,12}){4,5}$'),
 show_on_leaderboard boolean not null default false, cheers_on boolean not null default true,
 invite_code text not null unique, hidden boolean not null default false, -- hidden is for moderators
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create unique index if not exists ux_player_handle on public.player_cards(lower(handle));

-- ---------- one private row per finished session ----------
create table if not exists public.practice_sessions(
 id uuid primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
 cert_code text not null references public.certifications(code),
 mode text not null check (mode in ('level','checkpoint','retention','refresher','recall','incident')),
 level smallint check (level between 1 and 100), right_count smallint not null check (right_count >= 0), total smallint not null check (total between 1 and 10),
 passed boolean not null default false, finished_at timestamptz not null, created_at timestamptz not null default now(),
 check (right_count <= total), check ((mode in ('level','checkpoint')) = (level is not null)), check (level is null or (level % 5 = 0) = (mode = 'checkpoint')));
create index if not exists ix_ps_cert_time on public.practice_sessions(cert_code, finished_at);
create index if not exists ix_ps_user_time on public.practice_sessions(user_id, finished_at);

-- ---------- quests, cheers and circles ----------
create table if not exists public.quests(
 week date not null, scope text not null check (scope in ('*','CC','SEC+','CYSA+','PT+')), -- '*' is everyone
 metric text not null check (metric in ('answers','levels','days')), goal int not null check (goal > 0), completed_at timestamptz, primary key(week, scope));
create table if not exists public.cheers(
 id bigint generated always as identity primary key, from_id uuid not null references auth.users on delete cascade, to_id uuid not null references auth.users on delete cascade,
 phrase text not null check (phrase in ('sharp','checkpoint','log','steady','comeback','streak')), -- presets only. The words live in the app
 sent_on date not null default (now() at time zone 'utc')::date, seen boolean not null default false, created_at timestamptz not null default now(),
 check (from_id <> to_id), unique(from_id, to_id, sent_on));
create index if not exists ix_cheers_to on public.cheers(to_id, created_at desc);
create table if not exists public.circle_pins(
 user_id uuid not null references auth.users on delete cascade, friend_id uuid not null references auth.users on delete cascade,
 via_code boolean not null default false, created_at timestamptz not null default now(), primary key(user_id, friend_id), check (user_id <> friend_id));
create index if not exists ix_pins_friend on public.circle_pins(friend_id);

-- ---------- access: everything is private, and changes go through the functions ----------
alter table public.player_cards enable row level security; alter table public.practice_sessions enable row level security; alter table public.quests enable row level security;
alter table public.cheers enable row level security; alter table public.circle_pins enable row level security;
do $$ declare p record; begin
 for p in select * from (values
  ('player_cards','own_card_r','select','user_id=(select auth.uid())'), ('practice_sessions','own_sessions_r','select','user_id=(select auth.uid())'),
  ('circle_pins','own_pins_r','select','user_id=(select auth.uid())'), ('cheers','own_cheers_r','select','from_id=(select auth.uid())')) v(t,n,c,q) loop
  if not exists(select 1 from pg_policies where schemaname='public' and tablename=p.t and policyname=p.n) then execute format('create policy %I on public.%I for %s to authenticated using (%s)', p.n, p.t, p.c, p.q); end if;
 end loop;
 if not exists(select 1 from pg_policies where schemaname='public' and policyname='own_sessions_w') then create policy own_sessions_w on public.practice_sessions for insert to authenticated with check (user_id=(select auth.uid())); end if;
 if not exists(select 1 from pg_policies where schemaname='public' and policyname='p_quests_r') then create policy p_quests_r on public.quests for select using (true); end if;
end $$;
revoke all on public.player_cards, public.practice_sessions, public.quests, public.cheers, public.circle_pins from anon, authenticated;
grant select, insert on public.practice_sessions to authenticated;
grant select on public.player_cards, public.circle_pins to authenticated; -- cheers and quests are read through the functions
grant all on public.player_cards, public.practice_sessions, public.quests, public.cheers, public.circle_pins to service_role;

-- ---------- scoring ----------
create or replace function public.week_start(at timestamptz default now()) returns timestamptz language sql stable set search_path='' as $$ select date_trunc('week', at at time zone 'utc') at time zone 'utc' $$;
/* 10 XP a right answer, 40 of them a day at most. 40 XP a study day. 50 XP for a level and 100 XP for a Checkpoint, the first time each is passed. Speed never counts.
   Without a start date it also counts levels passed before sessions were recorded, read from the learner's saved best scores. */
create or replace function public.squad_scores(p_cert text, p_since timestamptz) returns table(user_id uuid, xp int, levels int, checks int, last timestamptz) language sql stable security definer set search_path='' as $$
 with s as (select x.user_id, x.level, x.right_count, x.passed, x.finished_at from public.practice_sessions x where x.cert_code=p_cert),
 daily as (select d.user_id, sum(d.r)::int as answers, count(*)::int as days, max(d.last) as last from (
   select s.user_id, least(40, sum(s.right_count)) as r, max(s.finished_at) as last from s where p_since is null or s.finished_at >= p_since group by s.user_id, (s.finished_at at time zone 'utc')::date having sum(s.right_count) > 0) d group by d.user_id),
 firsts as (select s.user_id, s.level::int as level, min(s.finished_at) as at from s where s.passed and s.level is not null group by s.user_id, s.level),
 older as (select t.user_id, b.key::int as level, t.updated_at as at from public.user_tracks t cross join lateral jsonb_each(case when jsonb_typeof(t.data->'best')='object' then t.data->'best' else '{}'::jsonb end) b
   where p_since is null and t.cert_code=p_cert and case when b.key ~ '^[1-9][0-9]?$|^100$' and jsonb_typeof(b.value)='number' then (b.value)::numeric >= case when b.key::int % 5 = 0 then 70 else 60 end else false end),
 cleared as (select u.user_id, u.level, max(u.at) as at from (select * from firsts where p_since is null or firsts.at >= p_since union all select * from older) u group by u.user_id, u.level),
 won as (select c.user_id, (count(*) filter (where c.level % 5 <> 0))::int as levels, (count(*) filter (where c.level % 5 = 0))::int as checks, max(c.at) as last from cleared c group by c.user_id)
 select coalesce(d.user_id, w.user_id), coalesce(d.answers,0)*10 + coalesce(d.days,0)*40 + coalesce(w.levels,0)*50 + coalesce(w.checks,0)*100, coalesce(w.levels,0), coalesce(w.checks,0), greatest(d.last, w.last) from daily d full join won w on w.user_id=d.user_id $$;

/* The public board. Only opted-in learners, only these columns, dates to the day. A signed-in learner also gets their own row, without a rank while they are off the board. */
create or replace function public.leaderboard(p_cert text, p_weekly boolean default true, p_limit int default 50)
returns table(place bigint, display_name text, avatar_config text, track_id text, xp_or_mastery_score int, levels_cleared int, checkpoints_passed int, updated_at date, is_me boolean) language sql stable security definer set search_path='' as $$
 with s as (select * from public.squad_scores(p_cert, case when p_weekly then public.week_start() end)),
 board as (select rank() over (order by s.xp desc) as place, s.user_id from s join public.player_cards c on c.user_id=s.user_id where c.show_on_leaderboard and not c.hidden and s.xp > 0)
 select b.place, c.handle, c.avatar, p_cert, s.xp, s.levels, s.checks, (s.last at time zone 'utc')::date, coalesce(s.user_id=(select auth.uid()), false)
 from s left join board b on b.user_id=s.user_id left join public.player_cards c on c.user_id=s.user_id
 where b.place <= least(greatest(coalesce(p_limit,50),1),100) or s.user_id=(select auth.uid()) order by b.place nulls last, lower(c.handle) limit 101 $$;

-- ---------- quests ----------
create or replace function public.quest_shares(p_scope text, p_week date) returns table(user_id uuid, answers int, levels int, days int) language sql stable security definer set search_path='' as $$
 with s as (select x.user_id, x.cert_code, x.level, x.right_count, x.passed, (x.finished_at at time zone 'utc')::date as d from public.practice_sessions x
   where (p_scope='*' or x.cert_code=p_scope) and x.finished_at >= (p_week::timestamp at time zone 'utc') and x.finished_at < ((p_week+7)::timestamp at time zone 'utc')),
 a as (select q.user_id, sum(q.r)::int as answers, count(*)::int as days from (select s.user_id, least(40, sum(s.right_count)) as r from s group by s.user_id, s.d having sum(s.right_count) > 0) q group by q.user_id)
 select a.user_id, a.answers, (select count(distinct (s.cert_code, s.level)) from s where s.user_id=a.user_id and s.passed and s.level is not null)::int, a.days from a $$;
create or replace function public.quest_total(p_scope text, p_week date, p_metric text) returns int language sql stable security definer set search_path='' as $$
 select coalesce(sum(case p_metric when 'answers' then q.answers when 'levels' then q.levels else q.days end),0)::int from public.quest_shares(p_scope, p_week) q $$;
/* The kind of goal changes each week. Its size follows how many learners practiced the week before, so a small group can finish too. */
create or replace function public.ensure_quests(p_week date) returns void language plpgsql security definer set search_path='' as $$
declare s text; m text := (array['answers','levels','days'])[1 + ((p_week - date '2024-01-01') / 7) % 3]; n int; begin
 if (select count(*) from public.quests q where q.week=p_week) = 5 then return; end if;
 foreach s in array array['*','CC','SEC+','CYSA+','PT+'] loop
  select greatest(2, count(*)) into n from public.quest_shares(s, p_week-7);
  insert into public.quests(week, scope, metric, goal) values(p_week, s, m, n * case m when 'answers' then 60 when 'levels' then 4 else 3 end) on conflict do nothing;
 end loop; end $$;
create or replace function public.quest_status() returns table(track_id text, metric text, goal int, progress int, learners int, mine int, completed boolean, ends_on date) language plpgsql security definer set search_path='' as $$
declare w date := (public.week_start() at time zone 'utc')::date; begin
 perform public.ensure_quests(w);
 return query select nullif(q.scope,'*'), q.metric, q.goal, public.quest_total(q.scope, w, q.metric), (select count(*) from public.quest_shares(q.scope, w))::int,
  coalesce((select case q.metric when 'answers' then x.answers when 'levels' then x.levels else x.days end from public.quest_shares(q.scope, w) x where x.user_id=auth.uid()),0), q.completed_at is not null, w+7
  from public.quests q where q.week=w order by q.scope <> '*', q.scope; end $$;
/* Finished quests this learner took part in. They unlock character frames. */
create or replace function public.quests_finished(p_user uuid) returns int language sql stable security definer set search_path='' as $$
 select count(*)::int from public.quests q where q.completed_at is not null and exists(select 1 from public.practice_sessions x where x.user_id=p_user and x.right_count > 0 and (q.scope='*' or x.cert_code=q.scope)
  and x.finished_at >= (q.week::timestamp at time zone 'utc') and x.finished_at < ((q.week+7)::timestamp at time zone 'utc')) $$;

/* The server decides what counts: whose session it is, when it can have happened, and whether it passed. A script gets 150 a day, then nothing more is kept. */
create or replace function public.check_session() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if auth.uid() is not null then new.user_id := auth.uid(); end if;
 if (select count(*) from public.practice_sessions s where s.user_id=new.user_id and s.created_at > now()-interval '1 day') >= 150 then return null; end if;
 new.created_at := now(); new.finished_at := least(greatest(new.finished_at, now()-interval '30 days'), now());
 new.passed := new.total >= 5 and new.right_count::numeric/new.total >= case new.mode when 'level' then 0.6 else 0.7 end; return new; end $$;
create or replace trigger trg_check_session before insert on public.practice_sessions for each row execute function public.check_session();
create or replace function public.advance_quests() returns trigger language plpgsql security definer set search_path='' as $$
declare w date := (public.week_start(new.finished_at) at time zone 'utc')::date; begin
 perform public.ensure_quests(w);
 update public.quests q set completed_at=now() where q.week=w and q.scope in ('*', new.cert_code) and q.completed_at is null and public.quest_total(q.scope, w, q.metric) >= q.goal; return null; end $$;
create or replace trigger trg_advance_quests after insert on public.practice_sessions for each row execute function public.advance_quests();

-- ---------- the learner's own card ----------
create or replace function public.new_invite_code() returns text language sql volatile set search_path='' as $$ select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(uuid_send(gen_random_uuid()), 0) % 32, 1), '') from generate_series(1,10) $$;
/* Returns ok, or the reason it was refused: format, reserved, private or taken. A frame that is not earned yet is left off. */
create or replace function public.save_player_card(p_handle text, p_avatar text, p_show boolean, p_cheers boolean) returns text language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); h text := trim(p_handle); plain text := regexp_replace(lower(h),'[^a-z0-9]','','g'); mail text; av text := p_avatar; need int; begin
 if me is null then raise exception 'sign in first' using errcode='42501'; end if;
 if h is null or h !~ '^[A-Za-z][A-Za-z0-9_]{2,19}$' then return 'format'; end if;
 if plain ~ '^(admin|moderator|support|staff|official|system|guest|you|null)[0-9]*$' or plain ~ '(bytesized|isc2|comptia|supabase|fuck|shit|cunt|bitch|nigg|fagg|hitler|nazi|porn|whore|putang)' then return 'reserved'; end if;
 select split_part(lower(u.email),'@',1) into mail from auth.users u where u.id=me;
 if plain = regexp_replace(coalesce(mail,''),'[^a-z0-9]','','g') then return 'private'; end if;
 if exists(select 1 from public.player_cards c where lower(c.handle)=lower(h) and c.user_id<>me) then return 'taken'; end if;
 if av is null or av !~ '^v3(\.[a-z]{2,12}){4,5}$' then av := 'v3.bot.cyan.none.none'; end if;
 if split_part(av,'.',6) <> '' then need := case split_part(av,'.',6) when 'ring' then 1 when 'circuit' then 3 when 'crest' then 6 when 'aurora' then 10 else 1000000 end;
  if public.quests_finished(me) < need then av := regexp_replace(av,'\.[a-z]+$',''); end if; end if;
 insert into public.player_cards(user_id, handle, avatar, show_on_leaderboard, cheers_on, invite_code) values(me, h, av, coalesce(p_show,false), coalesce(p_cheers,true), public.new_invite_code())
 on conflict(user_id) do update set handle=excluded.handle, avatar=excluded.avatar, show_on_leaderboard=excluded.show_on_leaderboard, cheers_on=excluded.cheers_on, updated_at=now();
 return 'ok';
exception when unique_violation then return 'taken'; end $$;
/* A new code. Everyone who used the old one loses the pin. */
create or replace function public.reset_invite_code() returns text language plpgsql security definer set search_path='' as $$ declare c text := public.new_invite_code(); begin
 delete from public.circle_pins p where p.friend_id=auth.uid() and p.via_code; update public.player_cards set invite_code=c, updated_at=now() where user_id=auth.uid(); return c; end $$;

-- ---------- circle and cheers ----------
/* Who may see and cheer whom: people on the board, people who shared their code, and people who cheered you in the last two weeks. */
create or replace function public.can_reach(p_from uuid, p_to uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.player_cards c where c.user_id=p_to and not c.hidden and (c.show_on_leaderboard or exists(select 1 from public.circle_pins p where p.user_id=p_from and p.friend_id=p_to and p.via_code)
  or exists(select 1 from public.cheers h where h.from_id=p_to and h.to_id=p_from and h.created_at > now()-interval '14 days'))) $$;
create or replace function public.pin_friend(p_key text) returns text language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); k text := regexp_replace(trim(coalesce(p_key,'')),'^@',''); f uuid; code boolean := true; begin
 if me is null then raise exception 'sign in first' using errcode='42501'; end if;
 select c.user_id into f from public.player_cards c where c.invite_code=upper(regexp_replace(k,'[^A-Za-z0-9]','','g')) and not c.hidden;
 if f is null then code := false; select c.user_id into f from public.player_cards c where lower(c.handle)=lower(k) and c.show_on_leaderboard and not c.hidden; end if;
 if f is null then return 'not_found'; elsif f=me then return 'self'; end if;
 if (select count(*) from public.circle_pins p where p.user_id=me and p.friend_id<>f) >= 30 then return 'full'; end if;
 insert into public.circle_pins(user_id, friend_id, via_code) values(me, f, code) on conflict(user_id, friend_id) do update set via_code=public.circle_pins.via_code or excluded.via_code; return 'ok'; end $$;
create or replace function public.unpin_friend(p_handle text) returns void language sql security definer set search_path='' as $$
 delete from public.circle_pins p using public.player_cards c where p.user_id=auth.uid() and c.user_id=p.friend_id and lower(c.handle)=lower(p_handle) $$;
create or replace function public.my_circle(p_cert text) returns table(display_name text, avatar_config text, track_id text, xp_or_mastery_score int, levels_cleared int, checkpoints_passed int, updated_at date, is_me boolean) language sql stable security definer set search_path='' as $$
 select c.handle, c.avatar, p_cert, coalesce(s.xp,0), coalesce(s.levels,0), coalesce(s.checks,0), (s.last at time zone 'utc')::date, c.user_id=auth.uid()
 from public.player_cards c left join public.squad_scores(p_cert, public.week_start()) s on s.user_id=c.user_id
 where c.user_id=auth.uid() or (not c.hidden and exists(select 1 from public.circle_pins p where p.user_id=auth.uid() and p.friend_id=c.user_id and (p.via_code or c.show_on_leaderboard)))
 order by coalesce(s.xp,0) desc, lower(c.handle) $$;
/* Preset phrases only. One a day to the same person, 20 a day in all. */
create or replace function public.send_cheer(p_handle text, p_phrase text) returns text language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); f uuid; open boolean; today date := (now() at time zone 'utc')::date; begin
 if me is null then raise exception 'sign in first' using errcode='42501'; end if;
 if not exists(select 1 from public.player_cards c where c.user_id=me and not c.hidden) then return 'no_card'; end if;
 select c.user_id, c.cheers_on into f, open from public.player_cards c where lower(c.handle)=lower(p_handle);
 if f is null or f=me or not public.can_reach(me, f) then return 'not_found'; elsif not open then return 'off'; end if;
 if exists(select 1 from public.cheers h where h.from_id=me and h.to_id=f and h.sent_on=today) then return 'already'; end if;
 if (select count(*) from public.cheers h where h.from_id=me and h.sent_on=today) >= 20 then return 'limit'; end if;
 insert into public.cheers(from_id, to_id, phrase) values(me, f, p_phrase) on conflict do nothing; return 'ok'; end $$;
create or replace function public.see_cheers() returns void language sql security definer set search_path='' as $$ update public.cheers set seen=true where to_id=auth.uid() and not seen $$;
/* Everything the Squad page needs about the learner who asks. */
create or replace function public.my_squad() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
  'card', (select jsonb_build_object('handle',c.handle,'avatar',c.avatar,'show',c.show_on_leaderboard,'cheers',c.cheers_on,'code',c.invite_code,'hidden',c.hidden) from public.player_cards c where c.user_id=auth.uid()),
  'finished', public.quests_finished(auth.uid()),
  'sent', (select coalesce(jsonb_agg(c.handle),'[]') from public.cheers h join public.player_cards c on c.user_id=h.to_id where h.from_id=auth.uid() and h.sent_on=(now() at time zone 'utc')::date),
  'pinned', (select coalesce(jsonb_agg(c.handle),'[]') from public.circle_pins p join public.player_cards c on c.user_id=p.friend_id where p.user_id=auth.uid() and not c.hidden and (p.via_code or c.show_on_leaderboard)),
  'cheers', (select coalesce(jsonb_agg(jsonb_build_object('from',x.handle,'avatar',x.avatar,'phrase',x.phrase,'on',x.sent_on,'seen',x.seen) order by x.id desc),'[]') from (
    select h.id, c.handle, c.avatar, h.phrase, h.sent_on, h.seen from public.cheers h join public.player_cards c on c.user_id=h.from_id where h.to_id=auth.uid() and not c.hidden and h.created_at > now()-interval '14 days' order by h.id desc limit 20) x)) $$;

-- ---------- who may call what ----------
revoke all on function public.week_start(timestamptz), public.squad_scores(text,timestamptz), public.leaderboard(text,boolean,int), public.quest_shares(text,date), public.quest_total(text,date,text), public.ensure_quests(date), public.quest_status(), public.quests_finished(uuid),
 public.check_session(), public.advance_quests(), public.new_invite_code(), public.save_player_card(text,text,boolean,boolean), public.reset_invite_code(), public.can_reach(uuid,uuid), public.pin_friend(text), public.unpin_friend(text), public.my_circle(text), public.send_cheer(text,text), public.see_cheers(), public.my_squad() from public, anon, authenticated;
grant execute on function public.leaderboard(text,boolean,int), public.quest_status() to anon, authenticated;
grant execute on function public.save_player_card(text,text,boolean,boolean), public.reset_invite_code(), public.pin_friend(text), public.unpin_friend(text), public.my_circle(text), public.send_cheer(text,text), public.see_cheers(), public.my_squad() to authenticated;

notify pgrst, 'reload schema';
