-- Minimal stand-in for Supabase's auth schema, for running the migrations on a plain local Postgres. Never run this on Supabase.
do $$ declare r text; begin foreach r in array array['anon','authenticated','service_role','supabase_auth_admin'] loop
 if not exists(select 1 from pg_roles where rolname=r) then execute format('create role %I nologin %s', r, case when r='service_role' then 'bypassrls' else '' end); end if;
end loop; end $$;
create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default now(), banned_until timestamptz);
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade);
create table auth.mfa_factors(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade, status text not null);
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims',true),'')::jsonb $$;
create publication supabase_realtime;
create function auth.uid() returns uuid language sql stable as $$ select nullif(coalesce(nullif(current_setting('request.jwt.claim.sub',true),''), nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub'),'')::uuid $$;
create function auth.role() returns text language sql stable as $$ select current_setting('request.jwt.claim.role',true) $$;
grant usage on schema auth to anon, authenticated, service_role, supabase_auth_admin;
