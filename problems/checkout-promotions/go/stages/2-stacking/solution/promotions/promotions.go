package promotions

const (
	maxCodes  = 2
	capReason = "Discounts are capped at 50% of the subtotal"
)

// choose returns the codes to apply, in group order, and the ones rejected.
func choose(ctx PricingContext) ([]Discount, []RejectedCode) {
	known := catalog()
	chosen := []Discount{}
	rejected := []RejectedCode{}
	seen := map[string]bool{}
	for _, code := range ctx.Codes {
		if seen[code] {
			continue
		}
		seen[code] = true
		d, ok := known[code]
		reason := "Unknown code"
		if ok {
			reason = d.Reject(ctx)
			if reason == "" && len(chosen) >= maxCodes {
				reason = "At most two codes per order"
			}
		}
		if reason != "" {
			rejected = append(rejected, RejectedCode{Code: code, Reason: reason})
		} else {
			chosen = append(chosen, d)
		}
	}
	ordered := []Discount{}
	for _, g := range groupOrder {
		for _, d := range chosen {
			if d.Group == g {
				ordered = append(ordered, d)
			}
		}
	}
	return ordered, rejected
}

// apply runs the discounts in order, each on what is left, never taking more than half the subtotal in total.
func apply(ctx PricingContext, subtotal int, list []Discount, rejected []RejectedCode) ([]AppliedDiscount, []RejectedCode, int) {
	limit := subtotal / 2
	discounts := []AppliedDiscount{}
	off := 0
	for _, d := range list {
		own := d.Amount(ctx, subtotal-off)
		amount := own
		if limit-off < amount {
			amount = limit - off
		}
		// Only the limit took it to nothing; a code worth 0 still applies, as 0.
		if own > 0 && amount <= 0 {
			rejected = append(rejected, RejectedCode{Code: d.Code, Reason: capReason})
			continue
		}
		discounts = append(discounts, AppliedDiscount{Code: d.Code, Amount: amount})
		off += amount
	}
	return discounts, rejected, off
}

func PriceCart(ctx PricingContext) PricedCart {
	subtotal := ctx.Cart.Subtotal()
	chosen, rejected := choose(ctx)
	discounts, rejected, off := apply(ctx, subtotal, chosen, rejected)
	return PricedCart{Subtotal: subtotal, Discounts: discounts, Rejected: rejected, Total: subtotal - off}
}
