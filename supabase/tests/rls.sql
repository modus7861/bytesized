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
select pg_temp.denied('select * from public.scenarios','anon reads no questions'); select pg_temp.denied('select * from public.certifications','anon reads no exams'); select pg_temp.denied('select * from public.study_packs','anon reads no packs'); select pg_temp.denied('select * from public.content_meta','anon reads no versions'); select pg_temp.denied('select * from public.quests','anon reads no quests');
select pg_temp.denied('select public.withdrawn_slugs()','anon sees no withdrawn slugs'); select pg_temp.denied('select public.save_avatar(''owl'',''cyan.none.none'',0)','anon saves no character');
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
update public.scenarios set status='published', reviewed_by=:'A', payload=payload||'{"vendor_track":"isc2_cc","reviewer_source_id":"cc","src":["cc 1.1"]}' where slug='t-draft';
select pg_temp.ok((select reviewed_by=:'R' and reviewed_at is not null from public.scenarios where slug='t-draft'),'publishing records the real reviewer');
select pg_temp.ok((select content_version from public.content_meta)>:cv,'publishing bumps the content version');
insert into public.study_packs(slug,title,kind,payload) values('p','Pack','almanac','{"text":"x"}');
update public.study_packs set status='published' where slug='p';
select pg_temp.ok((select reviewed_by=:'R' from public.study_packs where slug='p'),'publishing a study pack records the reviewer');
delete from public.domain_discussions;
select pg_temp.ok((select count(*) from public.domain_discussions)=0,'reviewer can moderate posts');
reset role;

