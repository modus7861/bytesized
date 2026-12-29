# ByteSized

Offline-first micro-learning for cybersecurity certification prep: ISC2 CC, CompTIA Security+, CySA+ and PenTest+. Each exam is a campaign of 60 to 90 short levels. A level is a one-page lesson and eight questions, one in each format, every fifth level is a checkpoint, and what a learner misses comes back in two-minute refreshers.

Vite, React, TypeScript and Tailwind on the web. Supabase for accounts and sync. Hosted on Vercel from this repository.

## Layout

| Path | What it holds |
| --- | --- |
| `src/` | The web app: pages, components, IndexedDB storage and the sync queue |
| `packages/shared/` | What both apps share: campaign and decay rules, question building, scheduler, grading, sync, accounts, wording, characters and the recipes for sounds. No browser APIs |
| `mobile/` | The native app for Android and iOS, in React Native and Expo |
| `content/isc2_cc/`, `security_plus/`, `cysa_plus/`, `pentest_plus/` | Definitions and situations, lessons, and written questions, as readable text. Each exam has its own set, drawn only from its own reviewer, and the build stops if two mix. `content/README.md` explains the format |
| `content/seed-scenarios.json`, `content/seed-reasons.json`, `content/placement.json` | The first 20 questions, also the source of the SQL seed, the reason behind each of their choices, and where each sits in the outline |
| `content/official-pointers/` | Exam outlines for the four paths, in our own words. Its README explains the format |
| `config/public.json` | The public Supabase URL and publishable key |
| `supabase/` | Migrations, `all-in-one.sql`, `verify.sql` and database tests |
| `docs/design-system.md` | Every color token with its contrast, characters, sound, type, motion and layout |
| `docs/mobile-app.md` | The native app: how to run, build and release it, and how it stays level with the web app |

## Run it

```
npm ci
npm run dev        # practice works with no backend; accounts need the config below
npm test           # scheduler, sync rules, content and SQL drift
npm run build      # typecheck, bundle and service worker
npm run db:bundle  # after editing content or migrations
npm run parity     # is the native app level with the web app?
supabase/tests/run.sh   # schema and access tests on a local Postgres
```

## Set up hosting

1. **Database.** Apply `supabase/migrations/` in order, or paste `supabase/all-in-one.sql` into the Supabase SQL editor. Both are safe to re-run. Then run `supabase/verify.sql`: every `ok` should be true.
2. **Public config.** Put the project URL and publishable key in `config/public.json`. Both are public by design, because row level security is what protects data. Never put an `sb_secret_` or `service_role` key there: the build refuses it.
3. **Vercel.** Import this repository. `vercel.json` sets the framework, commands, output, rewrites and headers. `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` override the config file if set. A Vercel build with no working config stops with the reason.
4. **Auth.** In Supabase, set the Site URL to the production domain and add `https://<production domain>/**`, plus the preview pattern, to the redirect URLs.
5. **First reviewer.** After signing up, run in the SQL editor: `update public.profiles set role='admin' where id=(select id from auth.users where email='you@example.com');`

## Content and review

Nobody has reviewed the bundled material yet, and the app says so on every item. Reviewers replace it in the Content Studio at `/admin`, with no code change:

- **Questions:** all eight types, in the same text format as `content/README.md` describes. Save as draft, read the preview, sign off. A published question replaces the built-in one with the same short name.
- **Coverage:** builds every activity of an exam as a learner would get it, lists any outside the rules, and shows terms, questions, takeaways and sources per objective.
- **Study files:** an exam outline, lessons, or definitions and situations. A published outline rebuilds that exam's levels. Published lessons and terms replace the drafts for the objectives they cover.

The database records who signed off and when. Study files and the five newer question types need migration `0007_expedition.sql`. Leaderboards, quests, cheers and study circles need `0008_social.sql`. Resuming an unfinished activity on another device needs `0009_sealed_exams_and_drafts.sql`, which also makes the database refuse a question that mixes exams. `0010_pass_marks_and_streaks.sql` brings the 80% and 85% marks to the leaderboard and syncs day streaks. `0011_access_control.sql` adds super admins, the remote switch and leases, and needs two steps by hand: [docs/access-control.md](docs/access-control.md). Until one is applied the app says they open later, and finished sessions wait on the device.

