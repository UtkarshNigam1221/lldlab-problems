from drinks.base import create_base_drink
from drinks.models import Drink, DrinkRequest


# The cafe calls this for every order. Design the drinks behind it.
def build_drink(request: DrinkRequest) -> Drink:
    return create_base_drink(request.base, request.size or "regular")
