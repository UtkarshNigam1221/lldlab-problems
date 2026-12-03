import type { EventContext, Failure, OrderEvent } from './models';

// The order service calls this after every order change. Design what happens behind it.
export function onOrderEvent(event: OrderEvent, ctx: EventContext): Failure[] {
  return [];
}
