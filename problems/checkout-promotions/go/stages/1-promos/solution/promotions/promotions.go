package promotions

// PriceCart applies the codes one by one, each to what is left.
func PriceCart(ctx PricingContext) PricedCart {
	subtotal := ctx.Cart.Subtotal()
	discounts := []AppliedDiscount{}
	rejected := []RejectedCode{}
	total := subtotal
	known := catalog()
	for _, code := range ctx.Codes {
		d, ok := known[code]
		reason := "Unknown code"
		if ok {
			reason = d.Reject(ctx)
		}
		if reason != "" {
			rejected = append(rejected, RejectedCode{Code: code, Reason: reason})
			continue
		}
		amount := d.Amount(ctx, total)
		if amount > total {
			amount = total
		}
		discounts = append(discounts, AppliedDiscount{Code: code, Amount: amount})
		total -= amount
	}
	return PricedCart{Subtotal: subtotal, Discounts: discounts, Rejected: rejected, Total: total}
}
