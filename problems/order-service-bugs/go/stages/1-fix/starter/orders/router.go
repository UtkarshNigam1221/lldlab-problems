package orders

import (
	"errors"
	"strconv"
	"strings"
)

// Router is a tiny HTTP-like router over OrderService: Handle(method, path, body) -> (status, body).
//
// The mobile app calls these routes. The router translates requests into service calls and
// errors into status codes: an InvalidRequest is a 400, ErrNotFound a 404.
type Router struct {
	service *OrderService
}

func NewRouter(service *OrderService) *Router {
	return &Router{service: service}
}

func (r *Router) Handle(method, path string, body map[string]any) (int, any) {
	code, resp, err := r.route(method, split(path), body)
	// A type assertion rather than errors.As: the Go interpreter rejects errors.As on its own types.
	if invalid, ok := err.(*InvalidRequest); ok {
		return 400, map[string]any{"error": invalid.Message}
	}
	if errors.Is(err, ErrNotFound) {
		return 404, map[string]any{"error": "not found"}
	}
	if err != nil {
		return 500, map[string]any{"error": err.Error()}
	}
	return code, resp
}

func (r *Router) route(method string, parts []string, body map[string]any) (int, any, error) {
	if method == "POST" && len(parts) == 1 && parts[0] == "orders" {
		customer, okCustomer := body["customer"].(string)
		amount, okAmount := body["amount"].(int)
		if !okCustomer || !okAmount {
			return 0, nil, Invalid("customer (a string) and amount (an int) are required")
		}
		order, err := r.service.Place(customer, amount)
		if err != nil {
			return 0, nil, err
		}
		return 201, map[string]any{"id": order.ID}, nil
	}
	if method == "GET" && len(parts) == 2 && parts[0] == "orders" {
		id, err := orderID(parts[1])
		if err != nil {
			return 0, nil, err
		}
		order := r.service.repo.Get(id)
		if order == nil {
			return 200, nil, nil
		}
		return 200, *order, nil
	}
	if method == "POST" && len(parts) == 3 && parts[0] == "orders" && parts[2] == "cancel" {
		id, err := orderID(parts[1])
		if err != nil {
			return 0, nil, err
		}
		if _, err := r.service.Cancel(id); err != nil {
			return 0, nil, err
		}
		return 200, map[string]any{"status": "cancelled"}, nil
	}
	if method == "GET" && len(parts) == 3 && parts[0] == "customers" && parts[2] == "revenue" {
		return 200, map[string]any{"revenue": r.service.Revenue(parts[1])}, nil
	}
	return 404, map[string]any{"error": "no route"}, nil
}

func split(path string) []string {
	parts := []string{}
	for _, p := range strings.Split(path, "/") {
		if p != "" {
			parts = append(parts, p)
		}
	}
	return parts
}

func orderID(part string) (int, error) {
	id, err := strconv.Atoi(part)
	if err != nil {
		return 0, Invalid("invalid order id")
	}
	return id, nil
}
