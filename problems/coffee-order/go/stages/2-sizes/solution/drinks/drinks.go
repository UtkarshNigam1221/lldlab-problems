package drinks

import "fmt"

// scaledPrice is the price of a scaled layer, adjusted for the size of the drink it wraps.
func scaledPrice(cents int, size Size) int {
	switch size {
	case SizeSmall:
		return cents / 2
	case SizeLarge:
		return cents * 2
	default:
		return cents
	}
}

// addOn is one layer on a drink: it adds its label and price, and forwards the size of the drink it wraps.
type addOn struct {
	inner  Drink
	label  string
	cents  int
	scaled bool
}

func (a addOn) Description() string { return a.inner.Description() + ", " + a.label }

func (a addOn) PriceCents() int {
	extra := a.cents
	if a.scaled {
		extra = scaledPrice(a.cents, a.inner.DrinkSize())
	}
	return a.inner.PriceCents() + extra
}

func (a addOn) DrinkSize() Size { return a.inner.DrinkSize() }

type addOnSpec struct {
	label  string
	cents  int
	scaled bool
}

var addOns = map[string]addOnSpec{
	"extra-shot":    {"Extra Shot", 80, true},
	"oat-milk":      {"Oat Milk", 60, true},
	"vanilla-syrup": {"Vanilla Syrup", 50, false},
	"pumpkin-spice": {"Pumpkin Spice", 70, true},
	"cinnamon":      {"Cinnamon", 30, false},
}

func BuildDrink(request Request) (Drink, error) {
	drink, err := newBaseDrink(request.Base, request.DrinkSize)
	if err != nil {
		return nil, err
	}
	for _, name := range request.AddOns {
		spec, ok := addOns[name]
		if !ok {
			return nil, fmt.Errorf("unknown add-on: %s", name)
		}
		drink = addOn{inner: drink, label: spec.label, cents: spec.cents, scaled: spec.scaled}
	}
	return drink, nil
}
