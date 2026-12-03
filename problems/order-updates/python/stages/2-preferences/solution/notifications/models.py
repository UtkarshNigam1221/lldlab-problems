from dataclasses import dataclass
from datetime import datetime


@dataclass
class OrderEvent:
    """Something that happened to an order. The type is the order's new status."""

    type: str
    order: object  # orders.order_repo.Order, after the change


@dataclass
class EventContext:
    """What the order service passes with every event."""

    customer: object  # customers.customer_repo.Customer: the order's customer
    now: datetime
    mailer: object  # messaging.mailer.Mailer
    sms: object  # messaging.sms_gateway.SmsGateway
    http: object  # messaging.http_client.HttpClient
    analytics: object  # analytics.tracker.AnalyticsTracker
    loyalty: object  # loyalty.ledger.LoyaltyLedger
    webhooks: object  # webhooks.webhook_repo.WebhookRepo


@dataclass
class Failure:
    """Something that should have happened after an event but didn't. The order change itself stands."""

    order_id: str
    type: str
    channel: str
    error: str
