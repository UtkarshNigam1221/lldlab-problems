from dataclasses import dataclass, replace


@dataclass
class Item:
    sku: str
    name: str
    price: int  # unit price in cents
    qty: int


class Cart:
    """A shopping cart. Adding a sku twice adds to its quantity."""

    def __init__(self):
        self._lines = {}

    def add(self, item):
        line = self._lines.get(item.sku)
        if line:
            line.qty += item.qty
        else:
            self._lines[item.sku] = replace(item)

    def items(self):
        return [replace(i) for i in self._lines.values()]

    def subtotal(self):
        return sum(i.price * i.qty for i in self._lines.values())


class CartRepo:
    def __init__(self):
        self._carts = {}

    def get(self, cart_id):
        return self._carts.setdefault(cart_id, Cart())
