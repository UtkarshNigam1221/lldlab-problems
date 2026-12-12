package customers

type Tier string

const (
	Standard Tier = "standard"
	Gold     Tier = "gold"
)

type Customer struct {
	ID   string
	Tier Tier
}

type Repo struct {
	customers map[string]Customer
}

func NewRepo() *Repo { return &Repo{customers: map[string]Customer{}} }

func (r *Repo) Add(id string, tier Tier) {
	r.customers[id] = Customer{ID: id, Tier: tier}
}

// Get returns the customer; unknown customers (guests) are standard.
func (r *Repo) Get(id string) Customer {
	if c, ok := r.customers[id]; ok {
		return c
	}
	return Customer{ID: id, Tier: Standard}
}
