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


@test("no code: the total is the subtotal")
def _():
    r = shop_with(("coffee", 300, 2), ("mug", 1500, 1)).checkout("c1", [])
    assertEqual((r.subtotal, r.total, pairs(r), reasons(r)), (2100, 2100, [], []))


@test("SAVE10 takes 10% off, rounded down")
def _():
    r = shop_with(("book", 999, 1)).checkout("c1", ["SAVE10"])
    assertEqual((pairs(r), r.total), ([("SAVE10", 99)], 900))


@test("FLAT500 takes 500 off orders of at least 2000")
def _():
    r = shop_with(("coffee", 300, 2), ("mug", 1500, 1)).checkout("c1", ["FLAT500"])
    assertEqual((pairs(r), r.total), ([("FLAT500", 500)], 1600))


@test("FLAT500 is rejected below 2000")
def _():
    r = shop_with(("mug", 1500, 1)).checkout("c1", ["FLAT500"])
    assertEqual((pairs(r), reasons(r), r.total), ([], [("FLAT500", "FLAT500 needs an order of at least 2000")], 1500))


@test("BOGO-COFFEE makes every second coffee free")
def _():
    r = shop_with(("coffee", 300, 3)).checkout("c1", ["BOGO-COFFEE"])
    assertEqual((pairs(r), r.total), ([("BOGO-COFFEE", 300)], 600))


@test("BOGO-COFFEE needs two coffees")
def _():
    r = shop_with(("mug", 1500, 1), ("coffee", 300, 1)).checkout("c1", ["BOGO-COFFEE"])
    assertEqual((reasons(r), r.total), ([("BOGO-COFFEE", "BOGO-COFFEE needs two coffees in the cart")], 1800))


@test("unknown codes are rejected")
def _():
    r = shop_with(("book", 1000, 1)).checkout("c1", ["NOPE"])
    assertEqual((reasons(r), r.total), ([("NOPE", "Unknown code")], 1000))


@test("the receipt is saved as an order")
def _():
    shop = shop_with(("book", 1000, 1))
    r = shop.checkout("c1", ["SAVE10"])
    assertEqual(shop.orders(), [r])


@test("changing a returned receipt does not change the order history")
def _():
    shop = shop_with(("book", 1000, 1))
    r = shop.checkout("c1", ["SAVE10"])
    r.discounts.clear()
    shop.orders()[0].discounts.clear()
    assertEqual(pairs(shop.orders()[0]), [("SAVE10", 100)])
