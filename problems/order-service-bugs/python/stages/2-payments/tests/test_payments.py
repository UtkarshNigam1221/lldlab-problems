from orders.app import create_app


def failed(order_id):
    return {"type": "payment_failed", "order_id": order_id}


def with_orders(*amounts, customer="ana"):
    app = create_app()
    for amount in amounts:
        app.handle("POST", "/orders", {"customer": customer, "amount": amount})
    return app


@test("a failed payment cancels the order")
def _():
    app = with_orders(800)
    app.on_payment_event(failed(1))
    assertEqual(app.handle("GET", "/orders/1"), (200, {"id": 1, "customer": "ana", "amount": 800, "status": "cancelled"}))


@test("a failed payment is not refunded")
def _():
    app = with_orders(800)
    app.on_payment_event(failed(1))
    assertEqual(app.payments.refunds, [])


@test("the same event delivered twice is handled once")
def _():
    app = with_orders(800)
    app.on_payment_event(failed(1))
    app.on_payment_event(failed(1))
    assertEqual((app.handle("GET", "/orders/1")[1]["status"], app.payments.refunds), ("cancelled", []))


@test("a failed payment for an order the customer cancelled changes nothing")
def _():
    app = with_orders(800)
    app.handle("POST", "/orders/1/cancel")
    app.on_payment_event(failed(1))
    assertEqual(app.payments.refunds, [(1, 800)])


@test("after a failed payment the customer can't cancel, or be refunded")
def _():
    app = with_orders(800)
    app.on_payment_event(failed(1))
    assertEqual(app.handle("POST", "/orders/1/cancel"), (400, {"error": "already cancelled"}))
    assertEqual(app.payments.refunds, [])


@test("revenue ignores orders whose payment failed")
def _():
    app = with_orders(800, 200)
    app.on_payment_event(failed(1))
    assertEqual(app.handle("GET", "/customers/ana/revenue"), (200, {"revenue": 200}))


@test("other payment events change nothing")
def _():
    app = with_orders(800)
    app.on_payment_event({"type": "payment_succeeded", "order_id": 1})
    assertEqual((app.handle("GET", "/orders/1")[1]["status"], app.payments.refunds), ("placed", []))
