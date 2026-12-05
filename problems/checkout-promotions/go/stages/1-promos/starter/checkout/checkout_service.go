// Package checkout is the shop as the rest of the system (and the tests) use it.
// Which promotions exist is entirely promotions.PriceCart's business.
package checkout

import (
	"time"

	"app/cart"
	"app/customers"
	"app/orders"
	"app/promotions"
)

type (
	Item     = cart.Item
	Receipt  = orders.Receipt
	Discount = promotions.AppliedDiscount
	// Rejection is a code that could not be used, and why.
	Rejection = promotions.RejectedCode
)

// Options configures New. Now defaults to time.Now.
type Options struct {
	Now func() time.Time
}

// Service prices and records orders.
type Service struct {
	carts     *cart.Repo
	customers *customers.Repo
	orders    *orders.Repo
	now       func() time.Time
}

func New(opts Options) *Service {
	now := opts.Now
	if now == nil {
		now = time.Now
	}
	return &Service{carts: cart.NewRepo(), customers: customers.NewRepo(), orders: orders.NewRepo(), now: now}
}

func (s *Service) AddItem(cartID string, item Item) { s.carts.Get(cartID).Add(item) }

func (s *Service) AddCustomer(id, tier string) { s.customers.Add(id, customers.Tier(tier)) }

// Checkout prices the cart with the given codes and records the order.
// The customer is optional; without one the order is a guest's.
func (s *Service) Checkout(cartID string, codes []string, customerID ...string) Receipt {
	id := "guest"
	if len(customerID) > 0 {
		id = customerID[0]
	}
	priced := promotions.PriceCart(promotions.PricingContext{
		Cart:     s.carts.Get(cartID),
		Codes:    append([]string{}, codes...),
		Customer: s.customers.Get(id),
		Now:      s.now(),
	})
	receipt := Receipt{CartID: cartID, CustomerID: id, PricedCart: priced}
	s.orders.Save(receipt)
	return receipt
}

// Orders returns every saved receipt, oldest first.
func (s *Service) Orders() []Receipt { return s.orders.All() }
