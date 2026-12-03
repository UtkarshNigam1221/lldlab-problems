# Promo codes

Support three codes. Each applied code shows on the receipt as `{ code, amount }`; a code that can't be used shows
in `rejected` as `{ code, reason }` and changes nothing.

| Code | Effect | Rejected when |
|---|---|---|
| `SAVE10` | 10% off | never |
| `FLAT500` | 500 off | the subtotal is below 2000: `FLAT500 needs an order of at least 2000` |
| `BOGO-COFFEE` | every second coffee (sku `coffee`) is free | fewer than two coffees: `BOGO-COFFEE needs two coffees in the cart` |

Any other code is rejected with `Unknown code`. Orders use at most one code in this part.

The receipt's `total` is the subtotal minus the applied discounts. Checkout and cart must not mention specific
promotions; a design check enforces it.
