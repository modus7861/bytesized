# Study material

Plain text, written to be edited by reviewers. The Content Studio reads and writes the same format. `npm test` fails if a line cannot be read, an objective with a lesson has fewer than four terms, or an answer does not work.

Objectives are a letter and a number: C is CC, S is Security+, Y is CySA+, P is PenTest+. `S2.4` is Security+ objective 2.4. One item can list several objectives of the same exam.

## One exam, one reviewer

Each exam has its own folder (`isc2_cc`, `security_plus`, `cysa_plus`, `pentest_plus`) with its own `almanac.md`, `lessons.md` and `questions.md`. Nothing is shared.

- Every item needs `src`, and every source must be a reviewer of that exam. The app adds `vendor_track` and `reviewer_source_id` from it.
- When two exams cover the same idea, write it twice, each from its own reviewer and in its own words. The same sentence in two exams fails the build.
- An objective without a reviewer gets no lesson. Its levels go to the other objectives until a reviewer arrives. Today that is PenTest+ 2.3, 4.10, 5.3 and 5.4.
- The parser refuses a mixed item, `npm run build` stops on one, the app holds one back at run time, and the database rejects a mixed question.

## Definitions and situations (`almanac.md`)

```
## Term | concept, attack, control, protocol, tool, process or framework | S2.4 S4.1
is: what it means
seen: a situation that shows it, without naming the term
near: Similar term; Another one     (optional: never used against each other as wrong answers)
myth: a common wrong belief
truth: the correction
up: NIST CSF 2.0: Protect           (optional: where it sits in a parent framework)
src: secplus 2.4                    (required: reviewer document and section)
```

## Lessons (`lessons.md`)

```
## Title | S2.4
model: the mental picture
flow: first > second > third        (use + instead of > when order does not matter)
trap: the usual mistake
example: one worked case
point: a takeaway, one short line   (repeat it, three or more per lesson)
src: secplus 2.4                    (required)
```

## Questions (`questions.md`)

```
## short-name | type | S2.4
title: Short title
ask: The question
why: The explanation
refs: NIST SP 800-61; MITRE T1110   (optional)
level: easy, average or hard        (optional: otherwise set by the type)
src: secplus 2.4                    (required)
```

Between `ask` and `why`, by type:

| Type | Lines |
| --- | --- |
| `policy` | `* right option :: reason` and `- wrong option :: reason`. More than one `*` makes it pick-all |
| `log` | `* evidence line :: what it shows` and `- other line :: what it shows` |
| `command` | `parts: a ~ b ~ c` in order, `or:` another right order, `extra: d :: reason ~ e :: reason` decoys. Add `order: any` when the parts can go in any order, or `order: rest` when only the first one is fixed |
| `match` | `- left :: right`, three or more |
| `map` | `clue:`, `from: situation` or `definition`, then options as in `policy` |
| `truth` | `claim:` and `answer: myth` or `reality` |
| `sequence` | `1.` `2.` `3.` in the right order |
| `fill` | `text:` with `___` once, `accept: one; another`, `hint:` optional. The app draws one blank per letter of the first accepted answer and sometimes fills in a few letters |

## Sources

`src` names the study documents ("reviewers") the material is based on: `cc` ISC2 CC, `secplus` Security+, `cysa` CySA+, `pentest` PenTest+, `rc` PenTest+ RC. The number is the section, and `cc A` is the appendix. The documents themselves are not in this repository and must not be added. A source says where an idea was checked. It is not a sign-off: only a person in the Content Studio can give that.

`up` is a broad placement to help learners, not an official crosswalk.

## Rules the tests enforce

- Every choice in a written `policy`, `log`, `map` or `command` question has a reason.
- Every objective with a reviewer has its own `log` and `command` question, an ordered flow or `sequence`, and three or more takeaways.
- Every level has a bank of at least 12 different questions and serves 8. Every checkpoint has at least 20 and serves 12. A Retention Exam serves 10. Each run uses all eight formats and none more than twice, and leaves out what was dealt lately.
- No two questions in a bank are nearly the same, and no two choices in a question could both be right.
- A situation must point to one term only. If a second term would also be a fair answer, add the detail that rules it out.

Write in our own words. Never copy real exam questions or the publishers' documents.

CySA+ is the one exception, at the project owner's request. Its definitions, lessons and takeaways may keep about half of the wording of the project's own CySA+ study notes (`cysa`). The other exams stay paraphrased.
