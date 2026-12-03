from datetime import datetime, timezone

from orders.order_service import create_shop

WEDNESDAY_10AM = lambda: datetime(2026, 10, 7, 10, tzinfo=timezone.utc)


def shop():
    s = create_shop(now=WEDNESDAY_10AM)
    s.add_customer("ana", "ana@example.com", phone="+15550001")
    s.add_customer("ola", "ola@example.com", phone="+15550003", sms_opt_out=True)
    s.add_customer("cy", "cy@example.com")
    return s


def texts(messages):
    return [m.text for m in messages]


def failures(s):
    return [(f.order_id, f.type, f.channel, f.error) for f in s.failures()]


@test("customers who opted out of texts get the shipping update by email")
def _():
    s = shop()
    s.place_order("o1", "ola", 2500)
    s.ship("o1")
    e = s.emails()[1]
    assertEqual((s.texts(), (e.to, e.text)), ([], ("ola@example.com", "Order o1 is on its way")))


@test("delivery earns a point per full 100")
def _():
    s = shop()
    s.place_order("o1", "ana", 2599)
    s.ship("o1")
    before = s.points("ana")
    s.deliver("o1")
    assertEqual((before, s.points("ana")), (0, 25))


@test("points add up across orders; cancelled orders earn none")
def _():
    s = shop()
    s.place_order("o1", "ana", 1000)
    s.place_order("o2", "ana", 5000)
    s.place_order("o3", "ana", 300)
    s.cancel("o2")
    for order_id in ("o1", "o3"):
        s.ship(order_id)
        s.deliver(order_id)
    assertEqual(s.points("ana"), 13)


@test("a failed text does not stop the other updates")
def _():
    s = shop()
    s.place_order("o1", "cy", 2500)
    shipped = s.ship("o1")
    s.deliver("o1")
    assertEqual(
        (shipped.status, failures(s), [e.type for e in s.analytics()], texts(s.emails()), s.points("cy")),
        (
            "shipped",
            [("o1", "shipped", "sms", "No phone number")],
            ["placed", "shipped", "delivered"],
            ["Order o1 confirmed", "Order o1 delivered"],
            25,
        ),
    )


@test("every failure is kept")
def _():
    s = shop()
    s.add_customer("dee", "dee@example.com")
    s.place_order("o1", "cy", 100)
    s.place_order("o2", "dee", 100)
    s.ship("o2")
    s.ship("o1")
    assertEqual(failures(s), [("o2", "shipped", "sms", "No phone number"), ("o1", "shipped", "sms", "No phone number")])


@test("opted-out customers without a phone number get email and no failure")
def _():
    s = shop()
    s.add_customer("eve", "eve@example.com", sms_opt_out=True)
    s.place_order("o1", "eve", 100)
    s.ship("o1")
    assertEqual((texts(s.emails()), failures(s)), (["Order o1 confirmed", "Order o1 is on its way"], []))
