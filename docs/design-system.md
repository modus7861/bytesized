# Design system

ByteSized is friendly and calm: a small cast of characters, one clear next step, and no pressure. Values live in `src/index.css`. `tailwind.config.js` gives them names. Use the names, never raw hex values.

## Brand colors

These five are exact and the same in both modes. `tests/contrast.test.ts` fails if one changes.

| Color | Token | Use |
| --- | --- | --- |
| Twilight Indigo 3A405A | `rail` | Desktop rail, launch screen. Also `ink` in light mode |
| Jungle Teal 498467 | `jungle` | Mastered markers and meters |
| Mint Leaf 52B788 | `cta` | Main button, progress, the active marker in the rail |
| Scarlet Rush DB3A34 | `scarlet` | Miss markers, edges of destructive buttons |
| Golden Pollen FFC857 | `pollen`, `due-bg` | Due badges, refresher prompts |

White on Mint Leaf is 2.5:1, so main buttons use `on-cta`, a dark indigo (6.3:1). Jungle, Mint and Scarlet are too light for small text on the light background. Text uses the deeper `primary`, `ok` and `miss` instead.

## Surfaces and text

| Token | Light | Dark |
| --- | --- | --- |
| `canvas` | F6F5F0 | 22263A |
| `surface` | FFFEFB | 2E334A |
| `ink` | 3A405A | F3F1EA |
| `muted` | 5B6079 | BFC3D4 |
| `primary` | 2C664D | 7FD0A9 |
| `miss` | A92620 | FFB0AA |

Every text pair is tested against WCAG AA in both modes. A status always has an icon and a word as well as a color.

## Characters

`src/components/Character.tsx` draws the cast as inline SVG, from 24px to 160px. Each one is built from a security object and looks out through a cream face window, so any combination of parts works.

- **Hosts:** Pip the shield (CC), Hasp the padlock (Security+), Nimbus the cloud (CySA+), Rusty the fox (PenTest+). A host appears in its track, field guide and incidents.
- **The learner's character:** appears on Home, summaries, Account and sign-in. It is edited at `/character`.
- **Moods:** `idle`, `focused`, `celebrating`, `encouraging`, `offline`, `approved`. A mood changes the face, the arms and the prop.
- **Under 48px** only the head is drawn, with no motion.
- Characters are decorative and hidden from screen readers. The text beside them must carry the meaning.

An avatar is one short string, such as `fox.calm.round.headset.mint` (`shared/avatar.ts`). It is saved on the device, and in the account's `user_metadata` as `avatar` and `avatar_at`. The newest copy wins. A mobile app can read the same string. That metadata can be written by its owner, so always pass it through `decodeAvatar`.

## Type

- Barlow Semi Condensed: titles and headings.
- Atkinson Hyperlegible: everything people read or tap.
- Atkinson Hyperlegible Mono: only logs, commands, ports, and MITRE or NIST tags.

## Motion

160ms for a press, 220ms for content arriving, 260ms for a result. Only `transform` and `opacity` move. A miss gives one small sideways shake, and a correct answer gives a soft ring that fades. Idle characters breathe and blink. `prefers-reduced-motion` turns all of it off.

## Loading

The launch screen is plain HTML in indigo, the same as the manifest splash before it, so nothing flashes white. Skeletons take the shape of the content they stand in for, and say what is loading if it takes more than a moment. Sync status is a quiet label and never appears during an incident.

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

- A miss is "Coming back", never a failure. No streaks, leaderboards or countdowns.
- Say only what is true. Work held only on the device says "On this device", not "Synced". A scenario nobody has signed off says "Unreviewed sample".
