class LoyaltyLedger:
    """Loyalty points per customer."""

    def __init__(self):
        self._balances = {}

    def award(self, customer_id, points):
        self._balances[customer_id] = self.balance(customer_id) + points

    def balance(self, customer_id):
        return self._balances.get(customer_id, 0)
