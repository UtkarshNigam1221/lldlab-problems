from dataclasses import dataclass
from typing import Optional

from drinks.drinks import build_drink
from drinks.models import DrinkRequest, Size


@dataclass(frozen=True)
class Receipt:
    description: str
    price_cents: int


class Cafe:
    """The cafe counter as the till (and the tests) use it. How a drink is built is entirely the drinks module's business."""

    def order(self, base: str, add_ons: Optional[list[str]] = None, size: Size = "regular") -> Receipt:
        """Orders a drink by base name, with any add-ons in the order given. Size defaults to regular."""
        drink = build_drink(DrinkRequest(base=base, size=size or "regular", add_ons=tuple(add_ons or ())))
        return Receipt(drink.description(), drink.price_cents())


def create_cafe() -> Cafe:
    return Cafe()