## How a campaign works

The rules live in `packages/shared/campaign.ts` and are tested in `tests/campaign.test.ts`.

- **Levels:** about three per objective, weighted by domain, between 60 and 100. CC 60, Security+ 90, CySA+ 60, PenTest+ 85.
- **Questions:** a level draws 8 from a bank of at least 12, and a checkpoint draws 12 from a bank of at least 20. A Retention Exam has 10. Every run has all eight formats, none more than twice, and skips what was dealt lately. `BANK` and `bankProblems` hold the minimums. `activityProblems` in `packages/shared/compose.ts` checks this, in the tests and in the Studio.
- **Checkpoints:** the next one is always open. Passing it (85%, 11 of 12) credits the levels before it. It takes two questions from each of the four levels before it and two from the stretch before that.
- **Retention Exams:** 10 questions spread over everything cleared, at average difficulty, only on concepts that a reviewer document covers or a reviewer signed off.
- **Pass marks:** 80% for levels (7 of 8) and Retention Exams (8 of 10), 85% for checkpoints. They live in `PASS` and, for the server, in `pass_mark()` in `0010_pass_marks_and_streaks.sql`. Levels cleared under older marks stay cleared.
- **Day streaks:** worked out in `packages/shared/streak.ts` from the set of days practiced, on the learner's own calendar. Seven days in a row earn a freeze that covers one missed day, and two can be held. Only the days are stored and synced, so two devices always agree.
- **Recall and transfer:** each term has two clocks, one for its definition and one for its real-world situation. A term is strong only when both are.
- **One active path:** starting another pauses the current one.
- **Decay:** an active path fades after 5 days and owes a Retention Exam after 10. A paused path has 14 and 30. Failing the exam goes back one checkpoint. Nothing is at risk before level 6.

## Pages

Nothing opens without an account. `/login`, `/signup`, `/forgot-password` and `/reset-password` are the only pages for someone who is not logged in, listed once in `packages/shared/doors.ts`, and every other address leads to `/login`. `/signup` and `/login` are one form. `/welcome` greets a new account, and `/paths` is where a path is chosen, paused or switched. Study happens in `/home`, `/map`, `/lesson/:n`, `/play`, `/almanac` and `/recall`. Older links redirect.

| Visitor | `/` | `/login`, `/signup` | `/home` with no path |
| --- | --- | --- | --- |
| Not logged in | `/login` | The form | `/login` |
| Came in on a reset link | `/reset-password` | `/reset-password` | `/reset-password` |
| New account | `/welcome` | `/welcome` | `/welcome` |
| Returning learner | `/home`, or `/paths` with no path | Where they were headed, else `/home` | `/paths` |
| Logged in, no signal | The same, from what is saved on the device | The same | `/paths` |

`packages/shared/app/auth.ts` remembers who is logged in, so a slow or missing connection never shuts a learner out. The welcome ends when the tour is finished or skipped. That is saved on the device first and then in the account as `onboarding_completed`, so it needs no table.

The wall stands in three places: the gate in each app (`src/components/Gate.tsx`, and `Stack.Protected` with `mobile/src/parts/Gate.tsx` on the phone), study material that is not loaded or downloaded until somebody is logged in, and the database, which since `0012_accounts_only_and_avatar.sql` answers signed-in learners only. The website is made of public files, so its study material can still be fetched by someone who reads the site's code. New accounts need the Supabase site address, redirect addresses and an email service to be set up.

## Offline and sync

Unfinished activities are drafts (`packages/shared/draft.ts`, `packages/shared/app/drafts.ts`). Every tap is written to local storage at once and to IndexedDB right after, and a snapshot is queued a few seconds later or when the page is left, hidden or put in the background. A draft keeps the questions it was dealt, so new content never reshuffles it.

Everything is written to IndexedDB first, then queued. The queue keeps the latest write per record, retries with exponential backoff, uploads before it downloads, and never sends one learner's data under another account. The server ignores writes older than what it has. Campaigns are joined with the account's copy before they upload, so a guest's fresh start never overwrites one. If the server lacks a table, that work waits on the device without an error. Attempt telemetry uploads only after the learner opts in.
