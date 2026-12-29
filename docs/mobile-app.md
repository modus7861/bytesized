# The native app

`mobile/` is a standalone app for Android and iOS, in React Native, Expo Router and EAS. It is not a web view. App name ByteSized, identifier `app.bytesized.exam` on both systems, link scheme `bytesized://`.

Test builds run on a Samsung Galaxy A14 5G. In this repository it is checked by its tests, by bundling for both systems, and by using every screen in a browser build.

## What each part does

| Path | What it holds |
| --- | --- |
| `packages/shared/` | Everything both apps must agree on: types, checks, grading for the eight formats, campaign rules, sync, wording, colors, characters. The phone app reads it straight from the repository, so there is nothing to publish or copy |
| `mobile/src/app/` | Addresses. The same ones as the web app, plus `/downloads` |
| `mobile/src/pages/`, `mobile/src/parts/` | Screens and their pieces, one for each web file |
| `mobile/src/platform/` | Storage on SQLite, downloads, sounds, links and app start |
| `mobile/src/ui/` | Class names from the design system turned into native styles, sound and movement |
| `mobile/parity.json` | Which native files answer which web file |

## Run it

```
npm ci && cd mobile && npm ci
npx expo start --go        # shows a QR code. Scan it with Expo Go
npm run typecheck && npm test
npm run doctor
npm run bundle             # Android and iOS bundles, no account needed
```

All four exams come inside the app, one file each in `mobile/assets/packs/`, so it works before the live site has any packs. The site is only asked for newer versions. After a change under `content/`, run `npm run mobile:manifest` to refresh the list and the files together. A test fails when they do not match. To try packs from a local build, run `npm run build && npx vite preview --host` in the root, then start the app with `EXPO_PUBLIC_PACKS_URL=http://<your computer>:4173/packs/ npx expo start --go --clear`.

Development mode is much slower than a real build. Judge speed on an APK, or start with `npx expo start --go --no-dev --minify`.

## Keep it fast on a small phone

- Android repaints a whole `react-native-svg` picture when anything inside it changes. Never animate props inside an `Svg` that stays on screen. Give the moving part a picture of its own and move the box around it, as `Character.tsx` and the bead in `Map.tsx` do.
- Endless movement goes through `useMoving` in `mobile/src/ui/rest.ts`. It stops on pages that are not on top, while a list scrolls and in the background.
- A page listens to one fact, with `useSyncWith` or `useDownloadsWith`, and not to a whole store.
- Timings are written to the console in development, or in a build made with `EXPO_PUBLIC_TRACE=1`. They hold names and milliseconds only.
- Leave Reanimated's `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` off. Its documentation says a `Pressable` inside an animated view can then lose taps, and every button here is one.

## Opening

`parts/Launch.tsx` starts as an exact copy of the system's splash screen. Movement and heavy work take turns, because building pages drops frames on a small phone whatever the animation is made with:

1. All pictures are painted under the splash screen.
2. They move for 1.3 seconds while the exams are read. If that takes longer, only a ring goes on.
3. The pages are built behind a picture that stands still.
4. `ui/settle.ts` waits for three frames in a row that came on time, then the picture fades. Characters on the page and the sound players start after that.

It uses React Native's own `Animated` with the native driver, not Reanimated, because Reanimated commits a layout for every frame. The learner's character is two still pictures. Do not put the live `Character`, an `Svg` that changes, or a mount in step 2. With reduced motion only the fade remains. The app is shown after about 9 seconds whatever happens.

## Remote switch and Admin Console

See [access-control.md](access-control.md). `parts/Gate.tsx` covers the app while an account is held, and `/console` is the Admin Console.

## Sound and touch

- The cues are recordings made from the web app's own recipes by `npm run sounds` in `mobile/`. They are compiled into the app and never downloaded.
- `startSound` runs once as the app opens. On Android it lets sounds play while the phone is on vibrate. `expo-audio` otherwise refuses every sound then, without an error, which is why 1.0.1 was silent. The switch in the header, the sliders in Account and the volume keys still decide. On iPhone the silent switch wins.
- `ui/pool.ts` keeps at most 14 players, because Android limits audio tracks. They are given back when the app is left and loaded again when it returns.
- `ui/touch.ts` pairs a cue with a vibration. Account has its own switch for it.

