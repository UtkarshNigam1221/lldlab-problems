from datetime import datetime, timezone

from checkout.checkout_service import create_checkout

WEDNESDAY = lambda: datetime(2026, 10, 7, 10, tzinfo=timezone.utc)


def shop_with(*items):
    shop = create_checkout(now=WEDNESDAY)
    for sku, price, qty in items:
        shop.add_item("c1", sku, sku.title(), price, qty)
    return shop


def pairs(r):
    return [(d.code, d.amount) for d in r.discounts]


def reasons(r):
    return [(d.code, d.reason) for d in r.rejected]


CART = (("coffee", 300, 2), ("mug", 2000, 1))


@test("two codes stack: fixed before percent")
def _():
    r = shop_with(*CART).checkout("c1", ["SAVE10", "FLAT500"])
    assertEqual((pairs(r), r.total), ([("FLAT500", 500), ("SAVE10", 210)], 1890))


@test("item discounts come first")
def _():
    r = shop_with(*CART).checkout("c1", ["SAVE10", "BOGO-COFFEE"])
    assertEqual((pairs(r), r.total), ([("BOGO-COFFEE", 300), ("SAVE10", 230)], 2070))


@test("a third code is rejected")
def _():
    r = shop_with(*CART).checkout("c1", ["SAVE10", "FLAT500", "BOGO-COFFEE"])
    assertEqual((reasons(r), r.total), ([("BOGO-COFFEE", "At most two codes per order")], 1890))


@test("the same code twice counts once")
def _():
    r = shop_with(("book", 1000, 1)).checkout("c1", ["SAVE10", "SAVE10"])
    assertEqual((pairs(r), reasons(r), r.total), ([("SAVE10", 100)], [], 900))


@test("discounts are capped at half the subtotal")
def _():
    r = shop_with(("coffee", 300, 4), ("mug", 900, 1)).checkout("c1", ["FLAT500", "BOGO-COFFEE"])
    assertEqual((pairs(r), r.total), ([("BOGO-COFFEE", 600), ("FLAT500", 450)], 1050))


@test("a code the cap reduces to nothing is rejected")
def _():
    r = shop_with(("coffee", 300, 2)).checkout("c1", ["BOGO-COFFEE", "SAVE10"])
    assertEqual((pairs(r), reasons(r), r.total), ([("BOGO-COFFEE", 300)], [("SAVE10", "Discounts are capped at 50% of the subtotal")], 300))


@test("the order codes are entered in does not matter")
def _():
    a = shop_with(*CART).checkout("c1", ["BOGO-COFFEE", "SAVE10"])
    b = shop_with(*CART).checkout("c1", ["SAVE10", "BOGO-COFFEE"])
    assertEqual((pairs(a), a.total), (pairs(b), b.total))


@test("a third code that cannot be used gets its own reason")
def _():
    r = shop_with(("mug", 2000, 1)).checkout("c1", ["SAVE10", "FLAT500", "BOGO-COFFEE"])
    assertEqual((reasons(r), r.total), ([("BOGO-COFFEE", "BOGO-COFFEE needs two coffees in the cart")], 1350))


@test("a code worth nothing before the cap still applies, as 0")
def _():
    r = shop_with(("book", 9, 1)).checkout("c1", ["SAVE10"])
    assertEqual((pairs(r), reasons(r), r.total), ([("SAVE10", 0)], [], 9))
