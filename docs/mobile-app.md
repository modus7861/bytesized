# Building a mobile client on this backend

The Supabase project is the shared backend. A mobile app needs no new server code, only the same public URL and publishable key from `config/public.json`.

## Reuse
`shared/` has no browser APIs, so React Native or Expo can import it directly. `content/` is the offline pack, read by the parsers in `shared/study.ts`. A native Swift or Kotlin app would port `shared/campaign.ts`, `shared/compose.ts`, `shared/srs.ts` and `shared/outbox.ts`, and can use the tests as the spec.

## Tables
| Table | Access | Conflict key for upserts |
| --- | --- | --- |
| `certifications`, `scenarios`, `content_meta` | read by everyone (published only) | |
| `profiles` | own row; only `display_name` is writable | |
| `user_progress`, `user_checkpoints` | own rows | `user_id,scenario_id` |
| `user_misconceptions` | own rows | `user_id,cert_code,misconception_tag` |
| `user_notes` | own rows | `user_id,cert_code` |
| `user_tracks` | own rows; one campaign per path. Join with `mergeTracks` before every upload | `user_id,cert_code` |
| `study_packs` | read by everyone (published only) | |
| `attempt_events` | own rows, sent only with consent; set `platform` to `ios` or `android` | `id` (generate the UUID on the device) |
| `domain_discussions` | signed-in read; own insert and delete | |

Inside a track, `recall` holds one clock per key: a term id for its definition, `s:` and the id for its situation, `l:` and a lesson id for an order. Use `keyOf` and `idOf` from `shared/campaign.ts`.

Leave `user_id` out of every write. The database fills it in from the session.

## Squad

Learners pick a public handle that is never taken from their name or email, and start off the boards. Other learners are only ever reached through these functions, which return handles and totals, never ids or emails.

| Function | Who | What |
| --- | --- | --- |
| `leaderboard(p_cert, p_weekly, p_limit)` | everyone | The board for one certification. Your own row comes back without a `place` while you are off the board |
| `quest_status()` | everyone | This week's goals and totals |
| `my_squad()` | signed in | Your card, cheers from the last two weeks, who you cheered today, pins and finished quests |
| `save_player_card(p_handle, p_avatar, p_show, p_cheers)` | signed in | `ok`, `format`, `reserved`, `private` or `taken` |
| `my_circle(p_cert)`, `pin_friend(p_key)`, `unpin_friend(p_handle)`, `reset_invite_code()` | signed in | The study circle, by public handle or private invite code |
| `send_cheer(p_handle, p_phrase)`, `see_cheers()` | signed in | Preset phrases only, listed in `shared/social.ts` |

Upload each finished session once to `practice_sessions` with an id made on the device, and ignore duplicates. The server decides whether it passed. Moderators hide a card by setting `player_cards.hidden`.

For progress images inside an app, install the Capacitor Filesystem and Share plugins. `src/lib/shareCard.ts` finds them by itself. Without them the image is shown to save by hand.

## Sync rules
1. Compare `content_meta.content_version` with the saved one. Download scenarios and study packs only when it changed, and hide bundled slugs returned by the `withdrawn_slugs()` function.
2. Upload the queue before downloading.
3. Send `updated_at` as the time the learner acted. The server drops writes older than its copy.
4. Clear local learner data when a different account signs in.

## Accounts
- Add the app's deep link, for example `bytesized://**`, to the Supabase redirect URLs and pass it as `emailRedirectTo`.
- Keep the session in the Keychain or Keystore, not plain storage.
- Both app stores require account deletion inside the app: call the `delete_my_account()` function.
- A new account has `onboarding_completed: false` in its sign-in metadata. Show a welcome, then set it to `true`. Accounts without the mark are older and need none.

## Leaving an activity

The web code already listens for a Capacitor `App` plugin and saves drafts on `appStateChange` and `pause`. Add `@capacitor/app` to the wrapper to switch that on. Without it, the browser's own events (`visibilitychange`, `pagehide`, `freeze`) still save them. Nothing has been run on a device yet.
