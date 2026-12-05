package analytics

type TrackedEvent struct {
	Type    string
	OrderID string
}

// Tracker is the analytics pipeline's client.
type Tracker struct {
	events []TrackedEvent
}

func NewTracker() *Tracker { return &Tracker{} }

func (t *Tracker) Track(event TrackedEvent) { t.events = append(t.events, event) }

func (t *Tracker) All() []TrackedEvent {
	return append([]TrackedEvent{}, t.events...)
}
