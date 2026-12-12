package main

import "app/orders"

func lldlabTests() {
	// res turns Handle's (status, body) into one value to compare.
	res := func(code int, body any) []any { return []any{code, body} }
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

	test("placing an order returns its id and charges the customer", func() {
		app := orders.NewApp()
		assertEqual(res(app.Handle("POST", "/orders", map[string]any{"customer": "ana", "amount": 1200})), []any{201, map[string]any{"id": 1}})
		assertEqual(app.Payments.Charges, [][2]int{{1, 1200}})
	})
	test("an invalid amount is a 400", func() {
		assertEqual(res(orders.NewApp().Handle("POST", "/orders", map[string]any{"customer": "ana", "amount": 0})), []any{400, map[string]any{"error": "amount must be positive"}})
	})
	test("an existing order can be fetched", func() {
		app := withOrders(900)
		assertEqual(res(app.Handle("GET", "/orders/1", nil)), []any{200, orders.Order{ID: 1, Customer: "ana", Amount: 900, Status: "placed"}})
	})
	test("an unknown order is a 404", func() {
		assertEqual(res(orders.NewApp().Handle("GET", "/orders/42", nil)), []any{404, map[string]any{"error": "not found"}})
	})
	test("cancelling an unknown order is a 404", func() {
		assertEqual(res(orders.NewApp().Handle("POST", "/orders/42/cancel", nil)), []any{404, map[string]any{"error": "not found"}})
	})
	test("a cancelled order is refunded and shows as cancelled", func() {
		app := withOrders(500)
		assertEqual(res(app.Handle("POST", "/orders/1/cancel", nil)), []any{200, map[string]any{"status": "cancelled"}})
		assertEqual(statusOf(app, "/orders/1"), "cancelled")
		assertEqual(app.Payments.Refunds, [][2]int{{1, 500}})
	})
	test("an order can only be cancelled, and refunded, once", func() {
		app := withOrders(500)
		app.Handle("POST", "/orders/1/cancel", nil)
		assertEqual(res(app.Handle("POST", "/orders/1/cancel", nil)), []any{400, map[string]any{"error": "already cancelled"}})
		assertEqual(app.Payments.Refunds, [][2]int{{1, 500}})
	})
	test("revenue ignores cancelled orders", func() {
		app := withOrders(500, 700)
		app.Handle("POST", "/orders", map[string]any{"customer": "ben", "amount": 300})
		app.Handle("POST", "/orders/1/cancel", nil)
		assertEqual(res(app.Handle("GET", "/customers/ana/revenue", nil)), []any{200, map[string]any{"revenue": 700}})
	})
}
