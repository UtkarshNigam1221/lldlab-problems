from datetime import datetime, timezone

from orders.order_service import create_shop

WEDNESDAY_10AM = lambda: datetime(2026, 10, 7, 10, tzinfo=timezone.utc)


def shop():
    s = create_shop(now=WEDNESDAY_10AM)
    s.add_customer("ana", "ana@example.com", phone="+15550001")
    s.add_customer("ben", "ben@example.com", phone="+15550002")
    return s


def sent(messages):
    return [(m.to, m.text) for m in messages]


def texts(messages):
    return [m.text for m in messages]


@test("placing an order emails a confirmation")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    assertEqual((sent(s.emails()), s.texts()), ([("ana@example.com", "Order o1 confirmed")], []))


@test("shipping an order texts the customer")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    s.ship("o1")
    assertEqual((sent(s.texts()), texts(s.emails())), ([("+15550001", "Order o1 is on its way")], ["Order o1 confirmed"]))


@test("delivery is emailed")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    s.ship("o1")
    s.deliver("o1")
    assertEqual(texts(s.emails()), ["Order o1 confirmed", "Order o1 delivered"])


@test("cancelling is emailed")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    s.cancel("o1")
    assertEqual((texts(s.emails()), s.texts()), (["Order o1 confirmed", "Order o1 cancelled"], []))


@test("each customer gets updates about their own orders")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    s.place_order("o2", "ben", 900)
    s.ship("o2")
    assertEqual(
        (sent(s.emails()), sent(s.texts())),
        (
            [("ana@example.com", "Order o1 confirmed"), ("ben@example.com", "Order o2 confirmed")],
            [("+15550002", "Order o2 is on its way")],
        ),
    )


@test("analytics records every event, in order")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    s.ship("o1")
    s.place_order("o2", "ben", 900)
    s.cancel("o2")
    s.deliver("o1")
    assertEqual(
        [(e.type, e.order_id) for e in s.analytics()],
        [("placed", "o1"), ("shipped", "o1"), ("placed", "o2"), ("cancelled", "o2"), ("delivered", "o1")],
    )


@test("a change the order service refuses sends nothing")
def _():
    s = shop()
    s.place_order("o1", "ana", 2500)
    s.cancel("o1")
    error = ""
    try:
        s.ship("o1")
    except ValueError as e:
        error = str(e)
    assertEqual((error, s.texts(), len(s.analytics())), ("Order o1 is cancelled; it can't be shipped", [], 2))
