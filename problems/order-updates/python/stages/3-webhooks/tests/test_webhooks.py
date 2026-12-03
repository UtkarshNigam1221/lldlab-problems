from datetime import datetime, timezone

from orders.order_service import create_shop

WEDNESDAY_10AM = datetime(2026, 10, 7, 10, tzinfo=timezone.utc)


def shop_at(when):
    s = create_shop(now=lambda: when)
    s.add_customer("ana", "ana@example.com", phone="+15550001")
    return s


def texts(messages):
    return [m.text for m in messages]


def failures(s):
    return [(f.order_id, f.type, f.channel, f.error) for f in s.failures()]


def posted(s):
    return [(p.url, p.body["type"], p.body["orderId"]) for p in s.posts()]


@test("a webhook gets the events it asked for")
def _():
    s = shop_at(WEDNESDAY_10AM)
    s.add_webhook("https://seller.example/hooks", ["shipped", "delivered"])
    s.place_order("o1", "ana", 2500)
    s.ship("o1")
    s.deliver("o1")
    assertEqual(
        [(p.url, p.body) for p in s.posts()],
        [
            ("https://seller.example/hooks", {"type": "shipped", "orderId": "o1"}),
            ("https://seller.example/hooks", {"type": "delivered", "orderId": "o1"}),
        ],
    )


@test("webhooks are called in the order they were added")
def _():
    s = shop_at(WEDNESDAY_10AM)
    s.add_webhook("https://b.example", ["placed"])
    s.add_webhook("https://a.example", ["placed", "cancelled"])
    s.place_order("o1", "ana", 2500)
    s.cancel("o1")
    assertEqual(
        posted(s),
        [("https://b.example", "placed", "o1"), ("https://a.example", "placed", "o1"), ("https://a.example", "cancelled", "o1")],
    )


@test("a removed webhook gets nothing more")
def _():
    s = shop_at(WEDNESDAY_10AM)
    hook_id = s.add_webhook("https://seller.example/hooks", ["placed"])
    s.place_order("o1", "ana", 2500)
    s.remove_webhook(hook_id)
    s.place_order("o2", "ana", 2500)
    assertEqual(posted(s), [("https://seller.example/hooks", "placed", "o1")])


@test("a failing webhook does not stop the others")
def _():
    s = shop_at(WEDNESDAY_10AM)
    s.add_webhook("http://insecure.example", ["placed"])
    s.add_webhook("https://seller.example/hooks", ["placed"])
    s.place_order("o1", "ana", 2500)
    assertEqual(
        (posted(s), failures(s), texts(s.emails()), len(s.analytics())),
        (
            [("https://seller.example/hooks", "placed", "o1")],
            [("o1", "placed", "webhook:wh1", "Only https URLs are allowed")],
            ["Order o1 confirmed"],
            1,
        ),
    )


@test("at night the shipping update goes by email")
def _():
    s = shop_at(datetime(2026, 10, 7, 22, 30, tzinfo=timezone.utc))
    s.place_order("o1", "ana", 2500)
    s.ship("o1")
    assertEqual((s.texts(), texts(s.emails())), ([], ["Order o1 confirmed", "Order o1 is on its way"]))


@test("quiet hours run from 21:00 to 08:00 UTC")
def _():
    def texts_at(hour, minute, second):
        s = shop_at(datetime(2026, 10, 7, hour, minute, second, tzinfo=timezone.utc))
        s.place_order("o1", "ana", 2500)
        s.ship("o1")
        return len(s.texts())

    assertEqual([texts_at(7, 59, 59), texts_at(8, 0, 0), texts_at(20, 59, 59), texts_at(21, 0, 0)], [0, 1, 1, 0])
