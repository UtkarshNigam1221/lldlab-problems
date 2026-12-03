from orders.models import Order


class InMemoryOrderRepository:
    """Storage only: stores and finds orders. No business rules live here."""

    def __init__(self):
        self._orders = {}
        self._next_id = 1

    def add(self, customer, amount):
        order = Order(id=self._next_id, customer=customer, amount=amount)
        self._orders[order.id] = order
        self._next_id += 1
        return order

    def get(self, order_id):
        """The order, or None if there is no such order."""
        return self._orders.get(order_id)

    def save(self, order):
        self._orders[order.id] = order

    def list_by_customer(self, customer):
        return [o for o in self._orders.values() if o.customer == customer]
