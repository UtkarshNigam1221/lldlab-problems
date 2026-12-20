package main

import "app/cafe"

func lldlabTests() {
	counter := cafe.NewCafe()
	regular := cafe.SizeRegular
	order := func(base string, addOns ...string) cafe.Receipt {
		r, err := counter.Order(base, regular, addOns)
		assertEqual(err, nil)
		return r
	}
	errorOf := func(base string, size cafe.Size, addOns ...string) string {
		_, err := counter.Order(base, size, addOns)
		if err == nil {
			return ""
		}
		return err.Error()
	}

	test("a plain drink is its base price and description", func() {
		assertEqual(order("latte"), cafe.Receipt{Description: "Latte", PriceCents: 400})
	})
	test("an add-on adds its price and description", func() {
		assertEqual(order("latte", "extra-shot"), cafe.Receipt{Description: "Latte, Extra Shot", PriceCents: 480})
	})
	test("add-ons stack in the order they are given", func() {
		assertEqual(order("latte", "oat-milk", "extra-shot"), cafe.Receipt{Description: "Latte, Oat Milk, Extra Shot", PriceCents: 540})
		assertEqual(order("latte", "extra-shot", "oat-milk"), cafe.Receipt{Description: "Latte, Extra Shot, Oat Milk", PriceCents: 540})
	})
	test("the same add-on twice stacks twice", func() {
		assertEqual(order("latte", "extra-shot", "extra-shot"), cafe.Receipt{Description: "Latte, Extra Shot, Extra Shot", PriceCents: 560})
	})
	test("different base drinks have their own prices", func() {
		assertEqual(order("espresso"), cafe.Receipt{Description: "Espresso", PriceCents: 250})
		assertEqual(order("cappuccino", "vanilla-syrup"), cafe.Receipt{Description: "Cappuccino, Vanilla Syrup", PriceCents: 500})
	})
	test("an unknown add-on is rejected", func() {
		assertEqual(errorOf("latte", regular, "caramel-drizzle"), "unknown add-on: caramel-drizzle")
		assertEqual(order("latte"), cafe.Receipt{Description: "Latte", PriceCents: 400})
	})
	test("an unknown base drink is rejected", func() {
		assertEqual(errorOf("mocha", regular), "unknown drink: mocha")
	})
}
