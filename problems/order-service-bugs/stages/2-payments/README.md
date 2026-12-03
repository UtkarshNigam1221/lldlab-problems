# Failed payments

From this part, `orders/router.py` and `orders/repository.py` are frozen: the mobile app depends on the API as it
is, and storage is moving to the shared database team.

`charge()` only starts a payment. When it fails, the payments team sends `{"type": "payment_failed", "order_id": n}`,
and the order must be cancelled. Since the integration shipped, support has three new bug reports:

1. "A customer whose card was declined got a refund for money we never took."
   Expected: an order cancelled because its payment failed shows as `cancelled` and is not refunded.
2. "Payments retried an event and our consumer crashed."
   Expected: payments delivers events at least once; the same event arriving again changes nothing. Neither does a
   failed payment for an order the customer had already cancelled (they keep their one refund).
3. "After a failed payment the customer could still cancel, and got refunded."
   Expected: `POST /orders/{id}/cancel` answers `400 {"error": "already cancelled"}` and refunds nothing.

Orders whose payment failed don't count towards revenue. Other event types change nothing.
