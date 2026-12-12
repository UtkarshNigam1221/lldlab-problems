package main

import (
	"time"

	"app/checkout"
)

func lldlabTests() {
	utc := func(y int, m time.Month, d, h, min int) time.Time { return time.Date(y, m, d, h, min, 0, 0, time.UTC) }
	wednesday := utc(2026, 10, 7, 10, 0)
	saturday := utc(2026, 10, 10, 10, 0)
	coffee := func(qty int) checkout.Item { return checkout.Item{SKU: "coffee", Name: "Coffee", Price: 300, Qty: qty} }
	mug := func(price int) checkout.Item { return checkout.Item{SKU: "mug", Name: "Mug", Price: price, Qty: 1} }
	book := func(price int) checkout.Item { return checkout.Item{SKU: "book", Name: "Book", Price: price, Qty: 1} }
	// pairs and reasons flatten a receipt into [code, amount] and [code, reason] rows.
	pairs := func(r checkout.Receipt) [][]any {
		out := [][]any{}
		for _, d := range r.Discounts {
			out = append(out, []any{d.Code, d.Amount})
		}
		return out
	}
	reasons := func(r checkout.Receipt) [][]string {
		out := [][]string{}
		for _, d := range r.Rejected {
			out = append(out, []string{d.Code, d.Reason})
		}
		return out
	}

	shopAt := func(now time.Time, items ...checkout.Item) *checkout.Service {
		shop := checkout.New(checkout.Options{Now: func() time.Time { return now }})
		for _, i := range items {
			shop.AddItem("c1", i)
		}
		shop.AddCustomer("ana", "gold")
		return shop
	}

	test("WEEKEND20 takes 20% off on a Saturday", func() {
		r := shopAt(saturday, book(1000)).Checkout("c1", []string{"WEEKEND20"})
		assertEqual(pairs(r), [][]any{{"WEEKEND20", 200}})
		assertEqual(r.Total, 800)
	})
	test("WEEKEND20 is rejected on weekdays", func() {
		r := shopAt(wednesday, book(1000)).Checkout("c1", []string{"WEEKEND20"})
		assertEqual(reasons(r), [][]string{{"WEEKEND20", "WEEKEND20 is only valid on weekends"}})
		assertEqual(r.Total, 1000)
	})
	test("FLAT500 expires at the end of 2026", func() {
		r := shopAt(utc(2027, 1, 1, 0, 0), coffee(2), mug(1500)).Checkout("c1", []string{"FLAT500"})
		assertEqual(reasons(r), [][]string{{"FLAT500", "FLAT500 expired"}})
		assertEqual(r.Total, 2100)
	})
	test("gold customers get 5% after their codes", func() {
		r := shopAt(wednesday, book(1000)).Checkout("c1", []string{"SAVE10"}, "ana")
		assertEqual(pairs(r), [][]any{{"SAVE10", 100}, {"GOLD", 45}})
		assertEqual(r.Total, 855)
	})
	test("gold 5% applies without codes", func() {
		r := shopAt(wednesday, book(1000)).Checkout("c1", []string{}, "ana")
		assertEqual(pairs(r), [][]any{{"GOLD", 50}})
		assertEqual(reasons(r), [][]string{})
		assertEqual(r.Total, 950)
	})
	test("gold counts towards the cap", func() {
		r := shopAt(wednesday, coffee(4), mug(900)).Checkout("c1", []string{"BOGO-COFFEE", "FLAT500"}, "ana")
		assertEqual(pairs(r), [][]any{{"BOGO-COFFEE", 600}, {"FLAT500", 450}})
		assertEqual(reasons(r), [][]string{{"GOLD", "Discounts are capped at 50% of the subtotal"}})
		assertEqual(r.Total, 1050)
	})
	test("percent codes apply in the order they were entered", func() {
		a := shopAt(saturday, book(1000)).Checkout("c1", []string{"SAVE10", "WEEKEND20"})
		b := shopAt(saturday, book(1000)).Checkout("c1", []string{"WEEKEND20", "SAVE10"})
		assertEqual(pairs(a), [][]any{{"SAVE10", 100}, {"WEEKEND20", 180}})
		assertEqual(a.Total, 720)
		assertEqual(pairs(b), [][]any{{"WEEKEND20", 200}, {"SAVE10", 80}})
		assertEqual(b.Total, 720)
	})
	test("a third code that cannot be used gets its own reason", func() {
		r := shopAt(wednesday, coffee(2), mug(1500)).Checkout("c1", []string{"SAVE10", "FLAT500", "WEEKEND20"})
		assertEqual(reasons(r), [][]string{{"WEEKEND20", "WEEKEND20 is only valid on weekends"}})
	})
	test("GOLD worth nothing is left off the receipt", func() {
		r := shopAt(wednesday, book(15)).Checkout("c1", []string{}, "ana")
		assertEqual(pairs(r), [][]any{})
		assertEqual(reasons(r), [][]string{})
		assertEqual(r.Total, 15)
	})
	test("weekends are UTC days, whatever time zone now is in", func() {
		// 02:00 on Saturday at +05:00 is still Friday in UTC.
		fridayUTC := time.Date(2026, 10, 10, 2, 0, 0, 0, time.FixedZone("", 5*3600))
		r := shopAt(fridayUTC, book(1000)).Checkout("c1", []string{"WEEKEND20"})
		assertEqual(reasons(r), [][]string{{"WEEKEND20", "WEEKEND20 is only valid on weekends"}})
		// 19:30 on Friday at -05:00 is already Saturday in UTC.
		saturdayUTC := time.Date(2026, 10, 9, 19, 30, 0, 0, time.FixedZone("", -5*3600))
		assertEqual(shopAt(saturdayUTC, book(1000)).Checkout("c1", []string{"WEEKEND20"}).Total, 800)
	})
}
