package lot

import "app/vehicles"

// rule is one type of spot and who may park in it. free is how many spots of
// this type are free right now (always at least 1).
type rule struct {
	Spot    Spot
	Accepts func(v vehicles.Vehicle, free int) bool
}

// rules go most specialised first: a vehicle gets the first type that accepts it and has a free spot.
var rules = []rule{
	{EV, func(v vehicles.Vehicle, _ int) bool { return v.Electric && v.Kind == vehicles.Car }},
	{MotorcycleSpot, func(v vehicles.Vehicle, _ int) bool { return v.Kind == vehicles.Motorcycle }},
	{Compact, func(v vehicles.Vehicle, _ int) bool { return v.Kind != vehicles.Van }},
	{Large, func(vehicles.Vehicle, int) bool { return true }},
}
