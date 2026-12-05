package orders

import (
	"fmt"

	"app/notifications"
)

type Order = notifications.Order

type Repo struct {
	orders map[string]Order
}

func NewRepo() *Repo { return &Repo{orders: map[string]Order{}} }

func (r *Repo) Has(id string) bool {
	_, ok := r.orders[id]
	return ok
}

func (r *Repo) Get(id string) (Order, error) {
	o, ok := r.orders[id]
	if !ok {
		return Order{}, fmt.Errorf("No order %s", id)
	}
	return o, nil
}

func (r *Repo) Save(o Order) { r.orders[o.ID] = o }
