from garage.garage import Entry, Vehicle, create_garage


def error_of(fn):
    try:
        fn()
    except ValueError as e:
        return str(e)
    return ""


@test("a car takes a compact spot")
def _():
    g = create_garage({"compact": 1, "large": 3})
    assertEqual(g.enter(Vehicle("A1", "car")), Entry("T1", "compact"))
    assertEqual([g.free("compact"), g.free("large")], [0, 3])


@test("a car takes a large spot when no compact spot is free")
def _():
    g = create_garage({"compact": 1, "large": 3})
    g.enter(Vehicle("A1", "car"))
    assertEqual(g.enter(Vehicle("A2", "car")), Entry("T2", "large"))
    assertEqual(g.free("large"), 2)


@test("a van takes a large spot")
def _():
    g = create_garage({"compact": 1, "large": 1})
    assertEqual(g.enter(Vehicle("V1", "van")).spot, "large")
    assertEqual([g.free("compact"), g.free("large")], [1, 0])


@test("a van never takes a compact spot")
def _():
    g = create_garage({"compact": 2, "large": 0})
    assertEqual(error_of(lambda: g.enter(Vehicle("V1", "van"))), "lot full")
    assertEqual(g.free("compact"), 2)


@test("the lot is full when no spot fits")
def _():
    g = create_garage({"compact": 1})
    g.enter(Vehicle("A1", "car"))
    assertEqual(error_of(lambda: g.enter(Vehicle("A2", "car"))), "lot full")


@test("exit frees the spot for the next vehicle")
def _():
    g = create_garage({"compact": 1})
    entry = g.enter(Vehicle("A1", "car"))
    assertEqual(g.exit(entry.ticket), Vehicle("A1", "car"))
    assertEqual(g.free("compact"), 1)
    assertEqual(g.enter(Vehicle("A2", "car")), Entry("T2", "compact"))


@test("a ticket can only be used once")
def _():
    g = create_garage({"compact": 1})
    entry = g.enter(Vehicle("A1", "car"))
    g.exit(entry.ticket)
    assertEqual(error_of(lambda: g.exit(entry.ticket)), "unknown ticket")
    assertEqual(g.free("compact"), 1)
