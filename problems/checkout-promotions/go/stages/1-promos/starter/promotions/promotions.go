package promotions

// PriceCart is called by checkout for every order. Design the promotions behind it.
func PriceCart(ctx PricingContext) PricedCart {
	subtotal := ctx.Cart.Subtotal()
	return PricedCart{Subtotal: subtotal, Discounts: []AppliedDiscount{}, Rejected: []RejectedCode{}, Total: subtotal}
}
