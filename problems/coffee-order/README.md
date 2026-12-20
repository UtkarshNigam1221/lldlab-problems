# Coffee Order

**Team:** Cafe · **Ticket:** CAFE-3 · **Reviewer:** the cafe lead

Our cafe counter works: the till calls `order(...)` in `cafe/` and prints the receipt's description and price.
It asks `drinks/` to build the drink, and today `buildDrink` in `drinks/` only ever returns the plain base
drink. A customer who asks for an extra shot gets a plain latte, at the plain latte price.

The cafe team has a two-part roadmap for layered drinks, below. Read all of it before you start: part 1 is
small, but from part 2 `cafe/` is frozen, so the design you choose in part 1 is the one you will extend.

**What you own:** everything in `drinks/` except `drinks/models.*` and `drinks/base.*` (the drink interface
and the plain base drinks the cafe depends on).
**What the tests do:** they only use the cafe counter, the way the till does.
**Amounts** are integer cents. **Base drinks** are `espresso`, `latte` and `cappuccino`; a request may also
carry a `size` (`small`, `regular` or `large`, defaulting to `regular`), which part 2 uses.
