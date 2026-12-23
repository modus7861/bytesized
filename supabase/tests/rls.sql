-- Behaviour tests for RLS and grants. Rolls everything back. Local use, after stub.sql and all-in-one.sql.
begin;
create function pg_temp.be(uid text, r text) returns void language plpgsql as $$ begin
 perform set_config('request.jwt.claim.sub',uid,true), set_config('request.jwt.claim.role',r,true); execute format('set local role %I', r); end $$;
create function pg_temp.ok(cond boolean, label text) returns void language plpgsql as $$ begin
 if cond is not true then raise exception 'FAILED: %', label; end if; raise notice 'ok   %', label; end $$;
create function pg_temp.denied(q text, label text) returns void language plpgsql as $$ begin
 begin execute q; exception when insufficient_privilege then raise notice 'ok   %', label; return; end; raise exception 'FAILED: %', label; end $$;
grant execute on all functions in schema pg_temp to public;
\set A '00000000-0000-4000-8000-00000000000a'
\set B '00000000-0000-4000-8000-00000000000b'
\set R '00000000-0000-4000-8000-00000000000c'
insert into auth.users(id,email,raw_user_meta_data) values(:'A','a@example.com','{"display_name":"Ana"}'),(:'B','b@example.com','{}'),(:'R','r@example.com','{}');
update public.profiles set role='reviewer' where id=:'R';
insert into public.scenarios(cert_code,slug,title,kind,payload) values('CC','t-draft','Draft one','policy','{}');
select pg_temp.ok((select display_name from public.profiles where id=:'A')='Ana','signup trigger copies display name');
select pg_temp.ok((select display_name from public.profiles where id=:'B')='b','signup trigger falls back to email name');
select id as sid from public.scenarios where slug='cc-public-bucket' \gset

select pg_temp.be('','anon');
select pg_temp.ok((select count(*) from public.scenarios)=20,'anon reads the published pack only');
select pg_temp.ok((select array_agg(s) from public.withdrawn_slugs() s)='{t-draft}','anon sees withdrawn slugs');
select pg_temp.denied('select * from public.profiles','anon cannot read profiles');
select pg_temp.denied('select * from public.domain_discussions','anon cannot read discussions');
select pg_temp.denied('insert into public.scenarios(cert_code,slug,title,kind,payload) values(''CC'',''x'',''x'',''log'',''{}'')','anon cannot write scenarios');
select pg_temp.denied('select public.delete_my_account()','anon cannot call account deletion');
reset role;

select pg_temp.be(:'A','authenticated');
insert into public.user_progress(scenario_id,attempts,updated_at) values(:'sid',2,now()-interval '1 hour');
insert into public.user_progress(scenario_id,attempts,updated_at) values(:'sid',1,now()-interval '2 hours') on conflict(user_id,scenario_id) do update set attempts=excluded.attempts,updated_at=excluded.updated_at;
select pg_temp.ok((select attempts from public.user_progress)=2,'an older offline write cannot overwrite a newer one');
insert into public.user_progress(scenario_id,attempts,updated_at) values(:'sid',3,now()+interval '9 days') on conflict(user_id,scenario_id) do update set attempts=excluded.attempts,updated_at=excluded.updated_at;
select pg_temp.ok((select attempts=3 and updated_at<=now() from public.user_progress),'a fast clock is capped');
insert into public.user_notes(cert_code,body) values('CC','mine');
insert into public.user_tracks(cert_code,data) values('CC','{"cleared":5}');
select pg_temp.denied('insert into public.study_packs(slug,title,kind,payload) values(''x'',''x'',''almanac'',''{"text":"x"}'')','learner cannot write study packs');
insert into public.domain_discussions(cert_code,body) values('CC','hello there');
insert into public.attempt_events(id,cert_code,slug,kind,misconception_tag,mode,correct,confidence,duration_ms,started_at,finished_at) values(gen_random_uuid(),'CC','cc-public-bucket','policy','cia-triad','track',true,4,9000,now(),now());
update public.attempt_events set perceived_difficulty=2;
select pg_temp.ok((select perceived_difficulty from public.attempt_events)=2,'learner adds feedback to an attempt');
select pg_temp.denied('update public.profiles set role=''admin''','learner cannot promote themselves');
update public.profiles set display_name='Ana R' where id=:'A';
select pg_temp.ok((select count(*) from public.profiles)=1,'learner sees only their own profile');
select pg_temp.denied('insert into public.scenarios(cert_code,slug,title,kind,payload) values(''CC'',''x'',''x'',''log'',''{}'')','learner cannot write scenarios');
reset role;

select pg_temp.be(:'B','authenticated');
select pg_temp.ok((select count(*) from public.user_progress)+(select count(*) from public.user_notes)+(select count(*) from public.user_tracks)+(select count(*) from public.attempt_events)=0,'learner cannot read another learner''s data');
select pg_temp.denied(format('insert into public.user_notes(user_id,cert_code,body) values(%L,''PT+'',''x'')',:'A'),'learner cannot write as another learner');
delete from public.domain_discussions;
select pg_temp.ok((select count(*) from public.domain_discussions)=1,'learner cannot delete another learner''s post');
reset role;

select pg_temp.be(:'R','authenticated');
select pg_temp.ok((select content_version from public.content_meta)>0,'content version readable');
select content_version as cv from public.content_meta \gset
update public.scenarios set status='published', reviewed_by=:'A' where slug='t-draft';
select pg_temp.ok((select reviewed_by=:'R' and reviewed_at is not null from public.scenarios where slug='t-draft'),'publishing records the real reviewer');
select pg_temp.ok((select content_version from public.content_meta)>:cv,'publishing bumps the content version');
insert into public.study_packs(slug,title,kind,payload) values('p','Pack','almanac','{"text":"x"}');
update public.study_packs set status='published' where slug='p';
select pg_temp.ok((select reviewed_by=:'R' from public.study_packs where slug='p'),'publishing a study pack records the reviewer');
delete from public.domain_discussions;
select pg_temp.ok((select count(*) from public.domain_discussions)=0,'reviewer can moderate posts');
reset role;

select pg_temp.be(:'A','authenticated');
select public.delete_my_account();
reset role;
select pg_temp.ok(not exists(select 1 from auth.users where id=:'A') and not exists(select 1 from public.user_progress where user_id=:'A') and not exists(select 1 from public.profiles where id=:'A'),'account deletion removes the learner and their data');
select pg_temp.ok((select count(*) from auth.users)=2,'account deletion removes nobody else');
rollback;
