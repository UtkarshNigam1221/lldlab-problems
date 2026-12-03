from dataclasses import dataclass


@dataclass
class Customer:
    id: str
    tier: str  # "standard" or "gold"


class CustomerRepo:
    def __init__(self):
        self._customers = {}

    def add(self, customer_id, tier):
        self._customers[customer_id] = Customer(customer_id, tier)

    def get(self, customer_id):
        """Unknown customers (guests) are standard."""
        return self._customers.get(customer_id, Customer(customer_id, "standard"))
