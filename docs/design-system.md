# Design system

ByteSized is friendly and calm: a small cast of animals, one clear next step, and no pressure. Values live in `src/index.css`. `tailwind.config.js` gives them names. Use the names, never raw hex values.

## Colors

This is the one place that lists every token, what it is for, and its contrast. The palette takes its names from ube, kalamansi, mangga and gumamela. AA needs 4.5 for text and 3 for control borders. AAA needs 7. `tests/contrast.test.ts` checks the pairs in both modes.

| Token | Role | Light | Dark | Pair measured | Light ratio | Dark ratio |
| --- | --- | --- | --- | --- | --- | --- |
| `canvas` | Page background | F7F4FB | 1D1529 | `ink` on `canvas` | 14.56 | 15.85 |
| `surface` | Cards, headers, bottom bar | FFFFFF | 2A1F3A | `ink` on `surface` | 15.85 | 13.93 |
| `ink` | Main text | 2B1A40 | F6F1FB | `ink` on `canvas` | 14.56 | 15.85 |
| `muted` | Secondary text | 5F5272 | C6BAD6 | `muted` on `canvas` | 6.56 | 9.56 |
| `line` | Dividers and empty meters. Decorative, never the only cue | E2DAEC | 453558 | | | |
| `edge` | Borders of buttons and fields. Needs 3:1 | 85779A | 9A8BB0 | `edge` on `canvas` | 3.78 | 5.61 |
| `primary` | Main action, links, progress. Ube | 6A32A8 | CDADF7 | `primary` on `canvas` | 7.32 | 9.16 |
| `on-primary` | Text on the main button | FFFFFF | 25123F | `on-primary` on `primary` | 7.97 | 8.82 |
| `tint` | Selected and current items | EBE0F8 | 43305F | `ink` on `tint` | 12.49 | 10.34 |
| `ok` | Mastered and correct. Text, on its own background | 3C6410 | B9E070 | `ok` on `ok-bg` | 5.98 | 7.53 |
| `ok-bg` | Background for correct | E6F3D0 | 2F3F1F | `ok` on `ok-bg` | 5.98 | 7.53 |
| `due` | Refresher due. Text, on its own background | 744600 | FFCF70 | `due` on `due-bg` | 6.84 | 8.00 |
| `due-bg` | Background for refreshers and "before you book" notes | FFEBC2 | 49350F | `due` on `due-bg` | 6.84 | 8.00 |
| `miss` | Misconceptions and errors. Text, on its own background | A5143F | FFA6BE | `miss` on `miss-bg` | 6.15 | 6.87 |
| `miss-bg` | Background for misconceptions | FBE1E9 | 55213A | `miss` on `miss-bg` | 6.15 | 6.87 |
| `info` | Sync status, review status | 3F4B6B | C9D1EA | `info` on `info-bg` | 7.03 | 7.55 |
| `info-bg` | Background for status | E3E8F3 | 34384F | `info` on `info-bg` | 7.03 | 7.55 |
| `stage` | Circle behind a character. Decorative | E2D3F5 | 6B5490 | | | |

These fills are the same in both modes.

| Token | Role | Color | Pair measured | Ratio |
| --- | --- | --- | --- | --- |
| `kalamansi` | Mastered markers and meters | 8FCB3A | `on-fill` on `kalamansi` | 8.13 |
| `mangga` | Refresher markers, active marker in the rail | FFB62E | `on-fill` on `mangga` | 9.04 |
| `gumamela` | Misconception markers, edges of destructive buttons | D3265C | `on-rail` on `gumamela` | 4.99 |
| `rail` | Desktop rail, launch screen, app icon | 3C2060 | `on-rail` on `rail` | 13.39 |
| `on-rail` | Text on the rail | FFFFFF | `on-rail` on `rail` | 13.39 |
| `on-fill` | Icons and text on kalamansi and mangga | 2B1A40 | `on-fill` on `mangga` | 9.04 |

A status always has an icon and a word as well as a color, so none of these hues carries meaning alone.

## Characters

`src/components/Character.tsx` draws the cast as inline SVG, from 24px to 160px, in a box of fixed size so nothing shifts.

- **Hosts:** Tala the tarsier (CC), Baluti the pangolin (Security+), Bantay the aspin (CySA+), Alamid the civet (PenTest+). A host appears in its path, field guide and incidents.
- **The learner's character** is edited at `/character`: animal, hoodie, expression, eyewear and gear.
- **Moods:** `idle`, `focused`, `celebrating`, `encouraging`, `offline`, `approved`, `surprised`, `proud`. Reading a log is `focused`. A wrong answer is `encouraging`, never sad.
- **Feats:** `hop`, `spin`, `wiggle`, `peek`. `Buddy` plays them when tapped, and the fifth tap gets a bigger show.
- **Under 48px** only the head is drawn.
- Characters are decorative and hidden from screen readers. The text beside them must carry the meaning.

An avatar is one short string, such as `v2.civet.calm.visor.badge.mangga` (`shared/avatar.ts`). The account's metadata can be written by its owner, so always pass it through `decodeAvatar`.

## Sound

`src/lib/sound.ts` synthesizes every cue on the device, so there are no files to download. Nothing plays before the first tap or key press. Sound starts off when the device asks for reduced motion. The switch is in every header and in Account.

| Cue | When |
| --- | --- |
| `tap`, `lock` | Choosing, then locking in an answer |
| `correct`, `mastered`, `milestone` | A right answer, a mastered incident or cleared weak spot, a practice milestone |
| `miss` | A soft thud. Never a buzzer |
| `ready` | A refresher is ready, or a path was switched |
| `synced` | Waiting work reached the account. Never during an incident |
| `boop` | Tapping a character |

Avatar, sound and path are saved on the device first, then in the account's `user_metadata`, each with an `_at` time. The newest copy wins (`shared/prefs.ts`).

## Type

- Barlow Semi Condensed: titles and headings.
- Atkinson Hyperlegible: everything people read or tap.
- Atkinson Hyperlegible Mono: only logs, commands, ports, and MITRE or NIST tags.

## Motion

160ms for a press, 220ms for content arriving, 260ms for a result. Only `transform` and `opacity` move. A miss gives one small sideways shake, and a correct answer gives a soft ring that fades. Idle characters breathe and blink. `prefers-reduced-motion` turns all of it off.

## Loading

The launch screen is plain HTML in ube, the same as the manifest splash before it, so nothing flashes white. Skeletons take the shape of the content they stand in for, and say what is loading if it takes more than a moment. Sync status is a quiet label and never appears during an incident.

## Layout

| | Under 768px | From 768px |
| --- | --- | --- |
| Navigation | Bar at the bottom | Rail on the left |
| Incident | Full screen, actions pinned in a dock | Rail stays, actions sit under the answer |
| Main button (`.action`) | Full width | Sized to its label, at least 12rem |

- One primary button per screen. Touch targets are at least 44px. Layouts work from 320px wide.
- Anything that removes data sits in its own area at the end of Account and asks again, with Cancel first.
- During an incident on a keyboard: numbers choose, G, F or C locks in, Backspace removes the last command part, Esc closes. Learners can turn these off, because single keys can clash with speech control.

## Wording

- A miss is "Coming back", never a failure. No streaks to lose, leaderboards or countdowns. Practice milestones count days in total, so a day off costs nothing.
- Say only what is true. Work held only on the device says "On this device", not "Synced". A scenario nobody has signed off says "Unreviewed sample".
