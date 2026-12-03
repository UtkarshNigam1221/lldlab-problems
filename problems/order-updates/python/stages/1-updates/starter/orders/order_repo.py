from dataclasses import dataclass, replace

STATUSES = ("placed", "shipped", "delivered", "cancelled")


@dataclass
class Order:
    id: str
    customer_id: str
    total: int  # cents
    status: str  # one of STATUSES


class OrderRepo:
    def __init__(self):
        self._orders = {}

    def has(self, order_id):
        return order_id in self._orders

    def get(self, order_id):
        if order_id not in self._orders:
            raise ValueError(f"No order {order_id}")
        return replace(self._orders[order_id])

    def save(self, order):
        self._orders[order.id] = replace(order)
