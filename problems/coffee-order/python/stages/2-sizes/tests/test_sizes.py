from cafe.cafe import create_cafe


def error_of(fn):
    try:
        fn()
    except ValueError as e:
        return str(e)
    return ""


def receipt_of(r):
    return (r.description, r.price_cents)


@test("size changes the base price but not the description")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte", size="large")), ("Latte", 450))
    assertEqual(receipt_of(cafe.order("espresso", size="small")), ("Espresso", 200))
    assertEqual(receipt_of(cafe.order("cappuccino")), ("Cappuccino", 450))


@test("a scaled add-on scales with size")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte", ["oat-milk"], size="small")), ("Latte, Oat Milk", 380))
    assertEqual(receipt_of(cafe.order("latte", ["oat-milk"])), ("Latte, Oat Milk", 460))
    assertEqual(receipt_of(cafe.order("latte", ["oat-milk"], size="large")), ("Latte, Oat Milk", 570))


@test("a flat add-on does not scale with size")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte", ["vanilla-syrup"], size="small")), ("Latte, Vanilla Syrup", 400))
    assertEqual(receipt_of(cafe.order("latte", ["vanilla-syrup"], size="large")), ("Latte, Vanilla Syrup", 500))


@test("seasonal add-ons stack like any other add-on")
def _():
    cafe = create_cafe()
    assertEqual(
        receipt_of(cafe.order("latte", ["pumpkin-spice", "cinnamon"])),
        ("Latte, Pumpkin Spice, Cinnamon", 500),
    )


@test("scaled and flat add-ons combine by size")
def _():
    cafe = create_cafe()
    add_ons = ["extra-shot", "vanilla-syrup", "pumpkin-spice", "cinnamon"]
    description = "Cappuccino, Extra Shot, Vanilla Syrup, Pumpkin Spice, Cinnamon"
    assertEqual(receipt_of(cafe.order("cappuccino", add_ons, size="large")), (description, 880))
    assertEqual(receipt_of(cafe.order("cappuccino", add_ons, size="small")), (description, 555))


@test("the same seasonal add-on twice stacks twice")
def _():
    cafe = create_cafe()
    assertEqual(receipt_of(cafe.order("latte", ["cinnamon", "cinnamon"])), ("Latte, Cinnamon, Cinnamon", 460))


@test("an unknown size is rejected")
def _():
    cafe = create_cafe()
    assertEqual(error_of(lambda: cafe.order("latte", size="huge")), "unknown size: huge")
