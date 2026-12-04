from dataclasses import replace

from orders.models import Order


class InMemoryOrderRepository:
    """Storage only: stores and finds orders. No business rules live here.

    Like a database, it hands out copies: changing an order changes nothing until it is saved.
    """

    def __init__(self):
        self._orders = {}
        self._next_id = 1

    def add(self, customer, amount):
        order = Order(id=self._next_id, customer=customer, amount=amount)
        self._orders[order.id] = order
        self._next_id += 1
        return replace(order)

    def get(self, order_id):
        """The order, or None if there is no such order."""
        order = self._orders.get(order_id)
        return None if order is None else replace(order)

    def save(self, order):
        self._orders[order.id] = replace(order)

    def list_by_customer(self, customer):
        return [replace(o) for o in self._orders.values() if o.customer == customer]
