from types import SimpleNamespace

from orders.payment_events import PaymentEvents
from orders.payments import FakePaymentGateway
from orders.repository import InMemoryOrderRepository
from orders.router import Router
from orders.service import OrderService


def create_app():
    """The order service as the rest of the system (and the tests) use it.

    handle(method, path, body)  HTTP requests from the mobile app
    on_payment_event(event)     events from the payments team
    payments                    the payment provider (charges and refunds it was asked for)
    """
    payments = FakePaymentGateway()
    service = OrderService(InMemoryOrderRepository(), payments)
    return SimpleNamespace(
        handle=Router(service).handle,
        on_payment_event=PaymentEvents(service).handle,
        payments=payments,
    )
