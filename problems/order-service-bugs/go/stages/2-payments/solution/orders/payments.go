package orders

// PaymentGateway is the payment provider.
type PaymentGateway interface {
	Charge(orderID, amount int)
	Refund(orderID, amount int)
}

// FakePaymentGateway stands in for the payment provider: it records every call instead of moving money.
//
// Charge only starts a payment; the provider reports a failed payment later, as an event.
type FakePaymentGateway struct {
	// Charges and Refunds are [orderID, amount] pairs, oldest first.
	Charges [][2]int
	Refunds [][2]int
}

func NewFakePaymentGateway() *FakePaymentGateway {
	return &FakePaymentGateway{Charges: [][2]int{}, Refunds: [][2]int{}}
}

func (g *FakePaymentGateway) Charge(orderID, amount int) {
	g.Charges = append(g.Charges, [2]int{orderID, amount})
}

func (g *FakePaymentGateway) Refund(orderID, amount int) {
	g.Refunds = append(g.Refunds, [2]int{orderID, amount})
}
