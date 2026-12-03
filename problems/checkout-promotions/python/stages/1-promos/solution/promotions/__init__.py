from .catalog import CATALOG
from .models import AppliedDiscount, PricedCart, RejectedCode


def price_cart(ctx):
    subtotal = ctx.cart.subtotal()
    discounts, rejected, total = [], [], subtotal
    for code in ctx.codes:
        d = CATALOG.get(code)
        reason = d.reject(ctx) if d else "Unknown code"
        if reason:
            rejected.append(RejectedCode(code, reason))
            continue
        amount = min(d.amount(ctx, total), total)
        discounts.append(AppliedDiscount(code, amount))
        total -= amount
    return PricedCart(subtotal=subtotal, discounts=discounts, rejected=rejected, total=total)
