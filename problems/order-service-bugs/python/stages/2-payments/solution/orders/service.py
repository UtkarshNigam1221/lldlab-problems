class OrderService:
    """The order rules: placing, cancelling (with refunds) and revenue. Every caller goes through here."""

    def __init__(self, repo, payments):
        self.repo = repo
        self.payments = payments

    def place(self, customer, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        order = self.repo.add(customer, amount)
        self.payments.charge(order.id, order.amount)
        return order

    def get(self, order_id):
        order = self.repo.get(order_id)
        if order is None:
            raise KeyError(order_id)
        return order

    def cancel(self, order_id):
        """The customer cancels: they paid, so they get their money back."""
        order = self.get(order_id)
        if order.status == "cancelled":
            raise ValueError("already cancelled")
        self._mark_cancelled(order)
        self.payments.refund(order.id, order.amount)
        return order

    def payment_failed(self, order_id):
        """The payment never went through: cancel without a refund. Safe to call again for the same order."""
        order = self.get(order_id)
        if order.status != "cancelled":
            self._mark_cancelled(order)
        return order

    def _mark_cancelled(self, order):
        order.status = "cancelled"
        self.repo.save(order)

    def revenue(self, customer):
        return sum(o.amount for o in self.repo.list_by_customer(customer) if o.status != "cancelled")
