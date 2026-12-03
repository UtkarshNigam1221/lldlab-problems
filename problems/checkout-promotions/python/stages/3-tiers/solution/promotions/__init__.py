from .catalog import CATALOG
from .discounts import GROUP_ORDER, percent_off
from .models import AppliedDiscount, PricedCart, RejectedCode

MAX_CODES = 2
CAP_REASON = "Discounts are capped at 50% of the subtotal"

# Promotions that apply without a code, after the codes; skipped silently when they don't apply.
AUTOMATIC = [percent_off("GOLD", 5, lambda ctx: None if ctx.customer.tier == "gold" else "not gold")]


def _choose(ctx):
    """The codes to apply, in group order, and the ones rejected."""
    chosen, rejected = [], []
    for code in dict.fromkeys(ctx.codes):  # keeps the first occurrence, in order
        d = CATALOG.get(code)
        if not d:
            reason = "Unknown code"
        else:
            reason = d.reject(ctx) or ("At most two codes per order" if len(chosen) >= MAX_CODES else None)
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
        own = d.amount(ctx, subtotal - off)
        amount = min(own, cap - off)
        if own <= 0 and d in AUTOMATIC:  # an automatic promotion worth nothing doesn't apply
            continue
        if own > 0 and amount <= 0:  # only the cap took it to nothing; a code worth 0 still applies, as 0
            rejected.append(RejectedCode(d.code, CAP_REASON))
            continue
        applied.append(AppliedDiscount(d.code, amount))
        off += amount
    return applied, off


def price_cart(ctx):
    subtotal = ctx.cart.subtotal()
    chosen, rejected = _choose(ctx)
    automatic = [d for d in AUTOMATIC if not d.reject(ctx)]
    applied, off = _apply(ctx, subtotal, chosen + automatic, rejected)
    return PricedCart(subtotal=subtotal, discounts=applied, rejected=rejected, total=subtotal - off)
