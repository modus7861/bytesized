# OFFICIAL_POINTERS

One file per certification. The Paths page, the domain list and the practice coverage are all built from these files, so an exam update needs no code change.

1. Edit the file, or open `/paths/import` in the app, paste the new outline, check the preview and download the file.
2. Commit it here under the same name. `npm test` fails if weights do not add up or a line cannot be read.

```
# Exam name
code: CC | SEC+ | CYSA+ | PT+
exam: official exam code or outline
version: version and effective date
source: who published it and when
link: official page
notice: optional, anything a learner must check before booking
length, questions, passing, experience: short facts
scope: one or two sentences
formats: one format; another format
cadence: a ByteSized suggestion, not an official figure

## 1 Domain name | 24%
practice: misconception tags of our incidents that belong here
- 1.1 Objective | key terms, separated, by commas
```

Write objectives in our own words and credit the source. Do not commit the original outlines: they belong to ISC2 and CompTIA.
