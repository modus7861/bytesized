# ByteSized

Offline-first micro-learning for cybersecurity certification prep: ISC2 CC, CompTIA Security+, CySA+ and PenTest+. Learners work through three-minute incidents (highlight a log, build a command, choose a policy). Mistakes feed a spaced-repetition engine that builds two-minute refreshers.

Vite, React, TypeScript and Tailwind on the web. Supabase for accounts and sync. Hosted on Vercel from this repository.

## Layout

| Path | What it holds |
| --- | --- |
| `src/` | The web app: pages, components, IndexedDB storage and the sync queue |
| `shared/` | Platform-neutral logic: scheduler, misconceptions, scenario schema, sync rules. No browser APIs, so a mobile app can import it |
| `content/seed-scenarios.json` | The bundled scenario pack, and the source of the SQL seed |
| `content/official-pointers/` | Exam outlines for the four paths, in our own words. Its README explains the format |
| `config/public.json` | The public Supabase URL and publishable key |
| `supabase/` | Migrations, `all-in-one.sql`, `verify.sql` and database tests |
| `docs/design-system.md` | Every color token with its contrast, characters, sound, type, motion and layout |
| `docs/mobile-app.md` | How a mobile client uses the same backend |

## Run it

```
npm ci
npm run dev        # practice works with no backend; accounts need the config below
npm test           # scheduler, sync rules, content and SQL drift
npm run build      # typecheck, bundle and service worker
npm run db:bundle  # after editing content or migrations
supabase/tests/run.sh   # schema and access tests on a local Postgres
```

## Set up hosting

1. **Database.** Apply `supabase/migrations/` in order, or paste `supabase/all-in-one.sql` into the Supabase SQL editor. Both are safe to re-run. Then run `supabase/verify.sql`: every `ok` should be true.
2. **Public config.** Put the project URL and publishable key in `config/public.json`. Both are public by design, because row level security is what protects data. Never put an `sb_secret_` or `service_role` key there: the build refuses it.
3. **Vercel.** Import this repository. `vercel.json` sets the framework, commands, output, rewrites and headers. `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` override the config file if set. A Vercel build with no working config stops with the reason.
4. **Auth.** In Supabase, set the Site URL to the production domain and add `https://<production domain>/**`, plus the preview pattern, to the redirect URLs.
5. **First reviewer.** After signing up, run in the SQL editor: `update public.profiles set role='admin' where id=(select id from auth.users where email='you@example.com');`

## Scenarios

Reviewers use the Content Studio at `/admin`: paste JSON, save as draft, read it, publish. The database records who published and when. The bundled pack has not been through that review, so the app labels each one as a sample until a reviewer signs it off. Archiving or unpublishing a scenario also hides its bundled copy.

## Pages

`/` is the public intro. `/signup` and `/login` lead to `/paths` for someone new, or `/home` for someone with an active path. `/auth` and `/onboarding/paths` are aliases. Study happens in `/home`, `/menu`, `/drill`, `/guide` and `/discuss`.

## Exam pointers

To update an exam outline, edit its file in `content/official-pointers/`, or build one at `/paths/import`, which checks and previews it and downloads the file to commit. `OFFICIAL_POINTERS` in `src/data/officialPointers.ts` reads those files, and the interface follows. Do not commit the publishers' own PDFs.

## Field guide

`/guide` collects the explanations from every incident a learner has tried, by certification, for a quick read before an exam.

## Offline and sync

Everything is written to IndexedDB first, then queued. The queue keeps the latest write per record, retries with exponential backoff, uploads before it downloads, and never sends one learner's data under another account. The server ignores writes older than what it has. Attempt telemetry uploads only after the learner opts in.
