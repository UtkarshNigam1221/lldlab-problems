package main

import "app/orders"

func lldlabTests() {
	// res turns Handle's (status, body) into one value to compare.
	res := func(code int, body any) []any { return []any{code, body} }
	failed := func(orderID int) map[string]any { return map[string]any{"type": "payment_failed", "order_id": orderID} }
	withOrders := func(amounts ...int) *orders.App {
		app := orders.NewApp()
		for _, amount := range amounts {
			app.Handle("POST", "/orders", map[string]any{"customer": "ana", "amount": amount})
		}
		return app
	}
	statusOf := func(app *orders.App, path string) string {
		_, body := app.Handle("GET", path, nil)
		order, _ := body.(orders.Order)
		return order.Status
	}

	test("a failed payment cancels the order", func() {
		app := withOrders(800)
		app.OnPaymentEvent(failed(1))
		assertEqual(res(app.Handle("GET", "/orders/1", nil)), []any{200, orders.Order{ID: 1, Customer: "ana", Amount: 800, Status: "cancelled"}})
	})
	test("a failed payment is not refunded", func() {
		app := withOrders(800)
		app.OnPaymentEvent(failed(1))
		assertEqual(app.Payments.Refunds, [][2]int{})
	})
	test("the same event delivered twice is handled once", func() {
		app := withOrders(800)
		app.OnPaymentEvent(failed(1))
		app.OnPaymentEvent(failed(1))
		assertEqual([]any{statusOf(app, "/orders/1"), app.Payments.Refunds}, []any{"cancelled", [][2]int{}})
	})
	test("a failed payment for an order the customer cancelled changes nothing", func() {
		app := withOrders(800)
		app.Handle("POST", "/orders/1/cancel", nil)
		app.OnPaymentEvent(failed(1))
		assertEqual(app.Payments.Refunds, [][2]int{{1, 800}})
	})
	test("after a failed payment the customer can't cancel, or be refunded", func() {
		app := withOrders(800)
		app.OnPaymentEvent(failed(1))
		assertEqual(res(app.Handle("POST", "/orders/1/cancel", nil)), []any{400, map[string]any{"error": "already cancelled"}})
		assertEqual(app.Payments.Refunds, [][2]int{})
	})
	test("revenue ignores orders whose payment failed", func() {
		app := withOrders(800, 200)
		app.OnPaymentEvent(failed(1))
		assertEqual(res(app.Handle("GET", "/customers/ana/revenue", nil)), []any{200, map[string]any{"revenue": 200}})
	})
	test("other payment events change nothing", func() {
		app := withOrders(800)
		app.OnPaymentEvent(map[string]any{"type": "payment_succeeded", "order_id": 1})
		assertEqual([]any{statusOf(app, "/orders/1"), app.Payments.Refunds}, []any{"placed", [][2]int{}})
	})
}
