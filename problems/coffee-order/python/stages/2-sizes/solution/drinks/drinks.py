from drinks.base import create_base_drink
from drinks.models import Drink, DrinkRequest, Size


def _scaled_price(cents: int, size: Size) -> int:
    """The price of a scaled layer, adjusted for the size of the drink it wraps."""
    if size == "small":
        return cents // 2
    if size == "large":
        return cents * 2
    return cents


class AddOn:
    """One layer on a drink: adds its label and price, and forwards the size of the drink it wraps."""

    def __init__(self, inner: Drink, label: str, cents: int, scaled: bool):
        self._inner = inner
        self._label = label
        self._cents = cents
        self._scaled = scaled

    def description(self) -> str:
        return f"{self._inner.description()}, {self._label}"

    def price_cents(self) -> int:
        extra = _scaled_price(self._cents, self._inner.size()) if self._scaled else self._cents
        return self._inner.price_cents() + extra

    def size(self) -> Size:
        return self._inner.size()


class ExtraShot(AddOn):
    def __init__(self, inner):
        super().__init__(inner, "Extra Shot", 80, True)


class OatMilk(AddOn):
    def __init__(self, inner):
        super().__init__(inner, "Oat Milk", 60, True)


class VanillaSyrup(AddOn):
    def __init__(self, inner):
        super().__init__(inner, "Vanilla Syrup", 50, False)


class PumpkinSpice(AddOn):
    def __init__(self, inner):
        super().__init__(inner, "Pumpkin Spice", 70, True)


class Cinnamon(AddOn):
    def __init__(self, inner):
        super().__init__(inner, "Cinnamon", 30, False)


_ADD_ONS = {
    "extra-shot": ExtraShot,
    "oat-milk": OatMilk,
    "vanilla-syrup": VanillaSyrup,
    "pumpkin-spice": PumpkinSpice,
    "cinnamon": Cinnamon,
}


def build_drink(request: DrinkRequest) -> Drink:
    drink = create_base_drink(request.base, request.size or "regular")
    for name in request.add_ons:
        add = _ADD_ONS.get(name)
        if add is None:
            raise ValueError(f"unknown add-on: {name}")
        drink = add(drink)
    return drink
