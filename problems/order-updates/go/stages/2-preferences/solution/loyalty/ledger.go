package loyalty

// Ledger keeps loyalty points per customer.
type Ledger struct {
	balances map[string]int
}

func NewLedger() *Ledger { return &Ledger{balances: map[string]int{}} }

func (l *Ledger) Award(customerID string, points int) {
	l.balances[customerID] += points
}

func (l *Ledger) Balance(customerID string) int { return l.balances[customerID] }
