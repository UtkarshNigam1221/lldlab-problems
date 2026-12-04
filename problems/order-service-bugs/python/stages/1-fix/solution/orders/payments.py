class FakePaymentGateway:
    """Stands in for the payment provider: records every call instead of moving money.

    charge() only starts a payment; the provider reports a failed payment later, as an event.
    """

    def __init__(self):
        self.charges = []
        self.refunds = []

    def charge(self, order_id, amount):
        self.charges.append((order_id, amount))

    def refund(self, order_id, amount):
        self.refunds.append((order_id, amount))
