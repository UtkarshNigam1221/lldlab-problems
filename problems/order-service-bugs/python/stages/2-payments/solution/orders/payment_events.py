class PaymentEvents:
    """Consumes events from the payments team, e.g. {"type": "payment_failed", "order_id": 3}.

    Payments delivers every event at least once: the same event can arrive more than once.
    """

    def __init__(self, service):
        self.service = service

    def handle(self, event):
        if event["type"] == "payment_failed":
            self.service.payment_failed(event["order_id"])
