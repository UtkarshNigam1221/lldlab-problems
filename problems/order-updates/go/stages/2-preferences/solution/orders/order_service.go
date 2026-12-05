// Package orders is the shop as the rest of the system (and the tests) use it.
// What happens when an order changes is entirely notifications.OnOrderEvent's business.
package orders

import (
	"fmt"
	"time"

	"app/analytics"
	"app/customers"
	"app/loyalty"
	"app/messaging"
	"app/notifications"
	"app/webhooks"
)

type (
	Contact      = customers.Contact
	Email        = messaging.Email
	TextMessage  = messaging.TextMessage
	Post         = messaging.Post
	TrackedEvent = analytics.TrackedEvent
	Failure      = notifications.Failure
)

// from is the status an order must be in to make each change.
var from = map[string]string{
	notifications.Shipped:   notifications.Placed,
	notifications.Delivered: notifications.Shipped,
	notifications.Cancelled: notifications.Placed,
}

// Options configures NewShop. Now defaults to time.Now.
type Options struct {
	Now func() time.Time
}

// Shop runs the order lifecycle.
type Shop struct {
	orders    *Repo
	customers *customers.Repo
	mailer    *messaging.Mailer
	sms       *messaging.SMSGateway
	http      *messaging.HTTPClient
	analytics *analytics.Tracker
	loyalty   *loyalty.Ledger
	webhooks  *webhooks.Repo
	now       func() time.Time
	failed    []Failure
}

func NewShop(opts Options) *Shop {
	now := opts.Now
	if now == nil {
		now = time.Now
	}
	return &Shop{
		orders:    NewRepo(),
		customers: customers.NewRepo(),
		mailer:    messaging.NewMailer(),
		sms:       messaging.NewSMSGateway(),
		http:      messaging.NewHTTPClient(),
		analytics: analytics.NewTracker(),
		loyalty:   loyalty.NewLedger(),
		webhooks:  webhooks.NewRepo(),
		now:       now,
	}
}

func (s *Shop) AddCustomer(id string, contact Contact) { s.customers.Add(id, contact) }

func (s *Shop) AddWebhook(url string, types []string) string { return s.webhooks.Add(url, types) }

func (s *Shop) RemoveWebhook(id string) { s.webhooks.Remove(id) }

func (s *Shop) PlaceOrder(orderID, customerID string, total int) (Order, error) {
	if s.orders.Has(orderID) {
		return Order{}, fmt.Errorf("Order %s already exists", orderID)
	}
	if _, err := s.customers.Get(customerID); err != nil { // unknown customers are refused
		return Order{}, err
	}
	return s.change(Order{ID: orderID, CustomerID: customerID, Total: total, Status: notifications.Placed})
}

func (s *Shop) Ship(orderID string) (Order, error) { return s.move(orderID, notifications.Shipped) }
func (s *Shop) Deliver(orderID string) (Order, error) {
	return s.move(orderID, notifications.Delivered)
}
func (s *Shop) Cancel(orderID string) (Order, error) { return s.move(orderID, notifications.Cancelled) }

func (s *Shop) Emails() []Email              { return s.mailer.Sent() }
func (s *Shop) Texts() []TextMessage         { return s.sms.Sent() }
func (s *Shop) Posts() []Post                { return s.http.Sent() }
func (s *Shop) Analytics() []TrackedEvent    { return s.analytics.All() }
func (s *Shop) Points(customerID string) int { return s.loyalty.Balance(customerID) }
func (s *Shop) Failures() []Failure          { return append([]Failure{}, s.failed...) }

func (s *Shop) move(orderID, to string) (Order, error) {
	order, err := s.orders.Get(orderID)
	if err != nil {
		return Order{}, err
	}
	if order.Status != from[to] {
		return Order{}, fmt.Errorf("Order %s is %s; it can't be %s", orderID, order.Status, to)
	}
	order.Status = to
	return s.change(order)
}

// change saves the change, then reports it. The change stands whatever happens after.
func (s *Shop) change(order Order) (Order, error) {
	customer, err := s.customers.Get(order.CustomerID)
	if err != nil {
		return Order{}, err
	}
	s.orders.Save(order)
	ctx := notifications.EventContext{
		Customer:  customer,
		Now:       s.now(),
		Mailer:    s.mailer,
		SMS:       s.sms,
		HTTP:      s.http,
		Analytics: s.analytics,
		Loyalty:   s.loyalty,
		Webhooks:  s.webhooks,
	}
	s.failed = append(s.failed, notifications.OnOrderEvent(notifications.OrderEvent{Type: order.Status, Order: order}, ctx)...)
	return order, nil
}
