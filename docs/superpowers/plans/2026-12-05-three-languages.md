# Every Problem in TypeScript, Go and Python: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every listed problem ships TypeScript, Go and Python, and the validator keeps it that way.

**Architecture:** Two new validator rules in `packages/cli` (a required-languages rule, switched on for this repo
by the `problems` npm script, and a per-stage test-name parity rule in `runChecks`), then five ports. Each one
mirrors an existing language version of its problem: same layout, stage ids and test names, written the way
the target language is normally written.

**Tech Stack:** TypeScript CLI (vitest, tsx), runner `lldlab-runner` (JS in-process, Python via Pyodide, Go via Yaegi).

**Spec:** `docs/superpowers/specs/2026-12-05-three-languages-design.md`

## Global Constraints

- Required languages for listed problems: `typescript`, `go`, `python`. `javascript` stays allowed. Problems with `unlisted: true` are exempt from both rules and are not touched.
- No new stages or requirements. The only new test in an existing language is the TS time-zone test (Task 2).
- Test names in a port are copied **verbatim** from the existing version (the parity rule compares exact strings).
- Error text that a ticket promises (`lot full`, `already cancelled`, `not found`, `amount must be positive`, `WEEKEND20 is only valid on weekends`, …) is identical in every language.
- File naming per language follows the repo: TS kebab-case (`checkout-service.ts`), Python and Go snake_case (`checkout_service.py`, `checkout_service.go`). Go folders are packages imported as `app/<folder>`; Go tests are `package main` with `func lldlabTests()`.
- Go runs in Yaegi: stick to what the existing Go problems use (structs, interfaces, maps, slices, `errors`, `fmt`, `sort`, `strings`, `time`). No generics, goroutines or reflection tricks. Solutions must finish within 2500 ms (half of `timeLimitMs`).
- CONTRIBUTING rules hold for every port: cumulative stages, combined starter fails ≥1 of the stage's tests (debug stages must still run), tests import only the `entry` file, ≤40 starter+test files per stage, banned imports.
- Shared `README.md` / `review.md` / `hints.md` must not name a file with one language's extension; name the module (`orders/router`) instead. The meaning stays the same.
- Verify a problem with `npm run problems -- test <slug>` from the repo root; it must print `✓ <slug>` and exit 0.

## Review Focus

