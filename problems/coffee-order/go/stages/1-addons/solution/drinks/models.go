package drinks

// Size is the size a drink can be ordered in. Regular is the default when a request does not say.
type Size string

const (
	SizeSmall   Size = "small"
	SizeRegular Size = "regular"
	SizeLarge   Size = "large"
)

// Drink is a plain base, or a base with layers on it.
type Drink interface {
	Description() string
	PriceCents() int
	DrinkSize() Size
}

// Request is what the cafe passes to the drinks module for every order.
type Request struct {
	Base string
	DrinkSize Size
	// AddOns are add-on names in the order the customer asked for them.
	AddOns []string
}
