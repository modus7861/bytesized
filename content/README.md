# Study material

Plain text, written to be edited by reviewers. The Content Studio reads and writes the same format. `npm test` fails if a line cannot be read, an objective has no lesson or fewer than four terms, or an answer does not work.

Objectives are a letter and a number: C is CC, S is Security+, Y is CySA+, P is PenTest+. `S2.4` is Security+ objective 2.4. One item can list several.

## Definitions and situations (`almanac/`)

```
## Term | concept, attack, control, protocol, tool, process or framework | S2.4 Y1.2
is: what it means
seen: a situation that shows it, without naming the term
near: Similar term; Another one     (optional: never used against each other as wrong answers)
myth: a common wrong belief
truth: the correction
```

## Lessons (`lessons/`)

```
## Title | S2.4
model: the mental picture
flow: first > second > third        (use + instead of > when order does not matter)
trap: the usual mistake
example: one worked case
```

## Questions (`questions/`)

```
## short-name | type | S2.4
title: Short title
ask: The question
why: The explanation
refs: NIST SP 800-61; MITRE T1110   (optional)
```

Between `ask` and `why`, by type:

| Type | Lines |
| --- | --- |
| `policy` | `* right option :: reason` and `- wrong option :: reason`. More than one `*` makes it pick-all |
| `log` | `* evidence line` and `- other line` |
| `command` | `parts: a ~ b ~ c` in order, `or:` another right order, `extra:` decoys |
| `match` | `- left :: right`, three or more |
| `map` | `clue:`, `from: situation` or `definition`, then options as in `policy` |
| `truth` | `claim:` and `answer: myth` or `reality` |
| `sequence` | `1.` `2.` `3.` in the right order |
| `fill` | `text:` with `___` once, `accept: one; another`, `hint:` optional |

Write in our own words. Never copy real exam questions or the publishers' documents.
