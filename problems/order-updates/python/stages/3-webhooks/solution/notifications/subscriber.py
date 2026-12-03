from dataclasses import dataclass
from datetime import timezone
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


def _quiet_hours(now):
    """No texts from 21:00 to 08:00 UTC."""
    hour = now.astimezone(timezone.utc).hour
    return hour >= 21 or hour < 8


def _can_text(ctx):
    """Whether this customer may get a text message now."""
    return not ctx.customer.sms_opt_out and not _quiet_hours(ctx.now)


def text_update(events, message):
    """Texts the customer, or emails them the same message when they can't be texted."""

    def notify(e, ctx):
        if _can_text(ctx):
            ctx.sms.send(ctx.customer.phone, message(e))
        else:
            ctx.mailer.send(ctx.customer.email, message(e))

    return Subscriber("sms", events, notify)


def webhook(hook):
    """A merchant's webhook. Merchants add and remove these at runtime, so they're built per event."""
    post = lambda e, ctx: ctx.http.post(hook.url, {"type": e.type, "orderId": e.order.id})
    return Subscriber(f"webhook:{hook.id}", hook.types, post)
