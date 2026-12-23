-- Campaign progress per path, reviewer study packs, and five more question kinds. Adds only: no row is changed or removed. Idempotent.

-- ---------- question kinds ----------
alter table public.scenarios drop constraint if exists scenarios_kind_check;
alter table public.scenarios add constraint scenarios_kind_check check (kind in ('log','command','policy','match','map','truth','sequence','fill'));
alter table public.attempt_events drop constraint if exists attempt_events_kind_check;
alter table public.attempt_events add constraint attempt_events_kind_check check (kind in ('log','command','policy','match','map','truth','sequence','fill'));

-- ---------- one row per learner and path: levels cleared, recall and last study day ----------
create table if not exists public.user_tracks(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 cert_code text not null references public.certifications(code),
 data jsonb not null default '{}' check (jsonb_typeof(data)='object' and pg_column_size(data) <= 200000),
 updated_at timestamptz not null default now(), primary key(user_id, cert_code));
drop trigger if exists trg_keep_newest on public.user_tracks;
create trigger trg_keep_newest before insert or update on public.user_tracks for each row execute function public.keep_newest();

-- ---------- lessons, almanac entries and outlines supplied by reviewers ----------
create table if not exists public.study_packs(
 id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
 title text not null, kind text not null check (kind in ('outline','lessons','almanac')),
 payload jsonb not null check (jsonb_typeof(payload->'text')='string'),
 status text not null default 'draft' check (status in ('draft','published','archived')),
 version int not null default 1, reviewed_by uuid references auth.users on delete set null, reviewed_at timestamptz,
 updated_at timestamptz default now());
drop trigger if exists trg_pack_bump on public.study_packs;
create trigger trg_pack_bump before insert or update on public.study_packs for each row execute function public.bump_content_version();
drop trigger if exists trg_pack_review on public.study_packs;
create trigger trg_pack_review before insert or update on public.study_packs for each row execute function public.stamp_review();

-- ---------- access ----------
alter table public.user_tracks enable row level security;
alter table public.study_packs enable row level security;
drop policy if exists own_user_tracks on public.user_tracks;
create policy own_user_tracks on public.user_tracks for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists p_pack_r on public.study_packs;
create policy p_pack_r on public.study_packs for select using (status='published' or public.is_staff());
drop policy if exists p_pack_w on public.study_packs;
create policy p_pack_w on public.study_packs for all to authenticated using (public.is_staff()) with check (public.is_staff());
revoke all on public.user_tracks, public.study_packs from anon, authenticated;
grant select, insert, update, delete on public.user_tracks to authenticated;
grant select on public.study_packs to anon, authenticated;
grant insert, update, delete on public.study_packs to authenticated; -- RLS limits this to staff
grant all on public.user_tracks, public.study_packs to service_role;

notify pgrst, 'reload schema';
