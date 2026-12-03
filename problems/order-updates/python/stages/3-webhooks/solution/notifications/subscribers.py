from .subscriber import EVERY_EVENT, Subscriber, email_update, text_update

# Everything that reacts to order events. A new reaction is a new entry.
SUBSCRIBERS = [
    email_update(["placed"], lambda e: f"Order {e.order.id} confirmed"),
    text_update(["shipped"], lambda e: f"Order {e.order.id} is on its way"),
    email_update(["delivered"], lambda e: f"Order {e.order.id} delivered"),
    email_update(["cancelled"], lambda e: f"Order {e.order.id} cancelled"),
    Subscriber("analytics", EVERY_EVENT, lambda e, ctx: ctx.analytics.track(e.type, e.order.id)),
    Subscriber("loyalty", ["delivered"], lambda e, ctx: ctx.loyalty.award(e.order.customer_id, e.order.total // 100)),
]
