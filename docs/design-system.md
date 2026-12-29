# Design system

ByteSized looks like a well-kept engineering console: dark slate surfaces, one cyan signal for what to do next, and color that always means something. Values live in `src/index.css`. `tailwind.config.js` gives them names. Use the names, never raw hex values.

## Colors

Dark is the default. Learners can choose light in Account, and the choice stays on the device. AA needs 4.5 for text and 3 for control borders. `tests/contrast.test.ts` checks the pairs in both themes.

| Token | Role | Dark | Light | Pair measured | Dark ratio | Light ratio |
| --- | --- | --- | --- | --- | --- | --- |
| `canvas` | Page background | 10171F | F1F5F8 | `ink` on `canvas` | 16.12 | 15.07 |
| `surface` | Cards, headers, bottom bar | 18222D | FFFFFF | `ink` on `surface` | 14.37 | 16.52 |
| `raised` | Panel headers, speech bubbles | 212E3B | E6EDF3 | `ink` on `raised` | 12.36 | 13.98 |
| `ink` | Main text | EDF3F7 | 14202B | `ink` on `canvas` | 16.12 | 15.07 |
| `muted` | Secondary text | A5B4C2 | 4C5D6C | `muted` on `surface` | 7.59 | 6.80 |
| `line` | Dividers and empty meters. Decorative | 2C3B4A | D6E0E8 |  | | |
| `edge` | Borders of buttons and fields. Needs 3:1 | 6F8396 | 738799 | `edge` on `surface` | 4.11 | 3.71 |
| `primary` | Main action, links, focus | 35D0DC | 006A76 | `primary` on `canvas` | 9.63 | 5.76 |
| `on-primary` | Text on the main button | 06232A | FFFFFF | `on-primary` on `primary` | 8.74 | 6.32 |
| `tint` | Selected items | 153C4A | D3F1F4 | `ink` on `tint` | 10.56 | 13.89 |
| `ok` | Correct, strong | 5FE3A1 | 0A6540 | `ok` on `ok-bg` | 7.80 | 6.12 |
| `ok-bg` | Behind `ok` | 123A2A | D6F5E4 | `ok` on `ok-bg` | 7.80 | 6.12 |
| `due` | Fading, checkpoints, warnings | FFC45C | 744800 | `due` on `due-bg` | 8.01 | 6.83 |
| `due-bg` | Behind `due` | 42300F | FFEDCC | `due` on `due-bg` | 8.01 | 6.83 |
| `miss` | Wrong, shaky, errors | FF9C94 | A82626 | `miss` on `miss-bg` | 6.91 | 5.81 |
| `miss-bg` | Behind `miss` | 4A1F22 | FDE3E1 | `miss` on `miss-bg` | 6.91 | 5.81 |
| `info` | Status, draft labels | B9C8FF | 2A48B8 | `info` on `info-bg` | 7.84 | 6.27 |
| `info-bg` | Behind `info` | 233056 | E0E7FF | `info` on `info-bg` | 7.84 | 6.27 |
| `stage` | Circle behind a character, credited levels | 243444 | D0DEE9 | `muted` on `stage` | 6.01 | 4.95 |

These fills are the same in both themes.

| Token | Role | Color | Pair measured | Ratio |
| --- | --- | --- | --- | --- |
| `signal` | The level that is up next, the rail marker | 35D0DC | `on-fill` on `signal` | 9.65 |
| `cobalt` | Structure: landmarks, step numbers, quotes | 3B63E0 | `on-cobalt` on `cobalt` | 5.19 |
| `phosphor` | Mastery and cleared levels | 3FD98A | `on-fill` on `phosphor` | 9.90 |
| `amber` | Checkpoints and fading | FFB84D | `on-fill` on `amber` | 10.51 |
| `coral` | Misses | FF6B5E | `on-fill` on `coral` | 6.47 |
| `rail` | Desktop rail, launch screen, icon | 0B1118 | `on-rail` on `rail` | 15.71 |
| `on-rail` | Text on the rail | E2EBF2 | `on-rail` on `rail` | 15.71 |
| `on-fill` | Icons and text on bright fills | 081820 | `on-fill` on `amber` | 10.51 |
| `on-cobalt` | Icons and text on cobalt | FFFFFF | `on-cobalt` on `cobalt` | 5.19 |

A status always has an icon and a word as well as a color, so no hue carries meaning alone.

## Characters

`src/components/Character.tsx` draws the crew as inline SVG in a box of fixed size, so nothing shifts.

