from .subscribers import SUBSCRIBERS


def on_order_event(event, ctx):
    """Tells every subscriber that wants this event about it."""
    for s in SUBSCRIBERS:
        if event.type in s.events:
            s.notify(event, ctx)
    return []
