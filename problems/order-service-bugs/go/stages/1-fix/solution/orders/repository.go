package orders

// InMemoryOrderRepository is storage only: it stores and finds orders. No business rules live here.
//
// Like a database, it hands out copies: changing an order changes nothing until it is saved.
type InMemoryOrderRepository struct {
	orders map[int]Order
	nextID int
}

func NewInMemoryOrderRepository() *InMemoryOrderRepository {
	return &InMemoryOrderRepository{orders: map[int]Order{}, nextID: 1}
}

func (r *InMemoryOrderRepository) Add(customer string, amount int) Order {
	order := Order{ID: r.nextID, Customer: customer, Amount: amount, Status: "placed"}
	r.orders[order.ID] = order
	r.nextID++
	return order
}

// Get returns a copy of the order, or nil if there is no such order.
func (r *InMemoryOrderRepository) Get(orderID int) *Order {
	order, ok := r.orders[orderID]
	if !ok {
		return nil
	}
	return &order
}

func (r *InMemoryOrderRepository) Save(order Order) {
	r.orders[order.ID] = order
}

// ListByCustomer returns the customer's orders, oldest first.
func (r *InMemoryOrderRepository) ListByCustomer(customer string) []Order {
	out := []Order{}
	for id := 1; id < r.nextID; id++ {
		if order, ok := r.orders[id]; ok && order.Customer == customer {
			out = append(out, order)
		}
	}
	return out
}
