# Design review: Checkout Promotions

## The reference design

    checkout ──▶ priceCart(ctx) ──▶ choose ──▶ apply (group order, 50% cap)
                                      │
                                      ▼
                             CATALOG: code ──▶ Discount { group, reject(ctx), amount(ctx, remaining) }

- **One interface, many promotions (Strategy).** Every promotion answers the same two questions: *can it be used
  for this order?* (`reject`) and *how much does it take off what's left?* (`amount`). `SAVE10`, `FLAT500`,
  `BOGO-COFFEE`, `WEEKEND20` and `GOLD` are values of that interface.
- **A catalog keyed by code.** Adding a promotion is adding an entry; nothing else changes. That's why checkout,
  cart and customers could be frozen from part 2 without blocking anything.
- **The pipeline owns the order-wide rules.** Grouping, the two-code limit and the 50% cap aren't any single
  promotion's business, so they live in `priceCart`, once.
- **Automatic promotions go through the same pipeline.** `GOLD` is a `Discount` without a code; it inherits
  ordering and the cap for free.

## What a hard-coded part 1 cost

A part-1 solution with `if (code === 'SAVE10') … else if …` in `priceCart` works. In part 2 the ordering and cap
rules have to be woven through every branch; in part 3 each branch gains date checks, and `GOLD` becomes a special
case outside the chain. Each new promotion touches the same function, and so does every new rule about how
promotions combine.

## Alternatives

| Design | When it wins | Cost here |
|---|---|---|
| **Rule table** (promotions as data: `{ code, type: 'percent', value: 10, validUntil }`) | Marketing edits promotions without a deploy; promotions come from a database | Needs an interpreter for each `type`; one-off rules like BOGO become new types anyway |
| **Chain of responsibility** (each promotion passes the order to the next) | Steps that can stop the chain (fraud check, "exclusive" promotions) | Ordering and the cap get spread across links; harder to see the whole policy |
| **Decorator** (wrap the price calculation in each discount) | Composing behaviour around one calculation | Order-wide rules (cap, two-code limit) don't fit inside any one wrapper |

The Strategy-plus-pipeline split holds up well while the rules about *combining* promotions are few. If marketing
starts creating promotions weekly, move the catalog to data (a rule table) and keep the pipeline.
