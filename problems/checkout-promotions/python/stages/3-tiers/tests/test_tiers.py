from datetime import datetime, timedelta, timezone

from checkout.checkout_service import create_checkout

WEDNESDAY = datetime(2026, 10, 7, 10, tzinfo=timezone.utc)
SATURDAY = datetime(2026, 10, 10, 10, tzinfo=timezone.utc)


def shop_at(when, *items):
    shop = create_checkout(now=lambda: when)
    for sku, price, qty in items:
        shop.add_item("c1", sku, sku.title(), price, qty)
    shop.add_customer("ana", "gold")
    return shop


def pairs(r):
    return [(d.code, d.amount) for d in r.discounts]


def reasons(r):
    return [(d.code, d.reason) for d in r.rejected]


@test("WEEKEND20 takes 20% off on a Saturday")
def _():
    r = shop_at(SATURDAY, ("book", 1000, 1)).checkout("c1", ["WEEKEND20"])
    assertEqual((pairs(r), r.total), ([("WEEKEND20", 200)], 800))


@test("WEEKEND20 is rejected on weekdays")
def _():
    r = shop_at(WEDNESDAY, ("book", 1000, 1)).checkout("c1", ["WEEKEND20"])
    assertEqual((reasons(r), r.total), ([("WEEKEND20", "WEEKEND20 is only valid on weekends")], 1000))


@test("FLAT500 expires at the end of 2026")
def _():
    r = shop_at(datetime(2027, 1, 1, tzinfo=timezone.utc), ("coffee", 300, 2), ("mug", 1500, 1)).checkout("c1", ["FLAT500"])
    assertEqual((reasons(r), r.total), ([("FLAT500", "FLAT500 expired")], 2100))


@test("gold customers get 5% after their codes")
def _():
    r = shop_at(WEDNESDAY, ("book", 1000, 1)).checkout("c1", ["SAVE10"], "ana")
    assertEqual((pairs(r), r.total), ([("SAVE10", 100), ("GOLD", 45)], 855))


@test("gold 5% applies without codes")
def _():
    r = shop_at(WEDNESDAY, ("book", 1000, 1)).checkout("c1", [], "ana")
    assertEqual((pairs(r), reasons(r), r.total), ([("GOLD", 50)], [], 950))


@test("gold counts towards the cap")
def _():
    r = shop_at(WEDNESDAY, ("coffee", 300, 4), ("mug", 900, 1)).checkout("c1", ["BOGO-COFFEE", "FLAT500"], "ana")
    assertEqual((pairs(r), reasons(r), r.total), ([("BOGO-COFFEE", 600), ("FLAT500", 450)], [("GOLD", "Discounts are capped at 50% of the subtotal")], 1050))


@test("percent codes apply in the order they were entered")
def _():
    a = shop_at(SATURDAY, ("book", 1000, 1)).checkout("c1", ["SAVE10", "WEEKEND20"])
    b = shop_at(SATURDAY, ("book", 1000, 1)).checkout("c1", ["WEEKEND20", "SAVE10"])
    assertEqual((pairs(a), a.total, pairs(b), b.total), ([("SAVE10", 100), ("WEEKEND20", 180)], 720, [("WEEKEND20", 200), ("SAVE10", 80)], 720))


@test("a third code that cannot be used gets its own reason")
def _():
    r = shop_at(WEDNESDAY, ("coffee", 300, 2), ("mug", 1500, 1)).checkout("c1", ["SAVE10", "FLAT500", "WEEKEND20"])
    assertEqual(reasons(r), [("WEEKEND20", "WEEKEND20 is only valid on weekends")])


@test("GOLD worth nothing is left off the receipt")
def _():
    r = shop_at(WEDNESDAY, ("book", 15, 1)).checkout("c1", [], "ana")
    assertEqual((pairs(r), reasons(r), r.total), ([], [], 15))


@test("weekends are UTC days, whatever time zone now is in")
def _():
    friday_utc = datetime(2026, 10, 10, 2, tzinfo=timezone(timedelta(hours=5)))  # Saturday locally
    r = shop_at(friday_utc, ("book", 1000, 1)).checkout("c1", ["WEEKEND20"])
    assertEqual(reasons(r), [("WEEKEND20", "WEEKEND20 is only valid on weekends")])
    saturday_utc = datetime(2026, 10, 9, 19, 30, tzinfo=timezone(timedelta(hours=-5)))  # Friday locally
    assertEqual(shop_at(saturday_utc, ("book", 1000, 1)).checkout("c1", ["WEEKEND20"]).total, 800)
