# Contributing a problem

Problems are open source and every author is credited on the problem page ("Written by @you"). You don't need to write a whole problem to help:

| You can | Effort | How |
|---|---|---|
| Report a wrong test, unclear README or hint that gives too much away | 5 min | [Report a problem issue](https://github.com/UtkarshNigam1221/lldlab-problems/issues/new?template=problem-bug.yml), or the link under any problem's roadmap on lldlab.com |
| Propose a problem: the ticket and what it teaches | 15 min | [Propose a problem](https://github.com/UtkarshNigam1221/lldlab-problems/issues/new?template=problem-proposal.yml) |
| Add hints or a design review (`hints.md`, `review.md`) to a problem | an hour | A PR |
| Build a [proposed problem](https://github.com/UtkarshNigam1221/lldlab-problems/issues?q=is%3Aopen+label%3A%22problem+idea%22) | a day or two | Comment on the issue first, then a PR |

Listed problems need TypeScript, Go and Python. If you only know one, open a draft PR in that language and say so: someone else can port it before it's listed.

Please follow the [code of conduct](CODE_OF_CONDUCT.md).

## Ground rules

LLDLab teaches the kinds of design problems being asked. It doesn't publish anyone's interview questions.

- **No company names.** Not in titles, tags, READMEs, code, test names, issues or commit messages. Don't write "asked at X".
- **Inspired by, never copied.** If an interview gave you the idea, change the domain, the names and the details, and keep the design challenge. Problems are rebuilt as a ticket for a made-up team, with their own codebase, tests and parts, so a pasted question doesn't fit anyway.
- **Takedowns.** If you believe a problem reproduces a confidential question or your own work, [open an issue](https://github.com/UtkarshNigam1221/lldlab-problems/issues/new) or contact a maintainer through their GitHub profile. It's taken down first and discussed after.
- **Credit is optional.** `authors` puts your GitHub handle on the problem page. Leave it as `authors: []` to stay unnamed on the site. The pull request still shows on GitHub under the account that opened it.

By contributing, you agree that your contribution is licensed under the repository's [MIT license](LICENSE).

## Start a problem

```bash
npm ci
npm run problems -- new <slug> --author <your-github-handle>
npm run problems -- test <slug>
```

`new` creates a one-part problem in TypeScript, Go and Python that already passes `test`: the starter fails and the solution passes. Replace the placeholder greeter with your service one piece at a time, re-running `test` as you go. Use `--languages typescript` to start in one language.

## Layout

```
problems/<slug>/
  problem.yaml
  README.md                      the ticket: team, system, what's asked (optional, recommended)
  review.md                      design review, shown after solving (optional)
  stages/<n>-<id>/README.md      what to build in this stage (required)
  stages/<n>-<id>/hints.md       optional, shown on request
  <lang>/stages/<n>-<id>/
    starter/     files the user gets at this stage
    solution/    the complete working project at the end of this stage (never published)
    tests/       this stage's tests (flat files)
```

`<n>` is the stage's 1-based position in `stages`. See `problems/parking-garage` or `problems/checkout-promotions` for a three-part design-depth example and `problems/order-service-bugs` for a debug problem.

## problem.yaml

```yaml
slug: parking-garage           # permanent once merged
title: Parking Garage
summary: One line, 200 characters max.
difficulty: medium             # easy | medium | hard
kind: implement                # implement | refactor | debug
domain: Parking · Operations   # shown instead of patterns until the problem is solved (optional)
patterns: [strategy]
tags: []
authors: [your-github-handle]   # or [] to stay unnamed on the site
timeLimitMs: 5000
languages: [typescript, go, python]  # any of go, python, typescript, javascript
entry:                         # the file that opens first; tests should only use it
  typescript: garage/garage.ts
  go: garage/garage.go
  python: garage/garage.py
readonly: ["vehicles/**"]      # globs users can see but not edit
stages:
  - id: spots
    title: Cars and vans
    checks:                    # design checks, from this part on (optional)
      - forbid: "[Mm]otorcycle|[Cc]ompact"
        in: [garage/**]
        message: The garage shouldn't know which vehicles fit which spots
  - id: motorcycles
    title: Motorcycles and chargers
    frozen: [garage/**]        # read-only from this part on (optional)
```

- `languages`: listed problems must offer `typescript`, `go` and `python`; the build and `npm run problems` enforce it. Unlisted problems are exempt.
- `kind`: `implement` (build the missing piece of a working service), `refactor` (restructure working but rigid code; the tests already pass) or `debug` (fix failing tests).
- `domain`: shown instead of `patterns` until the problem is solved, so the pattern isn't a spoiler.
- `unlisted: true`: retires a problem. Slugs are permanent, so it stays published (drafts, past submissions and direct links keep working), but the site leaves it out of its lists. Use it when a problem is replaced by a new slug.
- `frozen` (per part): globs that become read-only from that part on. Not allowed on the first part (use `readonly`). Each frozen file gets a check that it is unchanged since its part unlocked.
- `checks` (per part): `{ forbid: <regex>, in: [<globs>], message: <shown on failure> }`. The regex must not match any file matching `in`; checks apply from their part on, and the reference solution must pass them. Avoid nested quantifiers such as `(a+)+`; the build rejects them.

## Rules

- Stages are cumulative: the user keeps their code, the next stage's `starter/` only **adds** files, and all earlier tests keep running.
- `solution/` must pass every test of stages 1..N within half of `timeLimitMs`.
- The combined starter must fail at least one of the stage's tests (for `refactor` problems: at least one of its tests or design checks). Stage 1, and every stage of a `debug` or `refactor` problem, must run without errors.
- Every language has the same test names in each stage; `npm run problems -- test` (and CI) compares them.
- Tests use `test(name, fn)` and `assertEqual(actual, expected)`. Test file names must be unique across stages.
- No network or packages: relative imports only in JS/TS; no `js`, `urllib`, `http`, `socket`, `subprocess` in Python; no `net` (except `net/url` and `net/netip`), `os/exec`, `os/signal`, `plugin`, `syscall`, `unsafe` in Go.
- Max 40 starter and test files per stage, 200 KB per problem.
- Write the problem as a small working service plus a ticket; the user's module is what's missing (see `problems/checkout-promotions`). Every part's requirements are visible from the start, so later parts must not contradict earlier tests.
- Tests should only use the entry point (`entry`), the way the rest of the system would; the build warns when a test imports another module.

## Language conventions

- **JavaScript / TypeScript:** ES modules with relative imports. Tests live in `tests/` and import `../src/...`.
- **Python:** packages are folders; tests import them by path, e.g. `from lot.lot import ParkingLot`. Decorate tests with `@test("name")`.
- **Go:** folders are packages imported as `app/<folder>`; root files are `package main`. Each test file is `package main` and defines `func lldlabTests()`.

## Check it locally

```bash
npm ci
npm run problems -- test <slug>
```

Go uses the published runtime unless `LLDLAB_YAEGI_DIR` points at a local `npm run build:yaegi` output.

## Opening the PR

GitHub fills in the description from [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md). For a new or changed problem, fill in every section:

- **Problem:** slug, title, kind, difficulty, domain, patterns and languages, as in `problem.yaml`. For a change to a published problem, say what changes for users who are part-way through it.
- **The ticket:** the service, who wants the change and what's missing, in 2–3 sentences.
- **What it teaches:** the design idea and the shortcut or mistake the problem is built to catch. Spoilers are fine; this is for reviewers.
- **Stages:** one row per stage: what the user does, its new tests, and its design checks and frozen globs. For a debug problem, list each planted bug, its layer and the test that catches it.
- **Checklist:** tick each item only after you have checked it. For design checks, make a rule-breaking edit in every language and confirm the check catches it. Go's capitalised names are the usual gap.

For changes that aren't problems (CLI, runner, CI), replace the template with what changed, why and how you tested it.

## Review

Every PR needs the maintainer's review. Reviewers read all code that will run in users' browsers, check that READMEs describe the requirement (or, for debug problems, the symptoms) without giving away the solution, and that tests match the README.