-- ---------- social ----------
select pg_temp.be(:'A','authenticated');
insert into public.practice_sessions(id,cert_code,mode,level,right_count,total,finished_at,passed) select gen_random_uuid(),'CC','level',n,8,8,now(),false from generate_series(1,4) n;
insert into public.practice_sessions(id,cert_code,mode,level,right_count,total,finished_at,passed) values(gen_random_uuid(),'CC','level',6,2,8,now()+interval '3 days',true),(gen_random_uuid(),'CC','checkpoint',5,11,12,now(),false),(gen_random_uuid(),'CC','checkpoint',10,10,12,now(),true),(gen_random_uuid(),'CC','level',7,6,8,now(),true);
select pg_temp.ok((select count(*) filter (where passed)=5 and max(finished_at)<=now() from public.practice_sessions),'the server decides what passed and caps the clock');
select pg_temp.ok((select xp_or_mastery_score=400+40+200+100 and levels_cleared=4 and checkpoints_passed=1 and place is null and display_name is null and is_me from public.leaderboard('CC')),'XP is capped per day, and an unlisted learner sees only their own row, unranked');
select pg_temp.denied('update public.practice_sessions set right_count=8','learner cannot rewrite a session');
select pg_temp.denied('insert into public.player_cards(handle,invite_code) values(''Xyz'',''x'')','cards are only saved through the function');
select pg_temp.denied('select * from public.cheers','cheer rows are not readable');
select pg_temp.denied('select * from public.squad_scores(''CC'',null)','learner cannot read scores of everyone');
select pg_temp.denied('select public.quests_finished(null)','learner cannot count for others');
select pg_temp.ok(array[public.save_player_card('a','x',true,true),public.save_player_card('Admin1','x',true,true),public.save_player_card('a b','x',true,true)]='{format,reserved,format}','bad handles are refused');
select pg_temp.ok(public.save_player_card('PatchOtter','v3.owl.cyan.none.none.aurora',false,true)='ok','a card is saved');
select pg_temp.ok((select avatar='v3.owl.cyan.none.none' and not show_on_leaderboard from public.player_cards),'a card is saved off the board, without a frame that is not earned');
reset role;
select pg_temp.be(:'R','authenticated');
select pg_temp.ok((select count(*) from public.leaderboard('CC'))=0,'nobody is on the board before they opt in');
reset role;
select pg_temp.be('','anon');
select pg_temp.denied('select public.my_squad()','anon cannot read squad details');
select pg_temp.denied('select * from public.player_cards','anon cannot read cards');
select pg_temp.denied('select * from public.practice_sessions','anon cannot read sessions');
select pg_temp.denied('select * from public.quest_status()','anon sees no quests'); select pg_temp.denied('select * from public.leaderboard(''CC'')','anon sees no board');
reset role;
update auth.users set email='jun.cruz@example.com' where id=:'B';
select pg_temp.be(:'B','authenticated');
select pg_temp.ok(array[public.save_player_card('JunCruz','x',true,true),public.save_player_card('patchotter','x',true,true)]='{private,taken}','a handle cannot repeat the email name or another handle');
select pg_temp.ok(public.send_cheer('PatchOtter','sharp')='no_card','cheering needs a card');
select pg_temp.ok(public.save_player_card('LogFox',null,true,true)='ok','second card');
select pg_temp.ok(public.pin_friend('PatchOtter')='not_found' and public.send_cheer('PatchOtter','sharp')='not_found','a learner off the board cannot be found by handle');
reset role;
select invite_code as code from public.player_cards where user_id=:'A' \gset
select pg_temp.be(:'B','authenticated');
select pg_temp.ok(public.pin_friend(lower(:'code'))='ok','a pin by code');
select pg_temp.ok((select count(*) from public.my_circle('CC'))=2,'an invite code pins a learner who is off the board');
select pg_temp.ok(public.send_cheer('PatchOtter','sharp')='ok','a cheer is sent');
select pg_temp.ok(public.send_cheer('PatchOtter','log')='already','one cheer a day to the same person');
reset role;
select pg_temp.be(:'A','authenticated');
select pg_temp.ok((select jsonb_array_length(q->'cheers')=1 and q->'cheers'->0->>'from'='LogFox' and q::text !~ '@|0000' from public.my_squad() q),'a cheer arrives with a handle, and no email or id');
select pg_temp.ok(public.reset_invite_code() <> :'code','a new code');
select pg_temp.ok(public.save_player_card('PatchOtter','v3.owl.cyan.none.none',true,false)='ok','joins the board, cheers off');
reset role;
select pg_temp.be(:'R','authenticated');
select pg_temp.ok((select count(*)=1 and bool_and(display_name='PatchOtter' and place=1 and not is_me and track_id='CC') from public.leaderboard('CC')),'the board shows the handle once the learner opts in');
select pg_temp.ok((select array_agg(k order by k) from public.leaderboard('CC') l, jsonb_object_keys(to_jsonb(l)) k)='{avatar_config,checkpoints_passed,display_name,is_me,levels_cleared,place,track_id,updated_at,xp_or_mastery_score}','the board returns nothing else');
reset role;
do $$ begin insert into public.cheers(from_id,to_id,phrase) select min(user_id::text)::uuid, max(user_id::text)::uuid, 'you stink' from public.player_cards; raise exception 'FAILED: free text'; exception when check_violation then raise notice 'ok   only preset phrases can be stored'; end $$;
delete from public.cheers;
select pg_temp.be(:'B','authenticated');
select pg_temp.ok(jsonb_array_length(public.my_squad()->'pinned')=0,'a new code removes old pins');
select pg_temp.ok(public.send_cheer('PatchOtter','sharp')='off','cheers can be switched off');
do $$ begin insert into public.practice_sessions(id,cert_code,mode,right_count,total,finished_at) values(gen_random_uuid(),'CC','refresher',9,6,now()); raise exception 'FAILED: impossible score'; exception when check_violation then raise notice 'ok   an impossible score is refused'; end $$;
insert into public.user_tracks(cert_code,data) values('PT+','{"cleared":10,"best":{"1":90,"2":40,"5":65,"10":80,"zz":99,"3":"x"}}');
select pg_temp.ok((select levels_cleared=1 and checkpoints_passed=1 from public.leaderboard('PT+',false)) and (select count(*) from public.leaderboard('PT+',true))=0,'all-time counts levels passed before sessions existed, and survives odd data');
reset role;
update public.quests set goal=1;
select pg_temp.be(:'A','authenticated');
insert into public.practice_sessions(id,cert_code,mode,right_count,total,finished_at) values(gen_random_uuid(),'CC','refresher',5,6,now());
insert into public.practice_sessions(id,cert_code,mode,right_count,total,finished_at) select gen_random_uuid(),'CC','refresher',6,6,now() from generate_series(1,200);
select pg_temp.ok((select count(*) from public.practice_sessions)=150,'a script stops counting at 150 a day');
select pg_temp.ok((public.my_squad()->>'finished')::int=2 and (select count(*) from public.quest_status() where completed)=2,'the track quest and the shared quest finish');
select pg_temp.ok(public.save_player_card('PatchOtter','v3.owl.cyan.none.none.ring',true,true)='ok','frame saved');
select pg_temp.ok((select avatar like '%.ring' from public.player_cards),'a finished quest unlocks a frame');
reset role;
update public.player_cards set hidden=true where user_id=:'A';
select pg_temp.be(:'B','authenticated');
select pg_temp.ok((select count(*) from public.leaderboard('CC'))=0,'a hidden learner leaves the board');
reset role;

