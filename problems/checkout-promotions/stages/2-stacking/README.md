# Stacking and caps

From this part, `checkout/` and `cart/` are frozen.

- An order can use up to two codes. The same code twice counts once. Any further valid code is rejected with
  `At most two codes per order`.
- Discounts apply in this order, whatever order the codes were entered in: item discounts (`BOGO-COFFEE`), then
  fixed (`FLAT500`), then percent (`SAVE10`). Each applies to what is left after the ones before it.
  `FLAT500`'s 2000 minimum is checked against the subtotal.
- All discounts together take at most 50% of the subtotal (rounded down). The discount that crosses the cap is
  reduced to fit; one reduced to nothing is rejected with `Discounts are capped at 50% of the subtotal`. A code that is worth
  nothing before the cap (`SAVE10` on a 9-cent order) still applies, as 0.
