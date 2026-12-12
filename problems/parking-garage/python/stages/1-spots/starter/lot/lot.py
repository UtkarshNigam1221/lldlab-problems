from lot.models import Lot, SpotCounts


class _EmptyLot:
    def __init__(self, spots: SpotCounts):
        self._spots = spots

    def park(self, vehicle):
        return None

    def leave(self, spot):
        pass

    def free(self, spot):
        return self._spots.get(spot, 0)


# The garage calls this once, with the spots it was built with. Design the lot behind it.
def create_lot(spots: SpotCounts) -> Lot:
    return _EmptyLot(spots)
