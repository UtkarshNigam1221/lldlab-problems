# Order Updates

**Team:** Fulfilment · **Ticket:** ORD-1 · **Reviewer:** the fulfilment lead

Our order service works: customers, orders and their lifecycle (placed, shipped, delivered, cancelled) are in place,
and the rest of the shop uses it through `createShop()`. The mailer, the SMS gateway, the analytics tracker, the
loyalty ledger and the webhook registry are all wired up too. What's missing is anything happening when an order
changes: after every change the order service calls `onOrderEvent` in `notifications/`, which today does nothing.

Product has a three-part roadmap, below. Read all of it before you start: part 1 is small, but parts 2 and 3 freeze
`orders/`, `customers/`, `messaging/`, `analytics/`, `loyalty/` and `webhooks/`, so the design you choose in part 1 is
the one you'll extend.

**What you own:** everything in `notifications/` except `notifications/models.*` (the types the order service depends on).
**What the tests do:** they only use the shop (`createShop()` / `create_shop()` / `orders.NewShop(orders.Options{})`), the way the rest of the shop does, and read what was sent.
**Totals** are integer cents. **Times** are UTC; the tests fix the clock. Python uses snake_case names
(`place_order`, `order_id`, `sms_opt_out`); Go uses `PlaceOrder`, `OrderID` and `SMSOptOut` (the shop is `NewShop`);
webhook bodies are JSON and keep `orderId` in every language.
