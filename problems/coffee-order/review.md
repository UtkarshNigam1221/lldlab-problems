# Design review: Coffee Order

## The reference design

    cafe.order(request) ──▶ buildDrink(request) ──▶ plain base drink
                                                       │
                              each add-on wraps the drink so far ┘
                              { description(), priceCents(), size() }

- **One interface, layered drinks (Decorator).** The plain `espresso`, `latte` and `cappuccino` are `Drink`s.
  Every add-on is also a `Drink` that wraps another `Drink`: it appends its label to the wrapped description,
  adds its price to the wrapped price, and passes the wrapped size through unchanged. An order is a base
  drink with zero or more wrappers around it, built in the order the customer asked.
- **Each add-on decides about size.** A wrapper reads the size of the drink it wraps. Scaled add-ons
  (`extra-shot`, `oat-milk`, `pumpkin-spice`) adjust their price for that size; flat ones (`vanilla-syrup`,
  `cinnamon`) ignore it. The base drink only reports its size; it never learns why.
- **Adding an add-on touches one place.** A seasonal add-on is a new wrapper plus one entry in the builder's
  list. `cafe/`, `drinks/models.*` and `drinks/base.*` stay untouched, which is why `cafe/` could be frozen
  from part 2.

## What a hard-coded part 1 cost

Boolean flags on the base drink (`extraShot: true`, `oatMilk: true`) price the first shot and lose the second,
and the description comes out in the order the flags are written, not the order the customer asked. A subclass
per combination (`LatteWithOatMilkAndExtraShot`) needs a new class for every pairing, and part 2's sizes
multiply every one of them. Either way, a seasonal add-on means reopening the plain drink, exactly what the
design check forbids.

## Alternatives

| Design | When it wins | Cost here |
|---|---|---|
| **Flags on the drink** (one boolean per add-on) | Add-ons are few, never repeat, and order never matters | Repeats collapse to one, description order is fixed by the class, and part 2 needs a size branch per flag |
| **Subclass per combination** | The menu is small and fixed | Combinations explode with each base, add-on and size |
| **Price list in the cafe** (sum the names on the request) | Only the total matters, on one screen | Description, repeats and per-add-on size rules end up reimplemented wherever a drink is printed or repriced |

The decorator holds up while add-ons differ in price, label and size behaviour. If the menu becomes data
marketing edits without a deploy, keep the wrappers and drive them from that data.
