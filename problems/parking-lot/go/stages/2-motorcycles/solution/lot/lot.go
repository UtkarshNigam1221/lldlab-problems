package lot

import "app/vehicles"

type lot struct{ free map[Spot]int }

func New(spots map[Spot]int) Lot { return &lot{free: spots} }

func (l *lot) Park(v vehicles.Vehicle) (Spot, bool) {
	for _, r := range rules {
		if n := l.free[r.Spot]; n > 0 && r.Accepts(v, n) {
			l.free[r.Spot]--
			return r.Spot, true
		}
	}
	return "", false
}

func (l *lot) Leave(spot Spot) { l.free[spot]++ }

func (l *lot) Free(spot Spot) int { return l.free[spot] }