## Characters

- `packages/shared/art/character.tsx` draws all seven and everything they wear. `packages/shared/art/moves.ts` holds each one's reaction to a right answer and its two dances. The phone reads those numbers directly. The web reads `src/moves.css`, written from them by `npm run moves`.
- A new item goes at the end of its list in `packages/shared/avatar.ts`. The database accepts lowercase letters only, so the shih tzu is saved as `shihtzu`, and what a character wears is packed into one word. No database update was needed.

## Build it

These need a free Expo account. Do them once, from `mobile/`:

1. `npx eas-cli login`, then `npx eas-cli init`. Copy the project id and the account name into `mobile/eas-project.json` and commit it.
2. `npx eas-cli build -p android --profile preview`. Say yes when it offers to make a keystore. It ends with a link and a QR code to an APK that installs directly.
3. Make an access token at expo.dev, under Account settings, Access tokens. Save it in this GitHub repository as the Actions secret `EXPO_TOKEN`. Never put it in a file.
4. For store releases, run `npx eas-cli build -p android --profile production` once as well.
5. For iPhone, a paid Apple Developer account is needed. Run the build with `-p ios` once, then set the Actions variable `MOBILE_PLATFORMS` to `android,ios`.

| Profile | What it makes | Update channel |
| --- | --- | --- |
| `development` | Development client, APK | `development` |
| `preview` | APK that installs directly | `preview` |
| `production` | App bundle for the stores | `production` |

## How a web release reaches phones

1. **Study material.** Every web build writes offline packs to `/packs/`, each named by its checksum, with one manifest. Phones compare it with what they hold and show Update Available. No app release is involved, and it needs no Expo account.
2. **Rules, wording and fixes in JavaScript.** When Vercel reports a finished deployment, `.github/workflows/mobile-release.yml` checks parity, tests, types and the packs the live site serves, then publishes an update. Production deployments go to `production`, previews to `preview`. It can also be started by hand from the Actions tab.
3. **Native changes.** The runtime version is a fingerprint of the native side. If no build has the new fingerprint, the same workflow starts one, and the update is only offered to apps that can run it.

Without `EXPO_TOKEN` or a project id the workflow still runs its checks, sends nothing, and says so in a warning.

A new question format raises the list of formats in the manifest. An app that does not know it keeps the packs it has and asks to be updated.

## When CI says the phone app is behind

A changed, new or removed file under `src/`, or a new address, fails `npm run parity` until somebody answers it:

- Port the change, then `npm run parity:accept -- src/pages/Home.tsx`.
- If the phone app needs nothing, say why: `npm run parity:accept -- src/pages/Home.tsx --note "Browser only"`.
- A new web file gets an entry in `mobile/parity.json` first, with the native files that match it.

This can tell that a change was looked at, not that it was ported well. A change inside `packages/shared/` needs no answer, because both apps run it.

## Check it in airplane mode

1. Open Account, Manage Offline Storage, and choose Download all, or Keep, for your exam. Wait for Downloaded.
2. Turn on airplane mode and close the app fully. Open it again.
3. Home should open with your character and no login page.
4. Open a level, read the lesson and start practice. Answer three questions.
5. Close the app fully in the middle of the fourth. Open it: it should continue on the same question with your answers kept.
6. Finish the level. Rationales, score and the next level should all appear. Try the Almanac and Recall as well.
7. Open the Almanac and choose another exam. It opens from the copy inside the app, and every term names that exam as its source.
8. Turn the connection back on. If you are logged in, the badge should go from waiting to Synced, and the web app should show the level cleared.

## Not done yet

- Nobody has signed off the study material, so every item keeps its Unreviewed draft label, as on the web.
- Progress images are drawn natively, so their layout differs slightly from the web image.

# Backend notes

The Supabase project serves both apps. The native app needs only the public URL and publishable key from `config/public.json`.

