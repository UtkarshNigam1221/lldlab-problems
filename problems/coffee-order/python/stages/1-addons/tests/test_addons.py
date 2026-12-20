from cafe.cafe import create_cafe


def error_of(fn):
    try:
        fn()
    except ValueError as e:
        return str(e)
    return ""


def receipt_of(r):
    return (r.description, r.price_cents)


@test("a plain drink is its base price and description")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte")), ("Latte", 400))


@test("an add-on adds its price and description")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte", ["extra-shot"])), ("Latte, Extra Shot", 480))


@test("add-ons stack in the order they are given")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte", ["oat-milk", "extra-shot"])), ("Latte, Oat Milk, Extra Shot", 540))
    assertEqual(receipt_of(cafe.order("latte", ["extra-shot", "oat-milk"])), ("Latte, Extra Shot, Oat Milk", 540))


@test("the same add-on twice stacks twice")
def _():
    cafe = create_cafe()
    assertEqual(
        receipt_of(cafe.order("latte", ["extra-shot", "extra-shot"])),
        ("Latte, Extra Shot, Extra Shot", 560),
    )


@test("different base drinks have their own prices")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("espresso")), ("Espresso", 250))
    assertEqual(receipt_of(cafe.order("cappuccino", ["vanilla-syrup"])), ("Cappuccino, Vanilla Syrup", 500))


@test("an unknown add-on is rejected")
def _():
    cafe = create_cafe()
    assertEqual(error_of(lambda: cafe.order("latte", ["caramel-drizzle"])), "unknown add-on: caramel-drizzle")
    assertEqual(receipt_of(cafe.order("latte")), ("Latte", 400))


@test("an unknown base drink is rejected")
def _():
    cafe = create_cafe()
    assertEqual(error_of(lambda: cafe.order("mocha")), "unknown drink: mocha")
