from dataclasses import dataclass
from typing import Literal, Protocol

Size = Literal["small", "regular", "large"]


class Drink(Protocol):
    """A drink: a plain base, or a base with layers on it."""

    def description(self) -> str:
        """What the receipt prints."""

    def price_cents(self) -> int:
        """The price in cents."""

    def size(self) -> Size:
        """The size the drink was ordered in."""


@dataclass(frozen=True)
class DrinkRequest:
    """What the cafe passes to the drinks module for every order."""

    base: str
    size: Size = "regular"
    # Add-on names in the order the customer asked for them.
    add_ons: tuple = ()
