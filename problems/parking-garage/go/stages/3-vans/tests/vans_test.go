package main

import "app/garage"

func lldlabTests() {
	v := func(kind, plate string) garage.Vehicle { return garage.Vehicle{Plate: plate, Kind: garage.Kind(kind)} }
	ev := func(kind, plate string) garage.Vehicle { return garage.Vehicle{Plate: plate, Kind: garage.Kind(kind), Electric: true} }
	// enter returns the spot type the vehicle got, or the error text.
	enter := func(g *garage.Garage, x garage.Vehicle) string {
		e, err := g.Enter(x)
		if err != nil {
			return err.Error()
		}
		return string(e.Spot)
	}

	test("the last two large spots are kept for vans", func() {
		g := garage.New(garage.Spots{"large": 2})
		assertEqual(enter(g, v("car", "A1")), "lot full")
		assertEqual(enter(g, v("motorcycle", "M1")), "lot full")
		assertEqual(enter(g, v("van", "V1")), "large")
		assertEqual(enter(g, v("van", "V2")), "large")
	})
	test("cars use large spots while more than two are free", func() {
		g := garage.New(garage.Spots{"large": 4})
		assertEqual([]string{enter(g, v("car", "A1")), enter(g, v("car", "A2")), enter(g, v("car", "A3"))}, []string{"large", "large", "lot full"})
		assertEqual(g.Free("large"), 2)
	})
	test("a large spot freed by a car can go to a car again", func() {
		g := garage.New(garage.Spots{"large": 3})
		e, _ := g.Enter(v("car", "A1"))
		assertEqual(enter(g, v("car", "A2")), "lot full")
		g.Exit(e.Ticket)
		assertEqual(enter(g, v("car", "A2")), "large")
	})
	test("an electric van takes a charging spot first", func() {
		g := garage.New(garage.Spots{"ev": 1, "large": 1})
		assertEqual(enter(g, ev("van", "EV1")), "ev")
		assertEqual(enter(g, ev("van", "EV2")), "large")
	})
	test("electric cars still prefer charging spots over compact ones", func() {
		g := garage.New(garage.Spots{"ev": 1, "compact": 1})
		assertEqual(enter(g, ev("car", "E1")), "ev")
	})
}