-- unfinished activities: private, newest wins, and sending one twice changes nothing
select pg_temp.be(:'A','authenticated');
insert into public.session_drafts(key,cert_code,data,updated_at) values('CC.level.1','CC','{"n":2}',now()-interval '1 minute');
insert into public.session_drafts(key,cert_code,data,updated_at) values('CC.level.1','CC','{"n":3}',now()-interval '30 seconds') on conflict(user_id,key) do update set data=excluded.data, updated_at=excluded.updated_at;
insert into public.session_drafts(key,cert_code,data,updated_at) values('CC.level.1','CC','{"n":1}',now()-interval '1 hour') on conflict(user_id,key) do update set data=excluded.data, updated_at=excluded.updated_at;
select pg_temp.ok((select count(*)=1 and bool_and(data->>'n'='3') from public.session_drafts),'an older snapshot never replaces a newer one');
reset role;
select pg_temp.be(:'B','authenticated');
select pg_temp.ok((select count(*) from public.session_drafts)=0,'drafts are private to their owner');
do $$ begin insert into public.session_drafts(user_id,key,data) select id,'x','{}' from auth.users where id<>auth.uid() limit 1; if found then raise exception 'FAILED: wrote a draft for someone else'; end if; raise notice 'ok   nobody can write a draft for someone else'; exception when insufficient_privilege then raise notice 'ok   nobody can write a draft for someone else'; end $$;
reset role;
select pg_temp.be('','anon');
do $$ begin perform 1 from public.session_drafts; raise exception 'FAILED: guests read drafts'; exception when insufficient_privilege then raise notice 'ok   guests cannot read drafts'; end $$;
reset role;
-- day streaks: private, only ever added, and never in the future
select pg_temp.be(:'A','authenticated');
insert into public.practice_days(day) values(current_date),(current_date-1),(current_date+5) on conflict do nothing;
insert into public.practice_days(day) values(current_date) on conflict(user_id,day) do nothing;
select pg_temp.ok((select count(*)=2 and max(day)=current_date from public.practice_days),'a day counts once, and nobody can practice next week');
select pg_temp.denied('delete from public.practice_days','learner cannot delete a day');
select pg_temp.denied('update public.practice_days set day=day-1','learner cannot move a day');
reset role;
select pg_temp.be(:'B','authenticated');
select pg_temp.ok((select count(*) from public.practice_days)=0,'days are private to their owner');
reset role;
select pg_temp.be('','anon');
select pg_temp.denied('select * from public.practice_days','guests cannot read days');
reset role;
-- every question stays with one exam and one reviewer
do $$ declare good jsonb := '{"vendor_track":"isc2_cc","reviewer_source_id":"cc","src":["cc 1.1"]}'; bad jsonb; begin
 foreach bad in array array[good||'{"vendor_track":"security_plus"}', good||'{"reviewer_source_id":"secplus"}', good||'{"src":["cc 1.1","secplus 1.1"]}', good||'{"src":[]}', good-'src', good-'reviewer_source_id', '{}'::jsonb] loop
  begin insert into public.scenarios(cert_code,slug,title,kind,payload,status) values('CC','mixed','Mixed','log',bad,'published'); raise exception 'FAILED: accepted %', bad; exception when check_violation then null; end;
 end loop; insert into public.scenarios(cert_code,slug,title,kind,payload,status) values('CC','whole','Whole','log',good,'published'); delete from public.scenarios where slug='whole'; raise notice 'ok   a question that mixes exams, or names no reviewer, is refused'; end $$;

