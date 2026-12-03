from dataclasses import dataclass, replace


@dataclass
class TextMessage:
    to: str
    text: str


class SmsGateway:
    """Sends text messages. This one keeps what it sent instead."""

    def __init__(self):
        self._outbox = []

    def send(self, to, text):
        if not to:
            raise ValueError("No phone number")
        self._outbox.append(TextMessage(to, text))

    def sent(self):
        return [replace(t) for t in self._outbox]
