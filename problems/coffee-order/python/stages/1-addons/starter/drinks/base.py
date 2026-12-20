from drinks.models import Drink, Size

_BASES = {
    "espresso": ("Espresso", {"small": 200, "regular": 250, "large": 300}),
    "latte": ("Latte", {"small": 350, "regular": 400, "large": 450}),
    "cappuccino": ("Cappuccino", {"small": 400, "regular": 450, "large": 500}),
}


class BaseDrink:
    """A plain drink with nothing layered on it."""

    def __init__(self, label: str, cents: int, drink_size: Size):
        self._label = label
        self._cents = cents
        self._size = drink_size

    def description(self) -> str:
        return self._label

    def price_cents(self) -> int:
        return self._cents

    def size(self) -> Size:
        return self._size


def create_base_drink(base: str, size: Size = "regular") -> Drink:
    found = _BASES.get(base)
    if found is None:
        raise ValueError(f"unknown drink: {base}")
    label, prices = found
    cents = prices.get(size)
    if cents is None:
        raise ValueError(f"unknown size: {size}")
    return BaseDrink(label, cents, size)
