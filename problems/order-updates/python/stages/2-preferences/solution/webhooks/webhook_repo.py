from dataclasses import dataclass


@dataclass
class Webhook:
    id: str
    url: str
    types: list  # the order events the merchant asked for


class WebhookRepo:
    """Webhooks merchants have registered, in the order they registered them."""

    def __init__(self):
        self._hooks = {}
        self._next = 1

    def add(self, url, types):
        hook_id = f"wh{self._next}"
        self._next += 1
        self._hooks[hook_id] = Webhook(hook_id, url, list(types))
        return hook_id

    def remove(self, hook_id):
        self._hooks.pop(hook_id, None)

    def all(self):
        return [Webhook(h.id, h.url, list(h.types)) for h in self._hooks.values()]
