from .models import Failure
from .subscriber import webhook
from .subscribers import SUBSCRIBERS


def on_order_event(event, ctx):
    """Tells every subscriber that wants this event about it. One that fails doesn't stop the rest."""
    failures = []
    for s in SUBSCRIBERS + [webhook(h) for h in ctx.webhooks.all()]:
        if event.type not in s.events:
            continue
        try:
            s.notify(event, ctx)
        except Exception as e:
            failures.append(Failure(event.order.id, event.type, s.channel, str(e)))
    return failures
