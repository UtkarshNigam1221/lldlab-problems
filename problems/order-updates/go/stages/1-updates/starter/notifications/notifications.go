package notifications

// OnOrderEvent is called by the order service after every order change. Design what happens behind it.
func OnOrderEvent(event OrderEvent, ctx EventContext) []Failure {
	return []Failure{}
}
