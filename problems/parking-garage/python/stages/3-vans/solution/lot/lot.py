from lot.models import Lot, SpotCounts, SpotType
from lot.spot_rules import SPOT_RULES
from vehicles.vehicle import Vehicle


class _SpotLot:
    def __init__(self, spots: SpotCounts):
        self._free = dict(spots)

    def park(self, vehicle: Vehicle):
        for rule in SPOT_RULES:
            free = self.free(rule.type)
            if free > 0 and rule.accepts(vehicle, free):
                self._free[rule.type] = free - 1
                return rule.type
        return None

    def leave(self, spot: SpotType) -> None:
        self._free[spot] = self.free(spot) + 1

    def free(self, spot: SpotType) -> int:
        return self._free.get(spot, 0)


def create_lot(spots: SpotCounts) -> Lot:
    return _SpotLot(spots)
