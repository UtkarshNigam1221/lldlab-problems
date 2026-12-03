from datetime import datetime, timezone
from types import SimpleNamespace

from cart.cart import CartRepo, Item
from customers.customer_repo import CustomerRepo
from orders.order_repo import OrderRepo, Receipt
from promotions import price_cart
from promotions.models import PricingContext


class CheckoutService:
    """Prices and records orders. Which promotions exist is entirely price_cart's business."""

    def __init__(self, carts, customers, orders, now):
        self._carts = carts
        self._customers = customers
        self._orders = orders
        self._now = now

    def checkout(self, cart_id, codes, customer_id):
        ctx = PricingContext(cart=self._carts.get(cart_id), codes=list(codes), customer=self._customers.get(customer_id), now=self._now())
        priced = price_cart(ctx)
        receipt = Receipt(cart_id, customer_id, priced.subtotal, priced.discounts, priced.rejected, priced.total)
        self._orders.save(receipt)
        return receipt


def create_checkout(now=None):
    """The shop as the rest of the system (and the tests) use it."""
    now = now or (lambda: datetime.now(timezone.utc))
    carts, customers, orders = CartRepo(), CustomerRepo(), OrderRepo()
    service = CheckoutService(carts, customers, orders, now)
    return SimpleNamespace(
        add_item=lambda cart_id, sku, name, price, qty: carts.get(cart_id).add(Item(sku, name, price, qty)),
        add_customer=customers.add,
        checkout=lambda cart_id, codes, customer_id="guest": service.checkout(cart_id, codes, customer_id),
        orders=orders.all,
    )
