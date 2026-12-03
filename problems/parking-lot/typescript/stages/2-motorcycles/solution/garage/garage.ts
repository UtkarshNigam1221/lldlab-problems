import { createLot } from '../lot/lot';
import type { SpotCounts, SpotType } from '../lot/models';
import { TicketRepo } from '../tickets/ticket-repo';
import type { Vehicle } from '../vehicles/vehicle';

/** The garage as the gates (and the tests) use it. Which spot a vehicle gets is entirely the lot's business. */
export function createGarage({ spots }: { spots: SpotCounts }) {
  const lot = createLot({ ...spots });
  const tickets = new TicketRepo();
  return {
    /** Entry gate: parks the vehicle and prints a ticket. Throws Error('lot full') when no spot can take it. */
    enter(vehicle: Vehicle): { ticket: string; spot: SpotType } {
      const spot = lot.park({ ...vehicle });
      if (spot === undefined) throw new Error('lot full');
      const ticket = tickets.issue(vehicle, spot);
      return { ticket: ticket.id, spot };
    },
    /** Exit gate: closes the ticket, frees its spot and returns the vehicle. Throws Error('unknown ticket'). */
    exit(ticket: string): Vehicle {
      const closed = tickets.close(ticket);
      lot.leave(closed.spot);
      return closed.vehicle;
    },
    /** For the sign at the entrance. */
    free(spot: SpotType): number {
      return lot.free(spot);
    },
  };
}
