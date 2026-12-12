package promotions

func coffees(ctx PricingContext) (qty, price int) {
	for _, i := range ctx.Cart.Items() {
		if i.SKU == "coffee" {
			return i.Qty, i.Price
		}
	}
	return 0, 0
}

// catalog has every promotion by code. A new promotion is a new entry.
func catalog() map[string]Discount {
	return map[string]Discount{
		"SAVE10": percentOff("SAVE10", 10, never),
		"FLAT500": {
			Code:  "FLAT500",
			Group: Fixed,
			Reject: func(ctx PricingContext) string {
				if ctx.Cart.Subtotal() < 2000 {
					return "FLAT500 needs an order of at least 2000"
				}
				return ""
			},
			Amount: func(ctx PricingContext, remaining int) int {
				if remaining < 500 {
					return remaining
				}
				return 500
			},
		},
		"BOGO-COFFEE": {
			Code:  "BOGO-COFFEE",
			Group: Item,
			Reject: func(ctx PricingContext) string {
				if qty, _ := coffees(ctx); qty < 2 {
					return "BOGO-COFFEE needs two coffees in the cart"
				}
				return ""
			},
			Amount: func(ctx PricingContext, remaining int) int {
				qty, price := coffees(ctx)
				return qty / 2 * price
			},
		},
	}
}
