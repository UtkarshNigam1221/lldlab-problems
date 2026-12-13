<!--
Adding or changing a problem? Fill in every section below; see CONTRIBUTING.md for the rules.
Anything else (CLI, runner, CI)? Delete the template and describe what changed, why, and how you tested it.
-->

## Problem

- **Slug:** `slug-here` <!-- permanent once merged -->
- **Title:**
- **Kind:** <!-- implement | refactor | debug -->
- **Difficulty:** <!-- easy | medium | hard -->
- **Domain:**
- **Patterns:**
- **Languages:** <!-- listed problems need TypeScript, Go and Python -->
- **New problem or change:** <!-- for a change to a published problem: what changes for users mid-problem? -->

## The ticket

<!-- 2–3 sentences: the service, who wants the change, and what's missing. This is what the user reads first. -->

## What it teaches

<!-- For reviewers; spoilers are fine here. The design idea, and the shortcut or mistake the problem is built to catch. -->

## Stages

| # | id | What the user does | New tests | Design checks / frozen |
|---|----|--------------------|-----------|------------------------|
| 1 |    |                    |           |                        |

<!-- Debug problems: list each planted bug, the layer it is in, and the test that catches it. -->

## Checklist

- [ ] `npm run problems -- test <slug>` passes: every language and stage, for both solution and starter
- [ ] Each stage's starter fails at least one of its tests (refactor: a test or a design check)
- [ ] Every language has the same test names in each stage
- [ ] Each design check catches a deliberate rule-breaking edit in every language, including Go's capitalised names (then reverted)
- [ ] Tests only use the entry point
- [ ] READMEs describe the requirement (debug: the symptoms) without giving away the solution
- [ ] Later stages don't contradict earlier tests
- [ ] No network, packages or blocked modules
- [ ] No company names, and not copied from a real interview question ([ground rules](../blob/main/CONTRIBUTING.md#ground-rules))