-- access control. R is the super admin, A and B are testers
insert into public.user_roles(user_id,role) values(:'R','super_admin');
select pg_temp.ok((select count(*) from public.account_controls where status='active')=3,'every account starts as active');
select pg_temp.ok((select version from public.account_controls where user_id=:'R') > (select version from public.account_controls where user_id=:'B'),'an open app hears about the role at once');
-- a super admin only oversees
select pg_temp.be(:'R','authenticated');
select pg_temp.ok(not public.may_write() and not public.may_write('CC'),'a super admin account does not study');
select pg_temp.denied('insert into public.practice_days(day) values(current_date)','and nothing it practices is stored');
select pg_temp.ok(public.save_player_card('Overseer','v3.owl.cyan.none.none',true,true)='ok','it may still have a card'); reset role;
select pg_temp.ok((select hidden from public.player_cards where user_id=:'R'),'but nobody sees it');
insert into public.practice_sessions(id,user_id,cert_code,mode,level,right_count,total,passed,finished_at) values(gen_random_uuid(),:'R','PT+','level',1,8,8,true,now());
select pg_temp.ok(not exists(select 1 from public.quest_shares('PT+',(public.week_start() at time zone 'utc')::date) where user_id=:'R'),'older practice of a super admin does not move a quest');
select pg_temp.be(:'B','authenticated'); select pg_temp.ok(not exists(select 1 from public.leaderboard('PT+',true,50) where display_name='Overseer') and public.pin_friend('Overseer')='not_found','and it is on no board and in no circle'); reset role;
savepoint demoted; delete from public.user_roles where user_id=:'R'; select pg_temp.ok((select not hidden from public.player_cards where user_id=:'R'),'without the role it is a learner again'); rollback to savepoint demoted;
savepoint gone; select pg_temp.be('','anon'); reset role; delete from auth.users where id=:'R'; select pg_temp.ok(not exists(select 1 from public.user_roles where user_id=:'R'),'an overseer account can be deleted'); rollback to savepoint gone;
delete from public.practice_sessions where user_id=:'R' and cert_code='PT+';
select pg_temp.ok((select new_state='super_admin' and admin_id is null from public.admin_audit_log),'naming a super admin is logged');
create function pg_temp.app(v text) returns void language sql as $$ select set_config('request.headers', jsonb_build_object('x-client-info',v)::text, true) $$;
create function pg_temp.aal(v text) returns void language sql as $$ select set_config('request.jwt.claims', jsonb_build_object('aal',v)::text, true) $$;
create function pg_temp.sets(u uuid, s text, p jsonb default '{}') returns text language plpgsql as $$ declare r text; begin perform pg_temp.be('00000000-0000-4000-8000-00000000000c','authenticated'); r := public.admin_set_access(u, s, 'a test', p); reset role; return r; end $$;
grant execute on all functions in schema pg_temp to public;

