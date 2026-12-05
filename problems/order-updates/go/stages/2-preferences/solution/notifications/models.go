package notifications

import (
	"time"

	"app/analytics"
	"app/customers"
	"app/loyalty"
	"app/messaging"
	"app/webhooks"
)

// The order statuses. An event's type is the order's new status.
const (
	Placed    = "placed"
	Shipped   = "shipped"
	Delivered = "delivered"
	Cancelled = "cancelled"
)

// Order is the order service's order. It lives here because the order service depends on this package.
type Order struct {
	ID         string
	CustomerID string
	// Total is in cents.
	Total  int
	Status string
}

// OrderEvent is something that happened to an order. The type is the order's new status.
type OrderEvent struct {
	Type string
	// Order is the order after the change.
	Order Order
}

// EventContext is what the order service passes with every event.
type EventContext struct {
	// Customer is the order's customer.
	Customer  customers.Customer
	Now       time.Time
	Mailer    *messaging.Mailer
	SMS       *messaging.SMSGateway
	HTTP      *messaging.HTTPClient
	Analytics *analytics.Tracker
	Loyalty   *loyalty.Ledger
	Webhooks  *webhooks.Repo
}

// Failure is something that should have happened after an event but didn't. The order change itself stands.
type Failure struct {
	OrderID string
	Type    string
	Channel string
	Error   string
}
