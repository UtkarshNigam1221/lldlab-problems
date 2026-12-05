package orders

import "app/promotions"

type Receipt struct {
	CartID     string
	CustomerID string
	promotions.PricedCart
}

type Repo struct {
	receipts []Receipt
}

func NewRepo() *Repo { return &Repo{} }

func copyReceipt(r Receipt) Receipt {
	r.Discounts = append([]promotions.AppliedDiscount{}, r.Discounts...)
	r.Rejected = append([]promotions.RejectedCode{}, r.Rejected...)
	return r
}

func (r *Repo) Save(receipt Receipt) {
	r.receipts = append(r.receipts, copyReceipt(receipt))
}

// All returns copies, so callers can't change the order history.
func (r *Repo) All() []Receipt {
	out := make([]Receipt, len(r.receipts))
	for i, x := range r.receipts {
		out[i] = copyReceipt(x)
	}
	return out
}