-- one character per learner, kept in the profile
select pg_temp.be(:'A','authenticated');
select pg_temp.ok((select avatar_id='shihtzu' and avatar_accessories='amber.glasses.cap' and avatar_updated_at=now() from public.save_avatar('shihtzu','amber.glasses.cap',0)),'a character is saved with the server time');
select pg_temp.ok((select avatar_id='shihtzu' from public.save_avatar('whale','coral.none.none',60000)),'a choice made earlier on another device does not replace it, and the answer says which one counts');
select pg_temp.ok((select avatar_id='shihtzu' from public.profiles where id=:'A') and (select count(*)=1 from public.profiles),'every device of the learner reads it, and nobody else''s');
select pg_temp.denied('update public.profiles set avatar_id=''whale''','a character is only saved through its function');
select pg_temp.ok((select avatar_accessories='amber.glasses.cap.aurora' from public.save_avatar('shihtzu','amber.glasses.cap.aurora',-5000)),'a clock that runs ahead gains nothing');
do $$ begin perform public.save_avatar('owl','<svg>',0); raise exception 'FAILED: odd character'; exception when invalid_parameter_value then raise notice 'ok   an unknown character is refused'; end $$;
reset role;
select pg_temp.ok((select avatar='v3.shihtzu.amber.glasses.cap' from public.player_cards where user_id=:'A'),'the board shows the same character, without a frame that is not earned');
select pg_temp.ok((select avatar_id is null from public.profiles where id=:'B'),'nobody else changed');

insert into auth.sessions(user_id) values(:'A'),(:'B');

select pg_temp.be('','anon');
select pg_temp.denied('select public.my_access()','guests cannot ask for access');
select pg_temp.denied('select public.admin_status()','guests cannot reach the console');
select pg_temp.denied('select * from public.account_controls','guests cannot read the switches');
reset role;
select pg_temp.be(:'A','authenticated');
select pg_temp.denied('select * from public.admin_accounts()','a learner cannot list accounts');
select pg_temp.denied(format('select public.admin_account(%L)',:'B'),'a learner cannot open an account');
select pg_temp.denied(format('select public.admin_set_access(%L,''active'',''let me in'')',:'A'),'a learner cannot use the switch');
select pg_temp.denied('select public.admin_set_pause(''all'','''',true,''haha'')','a learner cannot pause everyone');
select pg_temp.denied('select public.admin_overview()','a learner cannot read the overview');
select pg_temp.denied(format('insert into public.user_roles(user_id,role) values(%L,''super_admin'')',:'A'),'a learner cannot make themselves super admin');
select pg_temp.denied('update public.account_controls set status=''active''','a learner cannot change their own switch');
select pg_temp.denied('select updated_by from public.account_controls','a learner cannot see who changed the switch');
select pg_temp.denied('select * from public.admin_audit_log','a learner cannot read the audit log');
select pg_temp.denied('select public.lease_hook(''{}'')','a learner cannot write a lease');
select pg_temp.denied(format('select * from public.access_of(%L)',:'B'),'a learner cannot ask about someone else');
select pg_temp.ok((select count(*)=1 and bool_and(user_id=auth.uid()) from (select user_id,status,partial_policy,lease_minutes,version from public.account_controls) x),'a learner sees only their own state');
select pg_temp.ok((public.admin_status()->>'role')='false','the console knows a learner is not an admin');
select pg_temp.app('bytesized-android/1.0.5');
select pg_temp.ok((select x->>'status'='active' and x->>'admin'='false' and (x->>'until')::bigint - (x->>'now')::bigint = 4320*60 from (select public.my_access('{"id":"00000000-0000-4000-8000-0000000000d1","platform":"android","build":"1.0.5","model":"SM-A146","packs":"2","pending":"1x"}') x) q),'an active account gets three days');
select pg_temp.ok((select packs=2 and pending=0 and model='SM-A146' from public.account_devices),'a device report is stored and cleaned');
reset role;

