// Package garage is the garage as the gates (and the tests) use it.
// Which spot a vehicle gets is entirely the lot's business.
package garage

import (
	"errors"

	"app/lot"
	"app/tickets"
	"app/vehicles"
)

var (
	ErrFull          = errors.New("lot full")
	ErrUnknownTicket = tickets.ErrUnknown
)

type (
	Vehicle = vehicles.Vehicle
	Kind    = vehicles.Kind
	Spot    = lot.Spot
	// Spots is how many spots of each type the garage has.
	Spots = map[lot.Spot]int
)

// Entry is what the entry gate prints.
type Entry struct {
	Ticket string
	Spot   Spot
}

type Garage struct {
	lot     lot.Lot
	tickets *tickets.Repo
}

func New(spots Spots) *Garage {
	own := Spots{}
	for s, n := range spots {
		own[s] = n
	}
	return &Garage{lot: lot.New(own), tickets: tickets.NewRepo()}
}

// Enter parks the vehicle and prints a ticket, or returns ErrFull when no spot can take it.
func (g *Garage) Enter(v Vehicle) (Entry, error) {
	spot, ok := g.lot.Park(v)
	if !ok {
		return Entry{}, ErrFull
	}
	t := g.tickets.Issue(v, spot)
	return Entry{Ticket: t.ID, Spot: spot}, nil
}

// Exit closes the ticket, frees its spot and returns the vehicle, or ErrUnknownTicket.
func (g *Garage) Exit(ticket string) (Vehicle, error) {
	t, err := g.tickets.Close(ticket)
	if err != nil {
		return Vehicle{}, err
	}
	g.lot.Leave(t.Spot)
	return t.Vehicle, nil
}

// Free is the number of free spots of this type, for the sign at the entrance.
func (g *Garage) Free(spot Spot) int { return g.lot.Free(spot) }
