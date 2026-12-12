package promotions

import (
	"time"

	"app/cart"
	"app/customers"
)

// PricingContext is what checkout passes to PriceCart for every order.
type PricingContext struct {
	Cart *cart.Cart
	// Codes are in the order the customer entered them.
	Codes    []string
	Customer customers.Customer
	Now      time.Time
}

type AppliedDiscount struct {
	Code string
	// Amount is cents off.
	Amount int
}

type RejectedCode struct {
	Code   string
	Reason string
}

type PricedCart struct {
	Subtotal int
	// Discounts are in the order they were applied.
	Discounts []AppliedDiscount
	Rejected  []RejectedCode
	Total     int
}
