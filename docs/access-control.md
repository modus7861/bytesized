# Access control: super admins, the remote switch and leases

`0011_access_control.sql` holds the rules. The apps only show and obey them. Until it is applied, both apps work as before and nobody has a console.

## Turn it on
1. Run `supabase/migrations/0011_access_control.sql` in the SQL editor, then `supabase/verify.sql`. Every row with an expected value should say `true` under `ok`.
2. In the Supabase dashboard open **Authentication → Hooks**, add a **Customize Access Token** hook of type **Postgres**, schema `public`, function `lease_hook`, and enable it. Without it, states still work whenever the app has a connection, and every lease lasts three days.
3. Name the first super admin. The person signs up in the app like anyone else, confirms the email address and chooses their own password. Then run this in the SQL editor with their address. It adds one row, and says so. If it adds none, the address is wrong or not confirmed yet.
   ```sql
   insert into public.user_roles(user_id, role)
   select id, 'super_admin' from auth.users
   where lower(email) = lower('the-address@example.com') and email_confirmed_at is not null
   on conflict do nothing returning user_id;
   ```
4. Log in on the phone or on the website. It opens the Admin Console. Choose **Set up an authenticator app** there. From then on the server refuses every admin call from a sign-in that has not typed a code.

**A super admin account only oversees.** It opens `/console` and `/account`, and every other address leads to the console, in both apps (`turnedTo` in `packages/shared/doors.ts`). Its settings hold the profile, password, theme and signing out. The server refuses its practice and keeps it off boards, quests and circles (`0012`). To study, use another account.

To take the role back: `delete from public.user_roles where user_id = (select id from auth.users where lower(email) = lower('the-address@example.com'));`. Both are written to the audit log. No role can be given or taken through the API. A lost authenticator is removed by the project owner in the dashboard, under the user's factors.

## States
| State | On the device | On the server |
| --- | --- | --- |
| `active` | Everything | Everything |
| `paused` | A full screen in front of the app. No practice, no downloads, no sync. Exams leave memory | Refuses new progress, practice, notes and community entries |
| `partial` | Only what the policy allows | Refuses practice that is view only or for another exam |
| `terminated` | Signed out, with a screen that says so | Ends every session, bans the sign-in and gives no more tokens |

Policy keys: `view_only`, `tracks`, `minutes` a day, `downloads`, `social`. An app that meets a key it does not know closes practice. The daily minutes are counted on the device; the other rules are also checked by the server. Reading and deleting one's own data always stays possible, and nothing on a device is ever erased by the switch. Work done before a pause waits in the outbox and syncs after it.

`release_pauses` holds everyone, a test group or an app version. It does not change the state of single accounts. A super admin is never held.

## Leases
Supabase signs access tokens with ES256. `lease_hook` adds a `lease` claim: state, policy, version and end time. The app checks the signature with the public key in `config/public.json` (`leaseKeys`), so there is no secret in the app and no extra server. The checked lease is kept in Android Keystore or iPhone Keychain, and in local storage on the web, where it is checked again on every visit.

- The app asks `my_access()` when it opens, returns, reconnects and every five minutes. Supabase Realtime tells an open app at once.
- The stricter of the signed lease and the last answer wins, so a changed answer can close the app but never open it.
- Offline, the lease runs out at its end time. The default is 3 days, and 5 minutes to 14 days can be set per account. **A revoke reaches an offline phone no later than that.**
- Time never runs back. A clock set behind the last known moment closes the app until it is right or online.
- If Supabase gets a new signing key, the app fetches it by itself. Add it to `leaseKeys` in the next release.

## Warning signs
Every call carries the version and the signs `dev`, `emulator`, `root`, `clock` and `lease`. The console shows them. **Unchanged devices only** makes the server pause such devices, and versions too old to report. The app itself writes these signs, so somebody with full control of a phone can hide them. Play Integrity would be harder to fool and needs a Play Console account.

## What this cannot do
- The study material is inside the APK and in the public packs of the site. A lease stops the app from using it. It does not encrypt it.
- A patched copy of the app can skip its own screens. It still cannot sync, practice against the server, or get a new lease.
- Somebody who was turned off can sign up again with another address, unless sign-ups are closed in Supabase.

## Audit log
`admin_audit_log` keeps `admin_id`, `target_user_id`, `previous_state`, `new_state`, `reason`, `detail` and `created_at` for every change. A trigger refuses updates and deletes, also for the service role.
