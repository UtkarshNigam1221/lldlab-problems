package main

import (
	"time"

	"app/orders"
)

func lldlabTests() {
	wednesday10am := func() time.Time { return time.Date(2026, 10, 7, 10, 0, 0, 0, time.UTC) }
	emailTexts := func(list []orders.Email) []string {
		out := []string{}
		for _, m := range list {
			out = append(out, m.Text)
		}
		return out
	}

	shop := func() *orders.Shop {
		s := orders.NewShop(orders.Options{Now: wednesday10am})
		s.AddCustomer("ana", orders.Contact{Email: "ana@example.com", Phone: "+15550001"})
		s.AddCustomer("ben", orders.Contact{Email: "ben@example.com", Phone: "+15550002"})
		return s
	}

	test("placing an order emails a confirmation", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		assertEqual(s.Emails(), []orders.Email{{To: "ana@example.com", Text: "Order o1 confirmed"}})
		assertEqual(s.Texts(), []orders.TextMessage{})
	})
	test("shipping an order texts the customer", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		s.Ship("o1")
		assertEqual(s.Texts(), []orders.TextMessage{{To: "+15550001", Text: "Order o1 is on its way"}})
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed"})
	})
	test("delivery is emailed", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		s.Ship("o1")
		s.Deliver("o1")
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed", "Order o1 delivered"})
	})
	test("cancelling is emailed", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		s.Cancel("o1")
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed", "Order o1 cancelled"})
		assertEqual(s.Texts(), []orders.TextMessage{})
	})
	test("each customer gets updates about their own orders", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		s.PlaceOrder("o2", "ben", 900)
		s.Ship("o2")
		assertEqual(s.Emails(), []orders.Email{
			{To: "ana@example.com", Text: "Order o1 confirmed"},
			{To: "ben@example.com", Text: "Order o2 confirmed"},
		})
		assertEqual(s.Texts(), []orders.TextMessage{{To: "+15550002", Text: "Order o2 is on its way"}})
	})
	test("analytics records every event, in order", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		s.Ship("o1")
		s.PlaceOrder("o2", "ben", 900)
		s.Cancel("o2")
		s.Deliver("o1")
		assertEqual(s.Analytics(), []orders.TrackedEvent{
			{Type: "placed", OrderID: "o1"},
			{Type: "shipped", OrderID: "o1"},
			{Type: "placed", OrderID: "o2"},
			{Type: "cancelled", OrderID: "o2"},
			{Type: "delivered", OrderID: "o1"},
		})
	})
	test("a change the order service refuses sends nothing", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2500)
		s.Cancel("o1")
		_, err := s.Ship("o1")
		assertEqual(err.Error(), "Order o1 is cancelled; it can't be shipped")
		assertEqual(s.Texts(), []orders.TextMessage{})
		assertEqual(len(s.Analytics()), 2)
	})
}
