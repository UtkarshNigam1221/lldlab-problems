package orders

// PaymentEvents consumes events from the payments team, e.g. {"type": "payment_failed", "order_id": 3}.
//
// Payments delivers every event at least once: the same event can arrive more than once.
type PaymentEvents struct {
	service *OrderService
}

func NewPaymentEvents(service *OrderService) *PaymentEvents {
	return &PaymentEvents{service: service}
}

func (p *PaymentEvents) Handle(event map[string]any) {
	if event["type"] == "payment_failed" {
		orderID, _ := event["order_id"].(int)
		if _, err := p.service.PaymentFailed(orderID); err != nil {
			panic(err) // a service error crashes the consumer, as an uncaught exception does in the other languages
		}
	}
}
