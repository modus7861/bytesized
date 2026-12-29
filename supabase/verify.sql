-- Read-only health check. Every row should say ok = true; rows named info_* are for your information.
with t(name) as (values ('profiles'),('certifications'),('scenarios'),('content_meta'),('domain_discussions'),('user_progress'),('user_misconceptions'),('user_checkpoints'),('user_notes'),('attempt_events'),('user_tracks'),('study_packs'),('session_drafts'),('practice_days'),('player_cards'),('practice_sessions'),('quests'),('cheers'),('circle_pins'),('user_roles'),('account_controls'),('release_pauses'),('account_devices'),('admin_audit_log')),
checks(check_name, expected, actual) as (
 select 'tables_present', '24', (select count(*) from t join pg_tables p on p.schemaname='public' and p.tablename=t.name)::text
 union all select 'tables_without_rls', '0', (select count(*) from pg_tables where schemaname='public' and not rowsecurity)::text
 union all select 'tables_without_policy', '0', (select count(*) from t where not exists(select 1 from pg_policies p where p.schemaname='public' and p.tablename=t.name))::text
 union all select 'certifications', '4', (select count(*) from public.certifications where code in ('CC','SEC+','CYSA+','PT+'))::text
 union all select 'signup_trigger', '1', (select count(*) from pg_trigger where tgname='on_auth_user_created' and tgenabled<>'D')::text
 union all select 'users_without_profile', '0', (select count(*) from auth.users u where not exists(select 1 from public.profiles p where p.id=u.id))::text
 union all select 'sync_unique_indexes', '2', (select count(*) from pg_indexes where schemaname='public' and indexname in ('ux_progress','ux_misc'))::text
 union all select 'last_write_wins_triggers', '6', (select count(*) from pg_trigger where tgname='trg_keep_newest')::text
 union all select 'review_trigger', '1', (select count(*) from pg_trigger where tgname='trg_scn_review')::text
 union all select 'tables_open_without_account', '0', (select count(*) from pg_class c where c.relnamespace='public'::regnamespace and c.relkind in ('r','v','m','p') and has_any_column_privilege('anon',c.oid,'select,insert,update'))::text
 union all select 'functions_open_without_account', '0', (select count(*) from pg_proc p where p.pronamespace='public'::regnamespace and p.prokind='f' and has_function_privilege('anon',p.oid,'execute') and not exists(select 1 from pg_depend d where d.objid=p.oid and d.deptype='e'))::text
 union all select 'policies_open_without_account', '0', (select count(*) from pg_policies where schemaname='public' and roles && '{public,anon}'::name[])::text
 union all select 'character_written_by_function_only', 'true', (has_column_privilege('authenticated','public.profiles','avatar_id','select') and not has_column_privilege('authenticated','public.profiles','avatar_id','update') and has_function_privilege('authenticated','public.save_avatar(text,text,bigint)','execute'))::text
 union all select 'character_reaches_open_apps', 'true', exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='profiles')::text
 union all select 'learner_can_sync_progress', 'true', has_table_privilege('authenticated','public.user_progress','select,insert,update')::text
 union all select 'anon_write_grants', '0', (select count(*) from information_schema.role_table_grants where grantee='anon' and table_schema='public' and privilege_type<>'SELECT')::text
 union all select 'learner_can_set_role', 'false', has_column_privilege('authenticated','public.profiles','role','update')::text
 union all select 'boards_readable_by_learners', 'true', has_function_privilege('authenticated','public.leaderboard(text,boolean,int)','execute')::text
 union all select 'internal_scores_closed', 'false', (has_function_privilege('authenticated','public.squad_scores(text,timestamptz)','execute') or has_function_privilege('anon','public.quest_shares(text,date)','execute'))::text
 union all select 'cards_written_by_function_only', 'false', has_table_privilege('authenticated','public.player_cards','insert,update,delete')::text
 union all select 'social_triggers', '2', (select count(*) from pg_trigger where tgname in ('trg_check_session','trg_advance_quests'))::text
 union all select 'questions_from_another_exam', '0', (select count(*) from public.scenarios where not public.sealed(cert_code,payload))::text
 union all select 'published_without_exam_tag', '0', (select count(*) from public.scenarios where status='published' and not payload ? 'vendor_track')::text
 union all select 'learner_can_sync_drafts', 'true', has_table_privilege('authenticated','public.session_drafts','select,insert,update')::text
 union all select 'learner_can_add_days_only', 'true', (has_table_privilege('authenticated','public.practice_days','select,insert') and not has_table_privilege('authenticated','public.practice_days','update,delete'))::text
 union all select 'pass_marks', '80 85 80', concat_ws(' ', public.pass_mark('level'), public.pass_mark('checkpoint'), public.pass_mark('retention'))
 union all select 'accounts_without_switch', '0', (select count(*) from public.profiles p where not exists(select 1 from public.account_controls c where c.user_id=p.id))::text
 union all select 'gated_tables', '10', (select count(*) from pg_policies where schemaname='public' and policyname='gate_add' and permissive='RESTRICTIVE')::text
 union all select 'learner_can_use_switch', 'false', (has_table_privilege('authenticated','public.account_controls','insert,update,delete') or has_table_privilege('authenticated','public.user_roles','insert,update,delete') or has_table_privilege('authenticated','public.admin_audit_log','select,insert'))::text
 union all select 'lease_hook_closed', 'false', (has_function_privilege('authenticated','public.lease_hook(jsonb)','execute') or has_function_privilege('anon','public.lease_hook(jsonb)','execute'))::text
 union all select 'changes_reach_open_apps', 'true', exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='account_controls')::text
 union all select 'super_admins_on_boards', '0', (select count(*) from public.player_cards c join public.user_roles r on r.user_id=c.user_id where not c.hidden)::text
 union all select 'info_super_admins', null, (select count(*) from public.user_roles)::text
 union all select 'info_published', null, (select count(*) from public.scenarios where status='published')::text
 union all select 'info_published_unreviewed', null, (select count(*) from public.scenarios where status='published' and reviewed_by is null)::text
 union all select 'info_staff_accounts', null, (select count(*) from public.profiles where role<>'learner')::text)
select check_name, expected, actual, case when expected is null then null else expected=actual end as ok from checks;
