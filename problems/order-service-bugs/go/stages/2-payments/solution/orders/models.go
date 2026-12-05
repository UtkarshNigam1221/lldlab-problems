package orders

import "errors"

// Order is an order as the service stores it.
type Order struct {
	ID       int
	Customer string
	// Amount is in cents.
	Amount int
	// Status is "placed" or "cancelled".
	Status string
}

// ErrNotFound means there is no such order; the router answers 404.
var ErrNotFound = errors.New("not found")

// InvalidRequest means the request can't be done as asked; the router answers 400 with the message.
type InvalidRequest struct {
	Message string
}

func (e *InvalidRequest) Error() string { return e.Message }

// Invalid returns an InvalidRequest error with the given message.
func Invalid(msg string) error { return &InvalidRequest{Message: msg} }
