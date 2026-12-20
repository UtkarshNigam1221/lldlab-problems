package main

import "app/cafe"

func lldlabTests() {
	counter := cafe.NewCafe()
	order := func(base string, size cafe.Size, addOns ...string) cafe.Receipt {
		r, err := counter.Order(base, size, addOns)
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

	test("size changes the base price but not the description", func() {
		assertEqual(order("latte", cafe.SizeLarge), cafe.Receipt{Description: "Latte", PriceCents: 450})
		assertEqual(order("espresso", cafe.SizeSmall), cafe.Receipt{Description: "Espresso", PriceCents: 200})
		assertEqual(order("cappuccino", cafe.SizeRegular), cafe.Receipt{Description: "Cappuccino", PriceCents: 450})
	})
	test("a scaled add-on scales with size", func() {
		assertEqual(order("latte", cafe.SizeSmall, "oat-milk"), cafe.Receipt{Description: "Latte, Oat Milk", PriceCents: 380})
		assertEqual(order("latte", cafe.SizeRegular, "oat-milk"), cafe.Receipt{Description: "Latte, Oat Milk", PriceCents: 460})
		assertEqual(order("latte", cafe.SizeLarge, "oat-milk"), cafe.Receipt{Description: "Latte, Oat Milk", PriceCents: 570})
	})
	test("a flat add-on does not scale with size", func() {
		assertEqual(order("latte", cafe.SizeSmall, "vanilla-syrup"), cafe.Receipt{Description: "Latte, Vanilla Syrup", PriceCents: 400})
		assertEqual(order("latte", cafe.SizeLarge, "vanilla-syrup"), cafe.Receipt{Description: "Latte, Vanilla Syrup", PriceCents: 500})
	})
	test("seasonal add-ons stack like any other add-on", func() {
		assertEqual(order("latte", cafe.SizeRegular, "pumpkin-spice", "cinnamon"), cafe.Receipt{Description: "Latte, Pumpkin Spice, Cinnamon", PriceCents: 500})
	})
	test("scaled and flat add-ons combine by size", func() {
		addOns := []string{"extra-shot", "vanilla-syrup", "pumpkin-spice", "cinnamon"}
		description := "Cappuccino, Extra Shot, Vanilla Syrup, Pumpkin Spice, Cinnamon"
		assertEqual(order("cappuccino", cafe.SizeLarge, addOns...), cafe.Receipt{Description: description, PriceCents: 880})
		assertEqual(order("cappuccino", cafe.SizeSmall, addOns...), cafe.Receipt{Description: description, PriceCents: 555})
	})
	test("the same seasonal add-on twice stacks twice", func() {
		assertEqual(order("latte", cafe.SizeRegular, "cinnamon", "cinnamon"), cafe.Receipt{Description: "Latte, Cinnamon, Cinnamon", PriceCents: 460})
	})
	test("an unknown size is rejected", func() {
		assertEqual(errorOf("latte", cafe.Size("huge")), "unknown size: huge")
	})
}
