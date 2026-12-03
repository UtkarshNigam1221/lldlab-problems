from dataclasses import dataclass, replace


@dataclass
class Email:
    to: str
    text: str


class Mailer:
    """Sends email. This one keeps what it sent instead."""

    def __init__(self):
        self._outbox = []

    def send(self, to, text):
        self._outbox.append(Email(to, text))

    def sent(self):
        return [replace(e) for e in self._outbox]
