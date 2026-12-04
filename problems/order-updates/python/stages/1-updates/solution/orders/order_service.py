from dataclasses import replace
from datetime import datetime, timezone
from types import SimpleNamespace

from analytics.tracker import AnalyticsTracker
from customers.customer_repo import CustomerRepo
from loyalty.ledger import LoyaltyLedger
from messaging.http_client import HttpClient
from messaging.mailer import Mailer
from messaging.sms_gateway import SmsGateway
from notifications import on_order_event
from notifications.models import EventContext, OrderEvent
from orders.order_repo import Order, OrderRepo
from webhooks.webhook_repo import WebhookRepo

# The status an order must be in to make each change.
FROM = {"shipped": "placed", "delivered": "shipped", "cancelled": "placed"}


class OrderService:
    """Runs the order lifecycle. What happens when an order changes is entirely on_order_event's business."""

    def __init__(self, orders, customers, services, now):
        self._orders = orders
        self._customers = customers
        self._services = services
        self._now = now
        self._failed = []

    def place(self, order_id, customer_id, total):
        if self._orders.has(order_id):
            raise ValueError(f"Order {order_id} already exists")
        self._customers.get(customer_id)  # raises for unknown customers
        return self._change(Order(order_id, customer_id, total, "placed"))

    def move(self, order_id, to):
        order = self._orders.get(order_id)
        if order.status != FROM[to]:
            raise ValueError(f"Order {order_id} is {order.status}; it can't be {to}")
        return self._change(replace(order, status=to))

    def failures(self):
        return [replace(f) for f in self._failed]

    def _change(self, order):
        """Saves the change, then reports it. The change stands whatever happens after."""
        self._orders.save(order)
        ctx = EventContext(customer=self._customers.get(order.customer_id), now=self._now(), **vars(self._services))
        self._failed.extend(on_order_event(OrderEvent(order.status, replace(order)), ctx))
        return replace(order)


def create_shop(now=None):
    """The shop as the rest of the system (and the tests) use it."""
    now = now or (lambda: datetime.now(timezone.utc))
    orders, customers = OrderRepo(), CustomerRepo()
    services = SimpleNamespace(
        mailer=Mailer(),
        sms=SmsGateway(),
        http=HttpClient(),
        analytics=AnalyticsTracker(),
        loyalty=LoyaltyLedger(),
        webhooks=WebhookRepo(),
    )
    service = OrderService(orders, customers, services, now)
    return SimpleNamespace(
        add_customer=customers.add,
        add_webhook=services.webhooks.add,
        remove_webhook=services.webhooks.remove,
        place_order=service.place,
        ship=lambda order_id: service.move(order_id, "shipped"),
        deliver=lambda order_id: service.move(order_id, "delivered"),
        cancel=lambda order_id: service.move(order_id, "cancelled"),
        emails=services.mailer.sent,
        texts=services.sms.sent,
        posts=services.http.sent,
        analytics=services.analytics.all,
        points=services.loyalty.balance,
        failures=service.failures,
    )
