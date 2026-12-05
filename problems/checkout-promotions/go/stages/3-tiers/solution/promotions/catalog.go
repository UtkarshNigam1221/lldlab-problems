package promotions

import "time"

func coffees(ctx PricingContext) (qty, price int) {
	for _, i := range ctx.Cart.Items() {
		if i.SKU == "coffee" {
			return i.Qty, i.Price
		}
	}
	return 0, 0
}

func isWeekend(t time.Time) bool {
	d := t.UTC().Weekday()
	return d == time.Sunday || d == time.Saturday
}

var flat500Ends = time.Date(2027, 1, 1, 0, 0, 0, 0, time.UTC)

// catalog has every promotion by code. A new promotion is a new entry.
func catalog() map[string]Discount {
	return map[string]Discount{
		"SAVE10": percentOff("SAVE10", 10, never),
		"FLAT500": {
			Code:  "FLAT500",
			Group: Fixed,
			Reject: func(ctx PricingContext) string {
				if !ctx.Now.Before(flat500Ends) {
					return "FLAT500 expired"
				}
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
		"WEEKEND20": percentOff("WEEKEND20", 20, func(ctx PricingContext) string {
			if isWeekend(ctx.Now) {
				return ""
			}
			return "WEEKEND20 is only valid on weekends"
		}),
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
