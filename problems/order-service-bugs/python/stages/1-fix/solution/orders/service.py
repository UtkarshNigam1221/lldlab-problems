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
        order = self.get(order_id)
        if order.status == "cancelled":
            raise ValueError("already cancelled")
        order.status = "cancelled"
        self.repo.save(order)
        self.payments.refund(order.id, order.amount)
        return order

    def revenue(self, customer):
        return sum(o.amount for o in self.repo.list_by_customer(customer) if o.status != "cancelled")
