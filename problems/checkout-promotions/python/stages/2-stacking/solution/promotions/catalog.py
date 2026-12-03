from .discounts import Discount, percent_off


def _coffees(ctx):
    return next((i for i in ctx.cart.items() if i.sku == "coffee"), None)


def _bogo_reject(ctx):
    c = _coffees(ctx)
    return None if c and c.qty >= 2 else "BOGO-COFFEE needs two coffees in the cart"


def _bogo_amount(ctx, remaining):
    c = _coffees(ctx)
    return c.qty // 2 * c.price


# Every promotion by code. A new promotion is a new entry.
CATALOG = {
    "SAVE10": percent_off("SAVE10", 10),
    "FLAT500": Discount(
        "FLAT500",
        "fixed",
        lambda ctx: "FLAT500 needs an order of at least 2000" if ctx.cart.subtotal() < 2000 else None,
        lambda ctx, remaining: min(500, remaining),
    ),
    "BOGO-COFFEE": Discount("BOGO-COFFEE", "item", _bogo_reject, _bogo_amount),
}
