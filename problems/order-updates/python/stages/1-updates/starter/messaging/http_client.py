from dataclasses import dataclass


@dataclass
class Post:
    url: str
    body: dict


class HttpClient:
    """Makes outgoing HTTP calls. This one keeps what it posted instead."""

    def __init__(self):
        self._log = []

    def post(self, url, body):
        if not url.startswith("https://"):
            raise ValueError("Only https URLs are allowed")
        self._log.append(Post(url, dict(body)))

    def sent(self):
        return [Post(p.url, dict(p.body)) for p in self._log]
