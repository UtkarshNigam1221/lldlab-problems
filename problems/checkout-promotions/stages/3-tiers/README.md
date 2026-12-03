# Time and tiers

From this part, `checkout/`, `cart/` and `customers/` are frozen.

- `FLAT500` ends on 31 December 2026: from `2027-01-01T00:00:00Z` it is rejected with `FLAT500 expired`.
- New code `WEEKEND20`: 20% off, a percent discount. Only on Saturdays and Sundays (UTC); otherwise rejected with
  `WEEKEND20 is only valid on weekends`. Percent discounts apply in the order the codes were entered.
- Gold customers get an automatic 5% off, listed on the receipt as code `GOLD`. It applies after all codes, to
  what is left, and counts towards the 50% cap. It doesn't use one of the two code slots. Standard customers
  don't get it, and it isn't listed as rejected for them Nor is it listed when 5% of what is left comes to 0.
