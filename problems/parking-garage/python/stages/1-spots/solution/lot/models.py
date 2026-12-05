from typing import Literal, Optional, Protocol

from vehicles.vehicle import Vehicle

SpotType = Literal["motorcycle", "compact", "large", "ev"]

# How many spots of each type the garage has. A missing type means none.
SpotCounts = dict[SpotType, int]


class Lot(Protocol):
    """What the garage needs from the lot."""

    def park(self, vehicle: Vehicle) -> Optional[SpotType]:
        """Takes a free spot for the vehicle and returns its type, or None when no spot can take it."""

    def leave(self, spot: SpotType) -> None:
        """Gives back a spot of this type that park() handed out."""

    def free(self, spot: SpotType) -> int:
        """Free spots of this type."""
