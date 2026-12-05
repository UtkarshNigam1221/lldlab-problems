from garage.garage import Entry, Vehicle, create_garage


def error_of(fn):
    try:
        fn()
    except ValueError as e:
        return str(e)
    return ""


@test("a motorcycle takes a motorcycle spot")
def _():
    g = create_garage({"motorcycle": 1, "compact": 1, "large": 3})
    assertEqual(g.enter(Vehicle("M1", "motorcycle")).spot, "motorcycle")
    assertEqual([g.free("motorcycle"), g.free("compact"), g.free("large")], [0, 1, 3])


@test("motorcycles overflow into compact, then large spots")
def _():
    g = create_garage({"motorcycle": 1, "compact": 1, "large": 3})
    spots = [g.enter(Vehicle(plate, "motorcycle")).spot for plate in ["M1", "M2", "M3"]]
    assertEqual(spots, ["motorcycle", "compact", "large"])


@test("cars and vans never take motorcycle spots")
def _():
    g = create_garage({"motorcycle": 2})
    errors = [error_of(lambda: g.enter(Vehicle("A1", "car"))), error_of(lambda: g.enter(Vehicle("V1", "van")))]
    assertEqual(errors, ["lot full", "lot full"])
    assertEqual(g.free("motorcycle"), 2)


@test("an electric car takes a charging spot first")
def _():
    g = create_garage({"ev": 1, "compact": 1, "large": 3})
    assertEqual(g.enter(Vehicle("E1", "car", True)).spot, "ev")
    assertEqual(g.enter(Vehicle("E2", "car", True)).spot, "compact")
    assertEqual([g.free("ev"), g.free("compact")], [0, 0])


@test("other cars and vans never take charging spots")
def _():
    g = create_garage({"ev": 2})
    errors = [error_of(lambda: g.enter(Vehicle("A1", "car"))), error_of(lambda: g.enter(Vehicle("V1", "van")))]
    assertEqual(errors, ["lot full", "lot full"])
    assertEqual(g.free("ev"), 2)


@test("an electric motorcycle still takes a motorcycle spot")
def _():
    g = create_garage({"ev": 1, "motorcycle": 1})
    assertEqual(g.enter(Vehicle("M1", "motorcycle", True)).spot, "motorcycle")
    assertEqual(error_of(lambda: g.enter(Vehicle("M2", "motorcycle", True))), "lot full")


@test("a charging spot is free again after exit")
def _():
    g = create_garage({"ev": 1, "compact": 1})
    entry = g.enter(Vehicle("E1", "car", True))
    g.exit(entry.ticket)
    assertEqual(g.free("ev"), 1)
    assertEqual(g.enter(Vehicle("E2", "car", True)).spot, "ev")
