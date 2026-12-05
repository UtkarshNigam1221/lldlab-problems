from garage.garage import Entry, Vehicle, create_garage


def error_of(fn):
    try:
        fn()
    except ValueError as e:
        return str(e)
    return ""


@test("the last two large spots are kept for vans")
def _():
    g = create_garage({"large": 2})
    assertEqual(error_of(lambda: g.enter(Vehicle("A1", "car"))), "lot full")
    assertEqual(error_of(lambda: g.enter(Vehicle("M1", "motorcycle"))), "lot full")
    assertEqual(g.enter(Vehicle("V1", "van")).spot, "large")
    assertEqual(g.enter(Vehicle("V2", "van")).spot, "large")


@test("cars use large spots while more than two are free")
def _():
    g = create_garage({"large": 4})
    assertEqual(g.enter(Vehicle("A1", "car")).spot, "large")
    assertEqual(g.enter(Vehicle("A2", "car")).spot, "large")
    assertEqual(error_of(lambda: g.enter(Vehicle("A3", "car"))), "lot full")
    assertEqual(g.free("large"), 2)


@test("a large spot freed by a car can go to a car again")
def _():
    g = create_garage({"large": 3})
    entry = g.enter(Vehicle("A1", "car"))
    assertEqual(error_of(lambda: g.enter(Vehicle("A2", "car"))), "lot full")
    g.exit(entry.ticket)
    assertEqual(g.enter(Vehicle("A2", "car")).spot, "large")


@test("an electric van takes a charging spot first")
def _():
    g = create_garage({"ev": 1, "large": 1})
    assertEqual(g.enter(Vehicle("EV1", "van", True)).spot, "ev")
    assertEqual(g.enter(Vehicle("EV2", "van", True)).spot, "large")


@test("electric cars still prefer charging spots over compact ones")
def _():
    g = create_garage({"ev": 1, "compact": 1})
    assertEqual(g.enter(Vehicle("E1", "car", True)).spot, "ev")
