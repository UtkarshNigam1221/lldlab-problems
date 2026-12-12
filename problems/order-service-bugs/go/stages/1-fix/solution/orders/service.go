package orders

// OrderService holds the order rules: placing, cancelling (with refunds) and revenue. Every caller goes through here.
type OrderService struct {
	repo     *InMemoryOrderRepository
	payments PaymentGateway
}

func NewOrderService(repo *InMemoryOrderRepository, payments PaymentGateway) *OrderService {
	return &OrderService{repo: repo, payments: payments}
}

func (s *OrderService) Place(customer string, amount int) (Order, error) {
	if amount <= 0 {
		return Order{}, Invalid("amount must be positive")
	}
	order := s.repo.Add(customer, amount)
	s.payments.Charge(order.ID, order.Amount)
	return order, nil
}

func (s *OrderService) Get(orderID int) (Order, error) {
	order := s.repo.Get(orderID)
	if order == nil {
		return Order{}, ErrNotFound
	}
	return *order, nil
}

func (s *OrderService) Cancel(orderID int) (Order, error) {
	order, err := s.Get(orderID)
	if err != nil {
		return Order{}, err
	}
	if order.Status == "cancelled" {
		return Order{}, Invalid("already cancelled")
	}
	order.Status = "cancelled"
	s.repo.Save(order)
	s.payments.Refund(order.ID, order.Amount)
	return order, nil
}

func (s *OrderService) Revenue(customer string) int {
	total := 0
	for _, o := range s.repo.ListByCustomer(customer) {
		if o.Status != "cancelled" {
			total += o.Amount
		}
	}
	return total
}
