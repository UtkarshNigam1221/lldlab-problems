from dataclasses import dataclass

from lot.models import SpotType
from vehicles.vehicle import Vehicle


@dataclass(frozen=True)
class Ticket:
    id: str
    vehicle: Vehicle
    spot: SpotType


class TicketRepo:
    """Open tickets, numbered T1, T2, ... in the order they are issued."""

    def __init__(self):
        self._open: dict[str, Ticket] = {}
        self._next = 1

    def issue(self, vehicle: Vehicle, spot: SpotType) -> Ticket:
        ticket = Ticket(f"T{self._next}", vehicle, spot)
        self._next += 1
        self._open[ticket.id] = ticket
        return ticket

    def close(self, ticket_id: str) -> Ticket:
        """Closes an open ticket; unknown or already closed tickets raise."""
        if ticket_id not in self._open:
            raise ValueError("unknown ticket")
        return self._open.pop(ticket_id)
