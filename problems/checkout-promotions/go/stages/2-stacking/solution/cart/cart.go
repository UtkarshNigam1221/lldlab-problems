package cart

type Item struct {
	SKU  string
	Name string
	// Price is the unit price in cents.
	Price int
	Qty   int
}

// Cart is a shopping cart. Adding a sku twice adds to its quantity.
type Cart struct {
	lines []Item
}

func (c *Cart) Add(item Item) {
	for i := range c.lines {
		if c.lines[i].SKU == item.SKU {
			c.lines[i].Qty += item.Qty
			return
		}
	}
	c.lines = append(c.lines, item)
}

// Items returns a copy of the lines, in the order they were first added.
func (c *Cart) Items() []Item {
	out := make([]Item, len(c.lines))
	copy(out, c.lines)
	return out
}

func (c *Cart) Subtotal() int {
	total := 0
	for _, i := range c.lines {
		total += i.Price * i.Qty
	}
	return total
}

type Repo struct {
	carts map[string]*Cart
}

func NewRepo() *Repo { return &Repo{carts: map[string]*Cart{}} }

// Get returns the cart with this id, creating an empty one the first time.
func (r *Repo) Get(id string) *Cart {
	c, ok := r.carts[id]
	if !ok {
		c = &Cart{}
		r.carts[id] = c
	}
	return c
}
