# Fix the reported bugs

The service works for the happy path, but support has three bug reports from the mobile app:

1. "Opening a link to an order that doesn't exist shows a blank page instead of *not found*."
   Expected: `GET /orders/42` answers `404 {"error": "not found"}`.
2. "A customer cancelled the same order twice and we refunded them twice."
   Expected: the second `POST /orders/1/cancel` answers `400 {"error": "already cancelled"}` and refunds nothing.
3. "The revenue report still counts orders that were cancelled."
   Expected: `GET /customers/ana/revenue` leaves out cancelled orders.

The router and the payments consumer must not read the repository or check an order's status themselves;
design checks enforce it.
