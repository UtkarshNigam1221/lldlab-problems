# Order updates

Customers hear about every change to their order:

| Event | Update | Text |
|---|---|---|
| `placed` | email | `Order o1 confirmed` |
| `shipped` | text message | `Order o1 is on its way` |
| `delivered` | email | `Order o1 delivered` |
| `cancelled` | email | `Order o1 cancelled` |

(`o1` stands for the order's id.) Emails go to the customer's `email`, texts to their `phone`.

Analytics records every event as `{ type, orderId }`, in the order they happened.

A change the order service refuses (shipping a cancelled order, say) throws before `onOrderEvent` is called, so it
sends nothing. The order service must not send updates itself; a design check enforces it.
