# Order Service Bugs

**Team:** Orders · **Ticket:** ORD-212 · **Reviewer:** the orders tech lead

The order service is small and layered, and the rest of the company reaches it two ways:

- the **mobile app** sends HTTP requests to `orders/router`;
- the **payments team** sends events (for example "this payment failed") to `orders/payment_events` (`payment-events` in TypeScript).

Both hand the work to `OrderService` in `orders/service`, which keeps orders in `orders/repository` and
asks the payment provider (`orders/payments`) for charges and refunds. `createApp()` / `create_app()` / `orders.NewApp()` in
`orders/app` wires it all together.

Support has filed bug reports, in two batches, below. Read both before you start: from part 2 the router and the
repository are owned by other teams and frozen, so wherever you put a rule in part 1 is where it stays.

**What you own:** everything except `orders/models` and `orders/payments`.
**What the tests do:** they only use the app `orders/app` creates, the way the mobile app and the payments team do.
**Review rule:** callers (the router and the payments consumer) go through the service; design checks enforce it.
**Amounts** are integer cents.
