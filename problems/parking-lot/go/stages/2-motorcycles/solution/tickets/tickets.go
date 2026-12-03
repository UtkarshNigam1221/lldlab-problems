package tickets

import (
	"errors"
	"fmt"

	"app/lot"
	"app/vehicles"
)

var ErrUnknown = errors.New("unknown ticket")

type Ticket struct {
	ID      string
	Vehicle vehicles.Vehicle
	Spot    lot.Spot
}

// Repo keeps open tickets, numbered T1, T2, ... in the order they are issued.
type Repo struct {
	open map[string]Ticket
	next int
}

func NewRepo() *Repo { return &Repo{open: map[string]Ticket{}, next: 1} }

func (r *Repo) Issue(v vehicles.Vehicle, spot lot.Spot) Ticket {
	t := Ticket{ID: fmt.Sprintf("T%d", r.next), Vehicle: v, Spot: spot}
	r.next++
	r.open[t.ID] = t
	return t
}

// Close closes an open ticket; unknown or already closed tickets return ErrUnknown.
func (r *Repo) Close(id string) (Ticket, error) {
	t, ok := r.open[id]
	if !ok {
		return Ticket{}, ErrUnknown
	}
	delete(r.open, id)
	return t, nil
}
