from dataclasses import dataclass
from typing import Callable, Optional

# Discounts apply group by group in this order; within a group, in the order the codes were given.
GROUP_ORDER = ["item", "fixed", "percent"]


@dataclass
class Discount:
    """One promotion. Checkout never sees these; price_cart runs them."""

    code: str
    group: str
    reject: Callable[[object], Optional[str]]  # why it can't be used for this order, or None
    amount: Callable[[object, int], int]  # cents off, given what is left of the total


def percent_off(code, percent, reject=lambda ctx: None):
    return Discount(code, "percent", reject, lambda ctx, remaining: remaining * percent // 100)
