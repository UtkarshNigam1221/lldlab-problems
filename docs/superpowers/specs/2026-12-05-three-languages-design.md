# Every problem in TypeScript, Go and Python

## Intent

Users should be able to pick any of TypeScript, Go or Python for any listed problem, and get the same
problem whichever one they pick: the same ticket, the same design lesson, the same tests. A port is never a
lesser copy.

## Goals

1. Port the four listed problems so that each one ships all three languages:

   | Problem | Has | Add |
   |---|---|---|
   | parking-garage | TS, Go | Python |
   | checkout-promotions | TS, Python | Go |
   | order-updates | TS, Python | Go |
   | order-service-bugs (debug) | Python | TS, Go |

2. Make the validator keep it that way:
   - **Languages rule:** every listed problem (no `unlisted: true`) must include `typescript`, `go` and
     `python`. `javascript` stays allowed as an extra language.
   - **Test parity rule:** within each stage, every language's tests must have the same set of test names.
     Read the names from the solution runs that `runChecks` already does (`RunOutput.results`, with `name`
     and `stage`), not by parsing source, so it works in every language.
3. Update CONTRIBUTING.md: listed problems must ship TS, Go and Python, with matching test names per stage.
4. Ship everything in **one PR**.

## Non-goals

- The retired problems parking-lot and discount-strategy stay exactly as they are (decided earlier). Both
  rules skip unlisted problems.
- No changes to the runner, the Yaegi runtime or the site.
- No new stages, requirements or tests. A port adds a language and changes nothing a current user sees in
  the existing languages, apart from the language-neutral wording below and one exception (next).

## Decided: the one missing TypeScript test

checkout-promotions stage `3-tiers` has a Python test, `weekends are UTC days, whatever time zone now is in`,
that TypeScript lacks, which would fail the parity rule. The user chose to **add it to TypeScript** under the same
name. A JS `Date` has no zone, so the TS test checks both edges: Friday 23:30 UTC is rejected and Saturday
00:30 UTC is accepted. In the browser, a solution using local `getDay()` fails one of them on any machine whose
clock isn't UTC. Go ports the Python test as it is, since `time.Time` carries a zone. TS users of this problem see
one new test in that part.

## Anti-goals

- A port that teaches a different lesson: one where the design check can be dodged, the planted bug doesn't
  happen, or a stage asks for less.
- A literal line-by-line translation that reads unnaturally in the target language.

## Constraints (from the repo)

- Layout and rules in CONTRIBUTING.md: cumulative stages, `solution/` passes stages 1..N within half of
  `timeLimitMs` (2.5 s; Go runs in Yaegi, which is slower than native Go), the combined starter fails at least one
  of the stage's tests (every stage of a debug problem must still run without errors), test names unique
  across stages, tests only use `entry`, 40 files per stage, 200 KB per problem (the largest is 42 KB today).
- Language conventions: Go folders are packages imported as `app/<folder>`, test files are `package main`
  with `func lldlabTests()`; Python uses `@test("name")` and package folders; TS uses relative imports.
- Banned imports per language (CONTRIBUTING "Rules").
- `readonly`, `frozen` and `checks.in` are globs over all languages' files. Where a glob or a regex names
  Python files (order-service-bugs: `orders/models.py`, `orders/router.py`, `\.repo\b`, `\.status\b`), add the
  equivalent for the new languages so the same lesson is enforced in each.
- Every port publishes a new version of its problem. Drafts already in progress keep their version.

## Approaches

1. **Port only.** Five ports, nothing enforced. Rejected: the next problem could ship in two languages again.
2. **Port and enforce (chosen).** Five ports plus the two validator rules and the CONTRIBUTING.md update, so
   "pick any language" stays true for future problems.

The user also chose a single PR for everything rather than one PR per problem.

## How (decided)

- **Same problem, idiomatic code.** Follow the existing pairs: same folder and module layout, same stage
  ids, same test names, each adapted to the language's conventions. Go returns errors as values (`ErrFull`)
  where TS throws `Error('lot full')` and Python raises; names follow the language (`createGarage` /
  `create_garage` / `garage.New`). The error text a ticket promises (`lot full`, `already cancelled`) is the
  same everywhere.
- **Shared READMEs, `review.md` and hints become language-neutral** where they name a file with an
  extension: name the module or folder instead (`orders/router`), or name every language's file. The meaning
  doesn't change.
- **Debug port (order-service-bugs):** each planted bug is the same fault in the same layer, producing the same
  symptom through the same API (`GET /orders/42` → `404 {"error": "not found"}`, etc.). The TS and Go versions
  keep the Python one's shape: an app factory that routes request-like inputs and payment events, a service,
  a repository, readonly models and payments.
- **Order:** parking-garage → Python first (settles the conventions), then checkout-promotions and
  order-updates → Go, then order-service-bugs → TS and Go. Independent ports may run in parallel, followed by
  one review across languages.
- **Verification:** `npm run problems -- test <slug>` passes for every problem with the new rules on, and
  `npm test` / `npm run typecheck` pass for the CLI.

## Left to the builder

(The other stages of parking-garage, checkout-promotions and order-updates already have matching test names
across their existing languages; the builder check confirmed it.)

- The exact Go/TS/Python API shape for each port, within the conventions above.
- How the CLI's own unit-test fixtures (which are JavaScript-only) avoid tripping the languages rule.
- Where the two rules live in `packages/cli/src` (structure check vs. run check) and their exact messages.
