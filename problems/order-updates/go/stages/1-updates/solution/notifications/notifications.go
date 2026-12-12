package notifications

// OnOrderEvent tells every subscriber that wants this event about it.
func OnOrderEvent(event OrderEvent, ctx EventContext) []Failure {
	for _, s := range Subscribers {
		if s.Reacts(event.Type) {
			_ = s.Notify(event, ctx) // failures are handled from part 2
		}
	}
	return []Failure{}
}
