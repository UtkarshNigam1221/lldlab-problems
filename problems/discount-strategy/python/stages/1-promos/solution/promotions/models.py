from dataclasses import dataclass
from datetime import datetime


@dataclass
class PricingContext:
    """What checkout passes to price_cart for every order."""

    cart: object  # cart.cart.Cart
    codes: list  # in the order the customer entered them
    customer: object  # customers.customer_repo.Customer
    now: datetime


@dataclass
class AppliedDiscount:
    code: str
    amount: int  # cents off


@dataclass
class RejectedCode:
    code: str
    reason: str


@dataclass
class PricedCart:
    subtotal: int
    discounts: list  # AppliedDiscount, in the order they were applied
    rejected: list  # RejectedCode
    total: int
