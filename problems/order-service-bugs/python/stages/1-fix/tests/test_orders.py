from orders.app import create_app


def with_orders(*amounts, customer="ana"):
    app = create_app()
    for amount in amounts:
        app.handle("POST", "/orders", {"customer": customer, "amount": amount})
    return app


@test("placing an order returns its id and charges the customer")
def _():
    app = create_app()
    assertEqual(app.handle("POST", "/orders", {"customer": "ana", "amount": 1200}), (201, {"id": 1}))
    assertEqual(app.payments.charges, [(1, 1200)])


@test("an invalid amount is a 400")
def _():
    assertEqual(create_app().handle("POST", "/orders", {"customer": "ana", "amount": 0}), (400, {"error": "amount must be positive"}))


@test("an existing order can be fetched")
def _():
    app = with_orders(900)
    assertEqual(app.handle("GET", "/orders/1"), (200, {"id": 1, "customer": "ana", "amount": 900, "status": "placed"}))


@test("an unknown order is a 404")
def _():
    assertEqual(create_app().handle("GET", "/orders/42"), (404, {"error": "not found"}))


@test("cancelling an unknown order is a 404")
def _():
    assertEqual(create_app().handle("POST", "/orders/42/cancel"), (404, {"error": "not found"}))


@test("a cancelled order is refunded and shows as cancelled")
def _():
    app = with_orders(500)
    assertEqual(app.handle("POST", "/orders/1/cancel"), (200, {"status": "cancelled"}))
    assertEqual(app.handle("GET", "/orders/1")[1]["status"], "cancelled")
    assertEqual(app.payments.refunds, [(1, 500)])


@test("an order can only be cancelled, and refunded, once")
def _():
    app = with_orders(500)
    app.handle("POST", "/orders/1/cancel")
    assertEqual(app.handle("POST", "/orders/1/cancel"), (400, {"error": "already cancelled"}))
    assertEqual(app.payments.refunds, [(1, 500)])


@test("revenue ignores cancelled orders")
def _():
    app = with_orders(500, 700)
    app.handle("POST", "/orders", {"customer": "ben", "amount": 300})
    app.handle("POST", "/orders/1/cancel")
    assertEqual(app.handle("GET", "/customers/ana/revenue"), (200, {"revenue": 700}))