## Tables
| Table | Access | Conflict key for upserts |
| --- | --- | --- |
| `certifications`, `scenarios`, `content_meta` | signed-in read (published only) | |
| `profiles` | own row; `display_name` is writable, the character goes through `save_avatar` | |
| `user_progress`, `user_checkpoints` | own rows | `user_id,scenario_id` |
| `user_misconceptions` | own rows | `user_id,cert_code,misconception_tag` |
| `user_notes` | own rows | `user_id,cert_code` |
| `user_tracks` | own rows; one campaign per path. Join with `mergeTracks` before every upload | `user_id,cert_code` |
| `study_packs` | signed-in read (published only) | |
| `attempt_events` | own rows, sent only with consent; set `platform` to `ios` or `android` | `id` (generate the UUID on the device) |
| `domain_discussions` | signed-in read; own insert and delete | |

Inside a track, `recall` holds one clock per key: a term id for its definition, `s:` and the id for its situation, `l:` and a lesson id for an order. Use `keyOf` and `idOf` from `packages/shared/campaign.ts`.

Leave `user_id` out of every write. The database fills it in from the session.

## Squad

Learners pick a public handle that is never taken from their name or email, and start off the boards. Other learners are only ever reached through these functions, which return handles and totals, never ids or emails.

| Function | Who | What |
| --- | --- | --- |
| `leaderboard(p_cert, p_weekly, p_limit)` | signed in | The board for one certification. Your own row comes back without a `place` while you are off the board |
| `quest_status()` | signed in | This week's goals and totals |
| `my_squad()` | signed in | Your card, cheers from the last two weeks, who you cheered today, pins and finished quests |
| `save_player_card(p_handle, p_avatar, p_show, p_cheers)` | signed in | `ok`, `format`, `reserved`, `private` or `taken` |
| `my_circle(p_cert)`, `pin_friend(p_key)`, `unpin_friend(p_handle)`, `reset_invite_code()` | signed in | The study circle, by public handle or private invite code |
| `send_cheer(p_handle, p_phrase)`, `see_cheers()` | signed in | Preset phrases only, listed in `packages/shared/social.ts` |

Upload each finished session once to `practice_sessions` with an id made on the device, and ignore duplicates. The server decides whether it passed. Moderators hide a card by setting `player_cards.hidden`.

## Sync rules
1. Compare `content_meta.content_version` with the saved one. Download scenarios and study packs only when it changed, and hide bundled slugs returned by the `withdrawn_slugs()` function.
2. Upload the queue before downloading.
3. Send `updated_at` as the time the learner acted. The server drops writes older than its copy.
4. Clear local learner data when a different account signs in.

## The character
One character per learner, in `profiles`: `avatar_id` (`shihtzu`), `avatar_accessories` (color, eyewear, gear and an earned frame, `amber.glasses.zaabc`) and `avatar_updated_at`. The profile is the only truth. Every page of both apps draws `useAvatar()`, and nothing else.

- `save_avatar(p_id, p_accessories, p_age_ms)` saves a choice and answers with the one that counts. The app sends how long ago the choice was made, not when, so a wrong clock on a phone changes nothing. An older choice never replaces a newer one. It also updates the leaderboard card.
- The device keeps a copy to draw from. A choice that is not marked `sent` is the queue: it goes up first, on every launch, sign-in, return to the app and reconnection, and is tried again after a failure.
- An open app listens to its own row through Realtime, and stops in the background.
- On a server without `0012_accounts_only_and_avatar.sql` the old copy in `user_metadata` still works, and moves over by itself later.

## Accounts
- Nothing opens without an account. Pages for members sit inside `Stack.Protected`, so signing out removes them from the history too. A new page file must be added to `MEMBERS` in `mobile/src/app/_layout.tsx`; `tests/doors.test.ts` fails if it is not.
- A learner with a saved session keeps studying with no signal, for as long as their lease runs ([access-control.md](access-control.md)).
- Email links open the app and sign in by themselves. The settings that needs are in [email-and-sign-in.md](email-and-sign-in.md).
- The session sits in Android Keystore or the iPhone Keychain, and Android backups are switched off. A sign-in from an older version moves over by itself.
- Both app stores require account deletion inside the app: call the `delete_my_account()` function.
- A new account has `onboarding_completed: false` in its sign-in metadata. Show a welcome, then set it to `true`. Accounts without the mark are older and need none.
