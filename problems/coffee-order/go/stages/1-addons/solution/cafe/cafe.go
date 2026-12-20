package cafe

import "app/drinks"

type Size = drinks.Size

const (
	SizeSmall   Size = "small"
	SizeRegular Size = "regular"
	SizeLarge   Size = "large"
)

// Receipt is what the till prints for an order.
type Receipt struct {
	Description string
	PriceCents  int
}

// Cafe is the cafe counter as the till (and the tests) use it.
// How a drink is built is entirely the drinks module's business.
type Cafe struct{}

func NewCafe() *Cafe { return &Cafe{} }

// Order orders a drink by base name, with any add-ons in the order given.
func (c *Cafe) Order(base string, size Size, addOns []string) (Receipt, error) {
	drink, err := drinks.BuildDrink(drinks.Request{Base: base, DrinkSize: size, AddOns: addOns})
	if err != nil {
		return Receipt{}, err
	}
	return Receipt{Description: drink.Description(), PriceCents: drink.PriceCents()}, nil
}