- **Guides:** Nibble the terminal bot (CC), Moat the shield tortoise (Security+), Trace the owl (CySA+), Pivot the octopus (PenTest+).
- **The learner's character** is edited at `/character`: companion, color, eyewear and gear.
- **Moods:** `idle`, `curious`, `focused`, `hyped`, `skeptical`, `relieved`, `encouraging`, `offline`, `proud`, `surprised`. A wrong answer is `encouraging`, never sad.
- **Acts, for loading:** `run` for a page, a move or a sync, `think` while questions or reviewer material are put together, and `dance` once a wait passes 3.5 seconds. Each kind dances its own way, with two variants. Account has a switch for dancing. With reduced motion the character holds still.
- **The tour's light:** `src/lib/light.ts` runs one frame loop that reads the layout once and then writes transforms only. It sleeps when nothing moves. Do not position the tour through React state.
- **Alive:** eyes follow the pointer through one shared listener, parts sway on their own rhythms, and everyone breathes and blinks.
- **`Buddy`** adds hover, tap (tricks, a voice and a line) and drag (stretches, then springs back). Every fifth tap gets the full show.
- Characters are decorative and hidden from screen readers. The text beside them must carry the meaning.

An avatar is one short string, such as `v3.owl.cyan.glasses.cap` (`packages/shared/avatar.ts`). It is written by its owner, so always pass it through `decodeAvatar`. A fifth part, such as `.ring`, is a frame earned in weekly quests.

## Sound

`src/lib/sound.ts` synthesizes every cue, so there are no files to download. Nothing plays before the first tap or key press. Sound starts off when the device asks for reduced motion. Four groups have their own volume in Account.

| Group | Cues |
| --- | --- |
| `touch` | `tap`, `page`, `grab`, `boing`, character voices |
| `answers` | `lock`, `correct` (climbs the scale with each right answer in a row), `miss` (soft and low, never a buzzer) |
| `rewards` | `mastered`, `checkpoint`, `milestone` |
| `alerts` | `decay`, `ready`, `synced` |

Pitch and force vary a little each time. Sound, mix and path are saved on the device, then in the account's `user_metadata`, each with an `_at` time. The newest copy wins (`packages/shared/prefs.ts`). The avatar lives in the learner's `profiles` row instead, see [mobile-app.md](mobile-app.md#the-character).

## Type

IBM Plex Sans Condensed for titles, IBM Plex Sans for everything people read or tap, IBM Plex Mono for logs, commands and values.

## Motion

160ms for a press, 240ms for small arrivals, 420ms for content and results. Only `transform` and `opacity` move, plus the dash offset of progress arcs and the live stretch of the map trail. Lists arrive one after another with `.stagger`. An animated wrapper around a `.dock` may only fade, because a transform would unpin it. `prefers-reduced-motion` turns all of it off, eye tracking included.

Pages cross-fade in 240ms while the menu stays still. A page that leads deeper rises a little, and going back lets it sink. `Views.tsx` does this, and browsers without view transitions get a plain fade.

Loading: use a skeleton from `Skeleton.tsx` with the shape of the page to come, and a label that says what is being prepared. The signal network appears on its own. Nothing shows for the first 120ms, and nothing ever waits for an animation to end.

The tour: steps live in `packages/shared/copy/tour.ts`, and each points at an element marked `data-tour`. Escape or Skip ends it, arrow keys move it, and a tap shows the whole line. While it is up the page behind cannot be reached. With no path chosen, pages show a preview and nothing is saved.

## Layout

Phones: a six-tab bar, and one action dock above it within thumb reach. During practice only the question shows. Desktop: a left rail, two columns and actions in place. Targets are at least 44px.

## Words

- Sentence case for everything: headings, buttons, badges, lesson titles, terms and exam domains. No all-caps.
- Certifications are `ISC2 CC`, `CompTIA Security+`, `CySA+` and `PenTest+`. Use `nameOf`, never the short code.
- Features keep their capitals in a sentence: ByteSized, Content Studio, Almanac, Retention Exam, Checkpoint, Squad.
- Acronyms and tools keep their official form. Put a term inside a sentence with `midTerm` from `packages/shared/text.ts`.

`tests/copy.test.ts` checks these on the study material and on the words in the code.

Learners never see code, file paths, error codes or service names. Say what happened and what to do. Anything no human reviewer has signed off on says "Unreviewed draft".

## The finish line

A passed level, checkpoint or exam ends on a stage of 360 by 250. `packages/shared/art/finish.ts` holds one scene, one win and one perfect win for each character: the path of the character, the path of the camera, and when the ribbon breaks and the landing comes. Both apps read the same numbers (`Finish.tsx` in each). Only position, turn, size and fade change, so scenery is painted once. The character is redrawn once, at the landing. With reduced motion the last picture is shown and nothing moves.

## What characters say

Speech sits on a layer over the whole page (`mobile/src/ui/speech.tsx`, `Speech` in `src/components/Buddy.tsx`), never inside the page, because Android cuts off anything that leaves a scroll view. `placeBubble` in `packages/shared/bubble.ts` keeps it inside the safe area. It goes away on scroll, on leaving the page and after its time.
