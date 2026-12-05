from dataclasses import dataclass

from lot.lot import create_lot
from lot.models import SpotCounts, SpotType
from tickets.ticket_repo import TicketRepo
from vehicles.vehicle import Vehicle


@dataclass(frozen=True)
class Entry:
    ticket: str
    spot: SpotType


class Garage:
    """The garage as the gates (and the tests) use it. Which spot a vehicle gets is entirely the lot's business."""

    def __init__(self, spots: SpotCounts):
        self._lot = create_lot(dict(spots))
        self._tickets = TicketRepo()

    def enter(self, vehicle: Vehicle) -> Entry:
        """Entry gate: parks the vehicle and prints a ticket. Raises ValueError('lot full') when no spot can take it."""
        spot = self._lot.park(vehicle)
        if spot is None:
            raise ValueError("lot full")
        ticket = self._tickets.issue(vehicle, spot)
        return Entry(ticket.id, spot)

    def exit(self, ticket: str) -> Vehicle:
        """Exit gate: closes the ticket, frees its spot and returns the vehicle. Raises ValueError('unknown ticket')."""
        closed = self._tickets.close(ticket)
        self._lot.leave(closed.spot)
        return closed.vehicle

    def free(self, spot: SpotType) -> int:
        """For the sign at the entrance."""
        return self._lot.free(spot)


def create_garage(spots: SpotCounts) -> Garage:
    return Garage(spots)
