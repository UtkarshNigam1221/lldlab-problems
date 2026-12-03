from .catalog import CATALOG
from .discounts import GROUP_ORDER
from .models import AppliedDiscount, PricedCart, RejectedCode

MAX_CODES = 2
CAP_REASON = "Discounts are capped at 50% of the subtotal"


def _choose(ctx):
    """The codes to apply, in group order, and the ones rejected."""
    chosen, rejected = [], []
    for code in dict.fromkeys(ctx.codes):  # keeps the first occurrence, in order
        d = CATALOG.get(code)
        if not d:
            reason = "Unknown code"
        elif len(chosen) >= MAX_CODES:
            reason = "At most two codes per order"
        else:
            reason = d.reject(ctx)
        if reason:
            rejected.append(RejectedCode(code, reason))
        else:
            chosen.append(d)
    return [d for g in GROUP_ORDER for d in chosen if d.group == g], rejected


def _apply(ctx, subtotal, discounts_to_apply, rejected):
    """Apply discounts in order, each to what is left, never taking more than half the subtotal in total."""
    cap = subtotal // 2
    applied, off = [], 0
    for d in discounts_to_apply:
        amount = min(d.amount(ctx, subtotal - off), cap - off)
        if amount <= 0:
            rejected.append(RejectedCode(d.code, CAP_REASON))
            continue
        applied.append(AppliedDiscount(d.code, amount))
        off += amount
    return applied, off


def price_cart(ctx):
    subtotal = ctx.cart.subtotal()
    chosen, rejected = _choose(ctx)
    applied, off = _apply(ctx, subtotal, chosen, rejected)
    return PricedCart(subtotal=subtotal, discounts=applied, rejected=rejected, total=subtotal - off)
