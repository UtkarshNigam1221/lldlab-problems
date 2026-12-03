# Order Service Bugs

**Team:** Orders · **Ticket:** ORD-212 · **Reviewer:** the orders tech lead

The order service is small and layered, and the rest of the company reaches it two ways:

- the **mobile app** sends HTTP requests to `orders/router.py`;
- the **payments team** sends events (for example "this payment failed") to `orders/payment_events.py`.

Both hand the work to `OrderService` in `orders/service.py`, which keeps orders in `orders/repository.py` and
asks the payment provider (`orders/payments.py`) for charges and refunds. `create_app()` in `orders/app.py` wires
it all together.

Support has filed bug reports, in two batches, below. Read both before you start: from part 2 the router and the
repository are owned by other teams and frozen, so wherever you put a rule in part 1 is where it stays.

**What you own:** everything except `orders/models.py` and `orders/payments.py`.
**What the tests do:** they only use `create_app()`, the way the mobile app and the payments team do.
**Review rule:** callers (the router and the payments consumer) go through the service; design checks enforce it.
**Amounts** are integer cents.
