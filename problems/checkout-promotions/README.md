# Checkout Promotions

**Team:** Checkout · **Ticket:** PROMO-1 · **Reviewer:** the pricing lead

Our shop's checkout works: carts, customers and orders are in place, and every order goes through
`CheckoutService.checkout(cartId, codes, customerId)`. What it doesn't have is promotions: checkout hands every
order to `priceCart` in `promotions/`, which today returns the subtotal untouched.

Marketing has a three-part roadmap for promo codes, below. Read all of it before you start: part 1 is small,
but parts 2 and 3 freeze `checkout/`, `cart/` and `customers/`, so the design you choose in part 1 is the one
you'll extend.

**What you own:** everything in `promotions/` except `promotions/models.*` (the types checkout depends on).
**What the tests do:** they only call the checkout service, the way the rest of the shop does.
**Amounts** are integer cents; percentages round down.
