from dataclasses import dataclass
from typing import Callable

EVERY_EVENT = ["placed", "shipped", "delivered", "cancelled"]


@dataclass
class Subscriber:
    """One reaction to order events. The order service never sees these; on_order_event runs them."""

    channel: str  # names the reaction in failures
    events: list  # the event types it reacts to
    notify: Callable[[object, object], None]  # (event, ctx)


def email_update(events, message):
    return Subscriber("email", events, lambda e, ctx: ctx.mailer.send(ctx.customer.email, message(e)))


def text_update(events, message):
    return Subscriber("sms", events, lambda e, ctx: ctx.sms.send(ctx.customer.phone, message(e)))