1. **A port where the design check can't fire.** A regex written for one language's casing (`\.status\b`, `\.send\(`) never matches Go's exported `.Status` or `.Send(`. Expect the Go solution to pass the check and a Go solution that breaks the rule to fail it. Tasks 5 and 6 widen the regexes, and each check a deliberately bad Go edit by hand.
2. **A Go starter that doesn't compile.** For implement problems, stage 1's starter must run; stubs must return zero values, not `panic`, or every test errors out instead of failing. `npm run problems -- test` checks this ("the starter must run without errors").
3. **A debug port whose bug doesn't happen.** The TS or Go starter has to show each symptom from the tickets: every test that fails in the Python starter fails in the port's starter too. Task 6, Step 4.
4. **Parity rule on a broken solution.** A language whose solution errors produces no results. It must be left out of the comparison (it's already reported as a failure), not reported as "missing every test". Task 1 test.
5. **Yaegi time.** Go solutions in Yaegi are several times slower than native. Each Go task's verification reports the ms, and any stage over 2500 ms fails the task.

---

### Task 1: Validator rules (languages + test parity)

**Files:**
- Create: `packages/cli/src/checks/languages.ts`, `packages/cli/src/checks/languages.test.ts`
- Modify: `packages/cli/src/main.ts` (new option `--require-languages`, applied next to `staticChecks`)
- Modify: `packages/cli/src/checks/run.ts` (parity after the language loop)
- Modify: `packages/cli/src/checks/run.test.ts`, `packages/cli/src/main.test.ts`

**Interfaces:**
- Produces: `checkLanguages(src: ProblemSource, required: Language[]): Issue[]`, with one issue per missing language: `listed problems must offer ${lang}; add it to languages`. Returns `[]` when `src.meta.unlisted`.
- Produces: CLI option `--require-languages <comma list>` (default `''` = no rule). Task 7 turns it on.
- Produces: `runChecks` also returns parity issues, message `stage ${id}: ${lang} has no test "${name}" that ${other} has`, for every name in one language's set and not another's. It compares only languages whose solution run for that stage had results. It is skipped when `unlisted` or when fewer than two languages have results.

- [ ] **Step 1: Write failing tests**

`languages.test.ts` (use the `good/hello` fixture as `static.test.ts` does):
```ts
it('flags a listed problem missing a required language', () => {
  expect(messages(checkLanguages(good(), ['javascript', 'go']))).toEqual(['listed problems must offer go; add it to languages']);
});
it('skips unlisted problems', () => {
  const src = good(); src.meta.unlisted = true;
  expect(checkLanguages(src, ['go'])).toEqual([]);
});
```
`run.test.ts`: build a two-language source from `good/hello` by copying `javascript` to `typescript` in memory, and run with fake runtimes `(names) => async () => ({ stdout: '', results: names.map(n => ({ name: n, stage: <id>, file: 'x', passed: true, ms: 0 })) })`, returning failing results for starters. Tests:
```ts
it('flags a test name one language lacks', ...)
// js: ['a','b'], ts: ['a'] in stage greet →
// issues contain 'stage greet: typescript has no test "b" that javascript has'
it('ignores a language whose solution errored', ...)
// ts solution returns { results: [], stdout: '', error: 'boom' } → no parity issue (only the solution failure)
it('skips parity for unlisted problems', ...)
```
`main.test.ts`:
```ts
it('--require-languages fails a problem missing one', async () => {
  expect(await main(['validate', '--root', fx('good'), '--require-languages', 'javascript,go'], io)).toBe(1);
});
```

- [ ] **Step 2: Run, expect FAIL** — `npm test -w packages/cli` → the new tests fail (`checkLanguages` not defined / no parity issue).

- [ ] **Step 3: Implement** `checkLanguages` in `checks/languages.ts`; parse `--require-languages` in `main.ts` (split on `,`, drop empties) and push `checkLanguages(source, required)` issues with the static ones; in `runChecks` collect `Map<stageId, Map<lang, Set<name>>>` from each stage's solution output (`results.filter(r => r.stage === s.id)`), then compare after the loop.

- [ ] **Step 4: Run, expect PASS** — `npm test -w packages/cli && npm run typecheck` pass. Also run `npm run problems -- test` with no flag: all six problems still `✓`.

- [ ] **Step 5: Commit** — `feat(cli): required languages and test-name parity rules`

---

### Task 2: checkout-promotions: the TS time-zone test

**Files:** Modify `problems/checkout-promotions/typescript/stages/3-tiers/tests/tiers.test.ts`

- [ ] **Step 1: Add the test** (same name as Python's, verbatim):
```ts
test('weekends are UTC days, whatever time zone now is in', () => {
  const fridayLate = shopAt('2026-10-09T23:30:00Z', book(1000)).checkout('c1', ['WEEKEND20']);
  const saturdayEarly = shopAt('2026-10-10T00:30:00Z', book(1000)).checkout('c1', ['WEEKEND20']);
  assertEqual(
    [reasons(fridayLate), saturdayEarly.total],
    [[['WEEKEND20', 'WEEKEND20 is only valid on weekends']], 800],
  );
});
```
- [ ] **Step 2: Check it bites** — temporarily change `getUTCDay()` to `getDay()` in `typescript/stages/3-tiers/solution/promotions/catalog.ts` and run with `TZ=Asia/Karachi npm run problems -- test checkout-promotions`; expect the TS tiers solution to fail. Revert.
- [ ] **Step 3: Verify** — `npm run problems -- test checkout-promotions` → `✓`.
- [ ] **Step 4: Commit** — `test(checkout-promotions): TS covers UTC weekends like Python`

---

### Task 3: parking-garage → Python

**Files:**
- Create: `problems/parking-garage/python/stages/{1-spots,2-motorcycles,3-vans}/{starter,solution,tests}/…` mirroring `typescript/stages/…` file for file (`garage/garage.py`, `lot/lot.py`, `lot/models.py`, `tickets/ticket_repo.py`, `vehicles/vehicle.py`, package `__init__.py` files, tests `test_spots.py`, `test_motorcycles.py`, `test_vans.py`)
- Modify: `problems/parking-garage/problem.yaml` (`languages: [typescript, go, python]`, `entry.python: garage/garage.py`)
- Modify: `problems/parking-garage/review.md` line 17: `lot.ts` → `lot/lot`

**Interfaces:**
- Produces: `create_garage(spots: dict[str, int])` returning an object with `enter(vehicle) -> Entry(ticket, spot)`, `exit(ticket) -> vehicle`, `free(spot) -> int`. Errors are raised with the same messages as TS (`lot full` and the unknown-ticket text). Vehicles are dataclasses `Vehicle(plate, kind, electric=False)`. Model the API on the TS version; check `checkout-promotions/python` for the repo's Python style.

- [ ] **Step 1: Write the tests** — port each TS test file with identical test names and the same values; decorate with `@test("…")`; import only `from garage.garage import …`.
- [ ] **Step 2: Write starters** — the TS starter's files, in Python; the stage-1 starter runs and fails the stage-1 tests.
- [ ] **Step 3: Write solutions** — port each TS solution.
- [ ] **Step 4: Verify** — `npm run problems -- test parking-garage` → `✓`, every python line `✓`, no warning about test imports.
- [ ] **Step 5: Commit** — `feat(parking-garage): Python`

---

### Task 4: checkout-promotions → Go

**Files:**
- Create: `problems/checkout-promotions/go/stages/{1-promos,2-stacking,3-tiers}/{starter,solution,tests}/…` mirroring the TS tree (`checkout/checkout_service.go`, `cart/cart.go`, `customers/customer_repo.go`, `orders/order_repo.go`, `promotions/models.go`, …; tests `promos_test.go`, `stacking_test.go`, `tiers_test.go`)
- Modify: `problems/checkout-promotions/problem.yaml` (`languages: [typescript, python, go]`, `entry.go: checkout/checkout_service.go`)

**Interfaces:**
- Produces: `checkout.New(opts checkout.Options) *checkout.Service` with `Options{Now func() time.Time}`, `AddItem(cartID string, item Item)`, `AddCustomer(id, tier string)`, `Checkout(cartID string, codes []string, customerID ...string) Receipt`. `Receipt{Discounts []Discount; Rejected []Rejection; Total int}`. Names follow the TS API in Go casing. The tiers time-zone test uses `time.Date(2026, 10, 10, 2, 0, 0, 0, time.FixedZone("", 5*3600))`, as Python does.

- [ ] **Step 1–3:** tests (verbatim names, including Task 2's), starters, solutions as in Task 3.
- [ ] **Step 4: Check the design check** — the existing regex `SAVE10|FLAT500|BOGO|WEEKEND20|gold` applies unchanged; confirm by adding `"SAVE10"` to `go/…/solution/checkout/checkout_service.go`: the solution should fail the check. Revert.
- [ ] **Step 5: Verify** — `npm run problems -- test checkout-promotions` → `✓`; Go solution times under 2500 ms.
- [ ] **Step 6: Commit** — `feat(checkout-promotions): Go`

---

### Task 5: order-updates → Go

**Files:**
- Create: `problems/order-updates/go/stages/{1-updates,2-preferences,3-webhooks}/…` mirroring the TS tree (`orders/order_service.go`, `notifications/models.go`, `messaging/mailer.go`, `messaging/sms_gateway.go`, `messaging/http_client.go`, `analytics/tracker.go`, `loyalty/ledger.go`, `customers/customer_repo.go`, `webhooks/webhook_repo.go`, `orders/order_repo.go`; tests `updates_test.go`, `preferences_test.go`, `webhooks_test.go`)
- Modify: `problems/order-updates/problem.yaml`: `languages` + `entry.go: orders/order_service.go`. Widen check 1 to `forbid: '\.([Ss]end|[Tt]rack|[Aa]ward|[Pp]ost)\('`
- Modify: `problems/order-updates/README.md` lines 16–17: add Go naming (`PlaceOrder`, `OrderID`) beside Python's, and "keep `orderId` in every language"

**Interfaces:**
- Produces: `orders.NewShop(...)` (Go form of TS `createShop()`), with methods and recorded outputs named as in TS in Go casing. Webhook bodies are JSON strings with key `orderId`.

- [ ] **Step 1–3:** tests (verbatim names), starters, solutions.
- [ ] **Step 4: Check the widened check bites** — add `s.mailer.Send(` to `go/…/solution/orders/order_service.go`; expect the design-check failure. Revert. Python and TS solutions still pass.
- [ ] **Step 5: Verify** — `npm run problems -- test order-updates` → `✓`, under 2500 ms.
- [ ] **Step 6: Commit** — `feat(order-updates): Go`

---

### Task 6: order-service-bugs → TypeScript and Go

**Files:**
- Create: `problems/order-service-bugs/typescript/stages/{1-fix,2-payments}/…` (`orders/app.ts`, `router.ts`, `payment-events.ts`, `service.ts`, `repository.ts`, `models.ts`, `payments.ts`; tests `orders.test.ts`, `payments.test.ts`)
- Create: `problems/order-service-bugs/go/stages/{1-fix,2-payments}/…` (`orders/app.go`, `router.go`, `payment_events.go`, `service.go`, `repository.go`, `models.go`, `payments.go`; tests `orders_test.go`, `payments_test.go`)
- Modify: `problems/order-service-bugs/problem.yaml`:
  - `languages: [python, typescript, go]`; `entry.typescript: orders/app.ts`, `entry.go: orders/app.go`
  - `readonly: [orders/models.*, orders/payments.*]`
  - check `in:` → `[orders/router.*, orders/payment_events.*, orders/payment-events.*]` (both checks); second regex → `"\\.[Ss]tatus\\b"`
  - `frozen: [orders/router.*, orders/repository.*]`
- Modify: `problems/order-service-bugs/README.md`, `stages/2-payments/README.md`: file names without extensions (`orders/router`, `orders/payment_events` …); the app factory named as `createApp()` / `create_app()` / `orders.NewApp()`

**Interfaces (mirror Python's `create_app`):**
- TS: `createApp(): { handle(method: string, path: string, body?: object): [number, unknown]; onPaymentEvent(e: { type: string; orderId: number }): void; payments: FakePaymentGateway }`. `models.ts` exports `Order { id, customer, amount, status }` and the errors the router maps: `class InvalidRequest extends Error` → 400 with its message, `class NotFound extends Error` → 404 `{ error: 'not found' }`. `payments.charges` / `.refunds` are `[orderId, amount][]`.
- Go: `orders.NewApp() *App` with `Handle(method, path string, body map[string]any) (int, any)`, `OnPaymentEvent(e map[string]any)`, `Payments *FakePaymentGateway` (`Charges`, `Refunds [][2]int`). `models.go`: `Order{ID int; Customer string; Amount int; Status string}`, `ErrNotFound`, and `Invalid(msg string) error` (router maps with `errors.Is` / `errors.As`). Payment events use key `"order_id"` in Go, `orderId` in TS. The router and service reach the repository through an unexported `repo` field, so the check `\.repo\b` applies.

- [ ] **Step 1: Port tests** — verbatim names from `python/stages/*/tests`, the same requests and expected `(status, body)`.
- [ ] **Step 2: Port the starter, bugs included** — the same faults in the same layer: the router reads the repository directly for `GET /orders/{id}` and returns 200 with no body for a missing order; `cancel` refunds without checking status; `revenue` counts cancelled orders; the payment-event consumer calls `cancel` (refunds); there's no idempotency.
- [ ] **Step 3: Port the solutions** from `python/stages/*/solution`.
- [ ] **Step 4: Check the symptoms match** — run `npm run problems -- test order-service-bugs` and compare the starter's failing test names per stage across the three languages (from the runner output): the sets must be equal.
- [ ] **Step 5: Check the design checks bite** — in the Go and the TS solution each, temporarily make the router read `.repo` and test `.Status`/`.status`; expect the check failures. Revert.
- [ ] **Step 6: Verify** — `npm run problems -- test order-service-bugs` → `✓`.
- [ ] **Step 7: Commit** — `feat(order-service-bugs): TypeScript and Go`

---

### Task 7: Turn the rule on, document it, open the PR

**Files:** Modify `package.json` (`problems` script), `CONTRIBUTING.md`

- [ ] **Step 1:** Append `--require-languages typescript,go,python` to the `problems` script after `cli.ts`.
- [ ] **Step 2:** CONTRIBUTING.md: under `problem.yaml`, note that listed problems must offer `typescript`, `go` and `python`; under Rules, add "Every language has the same test names in each stage; the build compares them." Update the `languages` comment in the YAML example to `[typescript, go, python]`.
- [ ] **Step 3: Verify everything** — `npm run problems -- test` → all six `✓`, exit 0; `npm test && npm run typecheck` pass; `npm run problems -- build --out /tmp/x` passes, and the largest problem JSON is < 200 KB.
- [ ] **Step 4: Commit** — `chore: require TypeScript, Go and Python for listed problems`
- [ ] **Step 5: Push and open one PR** against `main` titled "Every problem in TypeScript, Go and Python". The body lists the five ports, the two rules, the one new TS test, and the regex widenings.
