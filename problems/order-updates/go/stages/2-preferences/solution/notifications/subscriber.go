package notifications

// Subscriber is one reaction to order events. The order service never sees these; OnOrderEvent runs them.
type Subscriber struct {
	// Channel names the reaction in failures.
	Channel string
	// Events are the event types it reacts to.
	Events []string
	Notify func(event OrderEvent, ctx EventContext) error
}

func (s Subscriber) Reacts(eventType string) bool {
	for _, e := range s.Events {
		if e == eventType {
			return true
		}
	}
	return false
}

var EveryEvent = []string{Placed, Shipped, Delivered, Cancelled}

type Message func(event OrderEvent) string

func EmailUpdate(events []string, message Message) Subscriber {
	return Subscriber{Channel: "email", Events: events, Notify: func(e OrderEvent, ctx EventContext) error {
		ctx.Mailer.Send(ctx.Customer.Email, message(e))
		return nil
	}}
}

// canText says whether this customer may get a text message now.
func canText(ctx EventContext) bool { return !ctx.Customer.SMSOptOut }

// TextUpdate texts the customer, or emails them the same message when they can't be texted.
func TextUpdate(events []string, message Message) Subscriber {
	return Subscriber{Channel: "sms", Events: events, Notify: func(e OrderEvent, ctx EventContext) error {
		if canText(ctx) {
			return ctx.SMS.Send(ctx.Customer.Phone, message(e))
		}
		ctx.Mailer.Send(ctx.Customer.Email, message(e))
		return nil
	}}
}
