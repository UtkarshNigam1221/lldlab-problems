package drinks

import "fmt"

var bases = map[string]struct {
	label  string
	prices map[Size]int
}{
	"espresso":   {"Espresso", map[Size]int{SizeSmall: 200, SizeRegular: 250, SizeLarge: 300}},
	"latte":      {"Latte", map[Size]int{SizeSmall: 350, SizeRegular: 400, SizeLarge: 450}},
	"cappuccino": {"Cappuccino", map[Size]int{SizeSmall: 400, SizeRegular: 450, SizeLarge: 500}},
}

type baseDrink struct {
	label     string
	cents     int
	drinkSize Size
}

func (d *baseDrink) Description() string { return d.label }
func (d *baseDrink) PriceCents() int     { return d.cents }
func (d *baseDrink) DrinkSize() Size     { return d.drinkSize }

// newBaseDrink is a plain drink with nothing layered on it.
func newBaseDrink(base string, size Size) (Drink, error) {
	if size == "" {
		size = SizeRegular
	}
	found, ok := bases[base]
	if !ok {
		return nil, fmt.Errorf("unknown drink: %s", base)
	}
	cents, ok := found.prices[size]
	if !ok {
		return nil, fmt.Errorf("unknown size: %s", size)
	}
	return &baseDrink{label: found.label, cents: cents, drinkSize: size}, nil
}
