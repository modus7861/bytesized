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
up: NIST CSF 2.0: Protect           (optional: where it sits in a parent framework)
src: cc 1.1; secplus 2.4            (optional: reviewer document and section)
```

## Lessons (`lessons/`)

```
## Title | S2.4
model: the mental picture
flow: first > second > third        (use + instead of > when order does not matter)
trap: the usual mistake
example: one worked case
point: a takeaway, one short line   (repeat it, three or more per lesson)
src: secplus 2.4                    (optional)
```

## Questions (`questions/`)

```
## short-name | type | S2.4
title: Short title
ask: The question
why: The explanation
refs: NIST SP 800-61; MITRE T1110   (optional)
level: easy, average or hard        (optional: otherwise set by the type)
src: secplus 2.4                    (optional)
```

Between `ask` and `why`, by type:

| Type | Lines |
| --- | --- |
| `policy` | `* right option :: reason` and `- wrong option :: reason`. More than one `*` makes it pick-all |
| `log` | `* evidence line :: what it shows` and `- other line :: what it shows` |
| `command` | `parts: a ~ b ~ c` in order, `or:` another right order, `extra: d :: reason ~ e :: reason` decoys |
| `match` | `- left :: right`, three or more |
| `map` | `clue:`, `from: situation` or `definition`, then options as in `policy` |
| `truth` | `claim:` and `answer: myth` or `reality` |
| `sequence` | `1.` `2.` `3.` in the right order |
| `fill` | `text:` with `___` once, `accept: one; another`, `hint:` optional |

## Sources

`src` names the study documents ("reviewers") the material is based on: `cc` ISC2 CC, `secplus` Security+, `cysa` CySA+, `pentest` PenTest+, `rc` PenTest+ RC. The number is the section, and `cc A` is the appendix. The documents themselves are not in this repository and must not be added. A source says where an idea was checked. It is not a sign-off: only a person in the Content Studio can give that. Material with no `src` is general knowledge that still needs a document behind it.

`up` is a broad placement to help learners, not an official crosswalk.

## Rules the tests enforce

- Every choice in a written `policy`, `log`, `map` or `command` question has a reason.
- Every objective has its own `log` and `command` question, an ordered flow or `sequence`, and three or more takeaways.
- Every level, checkpoint and Retention Exam holds 5 to 10 questions, uses all eight formats, and uses none more than twice.

Write in our own words. Never copy real exam questions or the publishers' documents.

CySA+ is the one exception, at the project owner's request. Its definitions, lessons and takeaways may keep about half of the wording of the project's own CySA+ study notes (`cysa`). The other exams stay paraphrased, so do not put that wording into a definition that lists another exam.
