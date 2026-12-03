import type { SpotType } from '../lot/models';
import type { Vehicle } from '../vehicles/vehicle';

export interface Ticket {
  id: string;
  vehicle: Vehicle;
  spot: SpotType;
}

/** Open tickets, numbered T1, T2, ... in the order they are issued. */
export class TicketRepo {
  private readonly open = new Map<string, Ticket>();
  private next = 1;

  issue(vehicle: Vehicle, spot: SpotType): Ticket {
    const ticket = { id: `T${this.next++}`, vehicle: { ...vehicle }, spot };
    this.open.set(ticket.id, ticket);
    return { ...ticket };
  }

  /** Closes an open ticket; unknown or already closed tickets throw. */
  close(id: string): Ticket {
    const ticket = this.open.get(id);
    if (!ticket) throw new Error('unknown ticket');
    this.open.delete(id);
    return ticket;
  }
}