select pg_temp.ok(pg_temp.sets(:'A','paused')='ok','the super admin pauses a tester');
select pg_temp.ok((select previous_state='active' and new_state='paused' and reason='a test' and admin_id=:'R' and target_user_id=:'A' from public.admin_audit_log order by id desc limit 1),'who, whom, from, to and why are logged');
select pg_temp.be(:'A','authenticated');
select pg_temp.ok((public.my_access()->>'status')='paused','the app hears that it is paused');
select pg_temp.denied('insert into public.practice_days(day) values(current_date-3)','paused: no new day');
select pg_temp.denied('insert into public.user_tracks(cert_code,data) values(''CC'',''{}'') on conflict(user_id,cert_code) do update set data=excluded.data','paused: no progress sync');
select pg_temp.denied('insert into public.session_drafts(key,cert_code,data) values(''CC.level.9'',''CC'',''{}'')','paused: no unfinished activity');
select pg_temp.denied('insert into public.domain_discussions(cert_code,body) values(''CC'',''still here'')','paused: no post');
select pg_temp.denied('select public.save_player_card(''PatchOtter'',''v3.owl.cyan.none.none'',true,true)','paused: functions are held too');
select pg_temp.ok((select count(*) from public.user_tracks)=1,'paused: own progress can still be read');
reset role;
select pg_temp.ok((public.lease_hook(jsonb_build_object('user_id',:'A','claims','{}'::jsonb))->'claims'->'lease'->>'s')='paused','the signed lease says paused');

select pg_temp.ok(pg_temp.sets(:'A','partial')='invalid','partial needs a rule');
select pg_temp.ok(pg_temp.sets(:'A','partial','{"tracks":["CEH"]}')='invalid' and pg_temp.sets(:'A','partial','{"minutes":"9"}')='invalid' and pg_temp.sets(:'A','partial','{"wipe":true}')='invalid' and pg_temp.sets(:'A','partial','[]')='invalid','made-up rules are refused');
select pg_temp.ok(pg_temp.sets(:'A','partial','{"tracks":["CC"],"social":false}')='ok','one exam only');
select pg_temp.be(:'A','authenticated');
insert into public.user_misconceptions(cert_code,misconception_tag) values('CC','gate');
select pg_temp.denied('insert into public.user_misconceptions(cert_code,misconception_tag) values(''SEC+'',''gate'')','partial: another exam is refused');
select pg_temp.denied('insert into public.domain_discussions(cert_code,body) values(''CC'',''hello again'')','partial: community is off');
reset role;
select pg_temp.ok(pg_temp.sets(:'A','partial','{"view_only":true}')='ok','view only');
select pg_temp.be(:'A','authenticated');
select pg_temp.denied('insert into public.user_misconceptions(cert_code,misconception_tag) values(''CC'',''gate2'')','view only: nothing is stored');
reset role;

