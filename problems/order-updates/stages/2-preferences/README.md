# Opt-outs, points and failures

From this part, `orders/`, `customers/`, `messaging/`, `analytics/` and `loyalty/` are frozen.

- Customers with `smsOptOut` get no text messages. Any update that would be texted is emailed to them instead, with
  the same text.
- Delivery earns loyalty points: one per full 100 of the order's total (2599 earns 25). Cancelled orders earn none.
- An update that fails doesn't stop the others, and doesn't undo the order change. The SMS gateway throws
  `No phone number` for customers without one; every failure is returned from `onOrderEvent` as
  `{ orderId, type, channel, error }` and kept by the order service. `channel` is `email`, `sms`, `analytics` or
  `loyalty`. (An update that goes by email because of an opt-out doesn't need a phone number, so it doesn't fail.)
