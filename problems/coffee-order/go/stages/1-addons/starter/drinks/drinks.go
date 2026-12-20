package drinks

// BuildDrink is called by the cafe for every order. Design the drinks behind it.
func BuildDrink(request Request) (Drink, error) {
	return newBaseDrink(request.Base, request.DrinkSize)
}
