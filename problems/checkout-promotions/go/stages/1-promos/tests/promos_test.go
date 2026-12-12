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

	test("no code: the total is the subtotal", func() {
		r := shopWith(coffee(2), mug(1500)).Checkout("c1", []string{})
		assertEqual([]int{r.Subtotal, r.Total}, []int{2100, 2100})
		assertEqual(pairs(r), [][]any{})
		assertEqual(reasons(r), [][]string{})
	})
	test("SAVE10 takes 10% off, rounded down", func() {
		r := shopWith(book(999)).Checkout("c1", []string{"SAVE10"})
		assertEqual(pairs(r), [][]any{{"SAVE10", 99}})
		assertEqual(r.Total, 900)
	})
	test("FLAT500 takes 500 off orders of at least 2000", func() {
		r := shopWith(coffee(2), mug(1500)).Checkout("c1", []string{"FLAT500"})
		assertEqual(pairs(r), [][]any{{"FLAT500", 500}})
		assertEqual(r.Total, 1600)
	})
	test("FLAT500 is rejected below 2000", func() {
		r := shopWith(mug(1500)).Checkout("c1", []string{"FLAT500"})
		assertEqual(pairs(r), [][]any{})
		assertEqual(reasons(r), [][]string{{"FLAT500", "FLAT500 needs an order of at least 2000"}})
		assertEqual(r.Total, 1500)
	})
	test("BOGO-COFFEE makes every second coffee free", func() {
		r := shopWith(coffee(3)).Checkout("c1", []string{"BOGO-COFFEE"})
		assertEqual(pairs(r), [][]any{{"BOGO-COFFEE", 300}})
		assertEqual(r.Total, 600)
	})
	test("BOGO-COFFEE needs two coffees", func() {
		r := shopWith(mug(1500), coffee(1)).Checkout("c1", []string{"BOGO-COFFEE"})
		assertEqual(reasons(r), [][]string{{"BOGO-COFFEE", "BOGO-COFFEE needs two coffees in the cart"}})
		assertEqual(r.Total, 1800)
	})
	test("unknown codes are rejected", func() {
		r := shopWith(book(1000)).Checkout("c1", []string{"NOPE"})
		assertEqual(reasons(r), [][]string{{"NOPE", "Unknown code"}})
		assertEqual(r.Total, 1000)
	})
	test("the receipt is saved as an order", func() {
		shop := shopWith(book(1000))
		r := shop.Checkout("c1", []string{"SAVE10"})
		assertEqual(shop.Orders(), []checkout.Receipt{r})
	})
	test("changing a returned receipt does not change the order history", func() {
		shop := shopWith(book(1000))
		r := shop.Checkout("c1", []string{"SAVE10"})
		r.Discounts[0].Amount = 0
		shop.Orders()[0].Discounts[0].Amount = 0
		assertEqual(pairs(shop.Orders()[0]), [][]any{{"SAVE10", 100}})
	})
}
