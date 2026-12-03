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

	test("a motorcycle takes a motorcycle spot", func() {
		g := garage.New(garage.Spots{"motorcycle": 1, "compact": 1, "large": 3})
		assertEqual(enter(g, v("motorcycle", "M1")), "motorcycle")
		assertEqual([]int{g.Free("motorcycle"), g.Free("compact"), g.Free("large")}, []int{0, 1, 3})
	})
	test("motorcycles overflow into compact, then large spots", func() {
		g := garage.New(garage.Spots{"motorcycle": 1, "compact": 1, "large": 3})
		got := []string{enter(g, v("motorcycle", "M1")), enter(g, v("motorcycle", "M2")), enter(g, v("motorcycle", "M3"))}
		assertEqual(got, []string{"motorcycle", "compact", "large"})
	})
	test("cars and vans never take motorcycle spots", func() {
		g := garage.New(garage.Spots{"motorcycle": 2})
		assertEqual([]string{enter(g, v("car", "A1")), enter(g, v("van", "V1"))}, []string{"lot full", "lot full"})
		assertEqual(g.Free("motorcycle"), 2)
	})
	test("an electric car takes a charging spot first", func() {
		g := garage.New(garage.Spots{"ev": 1, "compact": 1, "large": 3})
		assertEqual(enter(g, ev("car", "E1")), "ev")
		assertEqual(enter(g, ev("car", "E2")), "compact")
		assertEqual([]int{g.Free("ev"), g.Free("compact")}, []int{0, 0})
	})
	test("other cars and vans never take charging spots", func() {
		g := garage.New(garage.Spots{"ev": 2})
		assertEqual([]string{enter(g, v("car", "A1")), enter(g, v("van", "V1"))}, []string{"lot full", "lot full"})
		assertEqual(g.Free("ev"), 2)
	})
	test("an electric motorcycle still takes a motorcycle spot", func() {
		g := garage.New(garage.Spots{"ev": 1, "motorcycle": 1})
		assertEqual(enter(g, ev("motorcycle", "M1")), "motorcycle")
		assertEqual(enter(g, ev("motorcycle", "M2")), "lot full")
	})
	test("a charging spot is free again after exit", func() {
		g := garage.New(garage.Spots{"ev": 1, "compact": 1})
		e, _ := g.Enter(ev("car", "E1"))
		g.Exit(e.Ticket)
		assertEqual(g.Free("ev"), 1)
		assertEqual(enter(g, ev("car", "E2")), "ev")
	})
}
