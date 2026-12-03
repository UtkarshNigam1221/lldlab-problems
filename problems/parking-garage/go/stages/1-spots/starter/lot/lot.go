package lot

import "app/vehicles"

// New is called once by the garage, with the spots it was built with (a missing type means none).
// Design the lot behind it.
func New(spots map[Spot]int) Lot {
	return &unbuilt{spots: spots}
}

type unbuilt struct{ spots map[Spot]int }

func (u *unbuilt) Park(v vehicles.Vehicle) (Spot, bool) { return "", false }

func (u *unbuilt) Leave(spot Spot) {}

func (u *unbuilt) Free(spot Spot) int { return u.spots[spot] }
