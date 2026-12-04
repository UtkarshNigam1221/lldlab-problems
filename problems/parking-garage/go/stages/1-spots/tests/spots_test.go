package main

import "app/garage"

func lldlabTests() {
	v := func(kind, plate string) garage.Vehicle { return garage.Vehicle{Plate: plate, Kind: garage.Kind(kind)} }
	// enter returns the spot type the vehicle got, or the error text.
	enter := func(g *garage.Garage, x garage.Vehicle) string {
		e, err := g.Enter(x)
		if err != nil {
			return err.Error()
		}
		return string(e.Spot)
	}

	test("a car takes a compact spot", func() {
		g := garage.New(garage.Spots{"compact": 1, "large": 3})
		e, err := g.Enter(v("car", "A1"))
		assertEqual(err, nil)
		assertEqual(e, garage.Entry{Ticket: "T1", Spot: "compact"})
		assertEqual([]int{g.Free("compact"), g.Free("large")}, []int{0, 3})
	})
	test("a car takes a large spot when no compact spot is free", func() {
		g := garage.New(garage.Spots{"compact": 1, "large": 3})
		g.Enter(v("car", "A1"))
		e, _ := g.Enter(v("car", "A2"))
		assertEqual(e, garage.Entry{Ticket: "T2", Spot: "large"})
		assertEqual(g.Free("large"), 2)
	})
	test("a van takes a large spot", func() {
		g := garage.New(garage.Spots{"compact": 1, "large": 1})
		assertEqual(enter(g, v("van", "V1")), "large")
		assertEqual([]int{g.Free("compact"), g.Free("large")}, []int{1, 0})
	})
	test("a van never takes a compact spot", func() {
		g := garage.New(garage.Spots{"compact": 2})
		_, err := g.Enter(v("van", "V1"))
		assertEqual(err, garage.ErrFull)
		assertEqual(g.Free("compact"), 2)
	})
	test("the lot is full when no spot fits", func() {
		g := garage.New(garage.Spots{"compact": 1})
		g.Enter(v("car", "A1"))
		assertEqual(enter(g, v("car", "A2")), "lot full")
	})
	test("exit frees the spot for the next vehicle", func() {
		g := garage.New(garage.Spots{"compact": 1})
		e, _ := g.Enter(v("car", "A1"))
		out, err := g.Exit(e.Ticket)
		assertEqual(err, nil)
		assertEqual(out, v("car", "A1"))
		assertEqual(g.Free("compact"), 1)
		e, _ = g.Enter(v("car", "A2"))
		assertEqual(e, garage.Entry{Ticket: "T2", Spot: "compact"})
	})
	test("a ticket can only be used once", func() {
		g := garage.New(garage.Spots{"compact": 1})
		e, _ := g.Enter(v("car", "A1"))
		g.Exit(e.Ticket)
		_, err := g.Exit(e.Ticket)
		assertEqual(err, garage.ErrUnknownTicket)
		assertEqual(g.Free("compact"), 1)
	})
}
