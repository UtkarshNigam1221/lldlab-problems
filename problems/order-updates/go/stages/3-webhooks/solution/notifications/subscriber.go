package notifications

import (
	"encoding/json"
	"time"

	"app/webhooks"
)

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

// quietHours is from 21:00 to 08:00 UTC, when no texts go out.
func quietHours(now time.Time) bool {
	hour := now.UTC().Hour()
	return hour >= 21 || hour < 8
}

// canText says whether this customer may get a text message now.
func canText(ctx EventContext) bool { return !ctx.Customer.SMSOptOut && !quietHours(ctx.Now) }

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

// Webhook is a merchant's webhook. Merchants add and remove these at runtime, so they're built per event.
func Webhook(hook webhooks.Webhook) Subscriber {
	return Subscriber{Channel: "webhook:" + hook.ID, Events: hook.Types, Notify: func(e OrderEvent, ctx EventContext) error {
		body, _ := json.Marshal(map[string]string{"type": e.Type, "orderId": e.Order.ID})
		return ctx.HTTP.Post(hook.URL, string(body))
	}}
}
