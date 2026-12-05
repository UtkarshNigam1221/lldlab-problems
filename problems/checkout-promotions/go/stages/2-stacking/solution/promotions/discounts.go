package promotions

// Group orders discounts: they apply group by group in this order;
// within a group, in the order the codes were given.
type Group int

const (
	Item Group = iota
	Fixed
	Percent
)

var groupOrder = []Group{Item, Fixed, Percent}

// Discount is one promotion. Checkout never sees these; PriceCart runs them.
type Discount struct {
	Code  string
	Group Group
	// Reject returns why the code can't be used for this order, or "" when it can.
	Reject func(ctx PricingContext) string
	// Amount is cents off, given what is left of the total after earlier discounts.
	Amount func(ctx PricingContext, remaining int) int
}

func never(ctx PricingContext) string { return "" }

func percentOff(code string, percent int, reject func(ctx PricingContext) string) Discount {
	return Discount{
		Code:   code,
		Group:  Percent,
		Reject: reject,
		Amount: func(ctx PricingContext, remaining int) int { return remaining * percent / 100 },
	}
}
