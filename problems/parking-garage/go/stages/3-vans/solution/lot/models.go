package lot

import "app/vehicles"

type Spot string

const (
	MotorcycleSpot Spot = "motorcycle"
	Compact        Spot = "compact"
	Large          Spot = "large"
	EV             Spot = "ev"
)

// Lot is what the garage needs from the lot.
type Lot interface {
	// Park takes a free spot for the vehicle and returns its type, or false when no spot can take it.
	Park(v vehicles.Vehicle) (Spot, bool)
	// Leave gives back a spot of this type that Park handed out.
	Leave(spot Spot)
	// Free is the number of free spots of this type.
	Free(spot Spot) int
}
