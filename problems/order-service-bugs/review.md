# Design review: Order Service Bugs

## The reference design

    mobile app ──▶ Router ─────────┐
                                   ├──▶ OrderService ──▶ InMemoryOrderRepository
    payments ───▶ PaymentEvents ───┘          │
                                              └──▶ PaymentGateway (charge, refund)

- **Callers translate, the service decides.** The router turns requests into service calls and exceptions into
  status codes (`KeyError` → 404, `ValueError` → 400); the payments consumer turns events into service calls.
  Neither reads the repository or looks at an order's status.
- **The service owns every order rule.** "This order doesn't exist" (`get`), "it was already cancelled", "refund
  when the customer cancels", "no refund when the payment failed", "cancelled orders aren't revenue": all in
  `OrderService`, once.
- **Two operations, not one with a flag.** `cancel` (the customer asks; refund) and `payment_failed` (the money
  never arrived; no refund, and safe to repeat because payments delivers at least once) share `_mark_cancelled`
  but keep their own rules about money and repeats.
- **The repository stores, nothing more.** It returns `None` for a missing order; turning that into "not found"
  is a rule, so the service does it.

## What a fix in the wrong layer costs

The quickest part-1 fixes all live in the router: `if order is None: return 404` after `service.repo.get(...)`,
or `if order.status == "cancelled": return 400` before calling `cancel`. The tests for part 1 would pass, but:

- the payments consumer is a second caller of `cancel`, and it skips every rule the router added. A repeated event
  refunds again: the exact bug from part 1, back through another door;
- in part 2 the router is frozen, so the rule can't be moved, only copied into the service, and the copies can
  drift. Every new caller (a support console, a nightly job) would need its own copy;
- a router that reads `service.repo` couples the HTTP layer to storage: moving storage to the shared database would
  mean changing the API layer too.

That's why the design checks forbid the repository and `.status` in callers from part 1: by part 2 the API can be
frozen without blocking anything, because nothing in it needs to change.

## Alternatives

| Design | When it wins | Cost here |
|---|---|---|
| **Rules in the callers** (router and consumer each check status) | A single caller, a throwaway script | Every caller repeats the rules; part 2's bugs come straight from the second caller |
| **Rules in the repository** (`list_by_customer` skips cancelled orders, `get` raises) | Data that is never valid to read, e.g. soft-deleted rows | Storage starts making business decisions; a support screen that *should* list cancelled orders can't |
| **Rich domain model** (`order.cancel()`, `order.fail_payment()` on `Order`) | Many rules about one entity's state | Here `Order` is shared and read-only, and refunds need the gateway, so the service would still coordinate |
| **One `cancel(refund=True)` with a flag** | Two callers that differ in one small way | Repeats are fine for events but an error for customers; flags multiply as the cases grow |

The layered split costs a few pass-through methods (`get` just forwards to the repository and raises). It pays off
as soon as there is a second caller, and the payments consumer was already there in part 1.