select pg_temp.sets(:'A','terminated');
select pg_temp.ok((select banned_until > now()+interval '90 years' from auth.users where id=:'A') and not exists(select 1 from auth.sessions where user_id=:'A') and exists(select 1 from auth.sessions where user_id=:'B'),'terminated: sign-in is closed for this account only');
select pg_temp.ok((public.lease_hook(jsonb_build_object('user_id',:'A','claims','{}'::jsonb))->'error'->>'http_code')='403','terminated: no new lease');
select pg_temp.be(:'A','authenticated');
select pg_temp.ok((public.my_access()->>'status')='terminated','terminated: the app hears it');
select pg_temp.denied('insert into public.practice_days(day) values(current_date-3)','terminated: nothing is stored');
reset role;
select pg_temp.sets(:'A','active');
select pg_temp.ok((select banned_until is null from auth.users where id=:'A'),'active again: sign-in opens');
select pg_temp.ok(pg_temp.sets(:'R','paused')='protected','a super admin cannot be held');
select pg_temp.be(:'R','authenticated');
select pg_temp.ok(public.admin_set_access(:'A','paused','  ')='reason','a change needs a reason');
select pg_temp.ok((select count(*)=3 and bool_or(user_id=:'A' and packs=2 and build='1.0.5') from public.admin_accounts()),'the console lists every account');
select pg_temp.ok((select count(*)=1 from public.admin_accounts('A@EXAMPLE')) and (select count(*)=0 from public.admin_accounts('%')),'search takes words as they are');
select pg_temp.ok((select jsonb_array_length(x->'devices')=1 and jsonb_array_length(x->'log')=5 and jsonb_array_length(x->'sessions')=20 and x->'control'->>'status'='active' from (select public.admin_account(:'A') x) q),'an account opens with devices, activity and its log');
select pg_temp.ok(public.admin_set_pause('build','1.0.5',true,'bad build')='ok','one build is paused');
reset role;
select pg_temp.be(:'A','authenticated');
select pg_temp.ok((select x->>'status'='paused' and x->>'cause'='release' from (select public.my_access() x) q),'that build is held');
select pg_temp.app('bytesized-android/1.0.6'); select pg_temp.ok((public.my_access()->>'status')='active','the next build is not');
reset role;
select pg_temp.be(:'R','authenticated'); select public.admin_set_pause('build','1.0.5',false,'fixed'), public.admin_set_access(:'A','active','strict device',null,60,true,'wave-1'), public.admin_set_pause('cohort','wave-1',true,'hold the wave'); reset role;
select pg_temp.be(:'A','authenticated'); select pg_temp.ok((public.my_access()->>'cause')='release','a cohort is held'); reset role;
select pg_temp.be(:'B','authenticated'); select pg_temp.ok((public.my_access()->>'status')='active','nobody outside the cohort is'); reset role;
select pg_temp.be(:'R','authenticated'); select public.admin_set_pause('cohort','wave-1',false,'go on'); reset role;
select pg_temp.be(:'A','authenticated'); select pg_temp.app('bytesized-android/1.0.6;flags=root');
select pg_temp.ok((public.my_access()->>'cause')='device','strict: a rooted device is held'); select pg_temp.app('curl/8'); select pg_temp.ok((public.my_access()->>'cause')='device','strict: an unknown client is held'); select pg_temp.app('bytesized-android/1.0.6'); select pg_temp.ok((select (x->>'until')::bigint-(x->>'now')::bigint=3600 and x->>'status'='active' from (select public.my_access() x) q),'strict: a clean device goes on, with the shorter lease');
reset role;
insert into auth.mfa_factors(user_id,status) values(:'R','verified');
select pg_temp.be(:'R','authenticated'); select pg_temp.aal('aal1');
select pg_temp.denied('select public.admin_overview()','with a second step set up, a password alone is not enough');
select pg_temp.aal('aal2'); select pg_temp.ok(jsonb_array_length(public.admin_overview()->'log') > 5,'after the second step the console opens');
reset role; select set_config('request.jwt.claims','',true), set_config('request.headers','',true);
do $$ begin update public.admin_audit_log set reason='x'; raise exception 'FAILED: the log was changed'; exception when insufficient_privilege then raise notice 'ok   nobody can change the log'; end $$;
do $$ begin delete from public.admin_audit_log; raise exception 'FAILED: the log was cut'; exception when insufficient_privilege then raise notice 'ok   nobody can cut the log'; end $$;

select pg_temp.be(:'A','authenticated');
select public.delete_my_account();
reset role;
select pg_temp.ok(not exists(select 1 from auth.users where id=:'A') and not exists(select 1 from public.user_progress where user_id=:'A') and not exists(select 1 from public.profiles where id=:'A') and not exists(select 1 from public.player_cards where user_id=:'A') and not exists(select 1 from public.practice_sessions where user_id=:'A'),'account deletion removes the learner and their data');
select pg_temp.ok((select count(*) from auth.users)=2,'account deletion removes nobody else');
rollback;
