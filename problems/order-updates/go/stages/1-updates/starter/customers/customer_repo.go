package customers

import "fmt"

type Contact struct {
	Email string
	// Phone is empty for customers without a phone number.
	Phone string
	// SMSOptOut means the customer asked not to get text messages.
	SMSOptOut bool
}

type Customer struct {
	ID        string
	Email     string
	Phone     string
	SMSOptOut bool
}

type Repo struct {
	customers map[string]Customer
}

func NewRepo() *Repo { return &Repo{customers: map[string]Customer{}} }

func (r *Repo) Add(id string, c Contact) {
	r.customers[id] = Customer{ID: id, Email: c.Email, Phone: c.Phone, SMSOptOut: c.SMSOptOut}
}

func (r *Repo) Get(id string) (Customer, error) {
	c, ok := r.customers[id]
	if !ok {
		return Customer{}, fmt.Errorf("No customer %s", id)
	}
	return c, nil
}
