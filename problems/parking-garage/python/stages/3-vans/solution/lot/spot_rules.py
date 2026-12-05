from dataclasses import dataclass
from typing import Callable

from lot.models import SpotType
from vehicles.vehicle import Vehicle


@dataclass(frozen=True)
class SpotRule:
    """One type of spot and who may park in it."""

    type: SpotType
    # accepts(vehicle, free): `free` is how many spots of this type are free right now (always at least 1).
    accepts: Callable[[Vehicle, int], bool]


# Most specialised first: a vehicle gets the first type that accepts it and has a free spot.
SPOT_RULES = [
    SpotRule("ev", lambda v, free: v.electric and v.kind != "motorcycle"),
    SpotRule("motorcycle", lambda v, free: v.kind == "motorcycle"),
    SpotRule("compact", lambda v, free: v.kind != "van"),
    # The last two large spots are kept for vans.
    SpotRule("large", lambda v, free: v.kind == "van" or free > 2),
]
