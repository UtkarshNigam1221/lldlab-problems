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
	// failures flattens failures into [orderId, type, channel, error] rows.
	failures := func(s *orders.Shop) [][]string {
		out := [][]string{}
		for _, f := range s.Failures() {
			out = append(out, []string{f.OrderID, f.Type, f.Channel, f.Error})
		}
		return out
	}
	types := func(list []orders.TrackedEvent) []string {
		out := []string{}
		for _, e := range list {
			out = append(out, e.Type)
		}
		return out
	}

	shop := func() *orders.Shop {
		s := orders.NewShop(orders.Options{Now: wednesday10am})
		s.AddCustomer("ana", orders.Contact{Email: "ana@example.com", Phone: "+15550001"})
		s.AddCustomer("ola", orders.Contact{Email: "ola@example.com", Phone: "+15550003", SMSOptOut: true})
		s.AddCustomer("cy", orders.Contact{Email: "cy@example.com"})
		return s
	}

	test("customers who opted out of texts get the shipping update by email", func() {
		s := shop()
		s.PlaceOrder("o1", "ola", 2500)
		s.Ship("o1")
		assertEqual(s.Texts(), []orders.TextMessage{})
		assertEqual(s.Emails()[1], orders.Email{To: "ola@example.com", Text: "Order o1 is on its way"})
	})
	test("delivery earns a point per full 100", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 2599)
		s.Ship("o1")
		before := s.Points("ana")
		s.Deliver("o1")
		assertEqual([]int{before, s.Points("ana")}, []int{0, 25})
	})
	test("points add up across orders; cancelled orders earn none", func() {
		s := shop()
		s.PlaceOrder("o1", "ana", 1000)
		s.PlaceOrder("o2", "ana", 5000)
		s.PlaceOrder("o3", "ana", 300)
		s.Cancel("o2")
		for _, id := range []string{"o1", "o3"} {
			s.Ship(id)
			s.Deliver(id)
		}
		assertEqual(s.Points("ana"), 13)
	})
	test("a failed text does not stop the other updates", func() {
		s := shop()
		s.PlaceOrder("o1", "cy", 2500)
		shipped, err := s.Ship("o1")
		assertEqual(err, nil)
		s.Deliver("o1")
		assertEqual(shipped.Status, "shipped")
		assertEqual(failures(s), [][]string{{"o1", "shipped", "sms", "No phone number"}})
		assertEqual(types(s.Analytics()), []string{"placed", "shipped", "delivered"})
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed", "Order o1 delivered"})
		assertEqual(s.Points("cy"), 25)
	})
	test("every failure is kept", func() {
		s := shop()
		s.AddCustomer("dee", orders.Contact{Email: "dee@example.com"})
		s.PlaceOrder("o1", "cy", 100)
		s.PlaceOrder("o2", "dee", 100)
		s.Ship("o2")
		s.Ship("o1")
		assertEqual(failures(s), [][]string{
			{"o2", "shipped", "sms", "No phone number"},
			{"o1", "shipped", "sms", "No phone number"},
		})
	})
	test("opted-out customers without a phone number get email and no failure", func() {
		s := shop()
		s.AddCustomer("eve", orders.Contact{Email: "eve@example.com", SMSOptOut: true})
		s.PlaceOrder("o1", "eve", 100)
		s.Ship("o1")
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed", "Order o1 is on its way"})
		assertEqual(failures(s), [][]string{})
	})
}
