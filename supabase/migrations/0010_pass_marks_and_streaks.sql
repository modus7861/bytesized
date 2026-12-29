-- Pass marks of 80% and 85%, Checkpoints of 12 questions, and day streaks. No learner data is changed or removed. Idempotent.

-- ---------- longer Checkpoints and the new pass marks ----------
alter table public.practice_sessions drop constraint if exists practice_sessions_total_check;
alter table public.practice_sessions add constraint practice_sessions_total_check check (total between 1 and 12);
/* The same marks as PASS in packages/shared/campaign.ts. Sessions stored before this keep the result they had. */
create or replace function public.pass_mark(p_mode text) returns int language sql immutable set search_path='' as $$ select case p_mode when 'checkpoint' then 85 else 80 end $$;
create or replace function public.check_session() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if auth.uid() is not null then new.user_id := auth.uid(); end if;
 if (select count(*) from public.practice_sessions s where s.user_id=new.user_id and s.created_at > now()-interval '1 day') >= 150 then return null; end if;
 new.created_at := now(); new.finished_at := least(greatest(new.finished_at, now()-interval '30 days'), now());
 new.passed := new.total >= 5 and new.right_count * 100 >= new.total * public.pass_mark(new.mode); return new; end $$;
revoke execute on function public.pass_mark(text) from public, anon, authenticated; grant execute on function public.pass_mark(text) to service_role;
/* Levels passed before sessions were recorded still count, as long as they are cleared or meet today's mark. */
create or replace function public.squad_scores(p_cert text, p_since timestamptz) returns table(user_id uuid, xp int, levels int, checks int, last timestamptz) language sql stable security definer set search_path='' as $$
 with s as (select x.user_id, x.level, x.right_count, x.passed, x.finished_at from public.practice_sessions x where x.cert_code=p_cert),
 daily as (select d.user_id, sum(d.r)::int as answers, count(*)::int as days, max(d.last) as last from (
   select s.user_id, least(40, sum(s.right_count)) as r, max(s.finished_at) as last from s where p_since is null or s.finished_at >= p_since group by s.user_id, (s.finished_at at time zone 'utc')::date having sum(s.right_count) > 0) d group by d.user_id),
 firsts as (select s.user_id, s.level::int as level, min(s.finished_at) as at from s where s.passed and s.level is not null group by s.user_id, s.level),
 older as (select t.user_id, b.key::int as level, t.updated_at as at from public.user_tracks t cross join lateral jsonb_each(case when jsonb_typeof(t.data->'best')='object' then t.data->'best' else '{}'::jsonb end) b
   where p_since is null and t.cert_code=p_cert and case when b.key ~ '^[1-9][0-9]?$|^100$' and jsonb_typeof(b.value)='number' then (b.value)::numeric >= case when b.key::int % 5 = 0 then 85 else 80 end
    or ((b.value)::numeric >= case when b.key::int % 5 = 0 then 70 else 60 end and b.key::int <= case when jsonb_typeof(t.data->'cleared')='number' then (t.data->>'cleared')::numeric else 0 end) else false end),
 cleared as (select u.user_id, u.level, max(u.at) as at from (select * from firsts where p_since is null or firsts.at >= p_since union all select * from older) u group by u.user_id, u.level),
 won as (select c.user_id, (count(*) filter (where c.level % 5 <> 0))::int as levels, (count(*) filter (where c.level % 5 = 0))::int as checks, max(c.at) as last from cleared c group by c.user_id)
 select coalesce(d.user_id, w.user_id), coalesce(d.answers,0)*10 + coalesce(d.days,0)*40 + coalesce(w.levels,0)*50 + coalesce(w.checks,0)*100, coalesce(w.levels,0), coalesce(w.checks,0), greatest(d.last, w.last) from daily d full join won w on w.user_id=d.user_id $$;

-- ---------- day streaks ----------
/* One row per learner and day practiced, on the learner's own calendar. Rows are only ever added, so sending one twice or from two devices changes nothing.
   The streak, the longest streak and the freezes are worked out from these days by packages/shared/streak.ts. */
create table if not exists public.practice_days(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 day date not null, created_at timestamptz not null default now(), primary key(user_id, day));
alter table public.practice_days enable row level security;
drop policy if exists own_days_r on public.practice_days; create policy own_days_r on public.practice_days for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists own_days_w on public.practice_days; create policy own_days_w on public.practice_days for insert to authenticated with check (user_id=(select auth.uid()));
revoke all on public.practice_days from anon, authenticated; grant select, insert on public.practice_days to authenticated; grant all on public.practice_days to service_role;
/* Nobody can practice tomorrow. One day ahead is allowed, because the learner's calendar can be ahead of the server's. */
create or replace function public.check_day() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if auth.uid() is not null then new.user_id := auth.uid(); end if; new.created_at := now();
 if new.day > (now() at time zone 'utc')::date + 1 or new.day < date '2025-01-01' then return null; end if; return new; end $$;
revoke execute on function public.check_day() from public, anon, authenticated;
create or replace trigger trg_check_day before insert on public.practice_days for each row execute function public.check_day();

notify pgrst, 'reload schema';
