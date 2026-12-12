package notifications

// OnOrderEvent tells every subscriber that wants this event about it. One that fails doesn't stop the rest.
func OnOrderEvent(event OrderEvent, ctx EventContext) []Failure {
	failures := []Failure{}
	for _, s := range Subscribers {
		if !s.Reacts(event.Type) {
			continue
		}
		if err := s.Notify(event, ctx); err != nil {
			failures = append(failures, Failure{OrderID: event.Order.ID, Type: event.Type, Channel: s.Channel, Error: err.Error()})
		}
	}
	return failures
}
