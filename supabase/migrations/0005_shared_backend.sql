-- Telemetry, notes, moderation, review enforcement, account deletion and explicit Data API grants.
-- Shared by the web app and any later mobile client. Idempotent.

-- ---------- attempt telemetry, paired with the learner's own rating ----------
create table if not exists public.attempt_events(
 id uuid primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
 cert_code text not null references public.certifications(code), slug text not null, kind text not null check (kind in ('log','command','policy')),
 misconception_tag text not null, mode text not null, correct boolean not null,
 confidence smallint not null check (confidence between 1 and 5),
 duration_ms int not null check (duration_ms >= 0), interactions int not null default 0, was_offline boolean not null default false,
 started_at timestamptz not null, finished_at timestamptz not null, received_at timestamptz not null default now(),
 app_version text, platform text not null default 'web' check (platform in ('web','ios','android')),
 perceived_difficulty smallint check (perceived_difficulty between 1 and 5),
 perceived_clarity smallint check (perceived_clarity between 1 and 5),
 comment text check (char_length(comment) <= 1000));
create index if not exists ix_attempt_user_time on public.attempt_events(user_id, finished_at desc);
create index if not exists ix_attempt_slug on public.attempt_events(cert_code, slug);

-- ---------- private study notes, one per track ----------
create table if not exists public.user_notes(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 cert_code text not null references public.certifications(code),
 body text not null default '' check (char_length(body) <= 10000), updated_at timestamptz not null default now(),
 primary key(user_id, cert_code));

-- ---------- last write wins, judged by when the learner acted ----------
alter table public.user_misconceptions add column if not exists updated_at timestamptz default now();
create or replace function public.keep_newest() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at := least(coalesce(new.updated_at, now()), now()); -- a fast device clock must not lock out later writes
 if tg_op='UPDATE' and new.updated_at < old.updated_at then return null; end if;
 return new;
end $$;
do $$ declare t text; begin foreach t in array array['user_progress','user_misconceptions','user_checkpoints','user_notes'] loop
 execute format('drop trigger if exists trg_keep_newest on public.%1$I; create trigger trg_keep_newest before insert or update on public.%1$I for each row execute function public.keep_newest()',t);
end loop; end $$;

-- ---------- deleting an account must not be blocked by leftovers ----------
do $$ declare r record; begin
 for r in select c.conname, c.conrelid::regclass tbl, a.attname col from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1]
  where c.contype='f' and c.confrelid='auth.users'::regclass and c.connamespace='public'::regnamespace and c.confdeltype='a'
 loop
  execute format('alter table %s drop constraint %I, add constraint %I foreign key(%I) references auth.users on delete %s',
   r.tbl, r.conname, r.conname, r.col, case when r.col='reviewed_by' then 'set null' else 'cascade' end);
 end loop;
end $$;
-- App stores require in-app account deletion. Removes the caller only; every user table cascades.
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'not signed in' using errcode='42501'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- human review: publishing through the API always records who signed off ----------
create or replace function public.stamp_review() returns trigger language plpgsql set search_path='' as $$
begin
 if auth.uid() is null then return new; end if; -- SQL editor and migrations
 if new.status='published' and (tg_op='INSERT' or old.status<>'published' or old.reviewed_by is null or new.payload is distinct from old.payload) then
  new.reviewed_by := auth.uid(); new.reviewed_at := now();
 elsif tg_op='UPDATE' then
  new.reviewed_by := old.reviewed_by; new.reviewed_at := old.reviewed_at;
 else
  new.reviewed_by := null; new.reviewed_at := null;
 end if;
 return new;
end $$;
drop trigger if exists trg_scn_review on public.scenarios;
create trigger trg_scn_review before insert or update on public.scenarios for each row execute function public.stamp_review();
-- Clients bundle an offline pack, so they need to know which slugs were pulled. Slugs only, never content.
create or replace function public.withdrawn_slugs() returns setof text language sql stable security definer set search_path='' as $$
 select slug from public.scenarios where status<>'published' $$;
revoke execute on function public.withdrawn_slugs() from public;
grant execute on function public.withdrawn_slugs() to anon, authenticated;

-- ---------- discussions ----------
do $$ begin
 if not exists(select 1 from pg_constraint where conname='dd_body_len') then
  alter table public.domain_discussions add constraint dd_body_len check (char_length(body) between 3 and 1000) not valid;
 end if;
end $$;

-- ---------- policies ----------
alter table public.attempt_events enable row level security;
alter table public.user_notes enable row level security;
do $$ declare t text; begin foreach t in array array['user_progress','user_misconceptions','user_checkpoints','user_notes','attempt_events'] loop
 execute format('drop policy if exists own_%1$s on public.%1$I; create policy own_%1$s on public.%1$I for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()))',t);
end loop; end $$;
drop policy if exists p_dd_r on public.domain_discussions; create policy p_dd_r on public.domain_discussions for select to authenticated using (true);
drop policy if exists p_dd_w on public.domain_discussions; create policy p_dd_w on public.domain_discussions for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists p_dd_d on public.domain_discussions; create policy p_dd_d on public.domain_discussions for delete to authenticated using (user_id=(select auth.uid()) or public.is_staff());

-- ---------- grants ----------
-- Since 30 October 2026 Supabase no longer exposes new public tables to the Data API by itself, so spell out every grant.
grant usage on schema public to anon, authenticated, service_role;
revoke all on public.profiles, public.certifications, public.scenarios, public.content_meta, public.domain_discussions,
 public.user_progress, public.user_misconceptions, public.user_checkpoints, public.user_notes, public.attempt_events from anon, authenticated;
grant select on public.certifications, public.scenarios, public.content_meta to anon, authenticated;
grant insert, update, delete on public.scenarios, public.certifications to authenticated; -- RLS limits this to staff
grant select on public.profiles to authenticated;
grant update(display_name) on public.profiles to authenticated; -- role cannot be written through the API at all
grant select, insert, delete on public.domain_discussions to authenticated;
grant select, insert, update, delete on public.user_progress, public.user_misconceptions, public.user_checkpoints, public.user_notes, public.attempt_events to authenticated;
grant all on all tables in schema public to service_role;
revoke execute on function public.handle_new_user(), public.bump_content_version(), public.keep_newest(), public.stamp_review() from public, anon, authenticated;
grant execute on function public.is_staff(), public.my_role() to anon, authenticated;

notify pgrst, 'reload schema';
