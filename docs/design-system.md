# Design system

ByteSized should read like a field manual: calm, plain and quick to scan. Values live in `src/index.css`. `tailwind.config.js` gives them names. Use the names, never raw hex values.

## Color

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | F2F4F1 | 141C20 | Page background |
| `surface` | FCFDFB | 1D282D | Cards, header, navigation |
| `ink` | 17252A | E6ECEA | Text |
| `muted` | 4C5B5C | A7B5B5 | Secondary text |
| `line` | D3DAD5 | 35444A | Decorative dividers |
| `edge` | 76858A | 7C8D92 | Borders of controls |
| `primary` | 0B5F5C | 74CDC1 | The one accent: main action, links, focus |
| `tint` | DCEDEA | 1F4543 | Selected state |
| `ok` | 17643F | 8FD6AE | Mastered, correct |
| `due` | 774700 | F0C274 | Due for review |
| `miss` | 97303F | F4ABB0 | Coming back after a miss |
| `info` | 43546A | B3C2D4 | Sync, offline and unreviewed labels |

`tests/contrast.test.ts` checks these pairs against WCAG AA in both modes, and that the launch screen in `index.html` matches the page background. A status always has an icon and a word as well as a color.

## Type

- Barlow Semi Condensed: titles and headings.
- Atkinson Hyperlegible: everything people read or tap.
- Atkinson Hyperlegible Mono: only logs, commands, ports, and MITRE or NIST tags.

## Motion

Three lengths, all ease-out: 150ms for a state change, 220ms for content arriving, 280ms for a result settling. Nothing bounces or loops for attention. `prefers-reduced-motion` turns movement off.

## Loading

The launch screen is plain HTML, so it paints before any script. Skeletons take the shape of the content they stand in for. Sync status is a quiet label in the header and never appears during a drill.

## Layout and wording

- One primary button per screen, within thumb reach on a phone.
- Touch targets are at least 44px. Layouts work from 320px wide.
- A miss is "Coming back", never a failure. No streaks, leaderboards or countdowns.
- Say only what is true. Work held only on the device says "On this device", not "Synced". A scenario nobody has signed off says "Unreviewed sample".
