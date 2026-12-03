from copy import deepcopy
from dataclasses import dataclass


@dataclass
class Receipt:
    cart_id: str
    customer_id: str
    subtotal: int
    discounts: list
    rejected: list
    total: int


class OrderRepo:
    def __init__(self):
        self._receipts = []

    def save(self, receipt):
        self._receipts.append(deepcopy(receipt))

    def all(self):
        return deepcopy(self._receipts)
