package main

import (
	"time"

	"app/checkout"
)

func lldlabTests() {
	wednesday := func() time.Time { return time.Date(2026, 10, 7, 10, 0, 0, 0, time.UTC) }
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

	shopWith := func(items ...checkout.Item) *checkout.Service {
		shop := checkout.New(checkout.Options{Now: wednesday})
		for _, i := range items {
			shop.AddItem("c1", i)
		}
		return shop
	}

	test("two codes stack: fixed before percent", func() {
		r := shopWith(coffee(2), mug(2000)).Checkout("c1", []string{"SAVE10", "FLAT500"})
		assertEqual(pairs(r), [][]any{{"FLAT500", 500}, {"SAVE10", 210}})
		assertEqual(r.Total, 1890)
	})
	test("item discounts come first", func() {
		r := shopWith(coffee(2), mug(2000)).Checkout("c1", []string{"SAVE10", "BOGO-COFFEE"})
		assertEqual(pairs(r), [][]any{{"BOGO-COFFEE", 300}, {"SAVE10", 230}})
		assertEqual(r.Total, 2070)
	})
	test("a third code is rejected", func() {
		r := shopWith(coffee(2), mug(2000)).Checkout("c1", []string{"SAVE10", "FLAT500", "BOGO-COFFEE"})
		assertEqual(reasons(r), [][]string{{"BOGO-COFFEE", "At most two codes per order"}})
		assertEqual(r.Total, 1890)
	})
	test("the same code twice counts once", func() {
		r := shopWith(book(1000)).Checkout("c1", []string{"SAVE10", "SAVE10"})
		assertEqual(pairs(r), [][]any{{"SAVE10", 100}})
		assertEqual(reasons(r), [][]string{})
		assertEqual(r.Total, 900)
	})
	test("discounts are capped at half the subtotal", func() {
		r := shopWith(coffee(4), mug(900)).Checkout("c1", []string{"FLAT500", "BOGO-COFFEE"})
		assertEqual(pairs(r), [][]any{{"BOGO-COFFEE", 600}, {"FLAT500", 450}})
		assertEqual(r.Total, 1050)
	})
	test("a code the cap reduces to nothing is rejected", func() {
		r := shopWith(coffee(2)).Checkout("c1", []string{"BOGO-COFFEE", "SAVE10"})
		assertEqual(pairs(r), [][]any{{"BOGO-COFFEE", 300}})
		assertEqual(reasons(r), [][]string{{"SAVE10", "Discounts are capped at 50% of the subtotal"}})
		assertEqual(r.Total, 300)
	})
	test("the order codes are entered in does not matter", func() {
		a := shopWith(coffee(2), mug(2000)).Checkout("c1", []string{"BOGO-COFFEE", "SAVE10"})
		b := shopWith(coffee(2), mug(2000)).Checkout("c1", []string{"SAVE10", "BOGO-COFFEE"})
		assertEqual(pairs(a), pairs(b))
		assertEqual(a.Total, b.Total)
	})
	test("a third code that cannot be used gets its own reason", func() {
		r := shopWith(mug(2000)).Checkout("c1", []string{"SAVE10", "FLAT500", "BOGO-COFFEE"})
		assertEqual(reasons(r), [][]string{{"BOGO-COFFEE", "BOGO-COFFEE needs two coffees in the cart"}})
		assertEqual(r.Total, 1350)
	})
	test("a code worth nothing before the cap still applies, as 0", func() {
		r := shopWith(book(9)).Checkout("c1", []string{"SAVE10"})
		assertEqual(pairs(r), [][]any{{"SAVE10", 0}})
		assertEqual(reasons(r), [][]string{})
		assertEqual(r.Total, 9)
	})
}
