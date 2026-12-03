from dataclasses import dataclass, replace


@dataclass
class TrackedEvent:
    type: str
    order_id: str


class AnalyticsTracker:
    """The analytics pipeline's client."""

    def __init__(self):
        self._events = []

    def track(self, event_type, order_id):
        self._events.append(TrackedEvent(event_type, order_id))

    def all(self):
        return [replace(e) for e in self._events]
