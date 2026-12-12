package notifications

import "app/analytics"

// Subscribers is everything that reacts to order events. A new reaction is a new entry.
var Subscribers = []Subscriber{
	EmailUpdate([]string{Placed}, func(e OrderEvent) string { return "Order " + e.Order.ID + " confirmed" }),
	TextUpdate([]string{Shipped}, func(e OrderEvent) string { return "Order " + e.Order.ID + " is on its way" }),
	EmailUpdate([]string{Delivered}, func(e OrderEvent) string { return "Order " + e.Order.ID + " delivered" }),
	EmailUpdate([]string{Cancelled}, func(e OrderEvent) string { return "Order " + e.Order.ID + " cancelled" }),
	{Channel: "analytics", Events: EveryEvent, Notify: func(e OrderEvent, ctx EventContext) error {
		ctx.Analytics.Track(analytics.TrackedEvent{Type: e.Type, OrderID: e.Order.ID})
		return nil
	}},
	{Channel: "loyalty", Events: []string{Delivered}, Notify: func(e OrderEvent, ctx EventContext) error {
		ctx.Loyalty.Award(e.Order.CustomerID, e.Order.Total/100)
		return nil
	}},
}
